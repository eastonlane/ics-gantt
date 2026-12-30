<script lang="ts">
  import { page } from '$app/state';
  import {
    EventFilterDescriber,
    EventFilterEditor,
  } from '$lib/components/EventFilter';
  import {
    EventFilterPresetApplyDialog,
    EventFilterPresetSaveDialog,
  } from '$lib/components/filter-preset';
  import { CalendarPageSidebarContentGroup } from '$lib/components/sidebar';
  import SVARGanttChart from '$lib/components/svar-gantt/SVARGanttChart.svelte';
  import * as ButtonGroup from '$lib/components/ui/button-group';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Card from '$lib/components/ui/card';
  import { appStateKey } from '$lib/const';
  import { RootPageSearchParamKey } from '$lib/constants/query-param';
  import { loadCalendarContent } from '$lib/data/management/calendar-content';
  import i18n from '$lib/i18n';
  import type { createAppState } from '$lib/state.svelte';
  import { storedCalendarState } from '$lib/states/calendar';
  import { calendarContentState } from '$lib/states/calendar-content';
  import { sidebarContent } from '$lib/states/sidebar';
  import type { EventFilterPreset } from '$lib/types/filter-data';
  import type {
    EventFilter,
    EventFilterIndentity,
  } from '$lib/types/ics-event-filter';
  import {
    buildEventFilterFromMetadataList,
    dateRangeFilter,
    isFilterApplicable,
    isSameFilter,
  } from '$lib/utils/ics-event-filter';
  import { toastSilentPromise } from '$lib/utils/toast';
  import { getLocalTimeZone, today } from '@internationalized/date';
  import { ChevronDown, ChevronUp } from '@lucide/svelte';
  import { cn } from 'cn';
  import { mode } from 'mode-watcher';
  import { getContext, onMount } from 'svelte';
  import { toast } from 'svelte-sonner';

  let appState = getContext<ReturnType<typeof createAppState>>(appStateKey);
  const locale = $derived(appState.locale);

  let isApplyingEvnetFilterPreset = $state(false);
  let isSavingEventFilterPreset = $state(false);
  let isEventFilterCardCollapsed = $state(false);

  onMount(() => {
    sidebarContent.set(sidebarContentGroup);
    return () => {
      sidebarContent.set(null);
    };
  });

  const calendarId = $derived.by(() => {
    const visibleCalendarIdList =
      page.url.searchParams.getAll(RootPageSearchParamKey.calendarId) ?? [];
    if (visibleCalendarIdList?.length) {
      return visibleCalendarIdList[0];
    }
  });
  const appCalendar = $derived(
    $storedCalendarState.find(({ id }) => id === calendarId),
  );

  $effect(() => {
    let canceled = false;
    if (appCalendar) {
      toastSilentPromise(
        () =>
          loadCalendarContent(appCalendar, {
            loadInBackground: true,
            asyncLoadDoneCallback: () => {
              if (!canceled) {
                toast.success($i18n.t('calendar.sync.asyncSuccess'));
              }
            },
          }),
        {
          loading: $i18n.t('calendar.sync.loading'),
          success: $i18n.t('calendar.sync.success'),
          error: $i18n.t('calendar.sync.error'),
        },
      );
    }

    return () => {
      canceled = true;
    };
  });
  const icsEvents = $derived(
    $calendarContentState.find((x) => x.calendarId === calendarId)?.events ??
      [],
  );
  const events = $derived(
    icsEvents?.filter(
      (x) =>
        filtersInScope
          .values()
          .reduce((cur, f) => cur && f.filterFunc(x), true) ?? true,
    ),
  );

  const categories = $derived([
    ...icsEvents
      .flatMap((x) => x.categories ?? [])
      .reduce((cur, val) => cur.add(val), new Set<string>()),
  ]);

  let selectedFilterIdentity = $state<EventFilterIndentity>({
    type: 'range',
    scope: { kind: 'all' },
  });
  let filters = $state<EventFilter[]>([defaultDateRangeFilter()]);
  const filtersInScope = $derived(
    filters.filter((filter) => isFilterApplicable({ filter, calendarId })),
  );
  const filtersInScopeMetadataList = $derived(
    filtersInScope.map((x) => x.metadata),
  );
  function upsertFilter(f: EventFilter) {
    filters = [
      ...filters.filter((x) => !isSameFilter(x.metadata, f.metadata)),
      f,
    ];
  }
  function removeFilter(f: EventFilterIndentity) {
    filters = filters.filter((x) => !isSameFilter(x.metadata, f));
  }

  function defaultDateRangeFilter(): EventFilter {
    return dateRangeFilter(
      today(getLocalTimeZone()).add({ days: -4 }),
      today(getLocalTimeZone()).add({ days: 8 }),
    )!;
  }

  async function applyFilter(preset: EventFilterPreset) {
    filters = buildEventFilterFromMetadataList(preset.filters);
  }
</script>

{#snippet sidebarContentGroup()}
  <CalendarPageSidebarContentGroup />
{/snippet}

<div
  class="box-border flex h-full min-h-0 w-full min-w-0 flex-col gap-4 overflow-hidden px-[2vw] pt-[1vh] pb-6"
>
  {#if calendarId && icsEvents?.length}
    <div class="flex h-full min-h-0 w-full min-w-0 flex-col gap-3">
      <!--Filter Helpers-->
      <Card.Root
        class={cn(
          'justify-between gap-0 py-0',
          isEventFilterCardCollapsed ? '' : 'h-full max-h-[35vh]',
        )}
      >
        <Card.Header class="justiy-between relative flex bg-muted p-4 pb-2">
          <Card.Title class="min-w-0 flex-1">
            {$i18n.t('filters.workspace.tittle')}
          </Card.Title>
          <div class="flex flex-row-reverse gap-2">
            <Card.Action>
              <Button
                disabled={!filtersInScope?.length}
                onclick={() => (filters = [])}
              >
                {$i18n.t('filters.resetFilters')}
              </Button>
            </Card.Action>

            <!-- Filter Preset -->
            <Card.Action>
              <ButtonGroup.Root>
                <Button
                  disabled={!filtersInScope?.length}
                  onclick={() => (isSavingEventFilterPreset = true)}
                >
                  {$i18n.t('filterPreset.save.trigger.label')}
                </Button>
                <EventFilterPresetSaveDialog
                  {locale}
                  bind:open={isSavingEventFilterPreset}
                  metadataList={filtersInScopeMetadataList}
                />
                <Button
                  onclick={async () => (isApplyingEvnetFilterPreset = true)}
                >
                  {$i18n.t('filterPreset.apply.trigger.label')}
                </Button>
                <EventFilterPresetApplyDialog
                  {locale}
                  {calendarId}
                  bind:open={isApplyingEvnetFilterPreset}
                  onconfirm={applyFilter}
                />
              </ButtonGroup.Root>
            </Card.Action>
          </div>

          <Button
            variant="ghost"
            size="icon"
            class={cn(
              'inline-flex items-center justify-center',
              'absolute bottom-0 left-1/2 z-10 -translate-x-1/2',
              'rounded-lg border',
              'text-muted-foreground shadow-sm',
              'bg-card hover:bg-card dark:hover:bg-card',
            )}
            onclick={() =>
              (isEventFilterCardCollapsed = !isEventFilterCardCollapsed)}
          >
            {#if isEventFilterCardCollapsed}
              <ChevronDown />
            {:else}
              <ChevronUp />
            {/if}
          </Button>
        </Card.Header>

        <Card.Content
          class={cn(
            'min-h-0 flex-1 overflow-y-auto border-t p-6',
            isEventFilterCardCollapsed && 'hidden',
          )}
        >
          <div class="flex min-w-0 justify-between">
            <!--Filter Overview-->
            <section class="min-w-60 flex-1 border-r pr-6">
              <EventFilterDescriber
                {locale}
                interactive
                metadataList={filtersInScopeMetadataList}
                selected={selectedFilterIdentity}
                onFilterChecked={(f) => (selectedFilterIdentity = f)}
              />
            </section>

            <!--Filter Editor-->
            <section class="min-w-0 flex-3">
              <div class="px-6">
                <EventFilterEditor
                  bind:selectedFilterIdentity
                  filters={filtersInScope}
                  locale={appState.locale}
                  {calendarId}
                  {categories}
                  {upsertFilter}
                  {removeFilter}
                />
              </div>
            </section>
          </div>
        </Card.Content>
      </Card.Root>

      <SVARGanttChart {events} {locale} isDark={mode.current == 'dark'} />
    </div>
  {:else}
    <!-- <div>
      <Button onclick={(_) => fileInputRef?.click()}>Upload</Button>
      <input
        style="display: none"
        type="file"
        accept=".ics"
        bind:files
        bind:this={fileInputRef}
      />
    </div> -->
  {/if}
</div>
