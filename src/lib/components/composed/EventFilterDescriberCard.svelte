<script lang="ts">
  import { EventFilterDescriber } from '$lib/components/EventFilter';
  import I18nTemplateRender from '$lib/components/i18n-helper/I18nTemplateRender.svelte';
  import * as Card from '$lib/components/ui/card';
  import i18n from '$lib/i18n';
  import type { EventFilterMetadataUnion } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';
  import type { parseTemplate } from '$lib/utils/i18n-template';
  import type { Snippet } from 'svelte';
  let {
    class: className,
    tabindex = 0,
    locale,
    tittle = $i18n.t('composed.filterDescriberCard.tittle'),
    metadataList,
    children = placeholder,
  }: {
    class?: string;
    tabindex?: number | null;
    tittle?: string | ReturnType<typeof parseTemplate>;
    locale: SupportedLocale;
    metadataList?: EventFilterMetadataUnion[];
    children?: Snippet;
  } = $props();
</script>

{#snippet placeholder()}
  <div>No filters metadata yet</div>
{/snippet}

<Card.Root {tabindex} class={`pt-0 ${className}`}>
  <Card.Header class="border-b bg-muted px-4 pt-4">
    <span class="font-semibold">
      {#if typeof tittle === 'string'}
        {tittle}
      {:else}
        <I18nTemplateRender parts={tittle} />
      {/if}
    </span>
  </Card.Header>
  <Card.Content>
    {#if metadataList}
      <EventFilterDescriber {locale} {metadataList} />
    {:else}
      {@render children()}
    {/if}
  </Card.Content>
</Card.Root>
