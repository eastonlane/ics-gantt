<script lang="ts">
  import { replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import * as Tabs from '$lib/components/ui/tabs';
  import CalendarData from '$lib/data/presentation/CalendarData.svelte';
  import i18n from '$lib/i18n';

  const tabId = {
    calendar: 'calendar',
  };

  let currentTab = $state(tabId.calendar);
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
    </Tabs.List>

    <Tabs.Content value={tabId.calendar}>
      <CalendarData />
    </Tabs.Content>
  </Tabs.Root>
</div>
