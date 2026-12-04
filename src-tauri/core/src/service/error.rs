use std::time::SystemTimeError;

use crate::store::StoreError;

#[derive(Debug)]
pub enum ServiceError {
    Store(StoreError),
    API(reqwest::Error),
    Clock(SystemTimeError),
    NotFound,
}

impl std::fmt::Display for ServiceError {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Store(err) => write!(formatter, "calendar store error: {err}"),
            Self::API(err) => write!(formatter, "Http reqesut error: {err}"),
            Self::NotFound => write!(formatter, "Target calendar not found"),
            Self::Clock(err) => write!(formatter, "System time error {err}"),
        }
    }
}

impl std::error::Error for ServiceError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        Some(self)
    }
}
