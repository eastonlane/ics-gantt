<script lang="ts">
  import { CalendarAddDialog } from '$lib/components/calendar';
  import * as Collapsible from '$lib/components/ui/collapsible';
  import * as ContextMenu from '$lib/components/ui/context-menu';
  import * as Sidebar from '$lib/components/ui/sidebar';
  import {
    rebuildCalendarData,
    removeCalendarData,
  } from '$lib/data/management';
  import i18n from '$lib/i18n';
  import {
    appCalendarState,
    updateCalendarsVisibility,
  } from '$lib/states/calendar';
  import { copyToClipBoard } from '$lib/utils/clipboard';
  import { toToastErr } from '$lib/utils/toast-i18n';
  import {
    CalendarDays,
    ChevronDown,
    ChevronRight,
    Eye,
    EyeOff,
    Plus,
  } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';

  let isSubmitting = $state(false);
  let addDialogOpen = $state(false);

  let singleSelectedCalendar = $state<string>();
  const selectedCalendarList = $derived.by(() => {
    if (singleSelectedCalendar?.length) {
      return [singleSelectedCalendar];
    }
    return [];
  });
  let isCalendarListOpen = $state(true);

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
        const result = await removeCalendarData(id);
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

<Sidebar.Group>
  <Sidebar.GroupLabel>
    {$i18n.t('sidebar.calendar.groupLabel')}
  </Sidebar.GroupLabel>
  <Sidebar.GroupContent>
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <Sidebar.MenuButton onclick={() => (addDialogOpen = true)}>
          <Plus />
          <span>{$i18n.t('sidebar.calendar.addLabel')}</span>
        </Sidebar.MenuButton>
      </Sidebar.MenuItem>

      <Sidebar.MenuItem>
        <Collapsible.Root bind:open={isCalendarListOpen}>
          <Sidebar.MenuButton
            onclick={() => (isCalendarListOpen = !isCalendarListOpen)}
          >
            <CalendarDays />
            <span>{$i18n.t('calendar.heading')}</span>
            <Sidebar.MenuAction>
              {#if isCalendarListOpen}
                <ChevronRight />
              {:else}
                <ChevronDown />
              {/if}
            </Sidebar.MenuAction>
          </Sidebar.MenuButton>

          <Collapsible.Content>
            <Sidebar.MenuSub>
              {#each $appCalendarState as { id, name, ...restProps } (id)}
                {@const isVisible = !!selectedCalendarList.find(
                  (x) => x === id,
                )}
                <Sidebar.MenuSubItem>
                  <ContextMenu.Root>
                    <ContextMenu.Trigger>
                      <Sidebar.MenuSubItem>
                        <Sidebar.MenuSubButton
                          class="flex items-center justify-between"
                          onclick={() => updateHidden(id, isVisible)}
                        >
                          <span>{name}</span>
                          {#if isVisible}<Eye />{:else}<EyeOff />{/if}
                        </Sidebar.MenuSubButton>
                      </Sidebar.MenuSubItem>
                    </ContextMenu.Trigger>
                    <ContextMenu.Content>
                      <ContextMenu.Label>{name}</ContextMenu.Label>
                      {#if restProps.type === 'url'}
                        <ContextMenu.ContextMenuItem
                          onclick={() => {
                            copyToClipBoard(restProps.url);
                          }}
                        >
                          {$i18n.t('calendar.copyUrl')}
                        </ContextMenu.ContextMenuItem>
                      {/if}
                      <ContextMenu.ContextMenuItem
                        onclick={() => removeCalendar(id)}
                      >
                        {$i18n.t('calendar.remove.label')}
                      </ContextMenu.ContextMenuItem>
                    </ContextMenu.Content>
                  </ContextMenu.Root>
                </Sidebar.MenuSubItem>
              {/each}
            </Sidebar.MenuSub>
          </Collapsible.Content>
        </Collapsible.Root>
      </Sidebar.MenuItem>
    </Sidebar.Menu>
  </Sidebar.GroupContent>
</Sidebar.Group>

<!-- <Sidebar.Group>
  <Sidebar.GroupContent>
    <Sidebar.GroupLabel>{$i18n.t('calendar.heading')}</Sidebar.GroupLabel>
    <Sidebar.GroupAction onclick={() => (addDialogOpen = true)}>
      <Plus />
    </Sidebar.GroupAction>
    <Sidebar.Menu>
      {#each $appCalendarState as { id, name, ...restProps } (id)}
        {@const isVisible = !!selectedCalendarList.find((x) => x === id)}
        <Sidebar.MenuItem>
          <ContextMenu.Root>
            <ContextMenu.Trigger>
              <Sidebar.MenuSubButton>{name}</Sidebar.MenuSubButton>
              <Sidebar.MenuAction onclick={() => updateHidden(id, isVisible)}>
                {#if isVisible}
                  <Eye />
                {:else}
                  <EyeOff />
                {/if}
              </Sidebar.MenuAction>
            </ContextMenu.Trigger>
            <ContextMenu.Content>
              <ContextMenu.ContextMenuLabel>
                {name}
              </ContextMenu.ContextMenuLabel>
              <Separator />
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
        </Sidebar.MenuItem>
      {/each}
    </Sidebar.Menu>
  </Sidebar.GroupContent>
</Sidebar.Group> -->

<CalendarAddDialog bind:open={addDialogOpen} />
