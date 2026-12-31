use serde::Serialize;

use crate::{service::BusinessErrorCode, service::ServiceError, store::StoreError};

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum IpcError {
    Unexpected {
        msg: String,
    },
    Business {
        key: BusinessErrorCode,
        msg: Option<String>,
    },
}

impl ToString for IpcError {
    fn to_string(&self) -> String {
        serde_json::to_string_pretty(&self).unwrap_or("failed with JSON serialization".into())
    }
}

impl From<ServiceError> for IpcError {
    fn from(err: ServiceError) -> Self {
        match err {
            ServiceError::Store(err) => match err {
                StoreError::InvalidPath(_) => Self::Business {
                    key: BusinessErrorCode::InvalidPath,
                    msg: None,
                },
                _ => Self::Unexpected {
                    msg: err.to_string(),
                },
            },
            ServiceError::Channel(err) => Self::Unexpected {
                msg: err.to_string(),
            },
            ServiceError::Json(err) => Self::Unexpected {
                msg: err.to_string(),
            },
            ServiceError::API(err) => Self::Unexpected {
                msg: err.to_string(),
            },
            ServiceError::Clock(err) => Self::Unexpected {
                msg: err.to_string(),
            },
            ServiceError::BusinessError { code, msg } => Self::Business { key: code, msg },
        }
    }
}
