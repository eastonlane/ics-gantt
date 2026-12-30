<script lang="ts">
  import I18nTemplateRender from '$lib/components/i18n-helper/I18nTemplateRender.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Field from '$lib/components/ui/field';
  import { Input } from '$lib/components/ui/input';
  import { rebuildFilterPresetData } from '$lib/data/management';
  import i18n from '$lib/i18n';
  import { FilterPresetStore } from '$lib/stores';
  import type { EventFilterPreset } from '$lib/types/filter-data';
  import { parseTemplate } from '$lib/utils/i18n-template';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toast } from 'svelte-sonner';

  let {
    open = $bindable(),
    filterPreset,
    postConfirm,
  }: {
    open: boolean;
    filterPreset: EventFilterPreset;
    postConfirm?: () => void;
  } = $props();

  let isSubmitting = $state(false);

  function confirmModifyFilterPreset(formData: FormData) {
    const name = formData.get('name') as string;
    const updated = { ...filterPreset, name };
    isSubmitting = true;
    toast.promise(
      (async () => {
        const result = await FilterPresetStore.updateFilterPreset(
          filterPreset.id,
          updated,
        );
        throwErrCodeIfAny(result);
        await rebuildFilterPresetData();
        postConfirm?.();
        open = false;
      })().finally(() => (isSubmitting = false)),
      {
        loading: $i18n.t('filterPreset.modify.confirm.loading'),
        success: $i18n.t('filterPreset.modify.confirm.success'),
      },
    );
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        confirmModifyFilterPreset(new FormData(e.currentTarget));
      }}
    >
      <Field.Field>
        <Field.Content>
          <Field.Label for="name">
            {$i18n.t('filterPreset.modify.name.label')}
          </Field.Label>
          <Field.Description>
            <I18nTemplateRender
              parts={parseTemplate(
                $i18n.t('filterPreset.modify.name.description', {
                  name: filterPreset.name,
                }),
              )}
            />
          </Field.Description>
        </Field.Content>
        <Input
          id="name"
          name="name"
          minlength={1}
          value={filterPreset.name}
          required
        />
      </Field.Field>

      <div class="flex w-full justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {$i18n.t('filterPreset.modify.confirm.label')}
        </Button>
      </div>
    </form>
  </Dialog.Content>
</Dialog.Root>
