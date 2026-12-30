<script lang="ts">
  import EventFilterDescriberCard from '$lib/components/composed/EventFilterDescriberCard.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import i18n from '$lib/i18n';
  import type { EventFilterPreset } from '$lib/types/filter-data';
  import type { SupportedLocale } from '$lib/types/locale';
  import { parseTemplate } from '$lib/utils/i18n-template';

  let {
    locale,
    open = $bindable(),
    preset,
  }: {
    locale: SupportedLocale;
    open: boolean;
    preset: EventFilterPreset;
  } = $props();
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <EventFilterDescriberCard
      {locale}
      tittle={parseTemplate(
        $i18n.t('filterPreset.preview.tittle', { name: preset.name }),
      )}
      metadataList={preset.filters}
    />
  </Dialog.Content>
</Dialog.Root>
