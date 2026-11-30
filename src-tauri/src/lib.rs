pub mod commands;
pub mod core;
pub mod models;
pub mod services;
pub mod storage;
pub mod utils;

use commands::AppState;
use services::scan_manager::ScanManager;
use std::sync::Arc;
use storage::config_store::ConfigStore;
use storage::history_store::HistoryStore;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let config_dir = app
                .path()
                .app_config_dir()
                .map_err(|e| format!("Cannot resolve app config dir: {e}"))?;
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|e| format!("Cannot resolve app data dir: {e}"))?;

            let config_store = Arc::new(ConfigStore::new(config_dir)?);
            let history_store = Arc::new(HistoryStore::new(data_dir)?);
            let scan_manager = Arc::new(ScanManager::new());

            app.manage(AppState {
                config_store,
                history_store,
                scan_manager,
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::project::validate_project_path,
            commands::project::load_project_tree,
            commands::project::load_directory_children_cmd,
            commands::scan::start_scan,
            commands::scan::pause_scan,
            commands::scan::resume_scan,
            commands::scan::cancel_scan,
            commands::report::get_scan_report,
            commands::report::export_report_json,
            commands::report::export_report_excel,
            commands::report::export_report_markdown,
            commands::history::list_scan_history,
            commands::history::load_scan_history_detail,
            commands::history::delete_scan_history,
            commands::settings::get_settings,
            commands::settings::update_settings,
            commands::settings::reset_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Scana tauri application");
}
