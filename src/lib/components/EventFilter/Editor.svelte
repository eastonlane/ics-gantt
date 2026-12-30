<script lang="ts">
  import * as Select from '$lib/components/ui/select';
  import i18n from '$lib/i18n';
  import type {
    CalendarIdType,
    EventFilter,
    EventFilterIndentity,
    EventFilterMetadataUnion,
    EventFilterType,
  } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';
  import {
    isSameFilter,
    newEventFilterScopeAll,
    newEventFilterScopeSingle,
  } from '$lib/utils/ics-event-filter';
  import {
    CategoriesBlackFilterComp,
    CategoriesWhiteFilterComp,
    DurationFilterComp,
    RangeFilterComp,
    RecentFilterComp,
  } from './editors';

  interface Props {
    filters: EventFilter[];
    selectedFilterIdentity?: EventFilterIndentity;
    locale: SupportedLocale;
    calendarId: string;
    categories: string[];
    upsertFilter?: (f: EventFilter) => void;
    removeFilter?: (f: EventFilterIndentity) => void;
  }

  let {
    filters,
    selectedFilterIdentity = $bindable(),
    locale,
    calendarId,
    categories,
    upsertFilter,
    removeFilter,
  }: Props = $props();

  const editorDescriptionKey = $derived(
    selectedFilterIdentity &&
      `filters.editor.${selectedFilterIdentity.type}.description`,
  );

  const filterTypeItems = $derived([
    { value: 'range', label: $i18n.t('filters.range') },
    { value: 'recent', label: $i18n.t('filters.recent') },
    { value: 'duration', label: $i18n.t('filters.duration') },
    { value: 'blacklist', label: $i18n.t('filters.blacklist') },
    { value: 'whitelist', label: $i18n.t('filters.whitelist') },
  ]);

  function doUpsertFilter(filter: EventFilter) {
    if (upsertFilter) {
      upsertFilter(filter);
    } else {
      filters = [
        ...filters.filter((x) => !isSameFilter(x.metadata, filter.metadata)),
        filter,
      ];
    }
  }
  function doRemoveFilter(identity: EventFilterIndentity) {
    if (removeFilter) {
      removeFilter(identity);
    } else {
      filters = [...filters.filter((x) => !isSameFilter(x.metadata, identity))];
    }
  }
  function findFilterMetadata<T extends EventFilterType>({
    type,
    scope,
  }: EventFilterIndentity & { type: T }):
    Extract<EventFilterMetadataUnion, { type: T }> | undefined {
    return filters
      .map((x) => x.metadata)
      .find((x) => isSameFilter(x, { type, scope })) as
      Extract<EventFilterMetadataUnion, { type: T }> | undefined;
  }

  function getFilterIdentity<T extends EventFilterType>(
    type: T,
    calendarId: CalendarIdType,
  ): EventFilterIndentity & { type: T } {
    switch (type) {
      case 'range':
      case 'recent':
      case 'duration':
        return { type, scope: newEventFilterScopeAll() };
      case 'blacklist':
      case 'whitelist':
        return { type, scope: newEventFilterScopeSingle(calendarId) };
    }
  }

  function onSelectedFilterChanged(value: string) {
    const type = value as EventFilterType;
    switch (type) {
      case 'duration':
      case 'range':
      case 'recent':
        selectedFilterIdentity = { type, scope: newEventFilterScopeAll() };
        break;
      case 'blacklist':
      case 'whitelist':
        selectedFilterIdentity = {
          type,
          scope: newEventFilterScopeSingle(calendarId),
        };
        break;
      default:
        throw new Error(`Unsupported filter type changed: ${type}`);
    }
  }
</script>

<div class="px-6">
  <div class="flex flex-col gap-4 lg:flex-row">
    <Select.Root
      type="single"
      onValueChange={onSelectedFilterChanged}
      value={selectedFilterIdentity?.type}
      items={filterTypeItems}
    >
      <Select.Trigger class="w-45">
        <Select.Value placeholder={$i18n.t('filters.placeholder')} />
      </Select.Trigger>
      <Select.Content>
        <Select.Group>
          {#each filterTypeItems as item (item)}
            <Select.Item value={item.value}>
              {item.label}
            </Select.Item>
          {/each}
        </Select.Group>
      </Select.Content>
    </Select.Root>

    {#if editorDescriptionKey}
      <div class="flex items-center">
        <p class="text-medium">
          {$i18n.t(editorDescriptionKey)}
        </p>
      </div>
    {/if}
  </div>

  {#if selectedFilterIdentity?.type === 'recent'}
    {@const metadata = findFilterMetadata(
      getFilterIdentity(selectedFilterIdentity.type, calendarId),
    )}
    <RecentFilterComp
      onsubmit={doUpsertFilter}
      onremove={doRemoveFilter}
      isEdit={metadata}
      defaultValue={metadata?.value}
    />
  {:else if selectedFilterIdentity?.type === 'duration'}
    {@const metadata = findFilterMetadata(
      getFilterIdentity(selectedFilterIdentity.type, calendarId),
    )}
    <DurationFilterComp
      onsubmit={doUpsertFilter}
      onremove={doRemoveFilter}
      isEdit={metadata}
      defaultValue={metadata?.value}
    />
  {:else if selectedFilterIdentity?.type === 'range'}
    {@const metadata = findFilterMetadata(
      getFilterIdentity(selectedFilterIdentity.type, calendarId),
    )}
    <RangeFilterComp
      {locale}
      onsubmit={doUpsertFilter}
      onremove={doRemoveFilter}
      isEdit={metadata}
      defaultStart={metadata?.start}
      defaultEnd={metadata?.end}
    />
  {:else if selectedFilterIdentity?.type === 'whitelist'}
    {#key calendarId}
      {@const metadata = findFilterMetadata(
        getFilterIdentity(selectedFilterIdentity.type, calendarId),
      )}
      <CategoriesWhiteFilterComp
        onsubmit={doUpsertFilter}
        onremove={doRemoveFilter}
        {categories}
        isEdit={metadata}
        defaultValue={metadata?.value}
        {calendarId}
      />
    {/key}
  {:else if selectedFilterIdentity?.type === 'blacklist'}
    {#key calendarId}
      {@const metadata = findFilterMetadata(
        getFilterIdentity(selectedFilterIdentity.type, calendarId),
      )}
      <CategoriesBlackFilterComp
        onsubmit={doUpsertFilter}
        onremove={doRemoveFilter}
        {categories}
        isEdit={metadata}
        defaultValue={metadata?.value}
        {calendarId}
      />
    {/key}
  {/if}
</div>
