<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import ArrowUpDownIcon from '@lucide/svelte/icons/arrow-up-down';
  import type { ComponentProps } from 'svelte';

  let {
    variant = 'ghost',
    innerText,
    ...restProps
  }: ComponentProps<typeof Button> & { innerText?: string } = $props();
</script>

<Button {variant} {...restProps}>
  {#if innerText?.length}
    {innerText}
  {/if}
  <ArrowUpDownIcon class="ms-2 size-4" />
</Button>
