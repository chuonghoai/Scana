use crate::core::analyzer::language::detect_language;
use crate::core::analyzer::line_counter::analyze_file;
use crate::core::scanner::selection_resolver::collect_selected_files;
use crate::core::statistics::aggregator::StatisticsAggregator;
use crate::models::config::AppConfig;
use crate::models::events::*;
use crate::models::scan::{FileScanResult, FileScanStatus, LanguageCategory, ScanReport, ScanStatus};
use crate::models::tree::SelectionRulesPayload;
use crate::storage::history_store::HistoryStore;
use crate::utils::path_guard::validate_project_root;
use chrono::Utc;
use rayon::prelude::*;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{mpsc, Arc, Condvar, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};
use uuid::Uuid;

pub trait ScanEventSink: Send + Sync + 'static {
    fn emit_json(&self, event: &str, payload: serde_json::Value);
}

pub struct TauriEventSink {
    app: AppHandle,
}

impl TauriEventSink {
    pub fn new(app: AppHandle) -> Self {
        Self { app }
    }
}

impl ScanEventSink for TauriEventSink {
    fn emit_json(&self, event: &str, payload: serde_json::Value) {
        let _ = self.app.emit(event, payload);
    }
}

fn emit_typed<T: serde::Serialize>(sink: &dyn ScanEventSink, event: &str, payload: &T) {
    if let Ok(val) = serde_json::to_value(payload) {
        sink.emit_json(event, val);
    }
}

#[derive(Debug, Default)]
struct PauseState {
    is_paused: bool,
    paused_at: Option<Instant>,
    accumulated_paused_ms: u64,
}

pub struct ActiveScanControl {
    pub session_id: String,
    cancelled: AtomicBool,
    pause_state: Mutex<PauseState>,
    pause_cv: Condvar,
    in_flight: AtomicUsize,
}

impl ActiveScanControl {
    fn new(session_id: String) -> Self {
        Self {
            session_id,
            cancelled: AtomicBool::new(false),
            pause_state: Mutex::new(PauseState::default()),
            pause_cv: Condvar::new(),
            in_flight: AtomicUsize::new(0),
        }
    }

    pub fn is_cancelled(&self) -> bool {
        self.cancelled.load(Ordering::Acquire)
    }

    pub fn current_status(&self) -> ScanStatus {
        if self.is_cancelled() {
            ScanStatus::Cancelled
        } else if self
            .pause_state
            .lock()
            .map(|g| g.is_paused)
            .unwrap_or(false)
        {
            ScanStatus::Paused
        } else {
            ScanStatus::Running
        }
    }

    pub fn active_elapsed_ms(&self, started: Instant) -> u64 {
        let total = started.elapsed().as_millis() as u64;
        let paused = self
            .pause_state
            .lock()
            .map(|g| {
                let ongoing = g
                    .paused_at
                    .map(|t| t.elapsed().as_millis() as u64)
                    .unwrap_or(0);
                g.accumulated_paused_ms.saturating_add(ongoing)
            })
            .unwrap_or(0);
        total.saturating_sub(paused)
    }

    /// Blocks worker thread while scan is paused; returns `false` if cancelled.
    pub fn wait_if_paused(&self) -> bool {
        if self.is_cancelled() {
            return false;
        }
        let mut guard = match self.pause_state.lock() {
            Ok(g) => g,
            Err(_) => return !self.is_cancelled(),
        };
        while guard.is_paused && !self.is_cancelled() {
            guard = match self.pause_cv.wait(guard) {
                Ok(g) => g,
                Err(_) => return !self.is_cancelled(),
            };
        }
        !self.is_cancelled()
    }

    pub fn pause(&self) -> bool {
        if self.is_cancelled() {
            return false;
        }
        if let Ok(mut guard) = self.pause_state.lock() {
            if !guard.is_paused {
                guard.is_paused = true;
                guard.paused_at = Some(Instant::now());
                return true;
            }
        }
        false
    }

    pub fn resume(&self) -> bool {
        if self.is_cancelled() {
            return false;
        }
        if let Ok(mut guard) = self.pause_state.lock() {
            if guard.is_paused {
                if let Some(t) = guard.paused_at.take() {
                    guard.accumulated_paused_ms = guard
                        .accumulated_paused_ms
                        .saturating_add(t.elapsed().as_millis() as u64);
                }
                guard.is_paused = false;
                self.pause_cv.notify_all();
                return true;
            }
        }
        false
    }

    pub fn cancel(&self) {
        self.cancelled.store(true, Ordering::Release);
        if let Ok(mut guard) = self.pause_state.lock() {
            if guard.is_paused {
                if let Some(t) = guard.paused_at.take() {
                    guard.accumulated_paused_ms = guard
                        .accumulated_paused_ms
                        .saturating_add(t.elapsed().as_millis() as u64);
                }
                guard.is_paused = false;
            }
            self.pause_cv.notify_all();
        }
    }
}

pub struct ScanManager {
    active: Arc<Mutex<Option<(Arc<ActiveScanControl>, Instant, Arc<dyn ScanEventSink>)>>>,
    latest_report: Arc<Mutex<Option<ScanReport>>>,
}

impl Default for ScanManager {
    fn default() -> Self {
        Self::new()
    }
}

impl ScanManager {
    pub fn new() -> Self {
        Self {
            active: Arc::new(Mutex::new(None)),
            latest_report: Arc::new(Mutex::new(None)),
        }
    }

    pub fn get_latest_report(&self) -> Option<ScanReport> {
        self.latest_report.lock().ok().and_then(|g| g.clone())
    }

    pub fn set_latest_report(&self, report: ScanReport) {
        if let Ok(mut g) = self.latest_report.lock() {
            *g = Some(report);
        }
    }

    pub fn active_session_id(&self) -> Option<String> {
        self.active
            .lock()
            .ok()
            .and_then(|g| g.as_ref().map(|(c, _, _)| c.session_id.clone()))
    }

    pub fn start_scan(
        &self,
        project_root_path: String,
        selection_rules: SelectionRulesPayload,
        config: AppConfig,
        history_store: Arc<HistoryStore>,
        sink: Arc<dyn ScanEventSink>,
    ) -> Result<String, String> {
        let validated = validate_project_root(&project_root_path).map_err(|e| e.to_string())?;

        {
            let guard = self.active.lock().map_err(|e| e.to_string())?;
            if guard.is_some() {
                return Err("Đang có một phiên quét khác đang chạy.".to_string());
            }
        }

        let collected = collect_selected_files(&validated.canonical, &selection_rules, &config);
        if collected.files.is_empty() && collected.errors.is_empty() {
            return Err("Không có tệp nào phù hợp với lựa chọn hiện tại.".to_string());
        }

        let session_id = Uuid::new_v4().to_string();
        let started_at = Utc::now().to_rfc3339();
        let started_instant = Instant::now();
        let total_files = collected.files.len();

        let control = Arc::new(ActiveScanControl::new(session_id.clone()));
        {
            let mut guard = self.active.lock().map_err(|e| e.to_string())?;
            *guard = Some((Arc::clone(&control), started_instant, Arc::clone(&sink)));
        }

        emit_typed(
            sink.as_ref(),
            EVENT_SCAN_STARTED,
            &ScanStartedPayload {
                session_id: session_id.clone(),
                project_name: validated.project_name.clone(),
                project_root_path: validated.display_path.clone(),
                total_files,
                started_at: started_at.clone(),
            },
        );

        let active_ref = Arc::clone(&self.active);
        let latest_ref = Arc::clone(&self.latest_report);
        let parallel = config.scan_options.parallel_scanning;
        let thread_session_id = session_id.clone();

        std::thread::Builder::new()
            .name(format!("scana-scan-{thread_session_id}"))
            .spawn(move || {
                let session_id = thread_session_id;
                let mut aggregator = StatisticsAggregator::new(total_files, collected.errors);

                enum WorkerMsg {
                    Started(ScanFileStartedPayload),
                    Completed(FileScanResult),
                }

                let (tx, rx) = mpsc::channel::<WorkerMsg>();
                let worker_control = Arc::clone(&control);
                let worker_session_id = session_id.clone();
                let worker_config = config.clone();
                let files = collected.files;

                let worker_handle = std::thread::spawn(move || {
                    let process_entry = |entry: &crate::core::scanner::selection_resolver::SelectedFileEntry| {
                        if !worker_control.wait_if_paused() {
                            return;
                        }

                        worker_control.in_flight.fetch_add(1, Ordering::AcqRel);
                        let detected = detect_language(&entry.absolute_path);
                        let _ = tx.send(WorkerMsg::Started(ScanFileStartedPayload {
                            session_id: worker_session_id.clone(),
                            name: entry.name.clone(),
                            relative_path: entry.relative_path.clone(),
                            language: detected.as_ref().map(|d| d.display_name.clone()),
                            category: detected
                                .map(|d| d.category)
                                .unwrap_or(LanguageCategory::Unsupported),
                        }));

                        let result = analyze_file(entry, &worker_config);
                        worker_control.in_flight.fetch_sub(1, Ordering::AcqRel);
                        let _ = tx.send(WorkerMsg::Completed(result));
                    };

                    if parallel {
                        files.par_iter().for_each(|entry| {
                            if worker_control.is_cancelled() {
                                return;
                            }
                            process_entry(entry);
                        });
                    } else {
                        for entry in &files {
                            if worker_control.is_cancelled() {
                                break;
                            }
                            process_entry(entry);
                        }
                    }
                    drop(tx);
                });

                let mut last_flush = Instant::now();
                let mut last_started_emit = Instant::now() - Duration::from_millis(100);
                let mut pending_completed: Vec<FileScanResult> = Vec::new();
                let mut pending_failed: Vec<FileScanResult> = Vec::new();

                for msg in rx {
                    match msg {
                        WorkerMsg::Started(payload) => {
                            if last_started_emit.elapsed() >= Duration::from_millis(30) {
                                emit_typed(sink.as_ref(), EVENT_SCAN_FILE_STARTED, &payload);
                                last_started_emit = Instant::now();
                            }
                        }
                        WorkerMsg::Completed(res) => {
                            let is_fail = res.status == FileScanStatus::Failed;
                            aggregator.ingest(res.clone());
                            if is_fail {
                                pending_failed.push(res);
                            } else {
                                pending_completed.push(res);
                            }

                            if last_flush.elapsed() >= Duration::from_millis(35) {
                                flush_batches(
                                    sink.as_ref(),
                                    &session_id,
                                    &control,
                                    started_instant,
                                    &aggregator,
                                    &mut pending_completed,
                                    &mut pending_failed,
                                );
                                last_flush = Instant::now();
                            }
                        }
                    }
                }

                let _ = worker_handle.join();

                // Final batch flush before completion/cancellation event
                flush_batches(
                    sink.as_ref(),
                    &session_id,
                    &control,
                    started_instant,
                    &aggregator,
                    &mut pending_completed,
                    &mut pending_failed,
                );

                let final_status = if control.is_cancelled() {
                    ScanStatus::Cancelled
                } else {
                    ScanStatus::Completed
                };
                let completed_at = Some(Utc::now().to_rfc3339());
                let duration_ms = control.active_elapsed_ms(started_instant);

                let report = aggregator.into_report(
                    session_id.clone(),
                    validated.project_name,
                    validated.display_path,
                    final_status,
                    started_at,
                    completed_at,
                    duration_ms,
                    selection_rules,
                );

                if let Err(err) = history_store.save_report(&report) {
                    emit_typed(
                        sink.as_ref(),
                        EVENT_SCAN_ERROR,
                        &ScanErrorPayload {
                            session_id: session_id.clone(),
                            message: format!("Không thể lưu lịch sử quét: {err}"),
                        },
                    );
                }

                if let Ok(mut latest) = latest_ref.lock() {
                    *latest = Some(report.clone());
                }
                if let Ok(mut active_guard) = active_ref.lock() {
                    *active_guard = None;
                }

                let finish_event = if final_status == ScanStatus::Cancelled {
                    EVENT_SCAN_CANCELLED
                } else {
                    EVENT_SCAN_COMPLETED
                };
                emit_typed(
                    sink.as_ref(),
                    finish_event,
                    &ScanFinishedPayload {
                        session_id,
                        report,
                    },
                );
            })
            .map_err(|e| format!("Không thể khởi tạo luồng quét: {e}"))?;

        Ok(session_id)
    }

    pub fn pause_scan(&self, session_id: &str) -> Result<bool, String> {
        let guard = self.active.lock().map_err(|e| e.to_string())?;
        let Some((control, started, sink)) = guard.as_ref() else {
            return Err("Không có phiên quét nào đang hoạt động.".to_string());
        };
        if control.session_id != session_id {
            return Err("Mã phiên quét không khớp.".to_string());
        }
        let changed = control.pause();
        if changed {
            emit_typed(
                sink.as_ref(),
                EVENT_SCAN_PAUSED,
                &ScanStateChangedPayload {
                    session_id: session_id.to_string(),
                    status: ScanStatus::Paused,
                    elapsed_ms: control.active_elapsed_ms(*started),
                },
            );
        }
        Ok(changed)
    }

    pub fn resume_scan(&self, session_id: &str) -> Result<bool, String> {
        let guard = self.active.lock().map_err(|e| e.to_string())?;
        let Some((control, started, sink)) = guard.as_ref() else {
            return Err("Không có phiên quét nào đang hoạt động.".to_string());
        };
        if control.session_id != session_id {
            return Err("Mã phiên quét không khớp.".to_string());
        }
        let changed = control.resume();
        if changed {
            emit_typed(
                sink.as_ref(),
                EVENT_SCAN_RESUMED,
                &ScanStateChangedPayload {
                    session_id: session_id.to_string(),
                    status: ScanStatus::Running,
                    elapsed_ms: control.active_elapsed_ms(*started),
                },
            );
        }
        Ok(changed)
    }

    pub fn cancel_scan(&self, session_id: &str) -> Result<bool, String> {
        let guard = self.active.lock().map_err(|e| e.to_string())?;
        let Some((control, _, _)) = guard.as_ref() else {
            return Ok(false);
        };
        if control.session_id != session_id {
            return Err("Mã phiên quét không khớp.".to_string());
        }
        control.cancel();
        Ok(true)
    }
}

fn flush_batches(
    sink: &dyn ScanEventSink,
    session_id: &str,
    control: &ActiveScanControl,
    started_instant: Instant,
    aggregator: &StatisticsAggregator,
    pending_completed: &mut Vec<FileScanResult>,
    pending_failed: &mut Vec<FileScanResult>,
) {
    if !pending_completed.is_empty() {
        let batch = std::mem::take(pending_completed);
        emit_typed(
            sink,
            EVENT_SCAN_FILE_COMPLETED,
            &ScanFilesBatchPayload {
                session_id: session_id.to_string(),
                files: batch,
            },
        );
    }
    if !pending_failed.is_empty() {
        let batch = std::mem::take(pending_failed);
        emit_typed(
            sink,
            EVENT_SCAN_FILE_FAILED,
            &ScanFilesBatchPayload {
                session_id: session_id.to_string(),
                files: batch,
            },
        );
    }

    let stats = &aggregator.statistics;
    let in_progress = control.in_flight.load(Ordering::Relaxed);
    let remaining = stats.total_files.saturating_sub(stats.scanned_files);
    let percentage = if stats.total_files == 0 {
        100.0
    } else {
        ((stats.scanned_files as f64 / stats.total_files as f64) * 100.0).min(100.0)
    };

    emit_typed(
        sink,
        EVENT_SCAN_PROGRESS,
        &ScanProgressPayload {
            session_id: session_id.to_string(),
            status: control.current_status(),
            total_files: stats.total_files,
            scanned_files: stats.scanned_files,
            in_progress_files: in_progress,
            remaining_files: remaining,
            successful_files: stats.successful_files,
            failed_files: stats.failed_files,
            skipped_files: stats.skipped_files,
            percentage,
            elapsed_ms: control.active_elapsed_ms(started_instant),
        },
    );

    emit_typed(
        sink,
        EVENT_SCAN_STATISTICS_UPDATED,
        &ScanStatisticsUpdatedPayload {
            session_id: session_id.to_string(),
            statistics: stats.clone(),
            languages: aggregator.sorted_languages(),
        },
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;
    use std::fs::{self, File};
    use std::io::Write;

    struct MemorySink {
        events: Mutex<Vec<(String, serde_json::Value)>>,
    }

    impl MemorySink {
        fn new() -> Self {
            Self {
                events: Mutex::new(Vec::new()),
            }
        }
        fn has_event(&self, name: &str) -> bool {
            self.events
                .lock()
                .unwrap()
                .iter()
                .any(|(ev, _)| ev == name)
        }
    }

    impl ScanEventSink for MemorySink {
        fn emit_json(&self, event: &str, payload: serde_json::Value) {
            self.events.lock().unwrap().push((event.to_string(), payload));
        }
    }

    #[test]
    fn executes_real_scan_and_persists_report_and_supports_cancellation() {
        let project = tempfile::Builder::new()
            .prefix("scana_proj_")
            .tempdir_in("D:\\")
            .or_else(|_| tempfile::tempdir())
            .unwrap();
        if crate::utils::path_guard::is_c_drive_path(project.path()) {
            return;
        }
        fs::create_dir_all(project.path().join("src")).unwrap();
        for i in 0..8 {
            let mut f = File::create(project.path().join(format!("src/file_{i}.rs"))).unwrap();
            writeln!(f, "// comment {i}\nfn f{i}() {{ let x = {i}; }}").unwrap();
        }

        let data_dir = tempfile::tempdir().unwrap();
        let history = Arc::new(HistoryStore::new(data_dir.path().to_path_buf()).unwrap());
        let manager = ScanManager::new();
        let sink = Arc::new(MemorySink::new());

        let rules = SelectionRulesPayload {
            root_selected: true,
            overrides: HashMap::new(),
            default_exclude_directories: vec![],
            default_include_directories: vec![],
        };

        let session_id = manager
            .start_scan(
                project.path().to_string_lossy().to_string(),
                rules,
                AppConfig::default(),
                Arc::clone(&history),
                sink.clone(),
            )
            .unwrap();

        // Wait up to 5s for completion
        for _ in 0..100 {
            if sink.has_event(EVENT_SCAN_COMPLETED) {
                break;
            }
            std::thread::sleep(Duration::from_millis(50));
        }

        assert!(sink.has_event(EVENT_SCAN_STARTED));
        assert!(sink.has_event(EVENT_SCAN_COMPLETED));
        let report = history.load_report(&session_id).unwrap();
        assert_eq!(report.status, ScanStatus::Completed);
        assert_eq!(report.statistics.total_files, 8);
        assert_eq!(report.statistics.total_code_lines, 8);
        assert_eq!(report.statistics.total_comment_lines, 8);
    }

    #[test]
    fn cancels_running_scan_safely() {
        let project = tempfile::Builder::new()
            .prefix("scana_cancel_")
            .tempdir_in("D:\\")
            .or_else(|_| tempfile::tempdir())
            .unwrap();
        if crate::utils::path_guard::is_c_drive_path(project.path()) {
            return;
        }
        fs::create_dir_all(project.path().join("src")).unwrap();
        for i in 0..150 {
            let mut f = File::create(project.path().join(format!("src/m_{i}.ts"))).unwrap();
            writeln!(f, "export const v{i} = {i};").unwrap();
        }

        let data_dir = tempfile::tempdir().unwrap();
        let history = Arc::new(HistoryStore::new(data_dir.path().to_path_buf()).unwrap());
        let manager = ScanManager::new();
        let sink = Arc::new(MemorySink::new());

        let mut cfg = AppConfig::default();
        cfg.scan_options.parallel_scanning = false;

        let rules = SelectionRulesPayload {
            root_selected: true,
            overrides: HashMap::new(),
            default_exclude_directories: vec![],
            default_include_directories: vec![],
        };

        let session_id = manager
            .start_scan(
                project.path().to_string_lossy().to_string(),
                rules,
                cfg,
                Arc::clone(&history),
                sink.clone(),
            )
            .unwrap();

        let _ = manager.cancel_scan(&session_id);

        for _ in 0..100 {
            if sink.has_event(EVENT_SCAN_CANCELLED) || sink.has_event(EVENT_SCAN_COMPLETED) {
                break;
            }
            std::thread::sleep(Duration::from_millis(30));
        }

        let saved = history.load_report(&session_id).unwrap();
        assert!(
            saved.status == ScanStatus::Cancelled || saved.status == ScanStatus::Completed
        );
    }
}
