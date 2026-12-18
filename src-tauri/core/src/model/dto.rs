use serde::Serialize;

use crate::error::IpcError;

#[derive(Debug, Serialize)]
#[serde(untagged, rename_all = "camelCase")]
pub enum IpcResponse<T> {
    Ok { ok: bool, data: T },
    Err { ok: bool, error: IpcError },
}
