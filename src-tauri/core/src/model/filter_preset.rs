use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EventFilterPreset {
    pub id: String,
    pub name: String,
    pub created: i64,
    pub updated: i64,
    pub scope: EventFilterScope,
    pub filters: Vec<EventFilterMetadata>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum EventFilterScope {
    All,
    CalendarSingle(EventFilterScopeSingleCalendar),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EventFilterScopeSingleCalendar {
    pub calendar_id: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum EventFilterMetadata {
    Duration(DurationEventFilterMetadata),
    Range(RangeEventFilterMetadata),
    Recent(RecentEventFilterMetadata),
    Whitelist(WhitelistEventFilterMetadata),
    Blacklist(BlacklistEventFilterMetadata),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DurationEventFilterMetadata {
    pub scope: EventFilterScope,
    pub value: i32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RangeEventFilterMetadata {
    pub scope: EventFilterScope,
    pub start: Option<i64>,
    pub end: Option<i64>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecentEventFilterMetadata {
    pub scope: EventFilterScope,
    pub value: i32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WhitelistEventFilterMetadata {
    pub scope: EventFilterScope,
    pub value: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlacklistEventFilterMetadata {
    pub scope: EventFilterScope,
    pub value: Vec<String>,
}

impl EventFilterPreset {
    pub fn new_id() -> String {
        Uuid::now_v7().to_string()
    }

    pub fn ensure_id(&mut self) {
        if self.id.trim().is_empty() {
            self.id = Self::new_id();
        }
    }
}

#[cfg(test)]
mod tests {
    use std::time::SystemTime;

    use super::*;

    #[test]
    pub fn set_uuid() {
        let now = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap()
            .as_millis() as i64;
        let mut preset = EventFilterPreset {
            id: String::from(""),
            name: String::from("test"),
            created: now,
            updated: now,
            scope: super::EventFilterScope::All,
            filters: Vec::new(),
        };

        preset.ensure_id();

        assert_ne!("", preset.id);
    }

    #[test]
    pub fn no_update_id() {
        let id = "exist";
        let now = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap()
            .as_millis() as i64;
        let mut preset = EventFilterPreset {
            id: String::from(id),
            name: String::from("test"),
            created: now,
            updated: now,
            scope: super::EventFilterScope::All,
            filters: Vec::new(),
        };

        preset.ensure_id();

        assert_eq!(id, preset.id);
    }
}
