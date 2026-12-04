<script lang="ts">
  import * as Field from '$lib/components/ui/field';
  import * as InputGroup from '$lib/components/ui/input-group';
  import i18n from '$lib/i18n';
  import type { EventFilterType } from '$lib/types/ics-event-filter';
  import {
    dayDurationFilter,
    newEventFilterScopeAll,
  } from '$lib/utils/ics-event-filter';
  import EditorAction from './EditorAction.svelte';
  import EditorFrame from './EditorFrame.svelte';
  import type { Props } from './props';

  const filterType: EventFilterType = 'duration';
  const defaultDayCount = 30;
  let {
    onsubmit,
    onremove,
    isEdit,
    defaultValue,
  }: Props & { defaultValue?: number } = $props();

  // svelte-ignore state_referenced_locally
  let dayCount = $state(defaultValue ?? defaultDayCount);
</script>

<EditorFrame>
  <Field.Field orientation="horizontal">
    <Field.Content class="shrink-0">
      <Field.Label for="day-count">
        {$i18n.t('filters.editor.duration.dayCount.label')}
      </Field.Label>
      <Field.Description>
        {$i18n.t('filters.editor.duration.dayCount.description')}
      </Field.Description>
    </Field.Content>

    <div class="min-w-0 flex-1">
      <InputGroup.Root class="max-w-30 ">
        <InputGroup.Input
          id="day-count"
          type="number"
          defaultValue={defaultDayCount}
          min="1"
          bind:value={dayCount}
        />
        <InputGroup.Addon align="inline-end">
          {$i18n.t('common.days')}
        </InputGroup.Addon>
      </InputGroup.Root>
    </div>
  </Field.Field>
</EditorFrame>

<EditorAction
  {isEdit}
  onsubmit={() => {
    onsubmit(dayDurationFilter(dayCount));
  }}
  onremove={() => {
    onremove({ type: filterType, scope: newEventFilterScopeAll() });
  }}
/>
