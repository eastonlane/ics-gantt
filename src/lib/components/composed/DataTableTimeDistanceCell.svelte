<script lang="ts">
  import * as Popover from '$lib/components/ui/popover';
  import type { SupportedLocale } from '$lib/types/locale';
  import { mapDateFnsLocale } from '$lib/utils/locale.date';
  import { formatDistanceToNow } from 'date-fns';

  interface Props {
    locale: SupportedLocale;
    time: Date | number | undefined | false;
    dateFormatter: Intl.DateTimeFormat;
    fallbackString?: string;
  }

  let { locale, time, dateFormatter, fallbackString = '' }: Props = $props();
</script>

{#if !time}
  {fallbackString}
{:else}
  <Popover.Root>
    <Popover.Trigger class="capitalize">
      {formatDistanceToNow(time, {
        addSuffix: true,
        locale: mapDateFnsLocale(locale),
      })}
    </Popover.Trigger>
    <Popover.Content class="w-auto max-w-full">
      <span class="text-center">
        {dateFormatter.format(time)}
      </span>
    </Popover.Content>
  </Popover.Root>
{/if}
