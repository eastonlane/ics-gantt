<script lang="ts">
  import { getContentType } from '$lib/api/http';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import * as ContextMenu from '$lib/components/ui/context-menu';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import * as Sidebar from '$lib/components/ui/sidebar';
  import * as Tabs from '$lib/components/ui/tabs/';
  import { ErrorKey } from '$lib/constants/ipc-response';
  import { rebuildCalendarData } from '$lib/data/management';
  import { getCurrentEnv } from '$lib/env';
  import i18n from '$lib/i18n';
  import {
    appCalendarState,
    updateCalendarsVisibility,
  } from '$lib/states/calendar';
  import { CalendarStore } from '$lib/stores';
  import { copyToClipBoard } from '$lib/utils/clipboard';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toastPromiseAsync } from '$lib/utils/toast';
  import { Eye, EyeOff } from '@lucide/svelte';
  import Plus from '@lucide/svelte/icons/plus';
  import { toast } from 'svelte-sonner';

  let dialogOpen = $state(false);
  let calendarNameList = $derived($appCalendarState.map((x) => x.name));
  let isSubmitting = $state(false);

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

  function isCalendarNameUsed(name: string): boolean {
    return !!calendarNameList.find((x) => x === name);
  }

  function closeDialog() {
    dialogOpen = false;
  }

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

  async function addFileCalendar(form: FormData) {
    if (isSubmitting) return;
    const file = form.get('files') as File;
    const name = form.get('name') as string;
    if (isCalendarNameUsed(name)) {
      toast.error($i18n.t('calendar.add.error.duplicateName'));
      return;
    }

    isSubmitting = true;
    toast.promise(
      (async () => {
        const contents = await file.arrayBuffer();
        const now = new Date().getTime();
        const result = await CalendarStore.addStoredCalendar(
          {
            type: 'file',
            name,
            created: now,
            updated: now,
          },
          [...new Uint8Array(contents)],
        );
        if (!result.ok) {
          throw result.err?.code ?? result.err?.msg;
        }
        rebuildCalendarData();
        closeDialog();
      })().finally(() => (isSubmitting = false)),
      {
        loading: $i18n.t('calendar.add.submit.loading'),
        success: $i18n.t('calendar.add.submit.success'),
        error: toToastErr,
      },
    );
  }

  async function addUrlcalendar(form: FormData) {
    if (isSubmitting) return;
    const name = form.get('name') as string;
    const url = form.get('url') as string;
    if (isCalendarNameUsed(name)) {
      toast.error($i18n.t('calendar.add.error.duplicateName'));
      return;
    }

    isSubmitting = true;
    try {
      await toastPromiseAsync(
        async () => {
          const contentType = await getContentType(url);
          if (contentType?.toLowerCase() !== 'text/calendar') {
            throw new Error();
          }
        },
        {
          loading: $i18n.t('calendar.add.checkUrl.loading'),
        },
      );
    } catch {
      toast.error($i18n.t('calendar.add.error.invalidContentType'));
      return;
    } finally {
      isSubmitting = false;
    }

    isSubmitting = true;
    toast.promise(
      (async () => {
        const result = await CalendarStore.addStoredCalendar({
          type: 'url',
          name,
          url,
          created: new Date().getTime(),
          updated: new Date().getTime(),
          lastSync: new Date().getTime(),
        });
        throwErrCodeIfAny(result);
        rebuildCalendarData();
        closeDialog();
      })().finally(() => (isSubmitting = false)),
      {
        loading: $i18n.t('calendar.add.submit.loading'),
        success: $i18n.t('calendar.add.submit.success'),
        error: toToastErr,
      },
    );
  }

  function toToastErr(err: unknown): string {
    if (typeof err === 'string') {
      return translateErrorKey(err);
    }
    return $i18n.t('error.unexpected');
  }

  export function translateErrorKey(err: string): string {
    switch (err) {
      case ErrorKey.Unexpected:
        return $i18n.t('error.unexpected');
      case ErrorKey.InvalidParamter:
        return $i18n.t('error.invalidParamter');
      case ErrorKey.InvalidURL:
        return $i18n.t('calendar.add.error.invalidURL');
      case ErrorKey.InvalidICS:
        return $i18n.t('calendar.add.error.invalidICS');
    }
    return err;
  }
</script>

<Dialog.Root bind:open={dialogOpen}>
  <Sidebar.Root>
    <Sidebar.Group>
      <Sidebar.GroupLabel>{$i18n.t('calendar.heading')}</Sidebar.GroupLabel>
      <Sidebar.GroupAction>
        <Dialog.Trigger>
          <Plus />
        </Dialog.Trigger>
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

  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{$i18n.t('calendar.add.tittle')}</Dialog.Title>
    </Dialog.Header>

    <Tabs.Root>
      <Tabs.List>
        <Tabs.Trigger value="url">
          {$i18n.t('calendar.add.urlTab')}
        </Tabs.Trigger>
        {#if getCurrentEnv() === 'tauri'}
          <Tabs.Trigger value="file">
            {$i18n.t('calendar.add.fileTab')}
          </Tabs.Trigger>
        {/if}
      </Tabs.List>
      <Tabs.Content value="file">
        <form
          onsubmit={async (e) => {
            e.preventDefault();
            await addFileCalendar(new FormData(e.currentTarget));
          }}
        >
          <Field.Set>
            <Field.Field>
              <Field.Label for="name">
                {$i18n.t('calendar.add.name.label')}
              </Field.Label>
              <Input required name="name" type="text" />
            </Field.Field>

            <Field.Field>
              <Field.Label for="files">
                {$i18n.t('calendar.add.file.label')}
              </Field.Label>
              <Input name="files" required type="file" accept=".ics" />
            </Field.Field>
          </Field.Set>

          {@render formAction()}
        </form>
      </Tabs.Content>
      <Tabs.Content value="url">
        <form
          onsubmit={async (e) => {
            e.preventDefault();
            await addUrlcalendar(new FormData(e.currentTarget));
          }}
        >
          <Field.Set>
            <Field.Field>
              <Field.Label for="name">
                {$i18n.t('calendar.add.name.label')}
              </Field.Label>
              <Input required name="name" type="text" />
            </Field.Field>
            <Field.Field>
              <Field.Label for="url">
                {$i18n.t('calendar.add.url.label')}
              </Field.Label>
              <Input required name="url" type="url" />
            </Field.Field>
          </Field.Set>

          {@render formAction()}
        </form>
      </Tabs.Content>
    </Tabs.Root>
  </Dialog.Content>
</Dialog.Root>

{#snippet formAction()}
  <Dialog.Footer>
    <Button disabled={isSubmitting} type="submit">
      {$i18n.t('calendar.add.submit.label')}
    </Button>
    <Button type="reset">{$i18n.t('calendar.add.reset.label')}</Button>
    <Dialog.Close class={buttonVariants()} type="button">
      {$i18n.t('calendar.add.cancel.label')}
    </Dialog.Close>
  </Dialog.Footer>
{/snippet}
