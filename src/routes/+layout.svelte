<script lang="ts">
  import { page } from '$app/state';
  import { buttonVariants } from '$lib/components/ui/button';
  import * as Collapsible from '$lib/components/ui/collapsible';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import * as Select from '$lib/components/ui/select';
  import * as Sidebar from '$lib/components/ui/sidebar';
  import { Toaster } from '$lib/components/ui/sonner';
  import { TooltipProvider } from '$lib/components/ui/tooltip';
  import { appStateKey, langKey } from '$lib/const';
  import {
    rebuildCalendarData,
    rebuildFilterPresetData,
  } from '$lib/data/management';
  import i18n, { i18next } from '$lib/i18n';
  import { AppLogger } from '$lib/logger';
  import { createAppState } from '$lib/state.svelte';
  import { sidebarContent } from '$lib/states/sidebar';
  import { CalendarContentStore } from '$lib/stores';
  import type { SupportedLocale } from '$lib/types/locale';
  import {
    ChartNoAxesGantt,
    ChevronDown,
    ChevronRight,
    Compass,
    LayoutList,
  } from '@lucide/svelte';
  import MoonIcon from '@lucide/svelte/icons/moon';
  import SunIcon from '@lucide/svelte/icons/sun';
  import { ModeWatcher, resetMode, setMode } from 'mode-watcher';
  import { onMount, setContext } from 'svelte';
  import { toast } from 'svelte-sonner';
  import './layout.css';

  let { children } = $props();

  onMount(async () => {
    await AppLogger.initLogger();
    await CalendarContentStore.web.init();
    await Promise.all([rebuildCalendarData(), rebuildFilterPresetData()]).catch(
      (error) => {
        toast.error($i18n.t('loadCalendarsError'));
        AppLogger.defaultLogger.error('fail loading data', error);
      },
    );
  });

  const appState = createAppState();
  setContext(appStateKey, appState);

  let isNavigationListOpen = $state(true);
  const navigationList = $derived<{ href: string; label: string }[]>([
    {
      href: '/',
      label: $i18n.t('sidebar.navigation.root'),
    },
    {
      href: '/data',
      label: $i18n.t('sidebar.navigation.data'),
    },
  ]);

  const localeItems: { label: string; value: string }[] = [
    { value: 'zh-CN', label: '简体中文' },
    { value: 'en', label: 'English' },
  ];
  let locale = $state<SupportedLocale>(
    localStorage.getItem(langKey) === 'zh-CN' ? 'zh-CN' : 'en',
  );
  $effect(() => {
    appState.locale = locale;
    localStorage.setItem(langKey, locale);
    document.documentElement.lang = locale;
    void i18next.changeLanguage(locale);
  });
</script>

<Toaster position="top-center" />
<ModeWatcher />
<Sidebar.Provider class="h-svh max-h-svh">
  <Sidebar.Root>
    <Sidebar.Content>
      {@render sidebarNavigationGroup()}

      {#if $sidebarContent}
        {@render $sidebarContent()}
      {/if}
    </Sidebar.Content>

    <Sidebar.Footer></Sidebar.Footer>
    <Sidebar.Rail />
  </Sidebar.Root>
  <Sidebar.Inset class="min-w-0">
    <div class="min-h flex h-full flex-col">
      <div class="header">
        <div class="flex items-center gap-4">
          <Sidebar.Trigger />
          <strong>{$i18n.t('appName')}</strong>
        </div>

        <div class="flex gap-2">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger
              class={buttonVariants({ variant: 'outline', size: 'icon' })}
            >
              <SunIcon
                class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all! dark:scale-0 dark:-rotate-90"
              />
              <MoonIcon
                class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all! dark:scale-100 dark:rotate-0"
              />
              <span class="sr-only">Toggle theme</span>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content
              align="end"
              placeholder={$i18n.t('theme.label')}
            >
              <DropdownMenu.Item onclick={() => setMode('light')}>
                {$i18n.t('theme.light')}
              </DropdownMenu.Item>
              <DropdownMenu.Item onclick={() => setMode('dark')}>
                {$i18n.t('theme.dark')}
              </DropdownMenu.Item>
              <DropdownMenu.Item onclick={() => resetMode()}>
                {$i18n.t('theme.system')}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <Select.Root type="single" bind:value={locale} items={localeItems}>
            <Select.Trigger class="w-45">
              <Select.Value placeholder={$i18n.t('language')} />
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                {#each localeItems as { value, label } (value)}
                  <Select.Item {value} {label} />
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>
      </div>
      <TooltipProvider>
        {@render children()}
      </TooltipProvider>
    </div>
  </Sidebar.Inset>
</Sidebar.Provider>

<footer></footer>

{#snippet sidebarNavigationGroup()}
  <Sidebar.Group>
    <Sidebar.GroupContent>
      <Sidebar.Menu>
        <Sidebar.MenuItem>
          <Collapsible.Root bind:open={isNavigationListOpen}>
            <Collapsible.Trigger>
              <Sidebar.MenuButton>
                <Compass />
                <span>{$i18n.t('sidebar.navigation.label')}</span>
              </Sidebar.MenuButton>
              <Sidebar.MenuAction>
                {#if isNavigationListOpen}
                  <ChevronRight />
                {:else}
                  <ChevronDown />
                {/if}
              </Sidebar.MenuAction>
            </Collapsible.Trigger>
            <Collapsible.Content>
              <Sidebar.MenuSub>
                <Sidebar.MenuSubItem>
                  <Sidebar.MenuSubButton
                    href="/"
                    isActive={page.url.href === '/'}
                  >
                    <ChartNoAxesGantt />{$i18n.t('sidebar.navigation.root')}
                  </Sidebar.MenuSubButton>
                </Sidebar.MenuSubItem>
                <Sidebar.MenuSubItem>
                  <Sidebar.MenuSubButton
                    href="/data"
                    isActive={page.url.href.startsWith('/data')}
                  >
                    <LayoutList />{$i18n.t('sidebar.navigation.data')}
                  </Sidebar.MenuSubButton>
                </Sidebar.MenuSubItem>
              </Sidebar.MenuSub>
            </Collapsible.Content>
          </Collapsible.Root>
        </Sidebar.MenuItem>
      </Sidebar.Menu>
    </Sidebar.GroupContent>
  </Sidebar.Group>
{/snippet}

<style>
  :global(html),
  :global(body) {
    margin: 0;
    padding: 0;
    height: 100%;
    overflow: hidden;
  }

  :root {
    font-family: 'Inter Variable', sans-serif;
    font-size: 16px;
    line-height: 24px;
    font-weight: 400;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-text-size-adjust: 100%;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: var(--background);
    color: var(--foreground);
    border-bottom: 1px solid var(--border);
    padding: 10px 20px;
    transition: background-color 0.3s;
  }
</style>
