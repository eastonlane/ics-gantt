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
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UrlCalendarStoreType {
    pub id: String,
    pub name: String,
    pub path: String,
    pub url: String,
    pub created: i64,
    pub last_sync: i64,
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

    pub fn created_mut(&mut self) -> &mut i64 {
        match self {
            Self::File(f) => &mut f.created,
            Self::Url(u) => &mut u.created,
        }
    }
}

#[cfg(test)]
mod tests {
    use std::time::SystemTime;

    use super::*;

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
        let mut calendar = CalendarType::File(FileCalendarStoreType {
            id: String::from(""),
            name: String::from("test"),
            path: String::from("test"),
            created: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
        });

        calendar.ensure_id();

        assert_ne!(String::from(""), calendar.id())
    }
    #[test]
    pub fn set_uuid_url_calendar() {
        let mut calendar = CalendarType::Url(UrlCalendarStoreType {
            id: String::from(""),
            name: String::from("test"),
            path: String::from("test"),
            url: String::from("test"),
            created: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
            last_sync: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
        });

        calendar.ensure_id();

        assert_ne!(String::from(""), calendar.id())
    }

    #[test]
    pub fn no_update_id_file_calendar() {
        let id = "id";
        let mut calendar = CalendarType::File(FileCalendarStoreType {
            id: String::from(id),
            name: String::from("test"),
            path: String::from("test"),
            created: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
        });

        calendar.ensure_id();

        assert_eq!(id, calendar.id())
    }
    #[test]
    pub fn no_update_id_url_calendar() {
        let id = "id";
        let mut calendar = CalendarType::Url(UrlCalendarStoreType {
            id: String::from(id),
            name: String::from("test"),
            path: String::from("test"),
            url: String::from("test"),
            created: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
            last_sync: SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap()
                .as_millis() as i64,
        });

        calendar.ensure_id();

        assert_eq!(id, calendar.id())
    }
}
