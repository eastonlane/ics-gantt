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

    pub fn remove_many(&self, id_list: Vec<String>) -> Result<(), StoreError> {
        let preset_list: Vec<_> = self
            .read()?
            .into_iter()
            .filter(|preset| !id_list.contains(&preset.id))
            .collect();
        self.write(&preset_list)?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    use crate::model::EventFilterScope;

    #[test]
    fn remove_many_delelte_all_matched() {
        let temp_dir = tempfile::tempdir().unwrap();
        let store = EventFilterPresetStore::new(temp_dir.as_ref());
        let data_path = store.store_file_path();
        let new_test_preset = |id: &str| EventFilterPreset {
            id: id.into(),
            name: "test-name".into(),
            created: 0,
            updated: 0,
            scope: EventFilterScope::All,
            filters: vec![],
        };
        let stored_presets = vec![
            new_test_preset("id1"),
            new_test_preset("id2"),
            new_test_preset("id3"),
        ];
        let json = serde_json::to_string_pretty(&stored_presets).unwrap();
        fs::write(&data_path, json).unwrap();

        let calendar_to_remove_id_list = vec!["id2".into(), "id4".into()];
        store
            .remove_many(calendar_to_remove_id_list.clone())
            .unwrap();

        let expected_list: Vec<_> = stored_presets.iter().filter(|p| !p.id.eq("id2")).collect();
        let expected_json = serde_json::to_string_pretty(&expected_list).unwrap();
        let actual_json = fs::read_to_string(&data_path).unwrap();
        assert_eq!(actual_json, expected_json);
    }
}
