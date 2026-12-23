<script lang="ts">
  import DataTablePaginationFooter from '$lib/components/composed/DataTablePaginationFooter.svelte';
  import DataTableSortableColumn from '$lib/components/composed/DataTableSortableColumn.svelte';
  import { EventFilterPresetPreviewDialog } from '$lib/components/filter-preset';
  import I18nTemplateRender from '$lib/components/i18n-helper/I18nTemplateRender.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { Input } from '$lib/components/ui/input';
  import * as Table from '$lib/components/ui/table';
  import { appStateKey } from '$lib/const';
  import i18n from '$lib/i18n';
  import type { createAppState } from '$lib/state.svelte';
  import { appCalendarState } from '$lib/states/calendar';
  import { eventFilterPresetState } from '$lib/states/filter-preset';
  import { FilterPresetStore } from '$lib/stores';
  import type { EventFilterPreset } from '$lib/types/filter-data';
  import type { EventFilterScopeType } from '$lib/types/ics-event-filter';
  import { parseTemplate } from '$lib/utils/i18n-template';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toToastErr } from '$lib/utils/toast-i18n';
  import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
  import {
    columnFilteringFeature,
    columnVisibilityFeature,
    createColumnHelper,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    createTable,
    filterFn_includesString,
    FlexRender,
    renderComponent,
    renderSnippet,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_text,
    tableFeatures,
  } from '@tanstack/svelte-table';
  import { getContext } from 'svelte';
  import { toast } from 'svelte-sonner';

  const features = tableFeatures({
    columnFilteringFeature,
    columnVisibilityFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    filteredRowModel: createFilteredRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    sortedRowModel: createSortedRowModel(),
    filterFns: { includesString: filterFn_includesString },
    sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  });
  const columnHelper = createColumnHelper<typeof features, EventFilterPreset>();
  let appState = getContext<ReturnType<typeof createAppState>>(appStateKey);
  let locale = $derived(appState.locale);
  let dateFormatter = $derived(
    Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }),
  );

  let previewDialogOpen = $state(false);
  let filterPresetToPreview = $state<EventFilterPreset>();

  let calendarMetadataList = $derived($appCalendarState);
  let filterPresetList = $derived(
    $eventFilterPresetState.map((x) => ({
      ...x,
      isOrphan: (() => {
        switch (x.scope.kind) {
          case 'all':
            return false;
          case 'calendarSingle':
            const targetCalendarId = x.scope.calendarId;
            return calendarMetadataList.every((y) => y.id !== targetCalendarId);
        }
      })(),
    })),
  );

  let columns = $derived(
    columnHelper.columns([
      columnHelper.accessor('name', {
        header: $i18n.t('data.filterPreset.columns.name'),
      }),
      columnHelper.accessor('created', {
        header: ({ column }) =>
          renderComponent(DataTableSortableColumn, {
            innerText: $i18n.t('data.filterPreset.columns.createTime'),
            onclick: column.getToggleSortingHandler(),
          }),
        cell: ({ row }) => dateFormatter.format(row.original.created),
      }),
      columnHelper.accessor('scope', {
        header: $i18n.t('data.filterPreset.columns.scope'),
        cell: ({ row }) =>
          renderSnippet(filterPresetScope, { scope: row.original.scope }),
      }),
      columnHelper.display({
        id: 'action',
        cell: ({ row }) => renderSnippet(tableAction, { preset: row.original }),
      }),
    ]),
  );

  const table = $derived(
    createTable({
      features,
      get data() {
        return filterPresetList;
      },
      columns,
    }),
  );

  let pagination = $derived(table.atoms.pagination.get());

  function getCalenadrNameById(calendarId: string): string | undefined {
    return calendarMetadataList.find((x) => x.id === calendarId)?.name;
  }

  function deletePreset(presetId: string) {
    toast.promise(
      async () => {
        const result = await FilterPresetStore.removeFilters([presetId]);
        throwErrCodeIfAny(result);
      },
      {
        loading: $i18n.t('data.filterPreset.actions.delete.loading'),
        success: $i18n.t('data.filterPreset.actions.delete.success'),
        error: toToastErr,
      },
    );
  }

  function previewFilterPreset(preset: EventFilterPreset) {
    previewDialogOpen = true;
    filterPresetToPreview = preset;
  }

  async function pruneAllOrphanFilterPresets() {
    if (!filterPresetList.length) {
      return;
    }
  }
</script>

{#if filterPresetToPreview}
  <EventFilterPresetPreviewDialog
    {locale}
    bind:open={previewDialogOpen}
    preset={filterPresetToPreview}
  />
{/if}

<div>
  <div class="flex justify-between py-4">
    <div class="flex items-center">
      <Input
        placeholder={$i18n.t('data.filterPreset.filter.placeholder')}
        value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
        onchange={(e) => {
          table.getColumn('name')?.setFilterValue(e.currentTarget.value);
        }}
        oninput={(e) => {
          table.getColumn('name')?.setFilterValue(e.currentTarget.value);
        }}
        class="max-w-sm"
      />
    </div>
  </div>

  <div class="rounded-md border">
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head colspan={header.colSpan}>
                {#if !header.isPlaceholder}
                  <FlexRender {header} />
                {/if}
              </Table.Head>
            {/each}
          </Table.Row>
        {/each}
      </Table.Header>
      <Table.Body>
        {#each table.getRowModel().rows as row (row.id)}
          <Table.Row data-state={row.getIsSelected() && 'selected'}>
            {#each row.getVisibleCells() as cell (cell.id)}
              <Table.Cell>
                <FlexRender {cell} />
              </Table.Cell>
            {/each}
          </Table.Row>
        {:else}
          <Table.Row>
            <Table.Cell colspan={columns.length} class="h-24 text-center">
              No results.
            </Table.Cell>
          </Table.Row>
        {/each}
        {@const currentPageRowCount = table.getRowModel().rows.length}
        {#if filterPresetList.length > pagination.pageSize && currentPageRowCount % pagination.pageSize > 0}
          {#each Array(Math.max(0, pagination.pageSize - currentPageRowCount))}
            <Table.Row class="pointer-events-none opacity-0" aria-hidden="true">
              <Table.Cell colspan={columns.length}>
                <span class="block h-8">&nbsp;</span>
              </Table.Cell>
            </Table.Row>
          {/each}
        {/if}
      </Table.Body>
    </Table.Root>
  </div>

  <DataTablePaginationFooter
    {pagination}
    shownCount={table.getRowModel().rows.length}
    totalCount={filterPresetList.length}
    setPageSize={(size) => table.setPageSize(size)}
    goPreviousPage={() => table.previousPage()}
    disabledGoPreviousPage={!table.getCanPreviousPage()}
    goNextPage={() => table.nextPage()}
    disabledGoNextPage={!table.getCanNextPage()}
  />
</div>

{#snippet filterPresetScope({ scope }: { scope: EventFilterScopeType })}
  {#if scope.kind === 'all'}
    {$i18n.t('data.filterPreset.scopeDescriber.all')}
  {:else if scope.kind === 'calendarSingle'}
    <I18nTemplateRender
      parts={parseTemplate(
        $i18n.t('data.filterPreset.scopeDescriber.calendarSingle', {
          calendarName: getCalenadrNameById(scope.calendarId),
        }),
      )}
    />
  {/if}
{/snippet}

{#snippet tableAction({ preset }: { preset: EventFilterPreset })}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          variant="ghost"
          size="icon"
          class="relative size-8 p-0"
        >
          <span class="sr-only">
            {$i18n.t('data.filterPreset.actions.openMenu')}
          </span>
          <EllipsisIcon />
        </Button>
      {/snippet}
    </DropdownMenu.Trigger>

    <DropdownMenu.Content>
      <DropdownMenu.Group>
        <DropdownMenu.Item onclick={() => previewFilterPreset(preset)}>
          {$i18n.t('data.filterPreset.actions.preview.label')}
        </DropdownMenu.Item>
        <DropdownMenu.Item>
          {$i18n.t('data.filterPreset.actions.rename.label')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => deletePreset(preset.id)}>
          {$i18n.t('data.filterPreset.actions.delete.label')}
        </DropdownMenu.Item>
      </DropdownMenu.Group>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}
