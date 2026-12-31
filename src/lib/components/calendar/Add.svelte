<script lang="ts">
  import { getContentType } from '$lib/api/http';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import * as Tabs from '$lib/components/ui/tabs/';
  import { ErrorKey } from '$lib/constants/ipc-response';
  import { rebuildCalendarData } from '$lib/data/management';
  import { getCurrentEnv } from '$lib/env';
  import i18n from '$lib/i18n';
  import { AppLogger } from '$lib/logger';
  import { storedCalendarState } from '$lib/states/calendar';
  import { CalendarStore } from '$lib/stores';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toastPromiseAsync } from '$lib/utils/toast';
  import { toToastErr } from '$lib/utils/toast-i18n';
  import { handleErrorWithToast } from '$lib/utils/toast-result';
  import { toast } from 'svelte-sonner';

  let { open = $bindable(false) } = $props();

  const calendarNameList = $derived($storedCalendarState.map((x) => x.name));
  let isSubmitting = $state(false);

  function isCalendarNameUsed(name: string): boolean {
    return !!calendarNameList.find((x) => x === name);
  }

  function closeDialog() {
    open = false;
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
          const result = await getContentType(url);
          throwErrCodeIfAny(result, AppLogger.calendarLogger);
          const contentType = result.data;
          if (
            !contentType ||
            contentType.toLowerCase()?.indexOf('text/calendar') < 0 ||
            contentType.toLowerCase()?.indexOf('text/plain') < 0
          ) {
            throwErrCodeIfAny(
              {
                ok: false,
                err: { code: ErrorKey.InvalidICS },
              },
              AppLogger.calendarLogger,
            );
          }
        },
        {
          loading: $i18n.t('calendar.add.checkUrl.loading'),
        },
      );
    } catch (err) {
      handleErrorWithToast(
        'fail getting content-type',
        err,
        AppLogger.calendarLogger,
      );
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
</script>

<Dialog.Root bind:open>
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
