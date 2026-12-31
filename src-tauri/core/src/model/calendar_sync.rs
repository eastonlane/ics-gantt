use std::time::{SystemTime, SystemTimeError};

use serde::Serialize;
use uuid::Uuid;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CalendarSyncTask {
    pub id: String,
    pub calendar_id: String,
    pub created: i64,
}

impl CalendarSyncTask {
    pub fn new(calendar_id: &str) -> Result<CalendarSyncTask, SystemTimeError> {
        Ok(CalendarSyncTask {
            id: Uuid::now_v7().to_string(),
            calendar_id: calendar_id.into(),
            created: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)?
                .as_millis() as i64,
        })
    }
}
