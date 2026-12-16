use std::{io, path::PathBuf, time::SystemTimeError};

#[derive(Debug)]
pub enum StoreError {
    Io(io::Error),
    Json(serde_json::Error),
    InvalidPath(PathBuf),
    Clock(SystemTimeError),
}

impl std::fmt::Display for StoreError {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Io(error) => write!(formatter, "calendar store I/O error: {error}"),
            Self::Json(error) => write!(formatter, "calendar store JSON error: {error}"),
            Self::Clock(err) => write!(formatter, "System time error {err}"),
            Self::InvalidPath(path) => {
                write!(
                    formatter,
                    "calendar path is outside app data: {}",
                    path.display()
                )
            }
        }
    }
}

impl std::error::Error for StoreError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::Io(error) => Some(error),
            Self::Json(error) => Some(error),
            Self::Clock(error) => Some(error),
            Self::InvalidPath(_) => None,
        }
    }
}
