use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::SystemTime;

use crate::file_name::safe_filename;
use crate::model::CalendarType;
use crate::store::StoreError;

const STORE_FILE_NAME: &str = "calendars.json";
const STORE_ICS_FILE_MANAGE_DIR_NAME: &str = "calendars";

#[derive(Debug, Clone)]
pub(crate) struct CalendarStore {
    data_path_root: PathBuf,
}

impl CalendarStore {
    pub fn new(data_path_root: impl Into<PathBuf>) -> Self {
        Self {
            data_path_root: data_path_root.into(),
        }
    }

    fn store_file_path(&self) -> PathBuf {
        self.data_path_root.join(STORE_FILE_NAME)
    }

    pub fn reset(&self) -> Result<(), StoreError> {
        fs::remove_file(self.store_file_path()).map_err(StoreError::Io)?;
        fs::remove_dir_all(self.data_path_root.join(STORE_ICS_FILE_MANAGE_DIR_NAME))
            .map_err(StoreError::Io)?;
        Ok(())
    }

    pub fn read(&self) -> Result<Vec<CalendarType>, StoreError> {
        let path = self.store_file_path();
        let raw = match fs::read_to_string(&path) {
            Ok(raw) => raw,
            Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(error) => return Err(StoreError::Io(error)),
        };
        if raw.trim().is_empty() {
            return Ok(Vec::new());
        }
        serde_json::from_str(&raw).map_err(StoreError::Json)
    }

    pub fn write(&self, calendars: &[CalendarType]) -> Result<(), StoreError> {
        fs::create_dir_all(&self.data_path_root).map_err(StoreError::Io)?;
        let path = self.store_file_path();
        let temporary_path = path.with_extension("json.tmp");
        let json = serde_json::to_vec_pretty(calendars).map_err(StoreError::Json)?;
        fs::write(&temporary_path, json).map_err(StoreError::Io)?;
        fs::rename(&temporary_path, &path).map_err(StoreError::Io)
    }

    pub fn save(&self, calendar: &CalendarType) -> Result<(), StoreError> {
        let mut calendars = self.read()?;
        calendars.push(calendar.clone());
        self.write(&calendars)?;
        Ok(())
    }

    pub fn update(
        &self,
        id: &str,
        calendar: &CalendarType,
    ) -> Result<Vec<CalendarType>, StoreError> {
        let mut calendars = self.read()?;
        for cal in calendars.iter_mut() {
            if cal.id().eq(id) {
                *cal = calendar.clone();
                *cal.updated_mut() = Self::get_current_timestamp()?;
                break;
            }
        }
        self.write(&calendars)?;
        Ok(calendars)
    }

    pub fn sync(
        &self,
        id: &str,
        path: String,
        etag: Option<String>,
        hash: Option<String>,
    ) -> Result<(), StoreError> {
        let mut calendar_list = self.read()?;
        let calendar = calendar_list.iter_mut().find_map(|c| match c {
            CalendarType::Url(u) if u.id.eq(id) => Some(u),
            _ => None,
        });
        if let Some(u) = calendar {
            let now = Self::get_current_timestamp()?;
            u.path = path;
            u.etag = etag;
            u.hash = hash;
            u.updated = now;
            u.last_sync = now;
        };
        self.write(&calendar_list)?;
        Ok(())
    }

    pub fn remove_calendar(&self, id: &str) -> Result<(), StoreError> {
        let calendars: Vec<_> = self
            .read()?
            .into_iter()
            .filter(|calendar| calendar.id() != id)
            .collect();
        self.write(&calendars)?;
        Ok(())
    }

    pub fn save_ics(&self, file_name: &str, contents: &[u8]) -> Result<String, StoreError> {
        let path = managed_ics_path(&self.data_path_root, file_name);
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).map_err(StoreError::Io)?;
        }
        fs::write(&path, contents).map_err(StoreError::Io)?;
        Ok(path.to_string_lossy().into_owned())
    }

    pub fn read_ics(&self, path: &str) -> Result<Vec<u8>, StoreError> {
        let root = self.data_path_root.canonicalize().map_err(StoreError::Io)?;
        let target = PathBuf::from(path).canonicalize().map_err(StoreError::Io)?;
        if !target.starts_with(&root) {
            return Err(StoreError::InvalidPath(target));
        }
        fs::read(target).map_err(StoreError::Io)
    }

    pub fn remove_ics(&self, file_name: &str) -> Result<(), StoreError> {
        let path = managed_ics_path(&self.data_path_root, file_name);
        if fs::exists(path.clone()).map_err(StoreError::Io)? {
            fs::remove_file(path).map_err(StoreError::Io)?;
        }
        Ok(())
    }

    fn get_current_timestamp() -> Result<i64, StoreError> {
        Ok(SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .map_err(StoreError::Clock)?
            .as_millis() as i64)
    }
}

pub fn managed_ics_path(root: &Path, name: &str) -> PathBuf {
    root.join(STORE_ICS_FILE_MANAGE_DIR_NAME)
        .join(safe_filename(name))
}

#[cfg(test)]
mod tests {
    use crate::model::{CalendarType, FileCalendarStoreType, UrlCalendarStoreType};

    use super::*;

    use tempfile::tempdir;
    use uuid::Uuid;

    fn file_calendar(name: &str, created: i64) -> CalendarType {
        CalendarType::File(FileCalendarStoreType {
            id: Uuid::now_v7().to_string(),
            name: name.to_owned(),
            path: format!("/calendar/{name}.ics"),
            created,
            updated: created,
        })
    }

    fn url_calendar(name: &str, created: i64) -> CalendarType {
        CalendarType::Url(UrlCalendarStoreType {
            id: Uuid::now_v7().to_string(),
            name: name.to_owned(),
            path: format!("/calendar/{name}.ics"),
            url: format!("https://example.com/{name}.ics"),
            etag: None,
            hash: None,
            created,
            updated: created,
            last_sync: created,
        })
    }

    #[test]
    fn first_read_is_empty_and_does_not_require_a_file() {
        let directory = tempdir().unwrap();
        let store = CalendarStore::new(directory.path());
        assert!(store.read().unwrap().is_empty());
        assert!(!store.store_file_path().exists());
    }

    #[test]
    fn saves_and_reads_both_calendar_variants() {
        let directory = tempdir().unwrap();
        let store = CalendarStore::new(directory.path());
        let file = file_calendar("file", 1);
        let url = url_calendar("url", 2);
        store.save(&file).unwrap();
        store.save(&url).unwrap();
        let calendars = store.read().unwrap();
        assert_eq!(calendars, vec![file, url]);
        assert_eq!(store.read().unwrap(), calendars);
    }

    #[test]
    fn removes_a_calendar_by_id() {
        let directory = tempdir().unwrap();
        let store = CalendarStore::new(directory.path());
        let keep = file_calendar("keep", 1);
        let remove = url_calendar("remove", 2);
        store.save(&keep).unwrap();
        store.save(&remove).unwrap();
        store.remove_calendar(remove.id()).unwrap();
        let removed = store.read().unwrap();
        assert_eq!(removed, vec![keep]);
    }

    #[test]
    fn empty_file_is_treated_as_an_empty_store() {
        let directory = tempdir().unwrap();
        let store = CalendarStore::new(directory.path());
        std::fs::write(store.store_file_path(), "").unwrap();
        assert!(store.read().unwrap().is_empty());
    }

    #[test]
    fn saves_ics_contents_under_the_managed_directory() {
        let directory = tempdir().unwrap();
        let store = CalendarStore::new(directory.path());
        let path = store.save_ics("sample", b"BEGIN:VCALENDAR").unwrap();
        assert!(path.ends_with("calendars/sample.ics") || path.ends_with("calendars\\sample.ics"));
        assert_eq!(std::fs::read(path).unwrap(), b"BEGIN:VCALENDAR");
    }
}
