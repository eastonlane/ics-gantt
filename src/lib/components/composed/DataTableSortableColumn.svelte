<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { ArrowDownIcon, ArrowUpIcon } from '@lucide/svelte';
  import ArrowUpDownIcon from '@lucide/svelte/icons/arrow-up-down';
  import type { ColumnSort } from '@tanstack/svelte-table';
  import type { ComponentProps } from 'svelte';

  let {
    variant = 'ghost',
    sorting,
    innerText,
    ...restProps
  }: ComponentProps<typeof Button> & {
    sorting?: ColumnSort;
    innerText?: string;
  } = $props();
</script>

<Button {variant} {...restProps}>
  {#if innerText?.length}
    {innerText}
  {/if}
  {@const iconClass = 'ms-2 size-4'}
  {#if !sorting}
    <ArrowUpDownIcon class={iconClass} />
  {:else if sorting.desc}
    <ArrowDownIcon class={iconClass} />
  {:else}
    <ArrowUpIcon class={iconClass} />
  {/if}
</Button>
