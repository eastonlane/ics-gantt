use std::{
    alloc::System,
    path::{Path, PathBuf},
    time::SystemTime,
};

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
        mut preset: EventFilterPreset,
    ) -> Result<Vec<EventFilterPreset>, ServiceError> {
        let list = self.store.read().map_err(ServiceError::Store)?;
        let stored = list.iter().find(|p| p.id.eq(&id));
        if let Some(stored) = stored {
            // Fields cannot be updated
            preset.id = stored.id.clone();
            preset.created = stored.created;
            preset.updated = SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .map_err(ServiceError::Clock)?
                .as_millis() as i64;
            return self.store.update(&id, preset).map_err(ServiceError::Store);
        }
        Ok(list)
    }

    pub fn remove(&self, id: String) -> Result<Vec<EventFilterPreset>, ServiceError> {
        return self.store.remove(id).map_err(ServiceError::Store);
    }
}
