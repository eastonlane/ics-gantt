<script lang="ts">
  import DatePicker from '$lib/components/composed/DatePicker.svelte';
  import * as Field from '$lib/components/ui/field';
  import i18n from '$lib/i18n';
  import type { EventFilterType } from '$lib/types/ics-event-filter';
  import {
    dateRangeFilter,
    newEventFilterScopeAll,
  } from '$lib/utils/ics-event-filter';
  import { fromDate, getLocalTimeZone } from '@internationalized/date';
  import { toast } from 'svelte-sonner';
  import EditorAction from './EditorAction.svelte';
  import EditorFrame from './EditorFrame.svelte';
  import type { Props } from './props';

  const filterType: EventFilterType = 'range';
  let {
    onsubmit,
    onremove,
    isEdit,
    locale,
    defaultStart,
    defaultEnd,
  }: Props & { defaultStart?: number; defaultEnd?: number } = $props();

  // svelte-ignore state_referenced_locally
  let startDate = $state(
    defaultStart
      ? fromDate(new Date(defaultStart), getLocalTimeZone())
      : undefined,
  );
  // svelte-ignore state_referenced_locally
  let endDate = $state(
    defaultEnd ? fromDate(new Date(defaultEnd), getLocalTimeZone()) : undefined,
  );

  const confirmDisableReason = $derived.by<string>(() => {
    if (!startDate && !endDate) {
      return $i18n.t('filters.editor.range.cause.rangeBoundaryUnset');
    }
    if (startDate && endDate && startDate > endDate) {
      return $i18n.t('filters.editor.range.cause.invalidRange');
    }
    return '';
  });

  function confirmFilter() {
    const filter = dateRangeFilter(startDate, endDate);
    if (!filter) {
      toast.error($i18n.t('filters.editor.range.cause.invalidRangeError'));
    }
    onsubmit(filter);
  }
</script>

<form>
  <EditorFrame>
    <Field.Group class="flex w-full max-w-full flex-row">
      <Field.Field class="flex w-1/2 gap-2">
        <Field.Label for="start-date">
          {$i18n.t('filters.editor.range.startDate.label')}
        </Field.Label>
        <DatePicker
          class="max-w-[10rem]"
          id="start-date"
          {locale}
          bind:value={startDate}
        />
        <Field.Description>
          {$i18n.t('filters.editor.range.startDate.description')}
        </Field.Description>
      </Field.Field>

      <Field.Field class="flex w-1/2 gap-2">
        <Field.Label for="end-date">
          {$i18n.t('filters.editor.range.endDate.label')}
        </Field.Label>
        <DatePicker
          class="max-w-[10rem]"
          id="end-date"
          {locale}
          bind:value={endDate}
        />
        <Field.Description>
          {$i18n.t('filters.editor.range.endDate.description')}
        </Field.Description>
      </Field.Field>
    </Field.Group>
  </EditorFrame>

  <EditorAction
    {isEdit}
    submitDisableReason={confirmDisableReason}
    onsubmit={confirmFilter}
    onremove={() => {
      onremove({ type: filterType, scope: newEventFilterScopeAll() });
    }}
  />
</form>
