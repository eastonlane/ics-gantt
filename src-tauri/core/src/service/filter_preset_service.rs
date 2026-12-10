use std::path::{Path, PathBuf};

use crate::{model::EventFilterPreset, service::ServiceError, store::EventFilterPresetStore};

#[derive(Debug, Clone)]
pub struct EventFilterPresetService {
    store: EventFilterPresetStore,
}

impl EventFilterPresetService {
    fn new(data_path_root: impl Into<PathBuf>) -> Self {
        Self {
            store: EventFilterPresetStore::new(data_path_root),
        }
    }

    pub fn from_app_data_root(path: &Path) -> Self {
        Self::new(path)
    }

    pub fn reset(&self) -> Result<(), ServiceError> {
        self.store.reset().map_err(ServiceError::Store)
    }

    pub fn read(&self) -> Result<Vec<EventFilterPreset>, ServiceError> {
        self.store.read().map_err(ServiceError::Store)
    }

    pub fn add(
        &self,
        mut preset: EventFilterPreset,
    ) -> Result<Vec<EventFilterPreset>, ServiceError> {
        preset.ensure_id();
        Ok(self.store.add(preset).map_err(ServiceError::Store)?)
    }

    pub fn update(
        &self,
        id: String,
        mut updated: EventFilterPreset,
    ) -> Result<Vec<EventFilterPreset>, ServiceError> {
        let list = self.store.read().map_err(ServiceError::Store)?;
        let preset = list.iter().find(|p| p.id.eq(&id));
        if let Some(stored) = preset {
            // Fields cannot be updated
            updated.id = stored.id.clone();
            updated.created = stored.created;
            return self.store.update(&id, updated).map_err(ServiceError::Store);
        }
        Ok(list)
    }

    pub fn remove(&self, id: String) -> Result<Vec<EventFilterPreset>, ServiceError> {
        return self.store.remove(id).map_err(ServiceError::Store);
    }
}
