use tauri::Manager;

const DATA_DIR_NAME: &str = "data";

pub use ics_gantt_core::{model, service};

fn event_filter_preset_service(
    app: &tauri::AppHandle,
) -> Result<service::EventFilterPresetService, String> {
    let app_data_root = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    Ok(service::EventFilterPresetService::from_app_data_root(
        &app_data_root.join(DATA_DIR_NAME),
    ))
}

fn calendar_service(app: &tauri::AppHandle) -> Result<service::CalendarService, String> {
    let app_data_root = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    Ok(service::CalendarService::from_app_data_root(
        &app_data_root.join(DATA_DIR_NAME),
    ))
}

fn data_directory(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|path| path.join(DATA_DIR_NAME))
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn reset_calendar_data(app: tauri::AppHandle) -> Result<(), String> {
    calendar_service(&app)?
        .reset()
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn list_calendars(app: tauri::AppHandle) -> Result<Vec<model::CalendarType>, String> {
    calendar_service(&app)?
        .list_calendars()
        .map_err(|error| error.to_string())
}

#[tauri::command]
async fn add_calendar(
    app: tauri::AppHandle,
    calendar: model::CalendarType,
    content: Option<Vec<u8>>,
) -> Result<Vec<model::CalendarType>, String> {
    calendar_service(&app)?
        .add_calendar(calendar, content)
        .await
        .map_err(|error| error.to_string())
}

#[tauri::command]
async fn sync_calendar(
    app: tauri::AppHandle,
    id: String,
) -> Result<Vec<model::CalendarType>, String> {
    calendar_service(&app)?
        .request_sync_calendar(&id)
        .await
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn update_calendar(
    app: tauri::AppHandle,
    id: String,
    calendar: model::CalendarType,
) -> Result<Vec<model::CalendarType>, String> {
    calendar_service(&app)?
        .update_calendar(&id, &calendar)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn remove_calendar(app: tauri::AppHandle, id: String) -> Result<Vec<model::CalendarType>, String> {
    calendar_service(&app)?
        .remove_calendar(&id)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn save_ics_file(app: tauri::AppHandle, id: String, contents: Vec<u8>) -> Result<String, String> {
    calendar_service(&app)?
        .save_ics(&id, &contents)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn read_ics_file(app: tauri::AppHandle, path: String) -> Result<Vec<u8>, String> {
    calendar_service(&app)?
        .read_ics(&path)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn read_calendar_content(
    app: tauri::AppHandle,
    id: String,
) -> Result<model::CalendarContent, String> {
    calendar_service(&app)?
        .read_calendar_content(&id)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn reset_event_filter_preset_data(app: tauri::AppHandle) -> Result<(), String> {
    calendar_service(&app)?
        .reset()
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn read_event_filter_preset(
    app: tauri::AppHandle,
) -> Result<Vec<model::EventFilterPreset>, String> {
    event_filter_preset_service(&app)?
        .read()
        .map_err(|err| err.to_string())
}

#[tauri::command]
fn add_event_filter_preset(
    app: tauri::AppHandle,
    preset: model::EventFilterPreset,
) -> Result<Vec<model::EventFilterPreset>, String> {
    event_filter_preset_service(&app)?
        .add(preset)
        .map_err(|err| err.to_string())
}

#[tauri::command]
fn update_event_filter_preset(
    app: tauri::AppHandle,
    id: String,
    preset: model::EventFilterPreset,
) -> Result<Vec<model::EventFilterPreset>, String> {
    event_filter_preset_service(&app)?
        .update(id, preset)
        .map_err(|err| err.to_string())
}

#[tauri::command]
fn remove_event_filter_preset(
    app: tauri::AppHandle,
    id: String,
) -> Result<Vec<model::EventFilterPreset>, String> {
    event_filter_preset_service(&app)?
        .remove(id)
        .map_err(|err| err.to_string())
}

#[tauri::command]
fn get_data_directory(app: tauri::AppHandle) -> Result<String, String> {
    Ok(data_directory(&app)?.to_string_lossy().into_owned())
}

fn init_logging() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    let mut builder = tauri_plugin_log::Builder::new()
        .clear_targets()
        .target(
            tauri_plugin_log::Target::new(tauri_plugin_log::TargetKind::LogDir {
                file_name: Some("logs".into()),
            })
            .filter(|metadata| metadata.level() <= tauri_plugin_log::log::Level::Info),
        )
        .level(tauri_plugin_log::log::LevelFilter::Debug);

    #[cfg(debug_assertions)]
    {
        builder = builder.target(
            tauri_plugin_log::Target::new(tauri_plugin_log::TargetKind::Stdout)
                .filter(|metadata| metadata.level() <= tauri_plugin_log::log::Level::Trace),
        )
    }

    builder.build()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(init_logging())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_uuid::init())
        .invoke_handler(tauri::generate_handler![
            reset_calendar_data,
            list_calendars,
            add_calendar,
            sync_calendar,
            update_calendar,
            remove_calendar,
            save_ics_file,
            read_ics_file,
            read_calendar_content,
            reset_event_filter_preset_data,
            read_event_filter_preset,
            add_event_filter_preset,
            update_event_filter_preset,
            remove_event_filter_preset,
            get_data_directory
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
