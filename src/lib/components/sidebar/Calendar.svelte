<script lang="ts">
  import { CalendarAddDialog } from '$lib/components/calendar';
  import { Button } from '$lib/components/ui/button';
  import * as ContextMenu from '$lib/components/ui/context-menu';
  import * as Sidebar from '$lib/components/ui/sidebar';
  import { rebuildCalendarData } from '$lib/data/management';
  import i18n from '$lib/i18n';
  import {
    appCalendarState,
    updateCalendarsVisibility,
  } from '$lib/states/calendar';
  import { CalendarStore } from '$lib/stores';
  import { copyToClipBoard } from '$lib/utils/clipboard';
  import { toToastErr } from '$lib/utils/toast-i18n';
  import { Eye, EyeOff } from '@lucide/svelte';
  import Plus from '@lucide/svelte/icons/plus';
  import { toast } from 'svelte-sonner';

  let isSubmitting = $state(false);
  let addDialogOpen = $state(false);

  let singleSelectedCalendar = $state<string>();
  let selectedCalendarList = $derived.by(() => {
    if (singleSelectedCalendar?.length) {
      return [singleSelectedCalendar];
    }
    return [];
  });

  $effect(() => {
    if (selectedCalendarList) {
      updateCalendarsVisibility(selectedCalendarList);
    }
  });

  function updateHidden(id: string, isVisiblePrev?: boolean) {
    singleSelectedCalendar = isVisiblePrev ? undefined : id;
  }

  function removeCalendar(id: string) {
    if (isSubmitting) return;
    isSubmitting = true;
    toast.promise(
      (async () => {
        const result = await CalendarStore.removeStoredCalendar(id);
        if (!result.ok) {
          throw result.err?.code ?? result.err?.msg;
        }
        rebuildCalendarData();
      })().finally(() => (isSubmitting = false)),
      {
        loading: $i18n.t('calendar.remove.loading'),
        success: $i18n.t('calendar.remove.success'),
        error: toToastErr,
      },
    );
  }
</script>

<Sidebar.Root>
  <Sidebar.Group>
    <Sidebar.GroupLabel>{$i18n.t('calendar.heading')}</Sidebar.GroupLabel>
    <Sidebar.GroupAction>
      <Button
        onclick={() => (addDialogOpen = true)}
        variant="outline"
        size="icon"
      >
        <Plus />
      </Button>
    </Sidebar.GroupAction>
    <Sidebar.Menu>
      {#each $appCalendarState as { id, name, ...restProps } (id)}
        {@const isVisible = !!selectedCalendarList.find((x) => x === id)}
        <Sidebar.MenuSub>
          <!-- <Sidebar.GroupAction /> -->
          <ContextMenu.Root>
            <ContextMenu.Trigger>
              <Sidebar.MenuSubItem>
                <div class="flex items-center justify-between">
                  <span>
                    {name}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onclick={() => updateHidden(id, isVisible)}
                  >
                    {#if isVisible}
                      <Eye />
                    {:else}
                      <EyeOff />
                    {/if}
                  </Button>
                </div>
              </Sidebar.MenuSubItem>
            </ContextMenu.Trigger>
            <ContextMenu.Content>
              {#if restProps.type === 'url'}
                <ContextMenu.ContextMenuItem
                  onclick={() => {
                    copyToClipBoard(restProps.url);
                  }}
                >
                  {$i18n.t('calendar.copyUrl')}
                </ContextMenu.ContextMenuItem>
              {/if}
              <ContextMenu.ContextMenuItem onclick={() => removeCalendar(id)}>
                {$i18n.t('calendar.remove.label')}
              </ContextMenu.ContextMenuItem>
            </ContextMenu.Content>
          </ContextMenu.Root>
        </Sidebar.MenuSub>
      {/each}
    </Sidebar.Menu>
  </Sidebar.Group>
</Sidebar.Root>

<CalendarAddDialog bind:open={addDialogOpen} />
