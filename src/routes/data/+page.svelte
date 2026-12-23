<script lang="ts">
  import { page } from '$app/state';
  import { DataPageSidebar } from '$lib/components/sidebar';
  import * as Tab from '$lib/components/ui/tab';
  import CalendarData from '$lib/data/presentation/CalendarData.svelte';
  import FilterPresetData from '$lib/data/presentation/FilterPresetData.svelte';
  import i18n from '$lib/i18n';
  import { sidebarContent } from '$lib/states/sidebar';
  import { onMount } from 'svelte';

  const headingId = {
    calendar: 'calendar',
    filterPreset: 'filterPreset',
  };

  let calendarHeading = $state<HTMLElement>();

  onMount(() => {
    sidebarContent.set(sidebar);
    return () => {
      sidebarContent.set(null);
    };
  });

  $effect(() => {
    console.log(page.url.href);
    const split = page.url.href.split('#');
    const targetHeading = split[split.length - 1];
    document
      .getElementById(targetHeading)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
</script>

<div class="h-full w-full overflow-y-auto px-8">
  <div class="h-[100vh]"></div>

  <Tab.Root>
    <Tab.Content>
      <div>
        <h1 bind:this={calendarHeading} id={headingId.calendar}>
          {$i18n.t('data.heading.calendar')}
        </h1>
        <CalendarData />
      </div>
    </Tab.Content>

    <Tab.Content>
      <div>
        <h1 id={headingId.filterPreset}>
          {$i18n.t('data.heading.filterPreset')}
        </h1>
        <FilterPresetData />
      </div>
    </Tab.Content>
  </Tab.Root>
</div>

{#snippet sidebar()}
  <DataPageSidebar />
{/snippet}
