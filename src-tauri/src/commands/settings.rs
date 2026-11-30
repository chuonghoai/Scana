use crate::commands::AppState;
use crate::models::config::AppConfig;
use tauri::State;

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Result<AppConfig, String> {
    Ok(state.config_store.get())
}

#[tauri::command]
pub fn update_settings(
    config: AppConfig,
    state: State<'_, AppState>,
) -> Result<AppConfig, String> {
    state.config_store.update(config)
}

#[tauri::command]
pub fn reset_settings(state: State<'_, AppState>) -> Result<AppConfig, String> {
    state.config_store.reset()
}
