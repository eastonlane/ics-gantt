<script lang="ts">
  import { replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import { DataPageSidebarContentGroup } from '$lib/components/sidebar';
  import * as Tabs from '$lib/components/ui/tabs';
  import CalendarData from '$lib/data/presentation/CalendarData.svelte';
  import FilterPresetData from '$lib/data/presentation/FilterPresetData.svelte';
  import i18n from '$lib/i18n';
  import { sidebarContent } from '$lib/states/sidebar';
  import { onMount } from 'svelte';

  const tabId = {
    calendar: 'calendar',
    filterPreset: 'filterPreset',
  };

  let currentTab = $state(tabId.calendar);

  $effect(() => {
    const split = page.url.href.split('#');
    const target = split[split.length - 1];
    currentTab =
      Object.keys(tabId).find(
        (x) => x.toLowerCase() === target.toLowerCase(),
      ) ?? tabId.calendar;
  });

  onMount(() => {
    sidebarContent.set(sidebarContentGroup);
    return () => {
      sidebarContent.set(null);
    };
  });
</script>

<div class="h-full w-full overflow-y-auto px-8">
  <Tabs.Root
    bind:value={currentTab}
    onValueChange={(tab) => {
      replaceState(`#${tab}`, page.state);
    }}
  >
    <Tabs.List class="pt-4" variant="line">
      <Tabs.Trigger value={tabId.calendar}>
        {$i18n.t('data.heading.calendar')}
      </Tabs.Trigger>
      <Tabs.Trigger value={tabId.filterPreset}>
        {$i18n.t('data.heading.filterPreset')}
      </Tabs.Trigger>
    </Tabs.List>

    <Tabs.Content value={tabId.calendar}>
      <CalendarData />
    </Tabs.Content>

    <Tabs.Content value={tabId.filterPreset}>
      <FilterPresetData />
    </Tabs.Content>
  </Tabs.Root>
</div>

{#snippet sidebarContentGroup()}
  <DataPageSidebarContentGroup />
{/snippet}
