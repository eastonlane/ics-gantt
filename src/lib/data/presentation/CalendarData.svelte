<script lang="ts">
  import { goto } from '$app/navigation';
  import {
    CalendarAddDialog,
    CalendarModifyDialog,
  } from '$lib/components/calendar';
  import DataTableFilter from '$lib/components/composed/DataTableFilter.svelte';
  import DataTablePaginationFooter from '$lib/components/composed/DataTablePaginationFooter.svelte';
  import DataTableSortableColumn from '$lib/components/composed/DataTableSortableColumn.svelte';
  import DataTableTimeDistanceCell from '$lib/components/composed/DataTableTimeDistanceCell.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { Input } from '$lib/components/ui/input';
  import * as Popover from '$lib/components/ui/popover';
  import * as Table from '$lib/components/ui/table';
  import { appStateKey } from '$lib/const';
  import { RootPageSearchParamKey } from '$lib/constants/query-param';
  import {
    rebuildCalendarData,
    removeCalendarData,
  } from '$lib/data/management';
  import { loadCalendarContent } from '$lib/data/management/calendar-content';
  import i18n from '$lib/i18n';
  import type { createAppState } from '$lib/state.svelte';
  import { appCalendarState } from '$lib/states/calendar';
  import type {
    AppIcsCalendar,
    CalendarTypeUnion,
  } from '$lib/types/calendar-data';
  import { copyToClipBoard } from '$lib/utils/clipboard';
  import { throwErrCodeIfAny } from '$lib/utils/result';
  import { toToastErr } from '$lib/utils/toast-i18n';
  import { CheckIcon, Copy } from '@lucide/svelte';
  import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
  import {
    columnFilteringFeature,
    columnVisibilityFeature,
    createColumnHelper,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    createTable,
    filterFn_arrIncludes,
    filterFn_includesString,
    FlexRender,
    renderComponent,
    renderSnippet,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_datetime,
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
  const columnId = {
    name: 'name',
    type: 'type',
    created: 'created',
  };

  let appState = getContext<ReturnType<typeof createAppState>>(appStateKey);
  const locale = $derived(appState.locale);
  const dateFormatter = $derived(
    Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }),
  );

  let calendarAddDialogOpen = $state(false);
  let calendarModifyDialogOpen = $state(false);
  let calendarToModify = $state<AppIcsCalendar>();
  const calendarMetadataList = $derived($appCalendarState);
  const calendarTypeCountMap = $derived([
    ...$appCalendarState
      .map((x) => x.type)
      .reduce(
        (map, val) =>
          map.has(val) ? map.set(val, map.get(val)! + 1) : map.set(val, 1),
        new Map<CalendarTypeUnion, number>(),
      ),
  ]);

  const columns = $derived(
    columnHelper.columns([
      columnHelper.accessor('name', {
        header: $i18n.t('data.calendar.columns.name'),
      }),
      columnHelper.accessor('type', {
        id: columnId.type,
        header: $i18n.t('data.calendar.columns.type'),
        filterFn: filterFn_arrIncludes,
        cell: ({ row }) => translateCalendarType(row.original.type),
      }),
      columnHelper.accessor('created', {
        id: columnId.created,
        header: ({ column }) =>
          renderComponent(DataTableSortableColumn, {
            sorting: columnSorting.find(({ id }) => id === columnId.created),
            innerText: $i18n.t('data.calendar.columns.createTime'),
            onclick: column.getToggleSortingHandler(),
          }),
        cell: ({ row }) => dateFormatter.format(row.original.created),
        sortFn: sortFn_datetime,
      }),
      columnHelper.accessor('url', {
        header: $i18n.t('data.calendar.columns.url'),
        cell: ({ row }) =>
          renderSnippet(urlCell, {
            calendarId: row.original.id,
            url: row.original.type === 'url' && row.original.url,
          }),
      }),
      columnHelper.accessor('lastSync', {
        header: $i18n.t('data.calendar.columns.syncTime'),
        cell: ({ row: { original: calendar } }) =>
          renderComponent(DataTableTimeDistanceCell, {
            locale,
            time: calendar.type === 'url' && calendar.lastSync,
            dateFormatter,
          }),
      }),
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

  const pagination = $derived(table.atoms.pagination.get());
  const columnFilters = $derived(table.atoms.columnFilters.get());
  const columnSorting = $derived(table.atoms.sorting.get());

  function mapTypeFilterLabel(type: CalendarTypeUnion, count?: number) {
    if (typeof count === 'undefined') {
      return $i18n.t(`data.calendar.typeName.${type}`);
    }
    return $i18n.t('data.calendar.filter.type.item', {
      name: $i18n.t(`data.calendar.typeName.${type}`),
      count,
    });
  }

  function appendTypeFilter(filterType: string) {
    const isTypeFilterExist = columnFilters.some(
      ({ id }) => id === columnId.type,
    );
    table.setColumnFilters((list) =>
      isTypeFilterExist
        ? list.map((x) =>
            x.id === columnId.type
              ? {
                  id: columnId.type,
                  value: [...(x.value as string[]), filterType],
                }
              : x,
          )
        : [...list, { id: columnId.type, value: [filterType] }],
    );
  }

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

  let copiedCalendarId = $state<string>();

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

  function startModifyCalendar(calendar: AppIcsCalendar) {
    calendarModifyDialogOpen = true;
    calendarToModify = calendar;
  }

  function requestSync(calendar: AppIcsCalendar) {
    if (calendar.type !== 'url') {
      return;
    }
    toast.promise(
      loadCalendarContent(calendar, {
        loadInBackground: false,
      }).then(rebuildCalendarData),
      {
        loading: $i18n.t('data.calendar.actions.sync.loading', {
          name: calendar.name,
        }),
        success: $i18n.t('data.calendar.actions.sync.success'),
      },
    );
  }
</script>

<CalendarAddDialog bind:open={calendarAddDialogOpen} />
{#if calendarToModify}
  <CalendarModifyDialog
    bind:open={calendarModifyDialogOpen}
    calendar={calendarToModify}
  />
{/if}

<div>
  <div class="flex justify-between gap-4 py-4">
    <!-- Table feature triggers -->
    <div class="flex items-center">
      <Input
        placeholder={$i18n.t('data.calendar.filter.name.placeholder')}
        value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
        onchange={(e) => {
          table.getColumn('name')?.setFilterValue(e.currentTarget.value);
        }}
        oninput={(e) => {
          table.getColumn('name')?.setFilterValue(e.currentTarget.value);
        }}
        class="max-w-sm"
      />

      <!-- TODO: gt 1 -->
      {#if calendarTypeCountMap.length > 1}
        <DataTableFilter
          label={$i18n.t('data.calendar.filter.type.label')}
          selectedFilters={(
            (columnFilters.find(({ id }) => id === columnId.type)
              ?.value as string[]) ?? []
          ).map((value) => ({
            label: mapTypeFilterLabel(value as CalendarTypeUnion),
            value: value as string,
          }))}
          options={calendarTypeCountMap.map(([type, count]) => ({
            value: type,
            label: mapTypeFilterLabel(type, count),
          }))}
          onAppend={appendTypeFilter}
          onRemove={(filterType) =>
            table.setColumnFilters((list) =>
              list.map((x) =>
                x.id === columnId.type
                  ? {
                      id: columnId.type,
                      value: (x.value as string[]).filter(
                        (y) => y !== filterType,
                      ),
                    }
                  : x,
              ),
            )}
          onResetFilters={() => {
            table.setColumnFilters(() =>
              table.atoms.columnFilters
                .get()
                .filter(({ id }) => id !== columnId.type),
            );
          }}
        />
      {/if}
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

{#snippet urlCell({
  calendarId,
  url,
}: {
  calendarId: string;
  url: false | string;
})}
  {#if url && url.length}
    <div class="flex max-w-80 items-center gap-1 bg-muted/60">
      <Popover.Root>
        <Popover.Trigger
          title={$i18n.t('data.calendar.url.title')}
          class="max-w-full truncate font-mono text-ellipsis"
        >
          {url}
        </Popover.Trigger>
        <Popover.Content class="flex flex-row items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            title={$i18n.t('data.calendar.url.copy.title')}
            onclick={() => {
              copyToClipBoard(url);
              copiedCalendarId = calendarId;
              setTimeout(() => {
                copiedCalendarId = undefined;
              }, 1500);
            }}
          >
            {#if copiedCalendarId === calendarId}
              <CheckIcon />
            {:else}
              <Copy />
            {/if}
          </Button>
          <span class="max-w-full font-mono text-sm break-all">
            {url}
          </span>
        </Popover.Content>
      </Popover.Root>
    </div>
  {/if}
{/snippet}

{#snippet tableAction({ calendar }: { calendar: AppIcsCalendar })}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          variant="ghost"
          title={$i18n.t('data.calendar.actions.openMenu')}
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
        <DropdownMenu.Item
          onclick={() =>
            goto(`/?${RootPageSearchParamKey.calendarId}=${calendar.id}`, {
              replaceState: false,
              noScroll: true,
              keepFocus: true,
            })}
        >
          {$i18n.t('data.calendar.actions.view.label')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => startModifyCalendar(calendar)}>
          {$i18n.t('data.calendar.actions.modify.label')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => deleteCalendar(calendar.id)}>
          {$i18n.t('data.calendar.actions.delete.label')}
        </DropdownMenu.Item>
      </DropdownMenu.Group>

      {#if calendar.type === 'url'}
        <DropdownMenu.Separator />

        <DropdownMenu.Group>
          <DropdownMenu.Item onclick={() => requestSync(calendar)}>
            {$i18n.t('data.calendar.actions.sync.label')}
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      {/if}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}
