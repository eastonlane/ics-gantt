<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { buttonVariants } from '$lib/components/ui/button';
  import * as Command from '$lib/components/ui/command';
  import * as Popover from '$lib/components/ui/popover';
  import Separator from '$lib/components/ui/separator/separator.svelte';
  import i18n from '$lib/i18n';
  import { CirclePlus, Square, SquareCheck } from '@lucide/svelte';

  interface Props {
    label: string;
    selectedFilters: FilterOptionItem[];
    options: FilterOptionItem[];
    onResetFilters: () => void;
    onAppend: (value: string) => void;
    onRemove: (value: string) => void;
  }

  let {
    label,
    selectedFilters,
    options,
    onResetFilters,
    onAppend,
    onRemove,
  }: Props = $props();
</script>

<div class="p-2">
  <Popover.Root>
    <Popover.Trigger class={buttonVariants({ variant: 'outline' })}>
      <CirclePlus />
      {label}
      <div class="space-x-1 lg:flex">
        {#if selectedFilters.length}
          <Separator orientation="vertical" />
        {/if}
        {#each selectedFilters as { label } (label)}
          <Badge variant="secondary">{label}</Badge>
        {/each}
      </div>
    </Popover.Trigger>
    <Popover.Content align="start" class="w-auto p-2">
      <Command.Root>
        <Command.List>
          <Command.Group>
            {#each options as { label, value } (value)}
              {@const isSelected = selectedFilters.some(
                ({ value: filterValue }) => filterValue === value,
              )}
              <Command.Item
                onclick={() => (isSelected ? onRemove : onAppend)(value)}
              >
                <span class="flex items-center gap-2">
                  {#if isSelected}
                    <SquareCheck />
                  {:else}
                    <Square />
                  {/if}
                  <span class="font-arial font-normal">{label}</span>
                </span>
              </Command.Item>
            {/each}
          </Command.Group>
        </Command.List>

        {#if selectedFilters.length}
          <Separator />
          <Command.Group>
            <Command.Item onclick={onResetFilters}>
              {$i18n.t('composed.dataTableFilter.clear')}
            </Command.Item>
          </Command.Group>
        {/if}
      </Command.Root>
    </Popover.Content>
  </Popover.Root>
</div>

<style>
  .font-arial {
    font-family: Arial, Helvetica, sans-serif;
  }
</style>
