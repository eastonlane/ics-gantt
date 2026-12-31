use serde::Serialize;
use std::{fmt::Display, time::SystemTimeError};
use tokio::sync::mpsc::error::SendError;

use crate::{
    api::{self, ApiError},
    store::StoreError,
};

#[derive(Debug)]
pub enum ServiceError {
    Channel(SendError<String>),
    Store(StoreError),
    API(reqwest::Error),
    Json(serde_json::Error),
    Clock(SystemTimeError),
    BusinessError {
        code: BusinessErrorCode,
        msg: Option<String>,
    },
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum BusinessErrorCode {
    InvalidURL,
    InvalidICS,
    InvalidPath,
    InvalidParamter,
    NotFound,
}

impl Display for BusinessErrorCode {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(formatter, "{}", self)
    }
}

impl std::fmt::Display for ServiceError {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Channel(err) => write!(formatter, "sender error: {err}"),
            Self::Store(err) => write!(formatter, "calendar store error: {err}"),
            Self::Clock(err) => write!(formatter, "System time error {err}"),
            Self::API(err) => write!(formatter, "API error {err}"),
            Self::Json(err) => write!(formatter, "Json error {err}"),
            Self::BusinessError { code, msg } => {
                if let Some(msg) = msg {
                    return write!(formatter, "Business error: [code={code}, msg={msg}]");
                }
                write!(formatter, "Business error: [code={code}]")
            }
        }
    }
}

impl std::error::Error for ServiceError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        Some(self)
    }
}

impl From<ApiError> for ServiceError {
    fn from(err: ApiError) -> Self {
        match err {
            api::ApiError::Reqwest(error) => return ServiceError::API(error),
            api::ApiError::HttpError { status, body } => {
                return ServiceError::BusinessError {
                    code: BusinessErrorCode::InvalidURL,
                    msg: {
                        if let Some(body) = body {
                            Some(format!("status: {status} body: {body}"))
                        } else {
                            Some(format!("status: {status}"))
                        }
                    },
                };
            }
        }
    }
}
