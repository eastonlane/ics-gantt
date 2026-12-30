<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import * as Tooltip from '$lib/components/ui/tooltip';
  import i18n from '$lib/i18n';

  let {
    onsubmit,
    onremove,
    submitDisableReason,
    isEdit,
  }: {
    onsubmit: () => void;
    onremove: () => void;
    submitDisableReason?: string;
    isEdit?: boolean;
  } = $props();
  const isSubmitDisabled = $derived(!!submitDisableReason?.length);
</script>

<div>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <span {...props} class="inline-block w-fit">
          <Button
            disabled={isSubmitDisabled}
            aria-disabled={isSubmitDisabled}
            onclick={onsubmit}
          >
            {$i18n.t('filters.applyFilter')}
          </Button>
        </span>
      {/snippet}
    </Tooltip.Trigger>
    {#if isSubmitDisabled}
      <Tooltip.Content side="bottom">
        {submitDisableReason}
      </Tooltip.Content>
    {/if}
  </Tooltip.Root>

  {#if isEdit}
    <Button variant="destructive" onclick={onremove}>
      {$i18n.t('filters.removeFilter')}
    </Button>
  {/if}
</div>
