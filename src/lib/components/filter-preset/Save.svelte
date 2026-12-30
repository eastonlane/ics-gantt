<script lang="ts">
  import EventFilterDescriberCard from '$lib/components/composed/EventFilterDescriberCard.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import { rebuildFilterPresetData } from '$lib/data/management';
  import i18n from '$lib/i18n';
  import { appCalendarState } from '$lib/states/calendar';
  import { eventFilterPresetState } from '$lib/states/filter-preset';
  import { FilterPresetStore } from '$lib/stores';
  import type { EventFilterMetadataUnion } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';
  import { parseTemplate } from '$lib/utils/i18n-template';
  import { newFilterPreset } from '$lib/utils/ics-event-filter';
  import { toastPromiseAsync } from '$lib/utils/toast';
  import { toast } from 'svelte-sonner';

  let {
    open = $bindable(false),
    locale,
    metadataList,
  }: {
    open: boolean;
    locale: SupportedLocale;
    metadataList: EventFilterMetadataUnion[];
  } = $props();

  let isWriting = $state(false);

  const targetCalendarId = $derived(
    metadataList
      .flatMap(({ scope }) =>
        scope.kind === 'calendarSingle' ? [scope.calendarId] : [],
      )
      .find((x) => !!x),
  );
  const targetCalendarName = $derived(
    $appCalendarState.find((x) => x.id === targetCalendarId)?.name,
  );
  const filterPresetNames = $derived(
    $eventFilterPresetState.reduce(
      (cur, val) => cur.add(val.name),
      new Set<string>(),
    ),
  );

  async function saveFilterPreset(formData: FormData) {
    isWriting = true;
    const name = formData.get('name') as string;
    const targetCalendarId = formData.get('targetCalendarId') as
      string | undefined;

    try {
      if (!metadataList.length) {
        toast.error($i18n.t('filterPreset.save.error.noFilters'));
        return;
      }
      if (filterPresetNames.has(name)) {
        toast.error($i18n.t('filterPreset.save.error.nameUsed'));
        return;
      }
      await toastPromiseAsync(
        async () =>
          await FilterPresetStore.saveFilters(
            newFilterPreset(name, metadataList, targetCalendarId),
          ),
        {
          loading: $i18n.t('filterPreset.save.confirm.loading'),
          success: $i18n.t('filterPreset.save.confirm.success'),
        },
      );
      await rebuildFilterPresetData();
    } finally {
      isWriting = false;
    }
    open = false;
  }
</script>

{#snippet renderTemplate(parts: ReturnType<typeof parseTemplate>)}
  {#each parts as part (part)}
    {#if typeof part === 'string'}
      <span>{part}</span>
    {:else if part.tag === 'strong'}
      <strong>{part.content}</strong>
    {:else}
      <span>{part.content}</span>
    {/if}
  {/each}
{/snippet}

<Dialog.Root bind:open>
  <Dialog.Content showCloseButton={false}>
    <EventFilterDescriberCard tabindex={0} {locale} {metadataList} />
    <form
      class="flex flex-col gap-4"
      onsubmit={async (e) => {
        e.preventDefault();
        await saveFilterPreset(new FormData(e.currentTarget));
      }}
    >
      <Field.Field>
        <Field.Content>
          <Field.Label for="name">
            {$i18n.t('filterPreset.save.name.label')}
          </Field.Label>
          <Field.Description>
            {$i18n.t('filterPreset.save.name.description')}
          </Field.Description>
        </Field.Content>
        <Input required name="name" minlength={1} />
      </Field.Field>

      {#if targetCalendarId && targetCalendarName}
        <Field.Field>
          <Input
            type="hidden"
            name="targetCalendarId"
            value={targetCalendarId}
          />
          <Field.Description>
            {@render renderTemplate(
              parseTemplate(
                $i18n.t('filterPreset.save.targetCalendarId.description', {
                  value: targetCalendarName,
                }),
              ),
            )}
          </Field.Description>
        </Field.Field>
      {/if}

      <Dialog.Footer>
        <Button type="submit" disabled={isWriting}>
          {$i18n.t('filterPreset.save.confirm.label')}
        </Button>
        <Dialog.Close>
          {$i18n.t('filterPreset.save.close.label')}
        </Dialog.Close>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
