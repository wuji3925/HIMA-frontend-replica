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
    xtPanel: 'https://consumer.huawei.com/cn/phones/mate-xt-ultimate-design/specs/',
    fold7Panel: 'https://news.samsung.com/global/samsung-galaxy-z-fold7-raising-the-bar-for-smartphones',
    triPanel: 'https://www.samsung.com/us/support/answer/ANS10010265/',
    triClose: 'https://www.samsung.com/us/support/answer/ANS10010261/',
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
      fold7: ['Galaxy Z Fold7', ['内屏', 720, 799, 1968, 2184], ['外屏', 360, 840, 1080, 2520]],
      tri: ['Galaxy Z TriFold', ['内屏', 1080, 792, 2160, 1584], ['外屏', 360, 840, 1080, 2520]],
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
  // Manufacturer pixels describe a panel. An Android app window in dp is only a test input.
  const displayEvidence = {
    xt: {
      panelSource: sources.xtPanel, postureSource: sources.xt,
      postureNote: '单屏、双屏、三屏各有布局。拖到中点可停在双屏。'
    },
    tri: {
      panelSource: sources.triPanel, postureSource: sources.triClose,
      postureNote: '合拢先左后右。网页反向演示展开，仅内外屏两档，换边时刻为项目设定。'
    },
    fold7: {
      panelSource: sources.fold7Panel,
      postureNote: '半折只预览一个可用区，平台窗口等级仍取整个应用窗口。'
    },
    duo: {
      postureSource: sources.duo,
      postureNote: '外屏和横向内屏的页签靠侧边，纵向内屏回到底部。避让区域仍需实机测量。'
    }
  };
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
      ...displayEvidence[model],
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
          : !px || os === 'android'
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
  // 332 for the shortest station list + 348 for its map. With standard detail
  // gutters and a 20-unit gap the same width fits two 306-unit card columns.
  const pairMinimum = 680;
  const limits = {
    android: { width: [600, 840, 1200, 1600], height: [480, 900] },
    harmony: { width: [320, 600, 840, 1440], ratio: [0.8, 1.2] },
    content: { width: [320, 420, 600, 840], height: [480], tight: 320, spread: 960 },
    // HIMA two-column dashboards. These use the height left below the title
    // and above the controls, independently of platform window classes.
    dashboard: { padStart: 640, padStep: 12, padMax: 24, fillMax: 912 },
    pane: { minimum: 280, hinge: 16, androidRail: 80 },
    cards: { article: 160, articleEdge: 8, products: 140, shelf: 218, shelfGap: 12, shelfHeight: 500, shelfMax: 3, articleMax: 5, group: 4 },
    shop: { poster:[1176,886], headerGap:12, groupHeader:60, namePrice:54, clearance:14, rowGap:16 },
    ios: { sideWidth: 348, sideHeight: 466, compactHeight: 624, landscapeWidth: 380, innerTitleEdge: 24, outerTitleEdge: 16 },
    showroom: { width: 640, stickyHeight: 670, ratio: [53, 100] },
    stationMap: { width: pairMinimum, overlayMinHeight:620, drawer: [48, 100], list: [332, 0.4, 440], short: 500, tight: 350, wideShort: 400 },
    detail: { width: pairMinimum, max: 1024, gap: 20, inlineLookupHeight: 670 },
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
  // Workbench arrangements. Component widths refer to .j-flow (after the
  // platform's own controls), never an inferred device category.
  const surfaces = Object.freeze({
    chargeGuide:'story',rateOnly:'tariffGrid', help:'helpGrid', status:'readings', seat:'seat', tires:'tires', booking:'booking',air:'climate',battery:'battery',parts:'maintenance',
    m8Detail:'posters', home:'charger', install:'charger',
    ads:'package', event:'story', ota:'featureReader',guideArticle:'featureReader',offers:'promotion', topic:'story', popular:'story', pointsDetail:'story',
    gallery:'album', prepare:'controls', sentry:'controls', examVideo:'chapter',
    manual:'book', points:'rewards', key:'keys', wear:'keys', s9t:'driveReport',
    intro:'chapter',center:'chapter',manualOTA:'chapter',trunk:'illustrated',window:'illustrated',used:'usedCar',exam:'chapter',announcements:'bulletins',profile:'profile',favorites:'posts',myPosts:'posts',
    notifications:'messageGroups',chargeAlerts:'messageGroups',feedbackForm:'feedbackEntry',serviceSoftware:'activate',
    moreGoods:'merchandise', pointsGoods:'rewardsGrid', feedback:'questions',
    vehicles:'garage', appointments:'records', chargeOrders:'records', plugs:'records',
    software:'records', purchase:'orders', mall:'orders', stores:'stores',
  });
  function arrangement(pageId,width,height,route,viewport) {
    const type=surfaces[pageId], pair=limits.detail.width, wide=width>=pair, expanded=width>=d;
    if (!type) return null;
    const atPair='正文容器宽 ≥ '+pair;
    const record=type==='records', multi=type==='orders'||type==='garage'||type==='stores';
    const spec={
      tariffGrid:['分时费率','从 00:00 起按时间顺序阅读，时段、电费和服务费始终在同一格'],
      helpGrid:['帮助主题','五个分类独立响应，展开后同排显示，客服信息单独成行'],
      readings:['两栏车辆状态','总里程与小计里程同排对齐，车况读数紧跟名称，避免横跨整个展开屏'],
      tires:['轮位与读数','车图按原始长宽比居中，左前、右前、左后、右后读数靠近相应轮位'],
      seat:['左侧座椅图，右侧总开关与提示','按 M8 六座或 M6 五座的实际底图定位前后排功能热区，切换窗口不拉长车内图'],
      booking:['左侧核对车辆，右侧类型和门店','四个可选类型按两行两列排放。门店名称可换行。高度充足时右侧两块与车辆卡上下对齐，矮窗对齐预约类型，门店独占下一行。下一步避开底部系统区'],
      climate:['左侧温度和座舱，右侧空调设置','温度数值与整幅座舱背景居中成组，右侧保持温度刻度、模式、更多和高温保护的操作顺序。展开更多只延长控制侧'],
      battery:['左侧电量与充电状态，右侧设置','不放大控制按钮填屏。电池图等比缩放，上限刻度留在同一卡内。矮窗中电量和整车示意同排，操作入口独占下一行。未连接时保持文字提示与不可执行状态'],
      maintenance:['保养里程与日期并列，下方分两列展示部件','里程和到期日期分别对齐对应的部件列。每项的里程、天数和进度成组显示，宽窗增加组内间距，短窗允许纵向滚动'],
      posters:['海报与购车权益并排','沿用原比例，按净高限制整车宽度，权益继续滚动，试驾和定购单独占位'],
      charger:['左侧家充桩介绍，右侧三步安装说明','两张真机图共用免费勘测、定购和扫码操作。按图上页码顺序并列，保留两个独立深链，操作避开最后一步'],
      package:['左侧功能海报，右侧方案','选项、协议和价格保持相邻，底部购买按钮避让系统区'],
      promotion:['左侧活动礼品，右侧商品','按原比例保留礼品海报。右栏两张商品卡分别保留商品照片、直降金额和价格，窄窗先读海报再读商品。底部报名栏单独占位'],
      featureReader:['封面在左，右侧阅读正文与操作','首图、标题和作者保留在左栏，右栏接入截图中已观察到的下段图文。封面保持 4∶3，左栏可放下时固定。折叠时跟随当前段落，评论随文，底部操作独立。'],
      story:['chargeGuide','popular'].includes(pageId)
        ? ['左侧封面，右侧图文目录','左栏固定封面，右栏按原顺序显示目录。窄屏顶部阅读封面，下滑可达末项。缺完整缩图时仅用已观察到的文字。']
        : pageId==='event'?['左侧活动横幅，右侧时间和报名信息','详情横幅按 1176∶625 完整显示。信息区和头图在可用空间内对齐，报名操作与系统栏分离。']
        : ['左图右文','图片保留原比例，标题、说明与操作形成一组'],
      controls:['左侧整幅示意，右侧操作','保留车身与备车示意图的比例，开关与说明相邻，不因放大图像而挤掉预约或状态'],
      album:['视频和图片并排','标题横跨两列。视频在左，照片在右，各自保留整幅分组缩略图与原始顺序'],
      rewards:['左侧积分与活动，右侧兑换','积分与横幅不分离。三个商品的缩图、标签和价格成组，折回单列时保留更多入口'],
      keys:['左侧设备示意，右侧钥匙管理','页签横跨两栏，车辆和设备状态一起可见'],
      book:['左侧手册封面，右侧章节','安全区内高 ≥ '+short+' 时封面与目录齐高，上限为滚动区高度减上下各 16 和底部避让。仅延伸背景，保持车图比例。矮窗两栏随文滚动'],
      chapter:pageId==='center'
        ? ['左侧媒体占位，右侧章节正文','E573 仅观察到载入中，目录山景和蓝色屏幕都不能充当正文实拍。占位由组件绘制，无需配图。']
        : ['图解与章节并排','保留手册配图或考试横幅的原始比例，说明和已通过状态紧跟对应条目'],
      illustrated:['按章节并排展示图解和步骤','每幅操作示意图保留完整编号与指示线，右侧为对应说明。窄窗按标题、图、方法顺序阅读。共用一份正文，不在折叠后重置章节。'],
      usedCar:['左侧认证说明，右侧查询与门店','车架号和查询同组，服务承诺与入口保持关联，不接入真实查询'],
      bulletins:['左侧专题封面，右侧公告列表','专题封面和内容缩略图各保留 4∶3，三条已采集公告按顺序排列。标题、来源和浏览量由文字控件承载'],
      posts:['两条图文节选并排','图文按原顺序阅读，同一张照片在列表和个人页复用。草稿或本地收藏始终通栏，区分截图节选'],
      profile:['个人资料和动态并排','头像资料与隐私入口不脱离当前用户，内容图按原比例展示'],
      messageGroups:['通知分组','每组标题和开关在同一列。保留从设置或充电服务进入的原始顺序和开关状态'],
      feedbackEntry:['问题描述与补充信息并排','左侧问题类别与描述，右侧附件、时间和日志许可。键盘避让与草稿独立于栅格'],
      activate:['待开通项目','三项软件服务等宽，避免第二行只剩一张。保留独立入口，不触发真实开通'],
      driveReport:['按试驾报告顺序分栏','E1551 至 E1554 依次为问候、试驾车型、数据、更多配置。四段内容保持同一阅读顺序，里程和耗时沿用截图的空值'],
      merchandise:['好物','六件商品按行排列，避免最后一行只有一张在左侧'],
      rewardsGrid:['积分商品','六件商品按两列三行或三列两行排列，保留方形商品图和各自的独立价格。短窗允许滚动'],
      questions:['问题分类','文字自然换行，图标保持原尺寸，反馈记录通栏'],
      garage:['车辆','每辆车的名称、示意图与管理操作保持在同一张卡内'],
      records:['服务记录','筛选条件和页签通栏，卡片按阅读顺序排列'],
      orders:['订单','交易信息、状态和入口保持成组，筛选条件通栏'],
      stores:['门店','三项筛选同排，在各门店卡内完整显示地址和操作'],
    }[type];
    const [label,why]=spec;
    let columns=wide?2:1, condition=atPair+' 时分栏', result=wide?(type==='tariffGrid'?'分时费率 · 两列三行':label):'单列，按原顺序阅读';
    const grid=record||multi||['merchandise','rewardsGrid','questions'].includes(type);
    if (grid) {
      const sizes=record?[1,2,2]:multi?[1,2,3]:type==='questions'?[2,3,4]:
        [2,3,3];
      columns=sizes[expanded?2:wide?1:0];
      condition='正文默认 '+sizes[0]+' 列'+(sizes[0]!==sizes[1]?'，宽 ≥ '+pair+' 改 '+sizes[1]+' 列':'')+
        (sizes[1]!==sizes[2]?'，宽 ≥ '+d+' 改 '+sizes[2]+' 列':'');
      if(type==='stores') {
        const results=route?.querySelectorAll?.('.j-parts > .j-card')?.length;
        if(Number.isInteger(results))columns=Math.max(1,Math.min(results,columns));
        condition+='。有效列数不超过已采集的门店数，零结果时显示一行提示';
      }
      result=label+' · '+columns+' 列';
    } else if(type==='messageGroups') {
      columns=expanded?3:wide?2:1;
      condition=atPair+' 时活动、服务和车辆在左，充电、互动与聊天在右。宽 ≥ '+d+' 时车辆独立成栏';
      result=columns===3?'左侧活动和服务，中间车辆，右侧充电和互动':wide?'通知设置按主题分为两列':'通知顺序单列，充电入口定位到提醒组';
    } else if(type==='activate') {
      columns=expanded?3:1;
      condition='正文宽 ≥ '+d+' 时才将三项服务并排';
      result=label+' · '+columns+' 列';
    } else if(type==='driveReport') {
      columns=width>=limits.content.spread?3:wide?2:1;
      condition=atPair+' 时分两行两列，宽 ≥ '+limits.content.spread+' 时前三段并排，下方配置区通栏';
      result=columns===3?'问候、车型、数据三列，配置六项同排':wide?'问候和车型在上，数据与配置在下':'四段顺序阅读，配置区两列三行';
    } else if(type==='helpGrid') {
      columns=wide?5:2;
      condition=atPair+' 时分类同排，否则末项通栏';
      result=label+' · '+columns+' 列';
    } else if(type==='tires') {
      columns=3;
      condition=atPair+' 时显示轮位名。分区净高 < '+short+' 时用滚动区实高扣除页签和更新时间，按 494∶1080 缩放轮位图';
      result=(wide?'双侧轮位标识和读数，中间为车图':'两侧读数贴近车图，不跨轮位')+
        (viewport?.low?'，每轮压强、温度各一行，前后轮同屏':'');
    } else if(type==='posters') {
      condition=atPair+' 时整车与权益并排。扣除系统区的可用高度 < '+short+' 时操作移至右侧';
      result=(wide?'左侧整车，右侧权益':'整车和权益纵向阅读')+(viewport?.low?'，操作在右':'，操作独立贴底');
    } else if(pageId==='guideArticle'){
      condition=atPair+' 时分栏，分栏后滚动区高度 < '+limits.detail.inlineLookupHeight+' 时查询和插图同排';
      if(wide)result=height<limits.detail.inlineLookupHeight ?
        '左侧封面，右侧覆盖图与站点查询同排，下接用电操作' : '左侧封面，右侧站点查询、覆盖图与用电操作依次排列';
    } else if(type==='charger') {
      condition=atPair+' 时两张竖图同排。分区高度 < '+short+' 时图在左、操作在右，单图仍能切页';
      if (!wide) result=route?.closest?.('#frame')?.dataset.low==='true'
        ? '一张整图，页码和三个操作在右侧' : '每次一张，滑动或点击页码切换，操作独立贴底';
    }
    if(type==='featureReader'){
      condition+='。分区净高 < '+short+' 时按上下栏之间的净高限宽，封面保持 4∶3';
      if(viewport?.low) result+='，封面完整落在操作栏上方';
    }
    const compactNote={
      air:'温度和标签同排，整幅座舱避开系统栏',
      battery:'电量在车图左侧，充电入口另起一行',
      booking:'车图与车型并排，车辆卡和预约类型同高，门店在下方通栏显示',
      seat:'按座椅热区保留图宽，后排可随图纵向滚动',
      points:'收紧积分上下留白，横幅按 1090∶450 完整显示',
      event:'横幅顶边贴齐报名信息，整幅位于报名栏上方',
      offers:'礼品和商品顶端对齐，长图在报名栏上方纵向滚动',
    }[pageId];
    if(compactNote){
      condition+='。分区净高 < '+short+' 时'+compactNote;
      if(viewport?.low && wide)result=pageId==='booking'?compactNote:result+'，'+compactNote;
      else if(viewport?.low)result={
        booking:'车图与车型同排，预约类型和门店依次向下',
        event:'先看整幅活动横幅，再向下查看报名信息',
        offers:'礼品长图和商品依次滚动，报名入口固定',
      }[pageId] || '单列，'+compactNote;
    }
    return {pageId,composition:type,componentBounds:{width,height},
      driver:compactNote?'componentBounds.width, contentBounds.height':(type==='tires'||type==='featureReader')?'componentBounds.width / height, contentBounds.height':'componentBounds.width',
      ...(pageId==='guideArticle'?{inlineLookup:wide && height<limits.detail.inlineLookupHeight}:{}),
      columns,dual:columns===2,condition,result,why,
      retain:pageId==='profile'?'当前个人资料和本次保存的签名':pageId==='plugs'?'站点、交流余量与桩号':({messageGroups:'每一项提醒和当前入口',feedbackEntry:'问题类型、文字草稿与共享日志选择',usedCar:'当前输入的车架号，仅在网页本地',readings:'当前车辆与状况页签',seat:'车型和座椅位置',tires:'当前车辆与告警',booking:'车辆、服务类型和门店',garage:'当前车辆与管理入口',stores:'品牌、城市和类型',package:'已选周期、车型和协议状态',keys:'车辆与钥匙类型',
        featureReader:'当前文章、正文阅读位置、点赞与关注',charger:'家充桩介绍或安装流程，切换后保留选中海报',driveReport:'当前报告与阅读段落，折回后保留所在车型或末段操作区',climate:'车型、温度与展开项',battery:'车辆、电量和离线状态',maintenance:'已选车辆和各部件保养进度',illustrated:'当前章节、图号与滚动进度',chapter:'阅读章节与滚动进度',posters:'当前车型和浏览进度',book:'车型、章节与展开状态'})[type] || '保留当前记录、选项与滚动上下文',
      fallback:'按实际容器回到窄版顺序，短窗纵向滚动。系统材质不可用时采用高对比实体底色'};
  }
  // The header underlay uses the route container. The list/drawer rules use
  // the inner scrollport, which can be shorter by one navigation header.
  function mapHeader(width,height,route) {
    const m=limits.stationMap;
    const css=route?.nodeType && typeof getComputedStyle==='function' ? getComputedStyle(route) : null;
    const w=css?route.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight):width;
    const h=css?route.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom):height;
    return {mapHost:{width:w,height:h},overlay:w<m.width && h>m.overlayMinHeight};
  }
  function component(pageId, width, height, route, viewport) {
    if (surfaces[pageId]) return arrangement(pageId,width,height,route,viewport);
    const t = limits[pageId];
    if (pageId === 'destination' || pageId === 'finance' || ['loanTerm','loanType','repayment','bank'].includes(pageId)) {
      const rect = selector => {
        const el = route?.querySelector?.(selector);
        return el?.offsetWidth ? {width:el.offsetWidth,height:el.offsetHeight} : null;
      };
      const size = (box, unit = '') => box ? ' ' + box.width + ' × ' + box.height + unit : '';
      const unit = viewport?.unit || '';
      const info = {pageId, componentBounds:{width,height}, driver:'componentBounds.width / height',dual:false,columns:1};
      const max = limits.contact.max;
      if (pageId === 'destination') {
        const field=rect('.cp-destination'), back=rect('[data-route-back]');
        return {...info, field, back,
          condition:'E604 · 返回与搜索同一行，输入区最多 '+max+'，结果从标题下方排到键盘上沿',
          result:'搜索框'+size(field,unit)+'，可滚动结果区'+size(info.componentBounds,unit)+'，本地站点匹配',
          baseline:'返回键和搜索框同排，输入后显示本地结果',
          retain:'查询与站点选择，折叠或进入站点再返回继续查找',
          fallback:'先收起键盘。结果过长只滚动列表，不在搜索框上方加第二行标题'};
      }
      if (pageId === 'finance') {
        const total=rect('.hs-total'), fields=rect('.hs-loan');
        return {...info, total, fields,
          condition:'E1814、E1831 · 表单外框最多 '+max+'，先扣标题与历史结果实高，余高给字段',
          result:'字段视口'+size(info.componentBounds,unit)+'，结果栏'+size(total,unit)+'。'+
            (viewport?.low?'短窗缩小行间距，末行可滚到结果栏上方':'结果栏固定，字段单独滚动'),
          baseline:'试算参数在上，底部显示对应历史样本',
          retain:'方案、机构、方式、期数。未采集的组合隐藏金额',
          fallback:'短窗滚动字段。仅比例样本有详情，其他组合不计算或发起交易'};
      }
      const heading=rect('.j-heading'), item=rect('.hs-finance-options button');
      const source={loanTerm:'E457',loanType:'E459',bank:'E461',repayment:'E1827'}[pageId];
      return {...info, heading, item,
        condition:source+' · 单选面板宽度上限 '+max+'，扣除标题和底部系统避让后滚动选项',
        result:'面板'+size(info.componentBounds,unit)+'，固定标题'+size(heading,unit)+'，首项'+size(item,unit)+'。选中后直接回填',
        baseline:'底部单选，当前项右侧显示勾选',
        retain:'原页面、参数和选择。再打开时使当前项可见',
        fallback:'关闭或返回不改选项，窄窗和大字允许内部滚动'};
    }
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
    if (pageId==='legacy') return {...component('showroom',width,height,route,viewport),pageId,
      retain:'历史购车页签、车型与底栏的返回路径'};
    if (pageId==='models' || pageId==='nearby') {
      const css=viewport && route?.nodeType && typeof getComputedStyle==='function' ? getComputedStyle(route) : null;
      const host=css ? route.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight) : (viewport?.content??width);
      const docked=host>=limits.showroom.width;
      const model=pageId==='models',full=route?.dataset?.expanded==='true';
      const flow=css && route.querySelector('.j-flow');
      const sheet=flow && model ? getComputedStyle(flow) : null;
      return {pageId,componentBounds:{width,height},sheetHostWidth:host,driver:'sheetHostWidth',dual:false,docked,
        condition:'扣除两侧避让后，弹层宿主实宽 '+Math.round(host)+'。达到 '+limits.showroom.width+' 时沿试驾表单栏对齐，面板实宽 '+width,
        result:(docked?'右侧表单上方 · ':'底部面板 · ')+(model ? (full?'展开态':'半屏态')+(sheet?' '+Math.round(100*Number(sheet.getPropertyValue(full?'--open':'--rest')))+'%':''):'选择门店'),
        why:'将选择和输入放在同一栏，保持试驾海报可见。车型页签仅在宽度变化时重新定位',
        retain:model?'面板高度、车系、已选年款和父页表单':'门店、车型、手机号草稿及来源',
        fallback:'短窗内滚动，未确认前不替换父页表单'};
    }
    if (pageId==='location') {
      const floated=width>=limits.stationMap.width, low=height<=limits.stationMap.short;
      const head=mapHeader(width,height,route);
      return {...head,pageId, componentBounds:{width,height},driver:'componentBounds.width / height',dual:false,
        condition:'地图铺满，宽 ≥ '+limits.stationMap.width+' 时左下悬浮停泊信息，地图高 ≤ '+limits.stationMap.short+' 时工具横排。宿主窄于 '+limits.stationMap.width+' 且高 > '+limits.stationMap.overlayMinHeight+' 时地图延伸到标题下方',
        result:(floated?'左下停泊卡':'底部停泊卡')+' · '+(low?'顶部横排工具':'右侧工具'),
        why:'停车状态只有一条。保留完整地图视野，车标与停泊卡错开，充电地图仍可并排浏览多站点。深色全程和浅色宽窗分层示意，避免折叠时明暗跳变',
        retain:'离线视野、缩放比例、当前车辆及更新时间',fallback:'地图不可用时保留最后更新时间和非实时状态，闪灯鸣笛不执行'};
    }
    if (['storage','noticeDetail','arrow'].includes(pageId)) {
      const tracked=pageId!=='arrow', dual=tracked && width >= limits.detail.width && height >= short;
      const lead=!!viewport?.low && width>=b;
      return {
        pageId,componentBounds:{width,height},driver:'componentBounds.width / height, contentBounds.height',dual,lead,
        condition:(tracked?'文章容器宽 ≥ ' + limits.detail.width + ' 且高 ≥ ' + short + ' 时正文和评论分栏。':'本篇没有评论正文样本。')+
          '分区净高 < '+short+' 且文章宽 ≥ '+b+' 时只把封面和标题并排',
        result:dual ? '左栏阅读，右栏独立浏览评论，底部操作通栏' :
          (lead?'封面与标题同排，正文通栏':'单列阅读')+(tracked?'，评论接在文末':'，暂无评论区样本'),
        why:'低窗先为标题栏和底部操作留高，按 4∶3 缩放封面。正文始终保留可读行宽',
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
    if(pageId==='config') {
      const dual=width>=limits.showroom.width, compact=!!viewport?.low;
      return {pageId,componentBounds:{width,height},driver:'componentBounds.width / height, contentBounds.height',dual,
        condition:'选配容器宽 ≥ '+limits.showroom.width+' 时左右 1.15∶1。分区净高 < '+short+' 时轮毂图与名称同排，窄窗车图高度取滚动区的 53%，至少 76',
        result:(dual?'左侧整车，右侧选项':'整车在上，选项在下')+(compact?'，压缩页签留白，轮毂价格紧跟款式':'，选项按两列排布'),
        why:'按总价栏实高扣减滚动区，保留轮胎与底部进度线。车图和价格反映同一选择',
        retain:'当前外观或轮毂页签、车色、轮毂、总价',fallback:'空间不足滚动选择。缺少样张的组合不模拟报价'};
    }
    if(pageId==='travel') {
      const dual=width>=limits.detail.width;
      return {
        pageId,componentBounds:{width,height},driver:'componentBounds.width, contentBounds.height',
        dual,columns:dual?2:1,condition:'正文宽 ≥ '+limits.detail.width+' 时图文并排。分区净高 < '+short+' 时车图和租包车切换成组，地点优先显示',
        result:viewport?.low
          ? dual?'左侧切换与车图，右侧起讫地点、日期和方案':'切换旁显示整幅小图，下方依次查看地点、时间和方案'
          : dual?'左侧出行车图，右侧起讫地点和方案':'选择出行方式、核对地点、查看车图和方案',
        why:'E2196、E2199 的车型图与出行方式对应。按图幅缩放，避免套餐文字把车图推到预订栏下',
        retain:'租车或包车出行、已选套餐',fallback:'保留地址与时间，纵向滚动查看套餐，预订仅为本地预览',
      };
    }
    if(pageId==='film'||route?.querySelector?.('.j-empty')) {
      const film=pageId==='film', gun=pageId==='stationDC';
      return {
        pageId,componentBounds:{width,height},driver:'contentBounds.height',dual:false,columns:1,
        condition:'分区净高 < '+short+' 时'+(film?'扣除底部系统区，按可用宽高等比容纳视频封面':'缩减插图与上方空白，优先显示原因与已有操作'),
        result:film?'单列整帧，样本说明在画面下方':gun&&viewport?.low?'插图与说明同排，下方为信用付与扫码':'空状态图文单列，保留原页签和已有操作',
        why:film?'E2024 仅有封面，避免截掉上缘或误示播放能力':'空状态也要说明当前筛选结果，避免高留白把提示推到屏幕外',
        retain:film?'返回时保留图集位置':'保留当前筛选项和来源页',
        fallback:film?'无视频时保留说明':'无图仍显示原因，短窗允许纵向滚动',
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
      const side = pageId === 'manualModels',
        menu = pageId === 'manualVersion';
      const dual = (paired || purchase) && width >= threshold;
      const hasPoster = pageId === 'drive' && !!route.querySelector('.trial-art');
      const shortTrial = hasPoster && viewport?.low;
      const retain =
        {
          controls: '快捷控制的临时顺序，保存后生效',
          planCar: '出行时间、名称和勾选项目',
          editSignature: '本次编辑的签名与计数，点击取消不修改原文',
          avatarView: '回到当前个人主页的滚动位置',
          drive: '车型、门店与电话草稿',
          finance: '方案、机构、方式与期数',
          purchaseDetail: '末笔享界 S9 的商品、体验中心及购买人字段',
          bill: '456 号枪订单、费用与支付分项',
          billSummary: '452 号枪订单、费用与支付分项',
        }[pageId] ||
        (sheet ? '来源页、未提交的输入与选项' : form ? '当前输入及勾选项' : '当前页签、业务选择与滚动上下文');
      return {
        pageId,
        componentBounds: { width, height },
        driver: 'componentBounds.width / height',
        dual,
        condition: side
            ? '左侧选择区宽 84%，上限 420'
            : menu
              ? '左沿对齐车型按钮，向下留 8，宽 9.5em，在 148–220 内按字号调节，左右各留至少 12'
              : sheet
                ? '弹层可用宽度上限 ' + limits.contact.max
                : paired || purchase
                  ? '内容容器宽 ≥ ' +
                    threshold +
                    ' 时分栏' +
                    (paired ? '，上限 ' + limits.detail.max + '，间隔 ' + limits.detail.gap : '') +
                    (hasPoster ? '。分区高 < '+short+' 时，双栏收紧字段间距，单列将整图与填写入口同排' : '')
                  : reader
                      ? '阅读列上限 ' + limits.contact.max
                      : '单列内容随可用宽度收缩',
        result: side
            ? '车型选择侧栏'
            : menu
              ? '车型版本菜单在封面内展开，超过安全高度时内部滚动'
              : sheet
                ? '选择层内滚动'
                : dual
                  ? shortTrial ? '整张海报靠左，避开返回键。右侧收紧行距，保留车型、门店、电话与底部操作。空间不足时仅滚动字段'
                    : hasPoster ? '左图固定，右侧按标题、字段与操作栏实高居中。空间不足时字段在按钮上方独立滚动' : '双栏并排'
                  : shortTrial ? '短窗左侧车型与填写入口，右侧整图，下方填写表单' : '单列纵向阅读',
        why: ['edition','series'].includes(pageId)
          ? 'E1973 与 E1908 保留年款和车系的排列顺序。空余高度由卡组上下平分，高度不足从首项开始滚动。深色卡片只处理车图外的白底'
          : menu
          ? 'E755 的版本菜单与车型相邻。展开屏按按钮实际位置重算，保留右侧章节'
          : sheet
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
    if (pageId === 'showroom') {
      const benefits=route ? !!route.querySelector('.o-details>img') : true;
      const third=width>=limits.content.spread && benefits;
      const first=height>=t.stickyHeight?'左侧车型吸顶':'左侧车型随文滚动';
      return {
        ...basis,
        dual,columns:third?3:dual?2:1,hasBenefits:benefits,
        sticky: dual && height >= t.stickyHeight,
        compact: !dual && width / height >= t.ratio[0] / t.ratio[1],
        condition:
          '海报容器宽 ≥ ' +
          t.width +
          ' 分栏，有权益稿且宽 ≥ '+limits.content.spread+' 时工具和门店独立成栏。分栏且高 ≥ ' +
          t.stickyHeight +
          ' 时海报吸顶。单栏宽高比 ≥ ' +
          t.ratio.join('/') +
          ' 时收紧上下留白。可用高度 < '+short+' 时车图和操作并排',
        result: viewport?.low
          ? '整车与选车操作并排，'+(benefits?'权益与工具':'工具和门店')+(dual?'在右栏':'在下方')
          : dual
          ? first+(third?'，中栏权益，右栏工具和门店':benefits?'，右侧权益与工具':'，右侧工具和门店')
          : benefits?'海报在前，权益随正文下滑':'海报在前，工具和门店随正文下滑',
        why: viewport?.low
          ? '可用高度小于 '+short+'，将品牌和两项操作移到竖图旁，避免首屏只露出天空和标题。'
          : third?'缩短权益长图的行宽，让车型、权益、配置入口同时可见。保持整车与操作区完整。'
          : benefits?'保持车身比例，留出试驾和定购操作区':'本车型未提供权益长图，避免挪用其他车型图片或留出空栏',
        retain: '品牌、车型与历史权益样本',
        fallback: '短窗改随文滚动，底部操作避让系统栏',
      };
    }
    if (pageId === 'stationMap') {
      const [min, ratio, max] = t.list;
      const short = height <= t.short,
        tight = height <= t.tight,
        wideShort = dual && height <= t.wideShort;
      return {
        ...basis,
        ...mapHeader(width,height,route),
        floatingList:dual && !short,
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
          '% 计算。宽窗高 > '+t.short+' 时左侧列表按内容收高，底图延伸至其下方。高 ≤ ' +
          t.short +
          ' 精简工具，窄窗高 ≤ ' +
          t.tight +
          ' 或宽窗高 ≤ ' +
          t.wideShort +
          ' 进一步压缩。宿主宽 < '+t.width+' 且高 > '+t.overlayMinHeight+' 时地图延伸到标题下方',
        result: dual ? (short?'左列表，右地图':'左侧浮动列表，右侧站点视野') : short ? '短窗地图与精简列表' : '主体抽屉 ' + t.drawer.join('% / ') + '%',
        why: '窄窗保留可点的站点，宽窗同时查看列表与位置。深色全程和浅色宽窗分层示意，地名优先避让站点',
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
    const cards = (minimum, max, edge=margin) =>
      Math.min(max, Math.max(1, Math.floor((content - 2 * edge + gap) / (minimum + gap))));
    // A narrow cover can still hold the observed pair. Recover only the
    // necessary inset from the feed itself, never from the system safe area,
    // masthead, full-width story or a user-selected single-column layout.
    const {article,articleMax,articleEdge}=limits.cards;
    const spare=(content-2*article-gap)/2;
    const feedInset=spare>=articleEdge?Math.min(margin,Math.floor(spare)):margin;
    const feed=cards(article,articleMax,feedInset);
    const column = (content - 2 * margin - (columns - 1) * gap) / columns;
    // Curated groups always contain four SKUs. Keep complete rows (2+2 or 4).
    const capacity = cards(limits.cards.products, limits.cards.group);
    const products=shortPane ? 1 : H < short ? Math.min(2,capacity) : capacity === 3 ? 2 : capacity;
    // Keep the first four prices above a floating tab bar. A 4:3 campaign
    // plus three squares share the top row. Row two contains four squares.
    // Below the minimum card width keep usable cards and scroll instead.
    const shop=limits.shop, aspect=shop.poster[0]/shop.poster[1];
    const dock=navigation!=='bottom'?0:ios?tabSize[1]:harmony?56:76;
    const dashboardRoom=Math.max(0,H-titleHeight-dock-(navigation==='vertical'?16:0));
    const panel=limits.dashboard;
    const pairPad=Math.max(0,Math.min(panel.padMax,(dashboardRoom-panel.padStart)/panel.padStep));
    const pairHeight=Math.min(panel.fillMax,dashboardRoom);
    // Two vs three peer groups are decided by usable content, after the rail.
    const groupColumns=pairContent ? (content>=d ? 3:2) : 1;
    const accountQuickColumns=groupColumns===2 ? 1 : content<(options.bigText?b:a) ? 1 : 2;
    const budget=H-titleHeight-dock-shop.headerGap-shop.groupHeader-shop.namePrice-shop.clearance;
    const usable=content-2*margin, gutters=(limits.cards.group-1)*gap;
    const fitWidth=Math.floor(budget/(1/(aspect+3)+1/limits.cards.group))+gutters;
    const minWidth=limits.cards.products*limits.cards.group+gutters;
    const fitShelf=width=>pairContent && products===limits.cards.group ?
      Math.min(usable,Math.max(width,minWidth)):usable;
    const shopWidth=fitShelf(fitWidth);
    // The three secondary channels have a heading then two complete rows.
    // Spend the recovered banner space on the second row and its prices.
    const rackBudget=budget+shop.headerGap-shop.namePrice-shop.rowGap;
    const rackWidth=fitShelf(Math.floor(rackBudget/2)*limits.cards.group+gutters);
    return {
      os,
      model,
      device,
      titleHeight,
      // The back button no longer reserves space for the leading title.
      // Only the outside corner of the simulated cover has a small radius.
      titleEdge: vertical ? (outer && axis==='right' ? limits.ios.outerTitleEdge : limits.ios.innerTitleEdge) : 0,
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
      feed,feedInset,
      spread: pairContent && content>=limits.content.spread,
      carSettingsColumns:pairContent && content<limits.content.spread ? 2:1,
      dashboardRoom,carRoom:dashboardRoom,pairHeight,pairPad,
      // The service tool column has three small cells. The car's middle
      // column needs five, so it must wait for the wider spread threshold.
      serviceColumns: groupColumns,
      accountGroups: groupColumns,accountQuickColumns,
      pairContent, shortLandscape, navReason, shortPane, tight, low: H < short,
      products,shopWidth,shopInset:(content-shopWidth)/2,rackWidth,rackInset:(content-rackWidth)/2,
      shopBannerRatio:aspect/(aspect+3),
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
  const api = { surfaces, devices, hinges, quickSizes, systems, modes, resolve, profile, sources, classify, limits, component };
  if (typeof module !== 'undefined') module.exports = api;
  else window.HimaLayout = api;
})();
