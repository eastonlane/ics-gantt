<script lang="ts">
  import { parseTemplate } from '$lib/utils/i18n-template';

  let { parts }: { parts: ReturnType<typeof parseTemplate> } = $props();
</script>

{#each parts as part (part)}
  {#if typeof part === 'string'}
    <span>{part}</span>
  {:else if part.tag === 'strong'}
    <strong>{part.content}</strong>
  {:else}
    <span>{part.content}</span>
  {/if}
{/each}
