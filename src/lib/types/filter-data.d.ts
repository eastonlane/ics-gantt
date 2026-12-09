import type {
  EventFilterMetadataUnion,
  EventFilterScopeType,
} from './ics-event-filter';

export interface EventFilterPreset {
  id: string;
  name: string;
  created: number;
  scope: EventFilterScopeType;
  filters: EventFilterMetadataUnion[];
}

export type EventFilterPresetInput = Omit<EventFilterPreset, 'id'> & {
  id?: string;
};
