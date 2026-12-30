<script lang="ts">
  import I18nTemplateRender from '$lib/components/i18n-helper/I18nTemplateRender.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import { rebuildCalendarData } from '$lib/data/management';
  import i18n from '$lib/i18n';
  import { CalendarStore } from '$lib/stores';
  import type { StoredCalendar } from '$lib/types/calendar-data';
  import { parseTemplate } from '$lib/utils/i18n-template';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toast } from 'svelte-sonner';

  let {
    open = $bindable(),
    calendar,
    postConfirm,
  }: {
    open: boolean;
    calendar: StoredCalendar;
    postConfirm?: () => void;
  } = $props();

  let isSubmitting = $state(false);

  function confirmModifyCalendar(formData: FormData) {
    const name = formData.get('name') as string;
    const updated = { ...calendar, name };
    isSubmitting = true;
    toast.promise(
      (async () => {
        const result = await CalendarStore.updateStoredCalendar(
          calendar.id,
          updated,
        );
        throwErrCodeIfAny(result);
        await rebuildCalendarData();
        postConfirm?.();
        open = false;
      })().finally(() => (isSubmitting = false)),
      {
        loading: $i18n.t('calendar.modify.confirm.loading'),
        success: $i18n.t('calendar.modify.confirm.success'),
      },
    );
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        confirmModifyCalendar(new FormData(e.currentTarget));
      }}
    >
      <Field.Field>
        <Field.Content>
          <Field.Label for="name">
            {$i18n.t('calendar.modify.name.label')}
          </Field.Label>
          <Field.Description>
            <I18nTemplateRender
              parts={parseTemplate(
                $i18n.t('calendar.modify.name.description', {
                  name: calendar.name,
                }),
              )}
            />
          </Field.Description>
        </Field.Content>
        <Input
          id="name"
          name="name"
          minlength={1}
          value={calendar.name}
          required
        />
      </Field.Field>

      <div class="flex w-full justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {$i18n.t('calendar.modify.confirm.label')}
        </Button>
      </div>
    </form>
  </Dialog.Content>
</Dialog.Root>
