use serde::{Deserialize, Serialize};

use crate::error::IpcError;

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
#[serde(rename_all = "camelCase")]
pub struct UpdateFilterPresetDto {
    pub name: String,
}
