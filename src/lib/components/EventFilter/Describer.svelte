<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import * as Tooltip from '$lib/components/ui/tooltip';
  import i18n from '$lib/i18n';
  import type {
    EventFilterIndentity,
    EventFilterMetadataUnion,
  } from '$lib/types/ics-event-filter';
  import type { SupportedLocale } from '$lib/types/locale';
  import { getFilterIdentity, isSameFilter } from '$lib/utils/ics-event-filter';

  let {
    locale,
    metadataList = [],
    selected,
    onFilterChecked,
  }: {
    locale: SupportedLocale;
    metadataList: EventFilterMetadataUnion[];
    selected?: EventFilterIndentity;
    onFilterChecked?: (filter: EventFilterIndentity) => void;
  } = $props();

  function parseTemplate(template: string) {
    const parts: Array<string | { tag: string; content: string }> = [];
    const regex = /<(\w+)>(.*?)<\/\1>/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(template)) !== null) {
      if (match.index > lastIndex) {
        parts.push(template.slice(lastIndex, match.index));
      }
      parts.push({
        tag: match[1],
        content: match[2],
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < template.length) {
      parts.push(template.slice(lastIndex));
    }

    return parts;
  }

  function describeFilter(
    filter: EventFilterMetadataUnion,
  ): ReturnType<typeof parseTemplate> {
    return parseTemplate(getFilterDescriptionTemplate(filter));
  }

  function getFilterDescriptionTemplate(filter: EventFilterMetadataUnion) {
    const stringifyTimestamp = (ts: number) =>
      new Date(ts).toLocaleDateString(locale);
    switch (filter.type) {
      case 'range':
        if (filter.start && filter.end) {
          return $i18n.t('filters.description.range.closed', {
            start: stringifyTimestamp(filter.start),
            end: stringifyTimestamp(filter.end),
          });
        }
        if (filter.start) {
          return $i18n.t('filters.description.range.after', {
            value: stringifyTimestamp(filter.start),
          });
        }
        if (filter.end) {
          return $i18n.t('filters.description.range.before', {
            value: stringifyTimestamp(filter.end),
          });
        }
        return 'Undefnied filter';
      case 'recent':
        return $i18n.t('filters.description.recent', {
          count: filter.value,
        });
      case 'duration':
        return $i18n.t('filters.description.duration', {
          count: filter.value,
        });
      case 'whitelist':
        return $i18n.t(
          `filters.description.whitelist${filter.value.length > 1 ? '_multiple' : '_single'}`,
          {
            value: filter.value.join(','),
          },
        );
      case 'blacklist':
        return $i18n.t(
          `filters.description.blacklist${filter.value.length > 1 ? '_multiple' : '_single'}`,
          {
            value: filter.value.join(','),
          },
        );
    }
  }

  function getLongTextFromMetadata(metadata: EventFilterMetadataUnion) {
    switch (metadata.type) {
      case 'whitelist':
      case 'blacklist':
        return metadata.value.join(',');
    }
    return;
  }
</script>

{#snippet renderTemplate(parts: ReturnType<typeof parseTemplate>)}
  {#each parts as part (part)}
    {#if typeof part === 'string'}
      <span>{part}</span>
    {:else if part.tag === 'strong'}
      <strong>{part.content}</strong>
    {:else}
      <span>{part.content}</span>
    {/if}
  {/each}
{/snippet}

{#snippet filterDescription(
  isSelected: boolean,
  meta: EventFilterMetadataUnion,
)}
  <Button
    class="min-w-0"
    variant={isSelected ? 'secondary' : 'ghost'}
    onclick={() => onFilterChecked?.(meta)}
  >
    {@render renderTemplate(describeFilter(meta))}
  </Button>
{/snippet}

<div class="flex flex-col items-start">
  <Tooltip.Root>
    <Tooltip.Provider>
      {@const anyActiveFilter = metadataList?.length}
      <h3 class="text-sm font-semibold">
        {$i18n.t(
          anyActiveFilter
            ? 'filters.overview.heading'
            : 'filters.overview.empty',
        )}
      </h3>
      {#if anyActiveFilter}
        {#each metadataList as metadata (getFilterIdentity(metadata))}
          {@const isSelected = selected && isSameFilter(selected, metadata)}
          {@const longText = getLongTextFromMetadata(metadata)}
          {#if longText?.length}
            <Tooltip.Trigger class="max-w-full overflow-hidden">
              {@render filterDescription(!!isSelected, metadata)}
            </Tooltip.Trigger>
            <Tooltip.Content>{longText}</Tooltip.Content>
          {:else}
            {@render filterDescription(!!isSelected, metadata)}
          {/if}
        {/each}
      {/if}
    </Tooltip.Provider>
  </Tooltip.Root>
</div>
