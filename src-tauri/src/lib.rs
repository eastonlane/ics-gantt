use std::ops::Deref;

use ics_gantt_core::{error::IpcError, model::dto::IpcResponse};
use serde::Serialize;
use tauri::Manager;
use tokio::sync::mpsc;

const DATA_DIR_NAME: &str = "data";

pub use ics_gantt_core::{error, model, service};
use tauri_plugin_log::log::{error, info};

fn event_filter_preset_service(
    app: &tauri::AppHandle,
) -> Result<service::EventFilterPresetService, error::IpcError> {
    let app_data_root = app
        .path()
        .app_data_dir()
        .map_err(|err| error::IpcError::Unexpected {
            msg: err.to_string(),
        })?;
    Ok(service::EventFilterPresetService::from_app_data_root(
        &app_data_root.join(DATA_DIR_NAME),
    ))
}

fn calendar_service(app: &tauri::AppHandle) -> Result<service::CalendarService, error::IpcError> {
    let app_data_root = app
        .path()
        .app_data_dir()
        .map_err(|err| error::IpcError::Unexpected {
            msg: err.to_string(),
        })?;
    Ok(service::CalendarService::from_app_data_root(
        &app_data_root.join(DATA_DIR_NAME),
        app.state::<mpsc::Sender<String>>().deref().clone(),
    ))
}

fn data_directory(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|path| path.join(DATA_DIR_NAME))
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn reset_calendar_data(app: tauri::AppHandle) -> IpcResponse<()> {
    wrap_response(|| calendar_service(&app)?.reset().map_err(IpcError::from))
}

#[tauri::command]
fn list_calendars(app: tauri::AppHandle) -> IpcResponse<Vec<model::CalendarType>> {
    wrap_response(|| {
        calendar_service(&app)?
            .list_calendars()
            .map_err(IpcError::from)
    })
}

#[tauri::command]
async fn add_calendar(
    app: tauri::AppHandle,
    calendar: model::dto::AddCalendarDto,
    content: Option<Vec<u8>>,
) -> IpcResponse<()> {
    wrap_response_async(async || {
        calendar_service(&app)?
            .add_calendar(calendar, content)
            .await
            .map_err(IpcError::from)
    })
    .await
}

#[tauri::command]
async fn sync_calendar(app: tauri::AppHandle, id: String) -> IpcResponse<String> {
    wrap_response_async(async || {
        calendar_service(&app)?
            .request_sync_calendar(id)
            .await
            .map_err(IpcError::from)
    })
    .await
}

#[tauri::command]
fn update_calendar(
    app: tauri::AppHandle,
    id: String,
    calendar: model::dto::UpdateCalendarDto,
) -> IpcResponse<()> {
    wrap_response(|| {
        calendar_service(&app)?
            .update_calendar(&id, &calendar)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn remove_calendar(app: tauri::AppHandle, id: String) -> IpcResponse<()> {
    wrap_response(|| {
        calendar_service(&app)?
            .remove_calendar(&id)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn save_ics_file(app: tauri::AppHandle, id: String, contents: Vec<u8>) -> IpcResponse<String> {
    wrap_response(|| {
        calendar_service(&app)?
            .save_ics(&id, &contents)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn read_calendar_content(app: tauri::AppHandle, id: String) -> IpcResponse<model::CalendarContent> {
    wrap_response(|| {
        calendar_service(&app)?
            .read_calendar_content(&id)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn reset_event_filter_preset_data(app: tauri::AppHandle) -> IpcResponse<()> {
    wrap_response(|| calendar_service(&app)?.reset().map_err(IpcError::from))
}

#[tauri::command]
fn read_event_filter_preset(app: tauri::AppHandle) -> IpcResponse<Vec<model::EventFilterPreset>> {
    wrap_response(|| {
        event_filter_preset_service(&app)?
            .read()
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn add_event_filter_preset(
    app: tauri::AppHandle,
    preset: model::EventFilterPreset,
) -> IpcResponse<()> {
    wrap_response(|| {
        event_filter_preset_service(&app)?
            .add(preset)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn update_event_filter_preset(
    app: tauri::AppHandle,
    id: String,
    preset: model::dto::UpdateFilterPresetDto,
) -> IpcResponse<()> {
    wrap_response(|| {
        event_filter_preset_service(&app)?
            .update(id, preset)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn remove_many_event_filter_preset(app: tauri::AppHandle, id_list: Vec<String>) -> IpcResponse<()> {
    wrap_response(|| {
        event_filter_preset_service(&app)?
            .remove_many(id_list)
            .map_err(IpcError::from)
    })
}

#[tauri::command]
fn get_data_directory(app: tauri::AppHandle) -> Result<String, String> {
    Ok(data_directory(&app)?.to_string_lossy().into_owned())
}

async fn wrap_response_async<F, T>(action: F) -> IpcResponse<T>
where
    F: AsyncFnOnce() -> Result<T, IpcError>,
    T: Serialize,
{
    match action().await {
        Ok(data) => IpcResponse::Ok {
            ok: true,
            data: data,
        },
        Err(err) => {
            error!("{}", err.to_string());
            IpcResponse::Err {
                ok: false,
                error: err,
            }
        }
    }
}

fn wrap_response<F, T>(action: F) -> IpcResponse<T>
where
    F: FnOnce() -> Result<T, IpcError>,
    T: Serialize,
{
    match action() {
        Ok(data) => IpcResponse::Ok {
            ok: true,
            data: data,
        },
        Err(err) => {
            error!("{}", err.to_string());
            IpcResponse::Err {
                ok: false,
                error: err,
            }
        }
    }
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
    let (sender, mut receiver) = mpsc::channel::<String>(64);
    tauri::Builder::default()
        .manage(sender)
        .plugin(init_logging())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_uuid::init())
        .setup(|app| {
            let handle = app.handle();
            match calendar_service(&handle) {
                Err(err) => {
                    let err = err.to_string();
                    error!("fail setup app, {err}")
                }
                Ok(mut calendar_service) => {
                    tauri::async_runtime::spawn(async move {
                        loop {
                            info!("ready to consume");
                            if let Err(err) =
                                calendar_service.consume_sync_task(&mut receiver).await
                            {
                                let err = err.to_string();
                                error!("{err}")
                            }
                            info!("loop finish")
                        }
                    });
                }
            };
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            reset_calendar_data,
            list_calendars,
            add_calendar,
            sync_calendar,
            update_calendar,
            remove_calendar,
            save_ics_file,
            read_calendar_content,
            reset_event_filter_preset_data,
            read_event_filter_preset,
            add_event_filter_preset,
            update_event_filter_preset,
            remove_many_event_filter_preset,
            get_data_directory
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
