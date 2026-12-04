use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use crate::api;
use crate::model::CalendarType;
use crate::service::ServiceError;
use crate::store::CalendarStore;

#[derive(Debug, Clone)]
pub struct CalendarService {
    store: CalendarStore,
}

impl CalendarService {
    pub fn new(data_directory: impl Into<PathBuf>) -> Self {
        Self {
            store: CalendarStore::new(data_directory),
        }
    }

    pub fn from_app_data_root(app_data_dir: &Path) -> Self {
        Self::new(app_data_dir)
    }

    pub fn reset(&self) -> Result<(), ServiceError> {
        self.store.reset().map_err(ServiceError::Store)
    }

    pub fn calendars(&self) -> Result<Vec<CalendarType>, ServiceError> {
        self.store.read().map_err(ServiceError::Store)
    }

    pub async fn add_calendar(
        &self,
        calendar: CalendarType,
    ) -> Result<Vec<CalendarType>, ServiceError> {
        let current_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(ServiceError::Clock)?
            .as_millis() as i64;
        let mut calendar = CalendarType::ensure_id(calendar);
        *calendar.created_mut() = current_time;
        let calendar = match calendar {
            CalendarType::Url(mut url_calendar) => {
                let contents = api::get_ics_from_url(&url_calendar.url)
                    .await
                    .map_err(ServiceError::API)?;
                let path = self
                    .store
                    .save_ics(&url_calendar.id, contents.as_bytes())
                    .map_err(ServiceError::Store)?;
                url_calendar.path = path.clone();
                url_calendar.last_sync = current_time;
                CalendarType::Url(url_calendar)
            }
            _ => calendar,
        };
        self.store.save(&calendar).map_err(ServiceError::Store)
    }

    pub async fn sync_calendar(&self, id: String) -> Result<Vec<u8>, ServiceError> {
        let mut calendars = self.store.read().map_err(ServiceError::Store)?;
        let calendar = calendars
            .iter_mut()
            .find(|calendar| calendar.id() == id)
            .ok_or(ServiceError::NotFound)?;

        let CalendarType::Url(url_calendar) = calendar else {
            return Err(ServiceError::NotFound);
        };

        let contents = api::get_ics_from_url(&url_calendar.url)
            .await
            .map_err(ServiceError::API)?;
        let path = self
            .store
            .save_ics(&id, contents.as_bytes())
            .map_err(ServiceError::Store)?;

        url_calendar.path = path.clone();
        url_calendar.last_sync = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(ServiceError::Clock)?
            .as_millis() as i64;

        self.store
            .update(&id, calendar)
            .map_err(ServiceError::Store)?;

        self.read_ics(&path)
    }

    pub fn update_calendar(
        &self,
        id: &String,
        calendar: &CalendarType,
    ) -> Result<Vec<CalendarType>, ServiceError> {
        self.store
            .update(id, &calendar)
            .map_err(ServiceError::Store)
    }

    pub fn remove_calendar(&self, id: &str) -> Result<Vec<CalendarType>, ServiceError> {
        self.store.remove_ics(id).map_err(ServiceError::Store)?;
        self.store.remove_calendar(id).map_err(ServiceError::Store)
    }

    pub fn save_all(&self, calendars: &[CalendarType]) -> Result<(), ServiceError> {
        self.store.replace(calendars).map_err(ServiceError::Store)
    }

    pub fn save_ics(&self, id: &str, contents: &[u8]) -> Result<String, ServiceError> {
        self.store
            .save_ics(id, contents)
            .map_err(ServiceError::Store)
    }

    pub fn read_ics(&self, path: &str) -> Result<Vec<u8>, ServiceError> {
        self.store.read_ics(path).map_err(ServiceError::Store)
    }

    pub fn remove_ics(&self, file_name: &str) -> Result<(), ServiceError> {
        self.store
            .remove_ics(file_name)
            .map_err(ServiceError::Store)
    }
}
