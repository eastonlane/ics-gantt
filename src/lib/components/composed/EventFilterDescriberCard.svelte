<script lang="ts">
  import { EventFilterDescriber } from '$lib/components/EventFilter';
  import * as Card from '$lib/components/ui/card';
  import i18n from '$lib/i18n';
  import type { EventFilterMetadataUnion } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';
  import type { Snippet } from 'svelte';
  let {
    class: className,
    tabindex,
    locale,
    tittle = $i18n.t('composed.filterDescriberCard.tittle'),
    metadataList,
    children = placeholder,
  }: {
    class?: string;
    tabindex?: number | null;
    tittle?: string;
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
    <span class="font-semibold">{tittle}</span>
  </Card.Header>
  <Card.Content>
    {#if metadataList}
      <EventFilterDescriber {locale} {metadataList} />
    {:else}
      {@render children()}
    {/if}
  </Card.Content>
</Card.Root>
