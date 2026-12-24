use std::path::{Path, PathBuf};

use icalendar::Calendar;

use crate::api;
use crate::model::{
    CacheStatus, CalendarContent, CalendarContentTrackingInfo, CalendarType, IcsEvent,
};
use crate::service::ServiceError;
use crate::service::error::BusinessErrorCode;
use crate::store::CalendarStore;

#[derive(Debug, Clone)]
pub struct CalendarService {
    store: CalendarStore,
}

impl CalendarService {
    fn new(data_directory: impl Into<PathBuf>) -> Self {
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

    pub fn list_calendars(&self) -> Result<Vec<CalendarType>, ServiceError> {
        self.store.read().map_err(ServiceError::Store)
    }

    pub async fn add_calendar(
        &self,
        mut calendar: CalendarType,
        content: Option<Vec<u8>>,
    ) -> Result<(), ServiceError> {
        calendar.init().map_err(ServiceError::Clock)?;
        match calendar {
            CalendarType::File(ref mut f) => {
                let Some(calendar_content) = content else {
                    return Err(ServiceError::BusinessError {
                        code: BusinessErrorCode::InvalidParamter,
                        msg: Some("no paramter `file`".into()),
                    });
                };
                let _: Calendar = String::from_utf8(calendar_content.clone())
                    .map_err(|_| ServiceError::BusinessError {
                        code: BusinessErrorCode::InvalidICS,
                        msg: Some("fail when decoding in UTF-8".into()),
                    })?
                    .parse()
                    .map_err(|_| ServiceError::BusinessError {
                        code: BusinessErrorCode::InvalidICS,
                        msg: Some("fail during parsing ICS file".into()),
                    })?;
                f.path = self
                    .store
                    .save_ics(&f.id, &calendar_content)
                    .map_err(ServiceError::Store)?;
            }
            CalendarType::Url(ref mut u) => {
                let tracking_info =
                    Self::get_calendar_with_tracking_info(&u.url, None, None).await?;
                u.etag = tracking_info.etag;
                u.hash = tracking_info.hash;
                u.path = self
                    .store
                    .save_ics(&u.id, tracking_info.body.as_bytes())
                    .map_err(ServiceError::Store)?;
            }
        }
        self.store.save(&calendar).map_err(ServiceError::Store)
    }

    pub async fn request_sync_calendar(
        &self,
        calendar_id: &str,
    ) -> Result<Vec<CalendarType>, ServiceError> {
        self.sync_calendar(calendar_id).await?;
        self.store.read().map_err(ServiceError::Store)
    }

    pub fn update_calendar(&self, id: &str, update: &CalendarType) -> Result<(), ServiceError> {
        let mut calendar_list = self.store.read().map_err(ServiceError::Store)?;
        if let Some(calendar) = calendar_list.iter_mut().find(|x| x.id().eq(id)) {
            // Fileds support updating
            *calendar.name_mut() = update.name().into();
            self.store
                .update(id, &calendar)
                .map_err(ServiceError::Store)?;
        }
        Ok(())
    }

    pub fn remove_calendar(&self, id: &str) -> Result<(), ServiceError> {
        self.store.remove_ics(id).map_err(ServiceError::Store)?;
        self.store.remove_calendar(id).map_err(ServiceError::Store)
    }

    pub fn save_ics(&self, id: &str, contents: &[u8]) -> Result<String, ServiceError> {
        self.store
            .save_ics(id, contents)
            .map_err(ServiceError::Store)
    }

    pub fn read_calendar_content(
        &self,
        calendar_id: &str,
    ) -> Result<CalendarContent, ServiceError> {
        let calendar_list = self.store.read().map_err(ServiceError::Store)?;
        let calendar = calendar_list.iter().find(|c| c.id().eq(calendar_id));

        if let Some(c) = calendar {
            let content = self.store.read_ics(c.path()).map_err(ServiceError::Store)?;
            return Ok(CalendarContent::from_calnedar(c, content));
        }
        Err(ServiceError::BusinessError {
            code: BusinessErrorCode::NotFound,
            msg: None,
        })
    }

    pub fn remove_ics(&self, file_name: &str) -> Result<(), ServiceError> {
        self.store
            .remove_ics(file_name)
            .map_err(ServiceError::Store)
    }

    async fn sync_calendar(&self, calendar_id: &str) -> Result<(), ServiceError> {
        let calendar_list = self.store.read().map_err(ServiceError::Store)?;
        let Some(calendar) = calendar_list.iter().find(|c| c.id().eq(calendar_id)) else {
            return Err(ServiceError::BusinessError {
                code: BusinessErrorCode::NotFound,
                msg: None,
            });
        };
        let CalendarType::Url(calendar) = calendar else {
            return Err(ServiceError::BusinessError {
                code: BusinessErrorCode::NotFound,
                msg: None,
            });
        };

        let tracking_info = Self::get_calendar_with_tracking_info(
            &calendar.url,
            calendar.etag.as_deref(),
            calendar.hash.as_deref(),
        )
        .await?;

        if matches!(tracking_info.cache_status, CacheStatus::NotModify) {
            return Ok(());
        }

        let path = self
            .store
            .save_ics(&calendar.id, tracking_info.body.as_bytes())
            .map_err(ServiceError::Store)?;
        self.store
            .sync(calendar_id, path, tracking_info.etag, tracking_info.hash)
            .map_err(ServiceError::Store)?;

        Ok(())
    }

    async fn get_calendar_with_tracking_info(
        url: &str,
        etag: Option<&str>,
        hash: Option<&str>,
    ) -> Result<CalendarContentTrackingInfo, ServiceError> {
        let is_ics_content = api::is_content_type_ics(url)
            .await
            .map_err(ServiceError::from)?;
        if !is_ics_content {
            return Err(ServiceError::BusinessError {
                code: BusinessErrorCode::InvalidURL,
                msg: Some("IMIE type mismatches".into()),
            });
        }

        let mut content_tracking_info = api::get_ics_from_url(url, etag)
            .await
            .map_err(ServiceError::from)?;

        if matches!(content_tracking_info.cache_status, CacheStatus::NotModify) {
            return Ok(content_tracking_info);
        }

        if content_tracking_info.etag.is_none() {
            let calendar: Calendar =
                content_tracking_info
                    .body
                    .parse()
                    .map_err(|_| ServiceError::BusinessError {
                        code: BusinessErrorCode::InvalidICS,
                        msg: Some("fail during parsing ICS file".into()),
                    })?;
            let events = IcsEvent::from_ics_calendar(&calendar);
            let json = serde_json::to_vec(&events).map_err(ServiceError::Json)?;
            let content_hash = format!("{:02X}", crate::hash::fnv1a_64(&json));
            let content_changed =
                matches!(hash, Some(previous_hash) if previous_hash.eq(&content_hash));
            content_tracking_info.cache_status = if content_changed {
                CacheStatus::NotModify
            } else {
                CacheStatus::Updated
            };
            content_tracking_info.hash = Some(content_hash);
        }

        Ok(content_tracking_info)
    }
}

#[cfg(test)]
mod tests {
    use std::assert_matches;

    use chrono::{DateTime, Duration, NaiveDate, Utc};
    use rand::Rng;

    use crate::hash;

    use super::*;
    use crate::model::{FileCalendarStoreType, UrlCalendarStoreType};
    use httpmock::MockServer;
    use httpmock::prelude::Method;
    use icalendar::{CalendarDateTime, Component, DatePerhapsTime, Event, EventLike};
    use reqwest::header;

    #[tokio::test]
    async fn test_add_url_calendar_success() {
        const MOCK_URL: &str = "/mock_file.ics";
        let temp_dir = tempfile::tempdir().unwrap();
        let data_dir = temp_dir.path();
        let store = CalendarStore::new(data_dir);
        let svc = CalendarService::new(data_dir);
        let (calendar_content, _) = generate_ics_calendar();
        let server = MockServer::start();
        let mock_preflight = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.status(200)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar");
        });
        let mock_content = server.mock(|when, then| {
            when.method(Method::GET).path(MOCK_URL);
            then.status(200)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar")
                .body(calendar_content.clone());
        });
        let calendar = CalendarType::Url(UrlCalendarStoreType {
            id: "test-id".into(),
            name: "test-name".into(),
            path: "".into(),
            url: server.url(MOCK_URL),
            etag: None,
            hash: None,
            created: 0,
            updated: 0,
            last_sync: 0,
        });

        let result = svc
            .add_calendar(calendar, Some(calendar_content.clone()))
            .await;

        mock_preflight.assert_calls(1);
        mock_content.assert_calls(1);
        assert!(result.is_ok());
        let stored_calendar = store.read().unwrap();
        let stored_calendar = stored_calendar.first().unwrap();
        let stored_content = store.read_ics(&stored_calendar.path()).unwrap();
        assert_eq!(&stored_content, &calendar_content);
    }

    #[tokio::test]
    async fn test_add_file_calendar_success() {
        let temp_dir = tempfile::tempdir().unwrap();
        let data_dir = temp_dir.path();
        let store = CalendarStore::new(data_dir);
        let svc = CalendarService::new(data_dir);
        let (calendar_content, _) = generate_ics_calendar();
        let calendar = CalendarType::File(FileCalendarStoreType {
            id: "test-id".into(),
            name: "test-name".into(),
            path: "".into(),
            created: 0,
            updated: 0,
        });

        let result = svc
            .add_calendar(calendar, Some(calendar_content.clone()))
            .await;

        assert!(result.is_ok());
        let stored_calendar = store.read().unwrap();
        let stored_calendar = stored_calendar.first().unwrap();
        let stored_content = store.read_ics(&stored_calendar.path()).unwrap();
        assert_eq!(&stored_content, &calendar_content);
    }

    #[tokio::test]
    async fn test_add_file_calendar_without_content_error() {
        let temp_dir = tempfile::tempdir().unwrap();
        let data_dir = temp_dir.path();
        let svc = CalendarService::new(data_dir);
        let calendar = CalendarType::File(FileCalendarStoreType {
            id: "test-id".into(),
            name: "test-name".into(),
            path: "".into(),
            created: 0,
            updated: 0,
        });

        let result = svc.add_calendar(calendar, None).await;

        assert!(result.is_err());
        let err = result.unwrap_err();
        assert_matches!(err, ServiceError::BusinessError { code, msg: _ } if matches!(code, BusinessErrorCode::InvalidParamter))
    }

    #[tokio::test]
    async fn test_add_file_calendar_with_invalid_ics_content_error() {
        let temp_dir = tempfile::tempdir().unwrap();
        let data_dir = temp_dir.path();
        let svc = CalendarService::new(data_dir);
        let calendar = CalendarType::File(FileCalendarStoreType {
            id: "test-id".into(),
            name: "test-name".into(),
            path: "".into(),
            created: 0,
            updated: 0,
        });

        let result = svc
            .add_calendar(calendar, Some("invalid-ics-content".into()))
            .await;

        assert!(result.is_err());
        let err = result.unwrap_err();
        assert_matches!(err, ServiceError::BusinessError { code, msg: _ } if matches!(code, BusinessErrorCode::InvalidICS))
    }

    #[test]
    fn test_update_calendar_only_udpate_name() {
        let temp_dir = tempfile::tempdir().unwrap();
        let data_dir = temp_dir.path();
        let svc = CalendarService::new(data_dir);
        let store = CalendarStore::new(data_dir);
        const TEST_ID: &str = "test-id";
        let calendar = CalendarType::Url(UrlCalendarStoreType {
            id: TEST_ID.into(),
            name: "test-name".into(),
            path: "test-path".into(),
            url: "test-url".into(),
            etag: None,
            hash: None,
            created: 0,
            updated: 0,
            last_sync: 0,
        });
        store.save(&calendar).unwrap();
        let update_dto = CalendarType::Url(UrlCalendarStoreType {
            id: TEST_ID.into(),
            name: "test-name-dummy".into(),
            path: "test-path-dummy".into(),
            url: "test-url-dummy".into(),
            etag: None,
            hash: None,
            created: 0,
            updated: 0,
            last_sync: 0,
        });

        svc.update_calendar(TEST_ID, &update_dto).unwrap();

        let stored = store.read().unwrap();
        let target_calendar = stored.iter().find(|c| c.id().eq(TEST_ID)).unwrap();
        assert_eq!(target_calendar.name(), update_dto.name());
        assert_ne!(target_calendar.path(), update_dto.path());
    }

    #[tokio::test]
    async fn get_calendar_with_tracking_info_not_ics_content() {
        const MOCK_URL: &str = "/mock_file.ics";
        const MOCK_ETAG: &str = "mock_etag";
        const MOCK_CONTENT: &str = "mock_content";
        let server = MockServer::start();
        let mock_preflight = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.status(200)
                .header(header::CONTENT_TYPE.to_string(), "text/plain");
        });
        let mock_content = server.mock(|when, then| {
            when.method(Method::GET).path(MOCK_URL);
            then.status(200)
                .body(MOCK_CONTENT)
                .header(header::CONTENT_TYPE.to_string(), "text/plain")
                .header(header::ETAG.as_str(), MOCK_ETAG);
        });

        let res =
            CalendarService::get_calendar_with_tracking_info(&server.url(MOCK_URL), None, None)
                .await;

        mock_preflight.assert_calls(1);
        mock_content.assert_calls(0);
        assert_matches!(res, Err(_));
        let err = res.unwrap_err();
        assert_matches!(err, ServiceError::BusinessError { code, msg: _ } if matches!(code, BusinessErrorCode::InvalidURL))
    }

    #[tokio::test]
    async fn get_calendar_with_tracking_info_etag_supported() {
        const MOCK_URL: &str = "/mock_file.ics";
        const MOCK_ETAG: &str = "mock_etag";
        const MOCK_CONTENT: &str = "mock_content";
        let server = MockServer::start();
        let mock_preflight = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.status(200)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar")
                .header(header::ACCESS_CONTROL_ALLOW_HEADERS.to_string(), "*");
        });
        let mock_content = server.mock(|when, then| {
            when.method(Method::GET).path(MOCK_URL);
            then.status(200)
                .body(MOCK_CONTENT)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar")
                .header(header::ETAG.as_str(), MOCK_ETAG);
        });

        let res =
            CalendarService::get_calendar_with_tracking_info(&server.url(MOCK_URL), None, None)
                .await;

        mock_preflight.assert_calls(1);
        mock_content.assert_calls(1);
        assert!(res.is_ok());
        let tracking_info = res.unwrap();
        assert_eq!(MOCK_CONTENT, tracking_info.body);
        assert!(tracking_info.etag.is_some());
        assert_eq!(MOCK_ETAG, tracking_info.etag.unwrap());
        assert!(tracking_info.hash.is_none());
    }

    #[tokio::test]
    async fn get_calendar_with_tracking_info_etag_not_supported() {
        const MOCK_URL: &str = "/mock_file.ics";
        const MOCK_ETAG: &str = "mock_etag";
        let (calendar_content, events) = generate_ics_calendar();
        let server = MockServer::start();
        let mock_preflight = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.status(200)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar");
        });
        let mock_content = server.mock(|when, then| {
            when.method(Method::GET).path(MOCK_URL);
            then.status(200)
                .body(&calendar_content)
                .header(header::CONTENT_TYPE.to_string(), "text/calendar");
        });

        let res = CalendarService::get_calendar_with_tracking_info(
            &server.url(MOCK_URL),
            Some(MOCK_ETAG),
            None,
        )
        .await;

        mock_preflight.assert_calls(1);
        mock_content.assert_calls(1);
        assert!(res.is_ok());
        let tracking_info = res.unwrap();
        assert!(calendar_content.eq(&tracking_info.body.into_bytes()));
        assert!(tracking_info.etag.is_none());
        let event_json = serde_json::to_vec(&events).unwrap();

        let expected_hash = format!("{:02X}", hash::fnv1a_64(&event_json));
        assert!(tracking_info.hash.is_some());
        let hash = tracking_info.hash.unwrap();
        assert_eq!(hash, expected_hash);
    }

    fn generate_ics_calendar() -> (Vec<u8>, Vec<IcsEvent>) {
        let mut rand = rand::thread_rng();
        let mock_start = random_utc(&mut rand);
        let mock_end = random_utc(&mut rand);
        let events = vec![
            IcsEvent {
                uid: "mock-uid-1".into(),
                summary: Some("mock-summary".into()),
                start: IcsEvent::convert_calendar_datetime(mock_start.clone()),
                end: IcsEvent::convert_calendar_datetime(mock_end.clone()),
                description: Some("mock-description".into()),
                categories: Some(vec!["mock-categories".into()]),
            },
            IcsEvent {
                uid: "mock-uid-2".into(),
                summary: None,
                start: IcsEvent::convert_calendar_datetime(mock_start.clone()),
                end: IcsEvent::convert_calendar_datetime(mock_end.clone()),
                description: None,
                categories: None,
            },
        ];
        let mut ics_calendar = Calendar::new();
        ics_calendar.name("mock-calendar");
        for event in &events {
            let mut ics_event = Event::new();
            ics_event.uid(&event.uid);
            ics_event.starts(mock_start.clone());
            ics_event.ends(mock_end.clone());
            if let Some(summary) = event.summary.clone() {
                ics_event.summary(&summary);
            }
            if let Some(description) = event.description.clone() {
                ics_event.description(description.as_str());
            }
            if let Some(categories) = event.categories.clone() {
                ics_event.categories(categories);
            }
            ics_calendar.push(ics_event);
        }
        (ics_calendar.to_string().into_bytes(), events)
    }

    fn random_utc<R: Rng>(rng: &mut R) -> DatePerhapsTime {
        let nd =
            NaiveDate::from_ymd_opt(1970, 1, 1).unwrap() + Duration::days(rng.gen_range(0..36525));
        let ndt = nd
            .and_hms_opt(
                rng.gen_range(0..24),
                rng.gen_range(0..60),
                rng.gen_range(0..60),
            )
            .unwrap();
        DatePerhapsTime::DateTime(CalendarDateTime::Utc(DateTime::from_naive_utc_and_offset(
            ndt, Utc,
        )))
    }
}
