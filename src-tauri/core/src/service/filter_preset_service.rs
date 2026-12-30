use std::{
    path::{Path, PathBuf},
    time::SystemTime,
};

use crate::{
    model::EventFilterPreset, model::dto, service::ServiceError, store::EventFilterPresetStore,
};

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

    pub fn add(&self, mut preset: EventFilterPreset) -> Result<(), ServiceError> {
        preset.ensure_id();
        Ok(self.store.add(preset).map_err(ServiceError::Store)?)
    }

    pub fn update(&self, id: String, dto: dto::UpdateFilterPresetDto) -> Result<(), ServiceError> {
        let list = self.store.read().map_err(ServiceError::Store)?;
        let stored = list.iter().find(|p| p.id.eq(&id));
        if let Some(stored) = stored {
            let mut preset = stored.clone();
            // Fields supports modifying
            preset.name = dto.name;
            return self.store.update(&id, preset).map_err(ServiceError::Store);
        }
        Ok(())
    }

    pub fn remove_many(&self, id_list: Vec<String>) -> Result<(), ServiceError> {
        return self.store.remove_many(id_list).map_err(ServiceError::Store);
    }
}
