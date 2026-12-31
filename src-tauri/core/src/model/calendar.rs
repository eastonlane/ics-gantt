use std::time::{SystemTime, SystemTimeError};

use icalendar::{Calendar, Component, DatePerhapsTime, EventLike};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
pub enum CalendarType {
    File(FileCalendarStoreType),
    Url(UrlCalendarStoreType),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileCalendarStoreType {
    pub id: String,
    pub name: String,
    pub path: String,
    pub created: i64,
    pub updated: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UrlCalendarStoreType {
    pub id: String,
    pub name: String,
    pub path: String,
    pub url: String,
    pub etag: Option<String>,
    pub hash: Option<String>,
    pub created: i64,
    pub updated: i64,
    pub last_sync: i64,
    pub last_modified: i64,
}

impl CalendarType {
    fn new_id() -> String {
        Uuid::now_v7().to_string()
    }

    pub fn ensure_id(&mut self) {
        if self.id().is_empty() {
            *self.id_mut() = Self::new_id();
        }
    }

    pub fn id(&self) -> &str {
        match self {
            Self::File(calendar) => &calendar.id,
            Self::Url(calendar) => &calendar.id,
        }
    }

    fn id_mut(&mut self) -> &mut String {
        match self {
            Self::File(f) => &mut f.id,
            Self::Url(u) => &mut u.id,
        }
    }

    pub fn name(&self) -> &str {
        match self {
            Self::File(calendar) => &calendar.name,
            Self::Url(calendar) => &calendar.name,
        }
    }

    pub fn name_mut(&mut self) -> &mut String {
        match self {
            Self::File(calendar) => &mut calendar.name,
            Self::Url(calendar) => &mut calendar.name,
        }
    }

    pub fn created_mut(&mut self) -> &mut i64 {
        match self {
            Self::File(f) => &mut f.created,
            Self::Url(u) => &mut u.created,
        }
    }

    pub fn updated_mut(&mut self) -> &mut i64 {
        match self {
            Self::File(f) => &mut f.updated,
            Self::Url(u) => &mut u.updated,
        }
    }

    pub fn init(&mut self) -> Result<(), SystemTimeError> {
        let now = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)?
            .as_millis() as i64;
        self.ensure_id();
        *self.created_mut() = now;
        *self.updated_mut() = now;
        Ok(())
    }

    pub fn path(&self) -> &str {
        match self {
            Self::File(f) => &f.path,
            Self::Url(u) => &u.path,
        }
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CalendarContent {
    pub calendar_id: String,
    pub etag: Option<String>,
    pub hash: Option<String>,
    pub created: i64,
    pub updated: i64,
    pub last_sync: Option<i64>,
    pub content: Vec<u8>,
}

impl CalendarContent {
    pub fn from_calnedar(cal: &CalendarType, content: Vec<u8>) -> CalendarContent {
        match cal {
            CalendarType::File(f) => CalendarContent {
                calendar_id: f.id.clone(),
                etag: None,
                hash: None,
                content,
                created: f.created,
                updated: f.updated,
                last_sync: None,
            },
            CalendarType::Url(u) => CalendarContent {
                calendar_id: u.id.clone(),
                etag: u.etag.clone(),
                hash: u.hash.clone(),
                content,
                created: u.created,
                updated: u.updated,
                last_sync: Some(u.last_sync),
            },
        }
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IcsEvent {
    pub uid: String,
    pub summary: Option<String>,
    pub start: String,
    pub end: String,
    pub description: Option<String>,
    pub categories: Option<Vec<String>>,
}

impl IcsEvent {
    pub fn from_ics_calendar(calendar: &Calendar) -> Vec<IcsEvent> {
        calendar
            .events()
            .map(|ev| IcsEvent {
                uid: ev.get_uid().unwrap_or_default().to_string(),
                summary: ev.get_summary().map(|s| s.to_string()),
                start: ev
                    .get_start()
                    .map(Self::convert_calendar_datetime)
                    .unwrap_or("".into()),
                end: ev
                    .get_end()
                    .map(Self::convert_calendar_datetime)
                    .unwrap_or("".into()),
                categories: ev.get_categories(),
                description: ev.get_description().map(|s| s.to_string()),
            })
            .collect()
    }

    pub fn convert_calendar_datetime(t: DatePerhapsTime) -> String {
        match t {
            icalendar::DatePerhapsTime::DateTime(dt) => match dt {
                icalendar::CalendarDateTime::Floating(dt) => dt.to_string(),
                icalendar::CalendarDateTime::Utc(dt) => dt.to_string(),
                icalendar::CalendarDateTime::WithTimezone { date_time, tzid } => {
                    format!("{}-{}", date_time.to_string(), tzid)
                }
            },
            icalendar::DatePerhapsTime::Date(date) => date.to_string(),
        }
    }
}

#[cfg(test)]
mod tests {
    use std::time::SystemTime;

    use super::*;

    fn get_current_timestamp() -> i64 {
        SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap()
            .as_millis() as i64
    }

    #[allow(dead_code)]
    fn exhaustive(s: &CalendarType) {
        match s {
            CalendarType::File(_) => {
                set_uuid_file_calendar();
                no_update_id_file_calendar();
            }
            CalendarType::Url(_) => {
                set_uuid_url_calendar();
                no_update_id_url_calendar();
            }
        }
    }

    #[test]
    pub fn set_uuid_file_calendar() {
        let now = get_current_timestamp();
        let mut calendar = CalendarType::File(FileCalendarStoreType {
            id: String::from(""),
            name: String::from("test"),
            path: String::from("test"),
            created: now,
            updated: now,
        });

        calendar.ensure_id();

        assert_ne!(String::from(""), calendar.id())
    }
    #[test]
    pub fn set_uuid_url_calendar() {
        let now = get_current_timestamp();
        let mut calendar = CalendarType::Url(UrlCalendarStoreType {
            id: String::from(""),
            name: String::from("test"),
            path: String::from("test"),
            url: String::from("test"),
            etag: Some(String::from("test-etag")),
            hash: Some(String::from("test-hash")),
            created: now,
            updated: now,
            last_sync: now,
            last_modified: now,
        });

        calendar.ensure_id();

        assert_ne!(String::from(""), calendar.id())
    }

    #[test]
    pub fn no_update_id_file_calendar() {
        let id = "id";
        let now = get_current_timestamp();
        let mut calendar = CalendarType::File(FileCalendarStoreType {
            id: String::from(id),
            name: String::from("test"),
            path: String::from("test"),
            created: now,
            updated: now,
        });

        calendar.ensure_id();

        assert_eq!(id, calendar.id())
    }
    #[test]
    pub fn no_update_id_url_calendar() {
        let id = "id";
        let now = get_current_timestamp();
        let mut calendar = CalendarType::Url(UrlCalendarStoreType {
            id: String::from(id),
            name: String::from("test"),
            path: String::from("test"),
            url: String::from("test"),
            etag: Some(String::from("test-etag")),
            hash: Some(String::from("test-hash")),
            created: now,
            updated: now,
            last_sync: now,
            last_modified: now,
        });

        calendar.ensure_id();

        assert_eq!(id, calendar.id())
    }
}
