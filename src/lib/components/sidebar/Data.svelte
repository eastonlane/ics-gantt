<script lang="ts">
  import * as Collapsible from '$lib/components/ui/collapsible';
  import * as Sidebar from '$lib/components/ui/sidebar';
  import i18n from '$lib/i18n';
  import { ChevronDown, ChevronRight, Sheet } from '@lucide/svelte';

  const navigationList = $derived<{ href: string; label: string }[]>([
    {
      href: '/data#calendar',
      label: $i18n.t('sidebar.dataPage.navigation.calendar'),
    },
    {
      href: '/data#filterPreset',
      label: $i18n.t('sidebar.dataPage.navigation.filterPreset'),
    },
  ]);
  let isNavigationListOpen = $state(true);
</script>

<Sidebar.Group>
  <Sidebar.GroupContent>
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <Collapsible.Root bind:open={isNavigationListOpen}>
          <Sidebar.MenuButton
            onclick={() => (isNavigationListOpen = !isNavigationListOpen)}
          >
            <Sheet />
            <span>{$i18n.t('sidebar.dataPage.navigation.label')}</span>
            <Sidebar.MenuAction>
              {#if isNavigationListOpen}
                <ChevronRight />
              {:else}
                <ChevronDown />
              {/if}
            </Sidebar.MenuAction>
          </Sidebar.MenuButton>
          <Collapsible.Content>
            <Sidebar.MenuSub>
              {#each navigationList as { href, label } (href)}
                <Sidebar.MenuSubItem>
                  <Sidebar.MenuSubButton {href}>
                    {label}
                  </Sidebar.MenuSubButton>
                </Sidebar.MenuSubItem>
              {/each}
            </Sidebar.MenuSub>
          </Collapsible.Content>
        </Collapsible.Root>
      </Sidebar.MenuItem>
    </Sidebar.Menu>
  </Sidebar.GroupContent>
</Sidebar.Group>
