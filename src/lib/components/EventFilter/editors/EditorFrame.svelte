<script lang="ts">
  import type { Snippet } from 'svelte';

  let { class: className, children }: { class?: string; children: Snippet } =
    $props();
</script>

<div class={`my-4 flex flex-col gap-6 ${className?.trimStart() ?? ''}`}>
  {@render children()}
</div>
