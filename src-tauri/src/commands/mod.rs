pub mod history;
pub mod project;
pub mod report;
pub mod scan;
pub mod settings;

use crate::services::scan_manager::ScanManager;
use crate::storage::config_store::ConfigStore;
use crate::storage::history_store::HistoryStore;
use std::sync::Arc;

pub struct AppState {
    pub config_store: Arc<ConfigStore>,
    pub history_store: Arc<HistoryStore>,
    pub scan_manager: Arc<ScanManager>,
}
