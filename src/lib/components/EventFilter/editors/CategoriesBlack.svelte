<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import * as Field from '$lib/components/ui/field';
  import * as Select from '$lib/components/ui/select';
  import i18n from '$lib/i18n';
  import type {
    CalendarIdType,
    EventFilterType,
  } from '$lib/types/ics-event-filter';
  import {
    categoriesBlackFilter,
    newEventFilterScopeSingle,
  } from '$lib/utils/ics-event-filter';
  import { RotateCcw } from '@lucide/svelte';
  import EditorAction from './EditorAction.svelte';
  import EditorFrame from './EditorFrame.svelte';
  import type { Props } from './props';

  const filterType: EventFilterType = 'blacklist';
  let {
    onsubmit,
    onremove,
    categories,
    isEdit,
    defaultValue,
    calendarId,
  }: Props & {
    categories: string[];
    defaultValue?: string[];
    calendarId: CalendarIdType;
  } = $props();

  // svelte-ignore state_referenced_locally
  let seletedCategories = $state(defaultValue);
  const formErr = $derived.by(() => {
    if (!seletedCategories?.length) {
      return $i18n.t('filters.editor.blacklist.cause.noCategories');
    }
    return;
  });
</script>

<form>
  <EditorFrame>
    <Field.Field orientation="horizontal">
      <Field.Content>
        <Field.Label for="categories-black">
          {$i18n.t('filters.editor.blacklist.categories.label')}
        </Field.Label>
        <Field.Description>
          {$i18n.t('filters.editor.blacklist.categories.description')}
        </Field.Description>
      </Field.Content>

      <Button
        variant="outline"
        size="icon"
        aria-label="Reset all the selected categories"
        onclick={() => {
          seletedCategories = [];
        }}
      >
        <RotateCcw />
      </Button>

      <div class="min-w-0 flex-1">
        <Select.Root type="multiple" bind:value={seletedCategories}>
          <Select.Trigger
            id="categories-black"
            class="w-full max-w-full min-w-0"
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            <Select.Group>
              {#each categories as category (category)}
                {#key category}
                  <Select.Item value={category} label={category} />
                {/key}
              {/each}
            </Select.Group>
          </Select.Content>
        </Select.Root>
      </div>
    </Field.Field>
  </EditorFrame>

  <EditorAction
    {isEdit}
    submitDisableReason={formErr}
    onsubmit={() => {
      if (!formErr?.length) {
        onsubmit(categoriesBlackFilter(seletedCategories, calendarId));
      }
    }}
    onremove={() => {
      onremove({
        type: filterType,
        scope: newEventFilterScopeSingle(calendarId),
      });
    }}
  />
</form>
