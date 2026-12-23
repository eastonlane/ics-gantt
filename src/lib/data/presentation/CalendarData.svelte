<script lang="ts">
  import { CalendarAddDialog } from '$lib/components/calendar';
  import DataTablePaginationFooter from '$lib/components/composed/DataTablePaginationFooter.svelte';
  import DataTableSortableColumn from '$lib/components/composed/DataTableSortableColumn.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { Input } from '$lib/components/ui/input';
  import * as Table from '$lib/components/ui/table';
  import { appStateKey } from '$lib/const';
  import {
    rebuildCalendarData,
    removeCalendarData,
  } from '$lib/data/management';
  import { loadCalendarContent } from '$lib/data/management/calendar-content';
  import i18n from '$lib/i18n';
  import type { createAppState } from '$lib/state.svelte';
  import { appCalendarState } from '$lib/states/calendar';
  import type { AppIcsCalendar } from '$lib/types/calendar-data';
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
  const columnHelper = createColumnHelper<typeof features, AppIcsCalendar>();

  let appState = getContext<ReturnType<typeof createAppState>>(appStateKey);
  let locale = $derived(appState.locale);
  let dateFormatter = $derived(
    Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }),
  );

  let calendarAddDialogOpen = $state(false);
  let calendarMetadataList = $derived($appCalendarState);

  let columns = $derived(
    columnHelper.columns([
      columnHelper.accessor('name', {
        header: $i18n.t('data.calendar.columns.name'),
      }),
      columnHelper.accessor((row) => translateCalendarType(row.type), {
        header: $i18n.t('data.calendar.columns.type'),
      }),
      columnHelper.accessor('created', {
        header: ({ column }) =>
          renderComponent(DataTableSortableColumn, {
            innerText: $i18n.t('data.calendar.columns.createTime'),
            onclick: column.getToggleSortingHandler(),
          }),
        cell: ({ row }) => dateFormatter.format(row.original.created),
      }),
      columnHelper.accessor((row) => (row.type === 'url' ? row.url : '-'), {
        header: $i18n.t('data.calendar.columns.url'),
      }),
      columnHelper.accessor(
        (row) =>
          row.type === 'url' ? dateFormatter.format(row.lastSync) : '-',
        {
          header: $i18n.t('data.calendar.columns.syncTime'),
        },
      ),
      columnHelper.display({
        id: 'action',
        cell: ({ row }) =>
          renderSnippet(tableAction, { calendar: row.original }),
      }),
    ]),
  );

  const table = $derived(
    createTable({
      features,
      get data() {
        return calendarMetadataList;
      },
      columns,
    }),
  );

  let pagination = $derived(table.atoms.pagination.get());

  let translateCalendarType = $derived(
    (type: AppIcsCalendar['type']): string => {
      switch (type) {
        case 'file':
          return $i18n.t('data.calendar.typeName.file');
        case 'url':
          return $i18n.t('data.calendar.typeName.url');
      }
    },
  );

  function deleteCalendar(calendarId: string) {
    toast.promise(
      async () => {
        const result = await removeCalendarData(calendarId);
        throwErrCodeIfAny(result);
        await rebuildCalendarData();
      },
      {
        loading: $i18n.t('data.calendar.actions.delete.loading'),
        success: $i18n.t('data.calendar.actions.delete.success'),
        error: toToastErr,
      },
    );
  }

  function requestSync(calendar: AppIcsCalendar) {
    if (calendar.type !== 'url') {
      return;
    }
    toast.promise(
      async () => {
        await loadCalendarContent(calendar);
        await rebuildCalendarData();
      },
      {
        loading: $i18n.t('data.calendar.actions.sync.loading'),
        success: $i18n.t('data.calendar.actions.sync.success'),
      },
    );
  }
</script>

<CalendarAddDialog bind:open={calendarAddDialogOpen} />

<div>
  <div class="flex justify-between py-4">
    <!-- Table feature triggers -->
    <div class="flex items-center">
      <Input
        placeholder={$i18n.t('data.calendar.filter.placeholder')}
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

    <!-- Table globa actions -->
    <div class="flex items-center justify-end">
      <Button onclick={() => (calendarAddDialogOpen = true)}>
        {$i18n.t('data.calendar.actions.add.label')}
      </Button>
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
        {#if calendarMetadataList.length > pagination.pageSize && currentPageRowCount % pagination.pageSize > 0}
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
    totalCount={calendarMetadataList.length}
    setPageSize={(size) => table.setPageSize(size)}
    goPreviousPage={() => table.previousPage()}
    disabledGoPreviousPage={!table.getCanPreviousPage()}
    goNextPage={() => table.nextPage()}
    disabledGoNextPage={!table.getCanNextPage()}
  />
</div>

{#snippet tableAction({ calendar }: { calendar: AppIcsCalendar })}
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
            {$i18n.t('data.calendar.actions.openMenu')}
          </span>
          <EllipsisIcon />
        </Button>
      {/snippet}
    </DropdownMenu.Trigger>

    <DropdownMenu.Content>
      <DropdownMenu.Group>
        <DropdownMenu.Item>
          {$i18n.t('data.calendar.actions.rename.label')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => deleteCalendar(calendar.id)}>
          {$i18n.t('data.calendar.actions.delete.label')}
        </DropdownMenu.Item>
      </DropdownMenu.Group>

      <DropdownMenu.Separator />

      {#if calendar.type === 'url'}
        <DropdownMenu.Group>
          <DropdownMenu.Item onclick={() => requestSync(calendar)}>
            {$i18n.t('data.calendar.actions.sync.label')}
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      {/if}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}
