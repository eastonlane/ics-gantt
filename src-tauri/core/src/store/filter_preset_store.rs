use std::{fs, io, path::PathBuf, time::SystemTime};

use crate::{model::EventFilterPreset, store::StoreError};

const STORE_FILE_NAME: &str = "filter_preset.json";

#[derive(Debug, Clone)]
pub(crate) struct EventFilterPresetStore {
    data_path_root: PathBuf,
}

impl EventFilterPresetStore {
    pub fn new(data_path_root: impl Into<PathBuf>) -> Self {
        Self {
            data_path_root: data_path_root.into(),
        }
    }

    fn store_file_path(&self) -> PathBuf {
        self.data_path_root.join(STORE_FILE_NAME)
    }

    pub fn read(&self) -> Result<Vec<EventFilterPreset>, StoreError> {
        let path = self.store_file_path();
        let raw = match fs::read_to_string(path) {
            Ok(raw) => raw,
            Err(err) if err.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
            Err(err) => return Err(StoreError::Io(err)),
        };
        if raw.trim().is_empty() {
            return Ok(Vec::new());
        }
        serde_json::from_str(&raw).map_err(StoreError::Json)
    }

    pub fn reset(&self) -> Result<(), StoreError> {
        let path = self.store_file_path();
        fs::remove_file(path).map_err(StoreError::Io)
    }

    pub fn write(&self, list: &[EventFilterPreset]) -> Result<(), StoreError> {
        fs::create_dir_all(&self.data_path_root).map_err(StoreError::Io)?;
        let path = self.store_file_path();
        let temporary_path = path.with_added_extension("temp");
        let json = serde_json::to_vec_pretty(&list).map_err(StoreError::Json)?;
        fs::write(&temporary_path, json).map_err(StoreError::Io)?;
        fs::rename(&temporary_path, path).map_err(StoreError::Io)
    }

    pub fn add(&self, preset: EventFilterPreset) -> Result<(), StoreError> {
        let mut preset_list = self.read()?;
        preset_list.push(preset.clone());
        self.write(&preset_list)?;
        Ok(())
    }

    pub fn update(&self, id: &String, updated: EventFilterPreset) -> Result<(), StoreError> {
        let mut preset_list = self.read()?;
        for preset in preset_list.iter_mut() {
            if preset.id.eq(id) {
                *preset = updated.clone();
                preset.updated = SystemTime::now()
                    .duration_since(SystemTime::UNIX_EPOCH)
                    .map_err(StoreError::Clock)?
                    .as_millis() as i64
            }
        }
        self.write(&preset_list)?;
        Ok(())
    }

    pub fn remove(&self, id: String) -> Result<(), StoreError> {
        let preset_list: Vec<_> = self
            .read()?
            .into_iter()
            .filter(|preset| preset.id != id)
            .collect();
        self.write(&preset_list)?;
        Ok(())
    }
}
