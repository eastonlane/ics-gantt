use serde::{Deserialize, Serialize};

use crate::{
    error::IpcError, model::CalendarType, model::FileCalendarStoreType, model::UrlCalendarStoreType,
};

#[derive(Debug, Serialize)]
#[serde(untagged, rename_all = "camelCase")]
pub enum IpcResponse<T> {
    Ok { ok: bool, data: T },
    Err { ok: bool, error: IpcError },
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum UpdateCalendarDto {
    File { name: String },
    Url { name: String },
}

impl UpdateCalendarDto {
    pub fn name(&self) -> &str {
        match self {
            Self::File { name } => &name,
            Self::Url { name } => &name,
        }
    }
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum AddCalendarDto {
    File {
        id: String,
        name: String,
    },
    Url {
        id: String,
        name: String,
        url: String,
    },
}

impl AddCalendarDto {
    pub fn name(&self) -> &str {
        match self {
            Self::File { name, .. } => &name,
            Self::Url { name, .. } => &name,
        }
    }
}

impl Into<CalendarType> for AddCalendarDto {
    fn into(self) -> CalendarType {
        match self {
            Self::File { id, name } => CalendarType::File(FileCalendarStoreType {
                id,
                name,
                path: "".into(),
                created: 0,
                updated: 0,
            }),
            Self::Url { id, name, url } => CalendarType::Url(UrlCalendarStoreType {
                id,
                name,
                path: "".into(),
                url,
                etag: None,
                hash: None,
                created: 0,
                updated: 0,
                last_sync: 0,
                last_modified: 0,
            }),
        }
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateFilterPresetDto {
    pub name: String,
}
