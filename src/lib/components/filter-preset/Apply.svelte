<script lang="ts">
  import EventFilterDescriberCard from '$lib/components/composed/EventFilterDescriberCard.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import * as Select from '$lib/components/ui/select';
  import i18n from '$lib/i18n';
  import { eventFilterPresetState } from '$lib/states/filter-preset';
  import type { EventFilterPreset } from '$lib/types/filter-data';
  import type {
    CalendarIdType,
    EventFilterScopeType,
  } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';

  let {
    open = $bindable(false),
    calendarId,
    locale,
    onconfirm,
  }: {
    open: boolean;
    calendarId: CalendarIdType;
    locale: SupportedLocale;
    onconfirm: (efp: EventFilterPreset) => void;
  } = $props();

  const applicableFilterPresetList = $derived(
    $eventFilterPresetState.filter(({ scope }) => {
      switch (scope.kind) {
        case 'all':
          return true;
        case 'calendarSingle':
          return scope.calendarId === calendarId;
      }
    }),
  );

  let selectedEventFilterPresetId = $state<string>();
  const selectedEventFilterPreset = $derived(
    applicableFilterPresetList.find(
      (x) => x.id === selectedEventFilterPresetId,
    ),
  );

  function confirmApply() {
    onconfirm(selectedEventFilterPreset!);
    open = false;
  }

  function describeScope(scope: EventFilterScopeType): string {
    switch (scope.kind) {
      case 'calendarSingle':
        return `(${$i18n.t('filterPreset.apply.scopeDescriber.calendarSingle')})`;
      case 'all':
      default:
        return '';
    }
  }

  function resetInputs() {
    selectedEventFilterPresetId = undefined;
  }
</script>

<Dialog.Root bind:open onOpenChange={resetInputs}>
  <Dialog.Content showCloseButton={false}>
    <EventFilterDescriberCard
      class="max-h-full min-h-40"
      {locale}
      tittle={$i18n.t('filterPreset.apply.describer.tittle')}
      metadataList={selectedEventFilterPreset?.filters}
    >
      {$i18n.t('filterPreset.apply.describer.empty')}
    </EventFilterDescriberCard>

    {#key calendarId}
      <Field.Field>
        <Field.Content>
          <Field.Label for="preset">
            {$i18n.t('filterPreset.apply.preset.label')}
          </Field.Label>
          <Field.Description>
            {$i18n.t('filterPreset.apply.preset.description')}
          </Field.Description>
        </Field.Content>
        <Select.Root
          name="preset"
          type="single"
          bind:value={selectedEventFilterPresetId}
          items={applicableFilterPresetList.map((x) => ({
            label: x.name + describeScope(x.scope),
            value: x.id,
          }))}
        >
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {#each applicableFilterPresetList as { id, name, scope } (id)}
              <Select.Item value={id}>
                {name + describeScope(scope)}
              </Select.Item>
            {:else}
              <div class="px-2 py-1.5 text-sm text-muted-foreground">
                {$i18n.t('filterPreset.apply.preset.empty')}
              </div>
            {/each}
          </Select.Content>
        </Select.Root>
      </Field.Field>
    {/key}

    <Dialog.Footer>
      <Button disabled={!selectedEventFilterPreset} onclick={confirmApply}>
        {$i18n.t('filterPreset.apply.confirm.label')}
      </Button>
      <Dialog.Close>
        {$i18n.t('filterPreset.apply.close.label')}
      </Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
