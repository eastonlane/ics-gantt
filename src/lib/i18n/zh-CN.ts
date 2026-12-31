const zhCN = {
  appName: 'ICS 甘特图',
  theme: {
    lable: '主题',
    light: '浅色',
    dark: '深色',
    system: '跟随系统',
  },
  language: '语言',
  loadCalendarsError: '无法加载已保存的日历：',

  sidebar: {
    navigation: {
      label: '导航',
      root: '甘特图页',
      data: '数据页',
    },
    calendar: {
      groupLabel: '日历',
      addLabel: '添加新日历',
    },
    dataPage: {
      navigation: {
        label: '数据表',
        calendar: '日历数据',
        filterPreset: '筛选方案数据',
      },
    },
  },

  common: {
    add: '添加',
    reset: '重置',
    cancel: '取消',
    days: '天',
    selectDate: '选择日期',
  },

  filters: {
    recent: '近期',
    duration: '时长',
    range: '日期范围',
    blacklist: '分类黑名单',
    whitelist: '分类白名单',
    placeholder: '筛选',
    applyFilter: '应用此筛选条件',
    removeFilter: '删除筛选',
    resetFilters: '重置所有筛选',
    editor: {
      range: {
        description:
          '按以下三种模式之一筛选日程：指定日期之后、指定日期之前，或两个日期之间的范围。',
        startDate: {
          label: '选择开始日期',
          description: '留空则从最早开始筛选',
        },
        endDate: {
          label: '选择结束日期',
          description: '留空则筛选到最晚',
        },
        cause: {
          rangeBoundaryUnset: '请设置日期范围。',
          invalidRange: '开始日期和结束日期至少需要填写一个。',
          invalidRangeError: '日期范围无效。',
        },
      },
      recent: {
        description:
          '显示与最近 N 天有重叠的日程，而不仅是开始时间位于其中的日程。',
        dayCount: {
          label: '天数',
          description: '要显示的近期天数',
        },
      },
      duration: {
        description: '显示持续时间小于或等于指定天数的日程。',
        dayCount: {
          label: '天数',
          description: '最大持续时间（天）',
        },
      },
      blacklist: {
        description: '按类别排除日程',
        categories: {
          label: '类别',
          description: '排除具有所选类别的日程',
        },
        cause: {
          noCategories: '至少需要一个类别',
        },
      },
      whitelist: {
        description: '按类别筛选日程',
        categories: {
          label: '类别',
          description: '仅包含具有所有所选类别的日程。',
        },
        cause: {
          noCategories: '至少需要一个类别',
        },
      },
    },
    workspace: {
      tittle: '日程过滤器',
    },
    overview: {
      empty: '没有生效中的筛选条件',
      heading: '将筛选符合以下条件的日程：',
    },
    description: {
      range: {
        closed: '发生在 {{start,bold}}~{{end,bold}} 内',
        after: '结束时间晚于 {{value,bold}}',
        before: '开始时间早于 {{value, bold}}',
      },
      recent_other: '发生在近 {{count, bold}} 天',
      duration_other: '持续时间不超过 {{count, bold}} 天',
      whitelist_single: '类别是 {{value, bold}}',
      whitelist_multiple: '类别是 [{{value, bold}}] 中的任意一种',
      blacklist_single: '类别不是 {{value, bold}}',
      blacklist_multiple: '类别不是 [{{value, bold}}] 中的任意一种',
    },
  },

  filterPreset: {
    preview: {
      tittle: '正在预览筛选方案{{name, bold}}',
    },
    save: {
      'trigger.label': '保存筛选方案',
      name: {
        label: '名称',
        description: '该筛选方案的名称',
      },
      targetCalendarId: {
        description: '该筛选方案仅对日历 {{value, bold}} 生效。',
      },
      confirm: {
        label: '确认',
        loading: '正在保存筛选方案',
        success: '筛选方案已保存',
      },
      close: {
        label: '关闭',
      },
      error: {
        nameUsed: '该名称已被使用，请选择其他名称。',
        noFilters: '没有任何过滤条件！',
      },
    },
    apply: {
      'trigger.label': '应用筛选方案',
      describer: {
        tittle: '预览筛选方案',
        empty: '选择一个筛选方案以在此预览',
      },
      scopeDescriber: {
        calendarSingle: '当前日历专用',
      },
      preset: {
        label: '筛选方案',
        description: '选择需要应用的筛选方案',
        empty: '没有可用的筛选方案',
      },
      confirm: {
        label: '确认',
      },
      close: {
        label: '关闭',
      },
    },
    modify: {
      name: {
        label: '筛选方案名称',
        description: '修改筛选方案名称（当前名称：{{name,bold}}）',
      },
      confirm: {
        label: '确认',
        loading: '正在更改筛选方案。',
        success: '成功更改筛选方案。',
      },
    },
  },

  composed: {
    filterDescriberCard: {
      tittle: '预览事件筛选条件',
    },
    dataTableFilter: {
      clear: '清空过滤器',
    },
  },

  calendar: {
    sync: {
      asyncSuccess: '日历内容已更新。',
      loading: '正在加载日历。',
      success: '日历已加载。',
      error: '加载日历失败，请稍后重试。',
    },
    heading: '日历',
    copyUrl: '复制订阅链接',
    remove: {
      label: '删除',
      loading: '正在删除日历',
      success: '已删除日历',
    },
    add: {
      tittle: '添加新日历',
      fileTab: '导入',
      urlTab: '订阅',
      name: {
        label: '名称',
      },
      file: {
        label: '选择 ICS 文件',
      },
      url: {
        label: '订阅链接',
      },
      checkUrl: {
        loading: '正在检查链接的有效性',
      },
      submit: {
        label: '添加',
        loading: '正在保存日历',
        success: '日历已保存',
      },
      reset: {
        label: '重置',
      },
      cancel: {
        label: '取消',
      },
      error: {
        duplicateName: '已存在同名日历。',
        invalidContentType: '该链接未返回 ICS 日历。',
        invalidURL: '给定的链接无效。',
        invalidICS: '解析 ICS 失败，请检查内容的有效性。',
      },
    },
    modify: {
      name: {
        label: '日历名称',
        description: '修改日历的名称（当前名称：{{name,bold}}）',
      },
      confirm: {
        label: '确认',
        loading: '正在更改日历。',
        success: '成功更改日历。',
      },
      cancel: { label: '取消' },
    },
  },

  // for common errors only
  error: {
    unexpected: '未知异常。',
    invalidParamter: '必填参数不完整或是未知异常。',
    http: '网络异常。',
    http_4xx: '这个链接无法打开，请检查地址后重试。',
    http_5xx: '这个链接暂时无法访问，请稍后重试，或检查地址是否正确。',
  },

  comp: {
    dataTable: {
      pagination: {
        pageDescription:
          '{{from}}-{{to}}/共{{totalCount}}条 · {{page}}/{{totalPageCount}}页',
        label: {
          previous: '上一页',
          next: '下一页',
        },
      },
    },
  },

  a11y: {
    close: '关闭',
    toggleSidebar: '切换侧边栏',
    sidebar: '侧边栏',
    mobileSidebarDescription: '显示移动端侧边栏。',
  },

  chart: {
    today: '跳转至今天',
    taskName: '任务名称',
    tooltip: {
      name: '名称',
      startDate: '开始日期',
      endDate: '结束日期',
      remainingTime: '剩余时间',
      finished: '已结束',
      lessThanOneHour: '不足一小时',
      remainingDays_other: '{{count}} 天',
      remainingHours_other: '{{count}} 小时',
      description: '描述',
    },
  },

  data: {
    heading: {
      calendar: '日历数据表',
      filterPreset: '筛选方案数据表',
    },
    calendar: {
      columns: {
        name: '名称',
        type: '类型',
        createTime: '创建时间',
        syncTime: '最近同步时间',
        url: '订阅',
      },
      filter: {
        name: { placeholder: '根据名称过滤' },
        type: {
          label: '类型',
          item: '{{name}}({{count}})',
        },
      },
      url: {
        title: '点击可以查看并复制完成链接',
        copy: {
          title: '点击将复制链接',
          success: '链接已复制。',
        },
      },
      actions: {
        openMenu: '打开菜单',
        add: { label: '添加新日历' },
        view: { label: '在甘特图中查看' },
        modify: { label: '更改' },
        delete: {
          label: '删除',
          loading: '正在删除日历。',
          success: '成功删除日历。',
        },
        sync: {
          label: '立刻同步',
          loading: '正在同步日历（{{name}}）。',
          success: '成功同步日历。',
        },
      },
      typeName: {
        url: '订阅',
        file: '导入',
      },
    },
    filterPreset: {
      filter: {
        name: { placeholder: '根据名称过滤' },
        scope: {
          label: '作用范围',
          itemScopeAll: '所有日历',
          itemScopeSingleCalendar: '仅日历{{name}}',
        },
      },
      scopeDescriber: {
        all: '所有日历',
        calendarSingle: '日历{{calendarName, bold}}专用',
      },
      columns: {
        name: '名称',
        createTime: '创建时间',
        scope: '作用范围',
      },
      actions: {
        openMenu: '打开菜单',
        prune: {
          label: '删除已失效方案',
          loading: '正在删除已失效方案。',
          success: '成功删除已失效方案。',
        },
        modify: {
          label: '更改',
          loading: '正在更改筛选方案。',
          sucess: '成功更改筛选方案。',
        },
        delete: {
          label: '删除',
          loading: '正在删除筛选方案。',
          success: '成功删除筛选方案。',
        },
        preview: {
          label: '预览',
        },
      },
    },
  },
} as const;

export default zhCN;
