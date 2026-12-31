const en = {
  appName: 'ICS Gantt',
  theme: {
    lable: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  language: 'Language',
  loadCalendarsError: 'Unable to load saved calendars:',

  sidebar: {
    navigation: {
      label: 'Navigation',
      root: 'Gantt Chart',
      data: 'Data',
    },
    calendar: {
      groupLabel: 'Calendars',
      addLabel: 'Add new calendar',
    },
    dataPage: {
      navigation: {
        label: 'Tables',
        calendar: 'Calendar Data',
        filterPreset: 'Filter Preset Data',
      },
    },
  },

  common: {
    add: 'Add',
    reset: 'Reset',
    cancel: 'Cancel',
    days: 'day(s)',
    selectDate: 'Select a date',
  },

  filters: {
    recent: 'Recent',
    duration: 'Duration',
    range: 'Date Range',
    blacklist: 'Categories Blacklist',
    whitelist: 'Categories Whitelist',
    placeholder: 'Filter',
    applyFilter: 'Apply This Filter',
    removeFilter: 'Remove filter',
    resetFilters: 'Reset All Filters',
    editor: {
      range: {
        description:
          'Filters events that match one of these three conditions: after a date, before a date, or last between two dates.',
        startDate: {
          label: 'Select Start Date',
          description: 'Unset it to filter from the beginning',
        },
        endDate: {
          label: 'Select End Date',
          description: 'Unset it to filter to the end',
        },
        cause: {
          rangeBoundaryUnset: 'Please set the range.',
          invalidRange: 'Either start or end date is required.',
          invalidRangeError: 'Invalid date range.',
        },
      },
      recent: {
        description:
          'Shows events overlapping the last N days, not only those starting inside it.',
        dayCount: {
          label: 'Days',
          description: 'Number of recent days to show',
        },
      },
      duration: {
        description:
          'Shows events whose duration is equal or less than the given day count.',
        dayCount: {
          label: 'Days',
          description: 'The max duration in days',
        },
      },
      blacklist: {
        description: 'Exclude events by their categories',
        categories: {
          label: 'Categories',
          description: 'Exclude events with the selected categories',
        },
        cause: {
          noCategories: 'At least one category is required',
        },
      },
      whitelist: {
        description: 'Filter events by their categories',
        categories: {
          label: 'Categories',
          description: 'Include only events with all selected categories.',
        },
        cause: {
          noCategories: 'At least one category is required',
        },
      },
    },
    workspace: {
      tittle: 'Calendar Event Filters',
    },
    overview: {
      empty: 'No active filter',
      heading: 'Filter calendar events that:',
    },
    description: {
      range: {
        closed: 'Last between {{start,bold}} and {{end,bold}}',
        after: 'End after {{value,bold}}',
        before: 'Start before {{value, bold}}',
      },
      recent_one: 'In recent {{count, bold}} day',
      recent_other: 'In recent {{count, bold}} days',
      duration_one: 'Last for no more than {{count, bold}} day',
      duration_other: 'Last for no more than {{count, bold}} days',
      whitelist_single: 'Are this category: {{value, bold}}',
      whitelist_multiple: 'Are one these categories: {{value, bold}}',
      blacklist_single: 'Are not this category: {{value, bold}}',
      blacklist_multiple: 'Are none of these categories: {{value, bold}}',
    },
  },

  filterPreset: {
    preview: {
      tittle: 'Previewing filters from preset {{name, bold}}',
    },
    save: {
      'trigger.label': 'Save Preset',
      name: {
        label: 'Name',
        description: 'Name for this filter preset',
      },
      targetCalendarId: {
        description:
          'This preset is applicable only to calendar {{value, bold}}.',
      },
      confirm: {
        label: 'Confirm',
        loading: 'Saving preset',
        success: 'Preset is saved successfully',
      },
      close: {
        label: 'Close',
      },
      error: {
        nameUsed: 'This name is used, please concider another one.',
        noFilters: 'No filters to save!',
      },
    },
    apply: {
      'trigger.label': 'Apply Preset',
      describer: {
        tittle: 'Filter Preset Preview',
        empty: 'Select a preset to preview its fitlers.',
      },
      scopeDescriber: {
        calendarSingle: 'Scoped',
      },
      preset: {
        label: 'Preset to apply',
        description: 'Select a preset and apply its filters.',
        empty: 'No available event filter preset.',
      },
      confirm: {
        label: 'Confirm',
      },
      close: {
        label: 'Close',
      },
    },
    modify: {
      name: {
        label: 'Filter Preset Name',
        description: "Modify filter preset's name (current: {{name,bold}})",
      },
      confirm: {
        label: 'Confirm',
        loading: 'Modifying event filter preset...',
        success: 'Event filter preset is modified successfully.',
      },
    },
  },

  composed: {
    filterDescriberCard: {
      tittle: 'Event Filters Preview',
    },
    dataTableFilter: {
      clear: 'Clear filters',
    },
  },

  calendar: {
    sync: {
      asyncSuccess: 'Calendar Content updated.',
      loading: 'Loading calendar contents.',
      success: 'Calendar contents loaded.',
      error:
        'Failed to fetch the calendar content. Please concider retry it later.',
    },
    heading: 'Calendars',
    copyUrl: 'Copy Subscription URL',
    remove: {
      label: 'Remove',
      loading: 'Removing calendar',
      success: 'Success removing calendar',
    },
    add: {
      tittle: 'Add a new calendar',
      fileTab: 'Import',
      urlTab: 'Subscription',
      name: {
        label: 'Name',
      },
      file: {
        label: 'Select your ICS file',
      },
      url: {
        label: 'Subscription URL',
      },
      checkUrl: {
        loading: 'Checking URL',
      },
      submit: {
        label: 'Add',
        loading: 'Saving calendar',
        success: 'Calendar is saved successfully',
      },
      reset: {
        label: 'Reset',
      },
      cancel: {
        label: 'Cancel',
      },
      error: {
        duplicateName: 'A calendar with this name already exists.',
        invalidContentType: 'The URL does not return an ICS calendar.',
        invalidURL: 'The provided URL is not valid.',
        invalidICS: "The provided item's content isn't valid ICS.",
      },
    },
    modify: {
      name: {
        label: 'Calendar Name',
        description: "Modify calendar's name (current: {{name,bold}})",
      },
      confirm: {
        label: 'Confirm',
        loading: 'Modifying calendar...',
        success: 'Calendar is modified successfully.',
      },
      cancel: { label: 'Cancel' },
    },
  },

  // for common errors only
  error: {
    unexpected: 'Unexpected error.',
    invalidParamter: 'Required paramter not filled or unexpected error.',
    http: 'Network error.',
    http_4xx: "This link doesn't work. Please check the URL and try again.",
    http_5xx:
      "This link isn't working right now. Please try again later, or check the URL.",
  },

  comp: {
    dataTable: {
      pagination: {
        pageDescription:
          '{{from}}-{{to}} of {{totalCount}} · Page {{page}} of {{totalPageCount}}',
        label: {
          previous: 'Previous',
          next: 'Next',
        },
      },
    },
  },

  a11y: {
    close: 'Close',
    toggleSidebar: 'Toggle sidebar',
    sidebar: 'Sidebar',
    mobileSidebarDescription: 'Displays the mobile sidebar.',
  },

  chart: {
    today: 'Today',
    taskName: 'Task name',
    tooltip: {
      name: 'Name',
      startDate: 'Start date',
      endDate: 'End date',
      remainingTime: 'Remaining time',
      finished: 'Finished',
      lessThanOneHour: 'Less than one hour',
      remainingDays_one: '{{count}} day',
      remainingDays_other: '{{count}} days',
      remainingHours_one: '{{count}} hour',
      remainingHours_other: '{{count}} hours',
      description: 'Description',
    },
  },

  data: {
    heading: {
      calendar: 'Calendar Data List',
      filterPreset: 'Event Filter Preset Data List',
    },
    calendar: {
      columns: {
        name: 'Name',
        type: 'Calendar Type',
        createTime: 'Create Time',
        syncTime: 'Last Sync Time',
        url: 'Subscription URL',
      },
      filter: {
        name: { placeholder: 'Filter name' },
        type: {
          label: 'Type',
          item: '{{name}}({{count}})',
        },
      },
      url: {
        title: 'Click to check full URL and copy.',
        copy: {
          title: 'Click to copy the URL',
          success: 'URL is copied.',
        },
      },
      actions: {
        openMenu: 'Open Menu',
        add: { label: 'Add Calendar' },
        view: { label: 'View in Gantt' },
        modify: { label: 'Modify' },
        delete: {
          label: 'Delete',
          loading: 'Deleting calendar...',
          success: 'Calendar is deleted successfully.',
        },
        sync: {
          label: 'Sync now',
          loading: 'Syncing calendar({{name}})...',
          success: 'Success syncing.',
        },
      },
      typeName: {
        url: 'Subscribed',
        file: 'Imported',
      },
    },
    filterPreset: {
      filter: {
        name: { placeholder: 'Filter name' },
        scope: {
          label: 'Scope',
          itemScopeAll: 'All Calendars',
          itemScopeSingleCalendar: 'Calendar {{name}}',
        },
      },
      scopeDescriber: {
        all: 'All calendars',
        calendarSingle: 'Scoped to calendar {{calendarName, bold}}',
      },
      columns: {
        name: 'Name',
        createTime: 'Create Time',
        scope: 'Filter Preset Scope',
      },
      actions: {
        openMenu: 'Open Menu',
        prune: {
          label: 'Prune broken presets',
          loading: 'Deleting broken presets...',
          success: 'All broken preset(s) are deleted.',
        },
        modify: {
          label: 'Modify',
          loading: 'Modifying filter preset...',
          sucess: 'Filter preset is modified successfully.',
        },
        delete: {
          label: 'Delete',
          loading: 'Deleting filter preset...',
          success: 'Filter preset is deleted successfully.',
        },
        preview: {
          label: 'Preview',
        },
      },
    },
  },
} as const;

export default en;
