// Device profiles supply sample windows only. Model-specific insets are mock inputs. Business breakpoints use available space.
(() => {
  // Each row is [name, engineering width, height, pixel width, height, optional design size].
  // Apple pixels are App Store capture dimensions, not the physical panel.
  const hw = 'https://developer.huawei.com/consumer/cn/doc/';
  const apple = 'https://developer.apple.com/design/human-interface-guidelines/';
  const iosLibrary = 'https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=';
  const sources = {
    duoGuide: iosLibrary + 'Layout%2520Guide',
    bezels: iosLibrary + 'Bezels',
    iosStatus: iosLibrary + 'Status%2520Bars',
    iosTabKit: iosLibrary + 'Tab%2520Bars',
    iosTools: iosLibrary + 'Toolbars',
    layout: hw + 'design-guides/design-layout-basics-0000001795579413/',
    fold: hw + 'best-practices/bpta-foldable-guide/',
    triple: hw + 'best-practices/bpta-multi-device-responsive-layout/',
    wide: hw + 'best-practices/bpta-purax-guide/',
    xt: hw + 'best-practices/bpta-matext-guide/',
    hds: hw + 'doccenter-references/api/ui-design-hdstabs#hdsbarwidthrangeoptions',
    tabs: hw + 'design-guides/bottomtab-0000001956787789/',
    practice: hw + 'design-guides/practices-overview-0000001746498066/',
    harmonyKit: 'https://developer.huawei.com/consumer/cn/design/resource/',
    iosKit: 'https://developer.apple.com/design/resources/#ios-apps',
    capture:
      'https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/',
    duo: apple + 'designing-for-iphone-duo',
    iosTabs: apple + 'tab-bars',
    iosSidebar: apple + 'sidebars',
  };
  const devices = {
    harmony: {
      pura70: ['Pura 70', ['直板', 372, 818, 1256, 2760]],
      view: ['Pura X View', ['阔直板', 440, 744, 1320, 2232]],
      purax: ['Pura X', ['内屏', 440, 707, 1320, 2120, [440, 706]], ['外屏', 326, 326, 980, 980]],
      x5: ['Mate X5', ['内屏', 711, 798, 2224, 2496, [712, 798]], ['外屏', 345, 801, 1080, 2504, [346, 802]]],
      xt: [
        'Mate XT',
        ['三屏', 1107, 776, 3184, 2232, [1108, 776]],
        ['双屏', 712, 776, 2048, 2232],
        ['单屏', 350, 776, 1008, 2232],
      ],
      xmax: [
        'Pura X Max',
        ['内屏横向', 939, 664, 2584, 1828, [940, 665]],
        ['内屏竖向', 664, 939, 1828, 2584, [665, 940]],
        ['外屏', 459, 672, 1264, 1848, [460, 672]],
      ],
      kit: ['华为组件库 · 基准画布', ['手机', 360, 792], ['折叠屏', 740, 834]],
      base: ['原版参考画布 · 非机型', ['直板', 392, 827]],
    },
    android: {
      phone: ['Android 标准直板', ['普通', 360, 800], ['宽屏', 412, 915]],
      fold7: ['Galaxy Z Fold7', ['内屏', 720, 799], ['外屏', 360, 840]],
      tri: ['Galaxy Z TriFold', ['内屏', 1080, 792], ['外屏', 360, 840]],
    },
    ios: {
      p18: ['iPhone 18 Pro', ['直板', 402, 874, 1206, 2622]],
      m18: ['iPhone 18 Pro Max', ['直板', 440, 956, 1320, 2868]],
      pro: ['iPhone 17 Pro Max', ['直板', 440, 956, 1320, 2868]],
      iphone: ['iPhone 15 Pro', ['直板', 393, 852, 1179, 2556]],
      se: ['iPhone SE (第 3 代)', ['直板', 375, 667, 750, 1334]],
      duo: ['iPhone Duo', ['内屏', 951, 669, 2853, 2007], ['外屏', 466, 678, 1398, 2034]],
    },
  };
  // Posture presets for the workbench animation only. Runtime layouts never infer
  // hinge geometry, orientation or device capabilities from these presentation hints.
  const hinges = {
    purax: { axis: 'x', poses: [1, 0], panels: 2 },
    x5: { axis: 'y', poses: [1, 0], panels: 2 },
    xmax: { axis: 'y', poses: [2, 0], panels: 2, portrait: 1 },
    xt: { axis: 'y', poses: [2, 1, 0], panels: 3 },
    fold7: { axis: 'y', poses: [1, 0], panels: 2 },
    tri: { axis: 'y', poses: [1, 0], panels: 3 },
    duo: { axis: 'y', poses: [1, 0], panels: 2 },
  };
  const quickSizes = { harmony: ['pura70','xt'], ios: ['iphone','duo'], android: ['phone','fold7'] };
  function profile({ os, model, pose = 0, basis, width, height }) {
    const row = devices[os]?.[model]?.[pose + 1];
    if (!row) return null;
    const [label, w, h, px, py, design] = row;
    const [a, b] = basis === 'design' && design ? design : [w, h];
    const rotated = a !== b && width === b && height === a;
    const custom = !!width && !rotated && (width !== a || height !== b);
    const policy = { purax: 'wide', view: 'wide', xmax: 'wide', xt: 'triple', x5: 'fold', pura70: 'layout' }[model];
    const templateSize =
      model === 'duo'
        ? sources.duoGuide
        : ['p18', 'm18'].includes(model)
          ? sources.bezels
          : model === 'kit'
            ? sources.harmonyKit
            : null;
    return {
      label,
      rotated,
      templateSize,
      // Mock platform inputs from the preset. Business rules never branch on a product name.
      hints: {
        sideControls: model === 'duo',
        outer: model === 'duo' && pose === 1,
        legacyInsets: model === 'se',
        top: ['p18', 'm18'].includes(model) ? 62 : 54,
        navDoc: model === 'xt' ? sources.xt : sources.practice,
      },
      custom,
      logical: rotated ? [b, a] : [a, b],
      pixels: px ? (rotated ? [py, px] : [px, py]) : null,
      scale: os === 'ios' ? px / w : null,
      engineering: [w, h],
      design: design || null,
      source:
        templateSize ||
        (os === 'ios'
          ? sources.capture
          : policy
            ? sources[design && basis === 'design' ? 'layout' : policy]
            : null),
      sizeKind: templateSize
        ? os === 'ios'
          ? 'Apple UI Kit 27'
          : '华为 Sketch 基准'
        : os === 'ios'
          ? 'App Store 截图 ÷ 倍率'
          : !px
            ? '项目示例'
            : policy === 'layout' || (design && basis === 'design')
              ? '华为设计尺寸'
              : '华为工程窗口',
      template: os === 'ios' ? sources.iosKit : policy || model === 'kit' ? sources.harmonyKit : null,
    };
  }
  const systems = {
    harmony: {
      unit: 'vp',
      type: 'fp',
      hit: 40,
      material: 'HarmonyOS 7 · 沉浸光感',
      note: '顶部连续模糊，搜索与悬浮导航独立承载。前景文字保持实色。用窗口与避让区驱动 GridRow / GridCol。',
      links: {
        响应式布局:
          'https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-multi-device-responsive-layout/',
        布局基础:
          'https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/',
        沉浸光感: 'https://developer.huawei.com/consumer/cn/doc/design-guides/immersivelight-0000002612101053',
        底部与侧边导航: sources.practice,
        悬浮页签: sources.tabs,
        HdsTabs: sources.hds,
        三折叠: sources.xt,
        组件盘点: './capabilities.html',
      },
    },
    android: {
      unit: 'dp',
      type: 'sp',
      hit: 48,
      material: 'Android · Material 3',
      note: '实体导航面和选中指示器，内容按 WindowSizeClass 重排。通过 WindowInsets 与 FoldingFeature 处理系统栏和铰链。',
      links: {
        窗口等级: 'https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes',
        典型布局: 'https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts',
        自适应导航: 'https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation',
        折叠感知: 'https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware',
      },
    },
    ios: {
      unit: 'pt',
      type: 'pt',
      hit: 44,
      material: 'iOS · Liquid Glass',
      note: '搜索、导航与工具使用浮动玻璃和边缘高光。内容卡保持实体。Size Class 随系统环境变化，开发读取系统 traits 和 safeAreaInsets。',
      links: {
        'HIG 布局': 'https://developer.apple.com/design/human-interface-guidelines/layout',
        'Liquid Glass': 'https://developer.apple.com/videos/play/wwdc2025/219/',
        'Duo 适配': sources.duo,
        'Tab bars': sources.iosTabs,
        Sidebars: sources.iosSidebar,
      },
    },
  };
  // Application window, available region, and the measured module are separate axes.
  const limits = {
    android: { width: [600, 840, 1200, 1600], height: [480, 900] },
    harmony: { width: [320, 600, 840, 1440], ratio: [0.8, 1.2] },
    content: { width: [320, 420, 600, 840], height: [480], tight: 320 },
    pane: { minimum: 280, hinge: 16, androidRail: 80 },
    cards: { article: 160, products: 140, shelf: 218, shelfGap: 12, shelfHeight: 500, shelfMax: 3, articleMax: 5, group: 4 },
    ios: { sideWidth: 348, sideHeight: 466, compactHeight: 624, landscapeWidth: 380 },
    showroom: { width: 640, stickyHeight: 670, ratio: [53, 100] },
    stationMap: { width: 720, drawer: [48, 100], list: [332, 0.4, 440], short: 500, tight: 350, wideShort: 400 },
    detail: { width: 720, max: 1024, gap: 20 },
    contact: { max: 560, keyboard: 280, reserve: 144 },
  };
  const [a, b, c, d] = limits.content.width,
    [short] = limits.content.height;
  const modes = [
    ['极窄窗口', 'W < ' + a],
    ['标准单栏', a + ' ≤ W < ' + b],
    ['阔屏单栏', b + ' ≤ W < ' + c],
    ['紧凑横屏', 'W ≥ ' + c + ' 且 H < ' + short],
    ['中型大屏', c + ' ≤ W < ' + d + ' 且 H ≥ ' + short],
    ['宽屏大屏', 'W ≥ ' + d + ' 且 H ≥ ' + short],
  ];
  const tier = (n, breaks) => breaks.filter((x) => n >= x).length;
  function classify(os, w, h) {
    if (os === 'ios') return ['读取系统 traits'];
    if (os === 'android')
      return [
        ['Compact', 'Medium', 'Expanded', 'Large', 'Extra Large'][tier(w, limits.android.width)],
        ['Compact', 'Medium', 'Expanded'][tier(h, limits.android.height)],
      ];
    return [
      ['xs', 'sm', 'md', 'lg', 'xl'][tier(w, limits.harmony.width)],
      ['sm', 'md', 'lg'][tier(h / w, limits.harmony.ratio)],
    ];
  }
  function component(pageId, width, height, route, viewport) {
    const t = limits[pageId];
    if (pageId === 'shopCatalog') {
      const {shelf,shelfGap,shelfHeight,shelfMax}=limits.cards;
      const list=route?.querySelector('.category-results .products');
      const available=list?.getBoundingClientRect ? parseFloat(getComputedStyle(list).width) : width;
      const area=list?.closest('.category-results');
      const usableHeight=area ? parseFloat(getComputedStyle(area).height)-parseFloat(getComputedStyle(area).paddingBottom) : height;
      const columns=Math.min(shelfMax, Math.max(1,Math.floor((available+shelfGap)/(shelf+shelfGap))));
      const showcase=columns>=2 && usableHeight>=shelfHeight;
      return {
        pageId,componentBounds:{width:available,height:usableHeight},driver:'category-results content box',dual:true,columns,showcase,
        condition:'扣除左侧目录和内边距，右栏商品列表按每格至少 '+shelf+'、间隔 '+shelfGap+' 自动换列，最多 '+shelfMax+' 列。单列占满可用宽度，至少两列且右栏净高 ≥ '+shelfHeight+' 时上图下文',
        result:'目录和商品分别滚动，右栏实宽 '+Math.round(available)+'，商品 '+columns+' 列 · '+(showcase?'上图下文':'左图右文'),
        baseline:'左侧目录，右侧单列图文卡。软件服务截图中指示条位于上一行',
        why:'保留商品方图和价格，按真正可用宽度计算。适配版指示条与分类标题同步',
        retain:'当前分类、商品 ID 和返回时的双栏滚动位置',
        fallback:'未采到的分类或详情停在入口。短窗两栏独立滚动',
      };
    }
    if (['storage','noticeDetail'].includes(pageId)) {
      const dual = width >= d && height >= short;
      return {
        pageId,componentBounds:{width,height},driver:'componentBounds.width / height',dual,
        condition:'文章容器宽 ≥ ' + d + ' 且高 ≥ ' + short + ' 时正文和评论分栏',
        result:dual ? '左栏阅读，右栏独立浏览评论，底部操作通栏' : '单列阅读，评论接在文末',
        why:'控制正文行长，展开后对照原文与回复。低矮窗口留出完整阅读高度',
        retain:'正文段落或评论位置、点赞、收藏和本页草稿',
        fallback:'回到单列时按当前阅读区域定位，未采到的回复只保留入口',
      };
    }
    if (pageId === 'date') {
      const columns = width >= limits.detail.width ? 4 : 2;
      return {
        pageId,componentBounds:{width,height},driver:'componentBounds.width',dual:false,
        dateColumns:5,slotColumns:columns,
        condition:'日期保持五格。时段在容器宽达到 ' + limits.detail.width + ' 后从两列增至四列',
        result:'日期通栏，时段 ' + columns + ' 列，按时间顺序换行',
        why:'保留同一行内的日期顺序，增加可见时段，短窗允许滚动',
        retain:'当前日期和已选时段，改日期后清除原时段',
        fallback:'短窗纵向滚动，禁用已满时段，下一步避让底部系统区',
      };
    }
    if (!['showroom', 'stationMap', 'contact'].includes(pageId)) {
      if (!route) return null;
      const sheet = route.classList.contains('j-sheet'),
        paired = !!route.querySelector('.j-pair,.j-parts,.cp-receipt'),
        purchase = !!route.querySelector('.o-build,.o-series,.o-editions'),
        form = !!route.querySelector('input,textarea'),
        reader = !!route.querySelector('.o-reader');
      const threshold = purchase || pageId === 'drive' ? limits.showroom.width : limits.detail.width;
      const tiles = ['pointsGoods', 'moreGoods'].includes(pageId),
        side = pageId === 'manualModels',
        menu = pageId === 'manualVersion';
      const dual = tiles || ((paired || purchase) && width >= threshold);
      const retain =
        {
          status: '当前车辆与状况页签',
          tires: '车辆、轮位与异常提示',
          battery: '车辆、电量和离线状态',
          seat: '座椅位置、当前车型',
          air: '车型、温度与展开项',
          controls: '快捷控制的临时顺序，保存后生效',
          planCar: '出行时间、名称和勾选项目',
          drive: '车型、门店与电话草稿',
          stores: '品牌、城市和类型',
          finance: '方案、机构、方式与期数',
          bill: '456 号枪订单、费用与支付分项',
          billSummary: '452 号枪订单、费用与支付分项',
          models: '面板高度、车系、已选年款和父页表单',
          manual: '车型、章节与展开状态',
          plugs: '站点、交流余量与桩号',
        }[pageId] ||
        (sheet ? '来源页、未提交的输入与选项' : form ? '当前输入及勾选项' : '当前页签、业务选择与滚动上下文');
      return {
        pageId,
        componentBounds: { width, height },
        driver: 'componentBounds.width / height',
        dual,
        condition: tiles
          ? '两列等分商品，缩窄时标题换行'
          : side
            ? '左侧选择区宽 84%，上限 420'
            : menu
              ? '版本菜单限宽 220'
              : sheet
                ? '弹层可用宽度上限 ' + limits.contact.max
                : paired || purchase
                  ? '内容容器宽 ≥ ' +
                    threshold +
                    ' 时分栏' +
                    (paired ? '，上限 ' + limits.detail.max + '，间隔 ' + limits.detail.gap : '')
                  : pageId === 'location'
                    ? '按可用地图区域定位'
                    : reader
                      ? '阅读列上限 ' + limits.contact.max
                      : '单列内容随可用宽度收缩',
        result: tiles
          ? '商品双列'
          : side
            ? '车型选择侧栏'
            : menu
              ? '车型版本菜单'
              : sheet
                ? pageId === 'models' ? (route.dataset?.expanded === 'true' ? '展开态 · 按年款选择' : '半屏态 · 上滑展开') : '选择层内滚动'
                : dual
                  ? pageId === 'drive' ? '左图固定，右侧表单在操作栏上方独立滚动' : '双栏并排'
                  : pageId === 'location'
                    ? '地图与停泊信息'
                    : '单列纵向阅读',
        why: sheet
          ? '选择时保留上一级上下文'
          : form
            ? '输入与操作分离，短窗允许滚动'
            : paired || purchase
              ? '同组信息相邻，窄分区保持阅读顺序'
              : '控制阅读行长，保持返回和内容顺序',
        retain,
        fallback: form
          ? '键盘优先收起，短窗滚动到当前字段'
          : sheet
            ? '关闭后恢复父页，未确认不提交'
            : '空间不足单列滚动，材质不可用时显示实体底色',
      };
    }
    const dual = width >= t.width,
      driver = 'componentBounds.width / height';
    const basis = { pageId, componentBounds: { width, height }, driver };
    if (pageId === 'showroom')
      return {
        ...basis,
        dual,
        sticky: dual && height >= t.stickyHeight,
        compact: !dual && width / height >= t.ratio[0] / t.ratio[1],
        condition:
          '海报容器宽 ≥ ' +
          t.width +
          ' 分栏，双栏且高 ≥ ' +
          t.stickyHeight +
          ' 时海报吸顶。单栏宽高比 ≥ ' +
          t.ratio.join('/') +
          ' 时收紧上下留白',
        result: viewport?.shortPane
          ? '紧凑主视觉与试驾操作并排，权益排在下方'
          : dual
          ? height >= t.stickyHeight
            ? '左侧车型吸顶，右侧权益'
            : '左侧车型随文滚动，右侧权益'
          : '海报在前，权益随正文下滑',
        why: viewport?.shortPane
          ? '可用高度小于 '+limits.content.tight+' 且宽度小于 '+c+'，首屏优先保留车型和两项操作。'
          : '保持车身比例，留出试驾和定购操作区',
        retain: '品牌、车型与历史权益样本',
        fallback: '短窗改随文滚动，底部操作避让系统栏',
      };
    if (pageId === 'stationMap') {
      const [min, ratio, max] = t.list;
      const short = height <= t.short,
        tight = height <= t.tight,
        wideShort = dual && height <= t.wideShort;
      return {
        ...basis,
        dual,
        short,
        tight,
        wideShort,
        listWidth: dual ? Math.min(max, Math.max(min, width * ratio)) : width,
        condition:
          '地图容器宽 ≥ ' +
          t.width +
          ' 并排，列表宽夹在 ' +
          min +
          ' 与 ' +
          max +
          ' 之间，按 ' +
          ratio * 100 +
          '% 计算。高 ≤ ' +
          t.short +
          ' 精简工具，窄窗高 ≤ ' +
          t.tight +
          ' 或宽窗高 ≤ ' +
          t.wideShort +
          ' 进一步压缩',
        result: dual ? '左列表，右地图' : short ? '短窗地图与精简列表' : '主体抽屉 ' + t.drawer.join('% / ') + '%',
        why: '窄窗保留可点的站点，宽窗同时查看列表与位置',
        retain: '已选站点、筛选与抽屉状态',
        fallback: '地图不可用时优先站点列表，短窗精简工具',
      };
    }
    return {
      ...basis,
      dual: false,
      condition:
        '表单最大宽 ' +
        t.max +
        '，键盘与底部系统区取较大值。模拟键盘上限 ' +
        t.keyboard +
        '，标题下至少留 ' +
        t.reserve +
        ' 给输入与操作',
      result: '单列填写，主操作停在可用区底部',
      why: '缩短输入视线移动，避免键盘遮住下一步',
      retain: '日期、时段与本标签页中的草稿',
      fallback: '短窗滚动到焦点，先收键盘再返回',
    };
  }
  function resolve(options) {
    const { os, model, width, height, safe, split = 1, fold, detail = false, pose = 0 } = options;
    const device = profile(options);
    const [w, h] = [Math.floor(width / split), height];
    const hinge = limits.pane.hinge,
      minimum = limits.pane.minimum * 2 + hinge;
    const book = fold === 'book' && w >= minimum,
      table = fold === 'table' && h >= minimum;
    const paneW = book ? Math.floor((w - hinge) / 2) : w,
      paneH = table ? Math.floor((h - hinge) / 2) : h;
    const ios = os === 'ios',
      harmony = os === 'harmony',
      hints = options.previewHints || device?.hints || {},
      duo = ios && !!hints.sideControls,
      outer = duo && !!hints.outer;
    // HIG vertical controls are a system placement of tab/tool bars. They are not a sidebar.
    const vertical =
      duo &&
      paneW >= limits.ios.sideWidth &&
      paneH >= limits.ios.sideHeight &&
      (outer || width > height || split > 1);
    const axis = vertical ? (split > 1 || book ? 'left' : 'right') : 'none';
    const modern = ios && !hints.legacyInsets;
    const landscape = modern && !duo && paneW > paneH && paneW >= limits.ios.landscapeWidth;
    // Project clearance budget. Never use as constants in a native app.
    const axisWidth = vertical ? Math.min(80, Math.max(0, paneW - limits.pane.minimum)) : 0;
    const left = axis === 'left' ? axisWidth : safe && landscape ? 48 : 0;
    const right = axis === 'right' ? axisWidth : safe && landscape ? 48 : 0;
    const top =
      !safe || vertical || landscape
        ? 0
        : duo
          ? 48
          : modern
            ? (hints.top ?? 54)
            : ios
              ? 20
              : os === 'android'
                ? 28
                : 36;
    const bottom = !safe
      ? 0
      : vertical
        ? 12
        : modern
          ? landscape
            ? 20
            : 34
          : ios
            ? 0
            : os === 'android'
              ? 24
              : 32;
    const titleHeight = harmony ? 56 : paneH - top - bottom < short ? 48 : 60;
    const smallAxis = vertical && paneH < limits.ios.compactHeight;
    const tabSize = vertical ? [48, 260] : ios ? [Math.min(paneW - left - right - 32, 346), 62] : null;
    const W = paneW - left - right,
      H = paneH - top - bottom;
    const mode = W < a ? 0 : W < b ? 1 : W < c ? 2 : H < short ? 3 : W < d ? 4 : 5;
    const platform = classify(os, w, h);
    // NavigationSuiteScaffold defaults are based on appWindow, not on the
    // remaining card width. HIMA only overrides them for a single narrow pane.
    const wantsRail = os === 'android' && !platform.includes('Compact') && !table;
    const paneFallback = wantsRail && book && paneW < limits.android.width[0];
    const rail = !detail && wantsRail && !paneFallback ? limits.pane.androidRail : 0;
    const content = W - rail;
    const pairContent = content >= c && H >= short;
    const shortLandscape = content >= c && H < short;
    const tight = H < limits.content.tight;
    const shortPane = tight && content < c;
    const navReason = os !== 'android' ? null : detail ? '详情页释放一级导航区域。'
      : paneFallback ? 'HIMA 单区预览仅使用左区，空间不足时回到底部导航。平台窗口等级不变。'
      : rail ? '应用窗口宽高均非 Compact，使用 NavigationRail。项目预留 ' + rail + ' dp，正文剩余 ' + content + ' dp。'
      : table ? '桌面半折时使用底部 NavigationBar。' : '应用窗口宽或高为 Compact，使用底部 NavigationBar。';
    const columns = harmony ? (paneW < c ? 4 : paneW < d ? 8 : 12) : [4, 4, 4, 8, 8, 12][mode];
    const margin = harmony ? (columns === 4 ? 16 : columns === 8 ? 24 : 32) : mode === 0 ? 12 : 16;
    const gap = harmony ? (columns === 4 ? 8 : columns === 8 ? 12 : 16) : 12;
    const navWidth = harmony ? Math.min(328, content - 2 * margin) : null;
    const navigation = vertical ? 'vertical' : rail ? 'rail' : 'bottom';
    const navLabel = vertical
      ? (axis === 'left' ? '左侧' : '右侧') + '竖向控件'
      : rail
        ? '左侧导航栏'
        : harmony
          ? '悬浮底部页签'
          : ios
            ? '底部 Tab Bar'
            : '底部导航';
    const navSource =
      vertical || duo
        ? sources.duo
        : ios
          ? sources.iosTabs
          : harmony
            ? hints.navDoc || sources.practice
            : systems.android.links.自适应导航;
    const cards = (minimum, max) =>
      Math.min(max, Math.max(1, Math.floor((content - 2 * margin + gap) / (minimum + gap))));
    const column = (content - 2 * margin - (columns - 1) * gap) / columns;
    // Curated groups always contain four SKUs. Keep complete rows (2+2 or 4).
    const capacity = cards(limits.cards.products, limits.cards.group);
    return {
      os,
      model,
      device,
      titleHeight,
      smallAxis,
      tabSize,
      navWidth,
      navigation,
      navLabel,
      navSource,
      axis,
      axisWidth,
      outer,
      insetSource: harmony
        ? '参照华为 Sketch 模板上下占位 36 / 32 vp，真机读取窗口避让区'
        : 'Web 模拟值，实机读取系统避让区',
      w,
      h,
      paneW,
      paneH,
      book,
      table,
      left,
      right,
      top,
      bottom,
      W,
      H,
      mode,
      rail,
      content,
      margin,
      gap,
      columns,
      column,
      feed: cards(limits.cards.article, limits.cards.articleMax),
      accountGroups: pairContent && mode===5 ? 2 : 1,
      pairContent, shortLandscape, navReason, shortPane, tight, low: H < short,
      products: shortPane ? 1 : capacity === 3 ? 2 : capacity,
      posts: cards(292, 3),
      appWindow: { width: w, height: h, source: '模拟应用窗口' },
      systemInsets: {
        top,
        bottom,
        left: axis === 'left' ? 0 : left,
        right: axis === 'right' ? 0 : right,
        source: '模拟占位',
      },
      foldFeatures:
        book || table
          ? [
              {
                type: book ? 'book' : 'table',
                x: book ? paneW : 0,
                y: table ? paneH : 0,
                width: book ? hinge : w,
                height: table ? hinge : h,
                occlusion: '模拟完全遮挡',
                isSeparating: true,
              },
            ]
          : [],
      activePane: {
        x: 0,
        y: 0,
        width: paneW,
        height: paneH,
        scope: book ? '仅左区' : table ? '仅上区' : '全窗',
        dualValidated: false,
      },
      contentBounds: { x: left + rail, y: top, width: content, height: H },
      platform,
      platformSource: ios ? '等待原生 traits' : '按应用窗口模拟',
      paneClass: classify(os, paneW, paneH),
      presetSource: device?.custom
        ? '手动窗口'
        : model === 'base'
          ? '项目实机截图折算'
          : os === 'android'
            ? '工程示例'
            : device?.templateSize || device?.sizeKind === '华为设计尺寸'
              ? '官方设计稿'
              : ios
                ? '截图推算'
                : '官方工程示例',
      ratio: (paneH / paneW).toFixed(2),
      unit: systems[os].unit,
    };
  }
  const api = { devices, hinges, quickSizes, systems, modes, resolve, profile, sources, classify, limits, component };
  if (typeof module !== 'undefined') module.exports = api;
  else window.HimaLayout = api;
})();
