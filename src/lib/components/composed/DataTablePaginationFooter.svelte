<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import * as Select from '$lib/components/ui/select';
  import i18n from '$lib/i18n';

  let {
    shownCount,
    totalCount,
    pagination,
    setPageSize,
    goPreviousPage,
    disabledGoPreviousPage,
    goNextPage,
    disabledGoNextPage,
  }: {
    shownCount: number;
    totalCount: number;
    pagination: { pageIndex: number; pageSize: number };
    setPageSize: (size: number) => void;
    goPreviousPage: () => void;
    disabledGoPreviousPage: boolean;
    goNextPage: () => void;
    disabledGoNextPage: boolean;
  } = $props();
  let from = $derived(pagination.pageIndex * pagination.pageSize + 1);
  let to = $derived(pagination.pageIndex * pagination.pageSize + shownCount);
  let totalPageCount = $derived(
    Math.trunc(totalCount / pagination.pageSize) + 1,
  );

  const pageSizeItems = [5, 10, 20, 50].map((x) => ({
    label: x.toString(),
    value: x.toString(),
  }));
</script>

<div class="flex items-center justify-end gap-2 space-x-2">
  <Select.Root
    type="single"
    value={pagination.pageSize.toString()}
    onValueChange={(value) => setPageSize(Number.parseInt(value))}
    items={pageSizeItems}
  >
    <Select.Trigger class="w-45">
      <Select.Value />
    </Select.Trigger>
    <Select.Content />
    <Select.Content>
      <Select.Group>
        {#each pageSizeItems as item (item)}
          <Select.Item value={item.value}>
            {item.label}
          </Select.Item>
        {/each}
      </Select.Group>
    </Select.Content>
  </Select.Root>

  <div class="text-sm text-muted-foreground">
    {$i18n.t('comp.dataTable.pagination.pageDescription', {
      from,
      to,
      totalCount,
      page: pagination.pageIndex + 1,
      totalPageCount,
    })}
  </div>

  <Button
    variant="outline"
    size="sm"
    onclick={goPreviousPage}
    disabled={disabledGoPreviousPage}
  >
    {$i18n.t('comp.dataTable.pagination.label.previous')}
  </Button>
  <Button
    variant="outline"
    size="sm"
    onclick={goNextPage}
    disabled={disabledGoNextPage}
  >
    {$i18n.t('comp.dataTable.pagination.label.next')}
  </Button>
</div>
