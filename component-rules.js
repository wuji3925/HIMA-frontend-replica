// Native equivalents are implementation suggestions. The sizing policy belongs to HIMA.
(() => {
  const native = {
    tab: ['HdsTabs', 'TabView', 'NavigationBar'],
    rail: ['Tabs', 'TabView', 'NavigationRail'],
    channel: ['Tabs', 'ScrollView + Picker', 'PrimaryScrollableTabRow'],
    head: ['Navigation', 'NavigationStack', 'TopAppBar'],
    safe: ['AvoidArea', 'safeAreaInsets', 'WindowInsets'],
    control: ['Button', 'Button', 'Button'],
    search: ['Search', 'searchable', 'SearchBar'],
    image: ['ImageFit.Contain', 'scaledToFit', 'ContentScale.Fit'],
    hero: ['Swiper', 'TabView', 'HorizontalPager'],
    grid: ['GridRow / GridCol', 'LazyVGrid', 'LazyVerticalGrid'],
    list: ['List', 'List', 'LazyColumn'],
    stack: ['Column', 'VStack', 'Column'],
    row: ['Row', 'HStack', 'Row'],
    scroll: ['List (Horizontal)', 'ScrollView (.horizontal)', 'LazyRow'],
    date: ['DatePicker', 'DatePicker', 'DatePicker'],
    map: ['Map', 'Map', 'GoogleMap'],
    form: ['TextInput', 'TextField', 'TextField'],
    switch: ['Toggle', 'Toggle', 'Switch'],
    consent: ['Checkbox', 'Toggle', 'Checkbox'],
    slider: ['Slider', 'Slider', 'Slider'],
    choice: ['Select', 'Picker', 'ExposedDropdownMenuBox'],
    bar: ['Progress', 'ProgressView', 'LinearProgressIndicator'],
    sheet: ['bindSheet', 'sheet', 'ModalBottomSheet'],
    menu: ['Menu', 'Menu', 'DropdownMenu'],
    dialog: ['CustomDialogController', 'alert', 'AlertDialog'],
  };
  const repo = './';
  function create(L) {
    const { os, mode, unit, rail, feed, products, content, top, bottom, margin, H } = L;
    const vertical = L.axis !== 'none',
      gap = L.gap,
      sources = HimaLayout.sources;
    const sys = HimaLayout.systems[os],
      index = ['harmony', 'ios', 'android'].indexOf(os);
    const wide = L.pairContent,
      short = L.shortLandscape,
      hit = sys.hit + unit;
    const ref = Object.entries(sys.links);
    const special = [
      {
        touch: [
          '通用 UX',
          'https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/ux-guidelines-general-0000001760708152/',
        ],
        tab: [
          '底部页签',
          'https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/bottomtab-0000001956787789/',
        ],
        sheet: [
          '半模态转场',
          'https://developer.huawei.com/consumer/cn/doc/doccenter-references/api/ts-universal-attributes-sheet-transition/',
        ],
      },
      {
        touch: ['HIG 无障碍', 'https://developer.apple.com/design/human-interface-guidelines/accessibility'],
        tab: ['Tab bars', 'https://developer.apple.com/design/human-interface-guidelines/tab-bars'],
      },
      {
        touch: ['Compose 触控区域', 'https://developer.android.com/develop/ui/compose/accessibility/api-defaults'],
      },
    ][index];
    const refs = {
      layout: ref[os === 'android' ? 1 : 0],
      material: ref[os === 'harmony' ? 2 : 1],
      safe: ref[os === 'harmony' ? 1 : os === 'ios' ? 0 : 3],
      image: ref[os === 'ios' ? 2 : 1],
      ...special,
      nav: [
        os === 'harmony'
          ? 'HdsTabs 默认值'
          : vertical || L.model === 'duo'
            ? 'Duo 控件位置'
            : os === 'ios'
              ? 'Tab bars'
              : '自适应导航',
        os === 'harmony' ? sources.hds : L.navSource,
      ],
      tool: vertical ? ['Duo 工具栏', sources.duo] : special.touch,
    };
    const rules = [];
    const add = (id, selector, title, role, how, why, accept, source = 'layout') => {
      const [label, url] = refs[source] || refs.layout;
      rules.push({
        id,
        selector,
        title,
        role,
        nativeByPlatform: Object.fromEntries(['harmony', 'ios', 'android'].map((os, i) => [os, native[role][i]])),
        how,
        why,
        accept,
        sources: [
          { kind: '平台参考', label, url },
          ...(os === 'ios' && ['shell.nav', 'shell.tool', 'shell.inset'].includes(id)
            ? [
                {
                  kind: '组件模板',
                  label: 'iOS 27 UI Kit',
                  url:
                    id === 'shell.nav'
                      ? sources.iosTabKit
                      : id === 'shell.tool'
                        ? sources.iosTools
                        : sources.iosStatus,
                },
              ]
            : []),
          ...(os === 'harmony' && ['shell.inset', 'shell.top', 'discover.search'].includes(id)
            ? [{ kind: '组件模板', label: '华为 Sketch 组件库', url: sources.harmonyKit }]
            : []),
          ...(id === 'shell.nav' && os === 'harmony'
            ? [
                { kind: '平台参考', label: '设计规范', url: sources.tabs },
                { kind: '平台参考', label: '设备选择', url: L.navSource },
              ]
            : []),
          { kind: 'HIMA 项目', label: '布局约定', url: repo + 'ADAPTIVE.md#' + id.split('.')[0] },
          { kind: 'HIMA 项目', label: '规则表', url: repo + 'component-rules.js' },
        ],
      });
    };
    const two = wide
      ? '正文左右各 ' + (content - 2 * margin - gap) / 2 + unit + '，沟槽 ' + gap
      : '单栏按任务顺序向下滚动';
    const material = () =>
      os !== 'android' && document.body.dataset.light === 'off'
        ? '当前使用实体背景，保留实色文字'
        : os === 'android'
          ? '实体表面，选中态单独着色'
          : os === 'ios'
            ? '玻璃仅承载导航和工具，保留边缘高光'
            : '沉浸光感用于悬浮层，文字与背景分层';
    const nav = rail
      ? '预留左侧 ' + rail + unit + '，五项纵排常显'
      : vertical
        ? L.navLabel + '，Tab Bar 放下部，顶部留给状态与工具。项目预留 ' + L.axisWidth + ' pt'
        : os === 'harmony'
          ? 'HdsTabs 悬浮居中，宽 min(窗口宽 − 2 × ' + margin + ', 328) = ' + L.navWidth + ' vp，高 56 vp'
          : '五项底部等分，避让底边 ' + bottom + unit;
    window.HimaBusiness?.rules(add, L);
    const inFlow = (el) =>
      el.closest('.single-layout')
        ? '手动单列优先，容器上限 560'
        : '按 160 最小卡宽、' + gap + ' 沟槽计算，当前 ' + feed + ' 列，上限 5';
    // r07 identifies the Android view. All responsive breakpoints below are HIMA choices.
    // Match page-specific controls before the common row, sheet, image and form fallbacks.
    for (const [key, selector, title, role, how, why, accept] of [
      [
        'subscriptionCar',
        '[data-journey=choose] .j-card,[data-journey=choose] button,[data-journey=choose] .j-foot',
        '订阅适用车辆','sheet',
        'E1788 车型纵排，默认标签与选中描边分开，底部取消与确定等宽。',
        '订阅对象独立于当前车，切换预览不应提交选择。车辆标识脱敏。',
        '选择另一辆车并切换系统，取消后原车不变。重新选择并确定才更新父页。',
      ],
      [
        'notificationSection',
        '[data-journey=chargeAlerts] .j-card,[data-journey=chargeAlerts] button,[data-journey=notifications] button',
        '通知分组','list',
        'E255 从充电服务定位到通知设置的中段，E2410 从设置打开顶部。窄窗纵向滚动。',
        '保留上下相邻消息组，避免同组开关在不同入口有不同结构。',
        '切换提醒并旋转，保持开关状态。滚动可达车辆消息及私信，网页不改系统授权。',
      ],
      [
        'estimateDetail',
        '[data-journey=estimate] .j-row,[data-journey=estimate] .j-body',
        '金融试算详情','sheet',
        'E1834 车型置顶，金额右对齐，月供单独放大。短窗允许滚动。',
        '保持车型与历史试算结果的对应关系。Web 不计算新报价。',
        '切换机型核对月供和近似年化利率。关闭后首付比例不变。',
      ],
      [
        'timeRate',
        '.capture-rate,.capture-rate-title,.capture-rate b',
        '分时收费标准',
        'list',
        'E224 金园六段，E1872 万科城一段。每段左侧总价、电价和服务费，右侧时间及历史标签。',
        '同一充电站可能有不同费率。当前时间段沿用截屏时刻，不代表实时价格。',
        '确认 08:00 分界及金额加总，返回再换站点，核对分段数量',
      ],
      [
        'chargeSummary',
        '.capture-limit,.capture-scale,.capture-ticks,[data-journey=battery] .j-power',
        '电量与充电上限',
        'bar',
        'E1469 / E1533 电量和上限分别取值。分段刻度保留 50% 和 100%，窄窗说明换行。',
        '未连接状态不可被读成正在充电',
        '切换 M8 和 M6，核对百分比、预约结束条件与插枪提示。刻度不发送车控。',
      ],
      [
        'statusAlerts',
        '[data-journey=alerts] .hs-alert,[data-journey=alerts] .j-card',
        '车辆状态提醒',
        'list',
        'D19-E616、E625、E639。每条提醒独立成行，红点与文案对齐，长文换行，提醒不分栏。',
        '折叠和系统切换不能串用其他车辆的状态',
        'M8 Ultra 显示三条，M8 Max+ 显示右前车门，M6 显示四轮胎压。只读样本。',
      ],
      [
        'trialPoster',
        '[data-journey=drive] .j-banner,[data-journey=drive] .j-pair,[data-journey=drive] .j-foot',
        '试驾海报与表单',
        'form',
        'D19-E17、E21、E870、E875 的 V8、R7、新 M7、M6 各用一张独立海报。保留完整车身和标题。主体宽达到 ' + HimaLayout.limits.showroom.width + ' 后左图固定，右侧字段独立滚动，扣除实测操作栏与键盘高度。',
        '保留主图与当前车型的关联，非样本车型不借用 V8 配图',
        '切换车型、输入手机再开关键盘，预约按钮应完整可见',
      ],
      [
        'maintenanceType',
        '[data-journey=booking] .j-grid,[data-journey=booking] [data-go^="kind:"]',
        '维保预约类型',
        'choice',
        'E1409–E1412 三列胶囊，选中以淡蓝底区分。整格响应，窄窗允许名称换行。',
        '颜色变化不改变文字位置，切换选项不提交预约',
        '选择美容，打开门店再返回，保持第四项选中',
      ],
      [
        'marque',
        '[data-journey=brands] .j-row,[data-journey=brands] img',
        '车辆品牌标志',
        'image',
        'E1652 圆形标志置前，名称居中段，状态靠尾。标志宽 72，保持 1:1。',
        '品牌与具体车型分开识别',
        '按智界、享界、尊界、尚界、问界顺序检查五个标志',
      ],
      [
        'stationAction',
        '.capture-scan,.capture-promo,.capture-priority,[data-journey=stationDC] .j-empty',
        '枪型及底部入口',
        'control',
        'E438 的直流空态只对应金园。E1875 万科城交流保留枪号和空闲文字，底部扫码入口独立。',
        '单站价格、状态与补能操作需保持同一上下文',
        '直流空态切回概况，交流列表可滚至末项。扫码和计费只做本地演示',
      ],
      [
        'chargerPoster',
        '[data-journey=home] .j-banner,[data-journey=install] .j-banner,[data-journey=home] .j-foot,[data-journey=install] .j-foot',
        '家充桩介绍与安装步骤',
        'image',
        'E1806 / E1807 海报按比例展示，操作栏独立贴底。窄窗保留安装步骤的纵向阅读顺序。',
        '安装流程入口为网页补充，截图无法证明切换手势或时长',
        '点击查看安装流程后返回。横屏滚动核对第三步不被底栏遮挡，不触发真实购买。',
      ],
      [
        'shortcuts',
        '[data-reorder],[data-go^="append:"]',
        '自定义快捷控制',
        'grid',
        'D19-E1000、E1477 每排四项。M6 默认 8 项，M8 示例 10 项。长按拖动或 Alt 加方向键调整，减号移除，加号补回。',
        '让编辑与车控命令分开',
        '取消不改原顺序，保存后仅更新当前车辆。切端或折叠时保留编辑内容，切换车辆后分别核对。',
      ],
      [
        'air',
        '[data-journey=air] .j-grid button,.hs-expand,.hs-clean,.hs-scale',
        '温控与更多功能',
        'control',
        'E1464 温度中心值突出，四列圆形快捷键，E2258 更多在同页展开',
        '避免切换车型时错认当前读数',
        '切换 M6 展开空气净化，离线提示未执行，体验状态仅改变本地记录',
      ],
      [
        'power',
        '[data-journey=battery] .j-meter,[data-journey=battery] .j-row,.hs-start',
        '充电与哨兵开关',
        'control',
        '充电上限分段表示，未连接显示插枪提示，开关配文字',
        '示意状态与控制反馈不能混同',
        '操作后不改变车辆状态，不触发后台请求',
      ],
      [
        'digital',
        '[data-journey=key] .j-row,[data-journey=wear] .j-banner,[data-journey=permission] .j-row,[data-journey=support] .j-card,[data-go=support]',
        '权限与帮助',
        'list',
        '权限状态逐项列示，帮助按钮独立于申请操作',
        '解释系统能力与账号权限差别',
        '权限与机型页可退回，网页不发起授权',
      ],
      [
        'serviceFilter',
        '.hs-filter,.hs-filter button,.hs-shop,.hs-shop button,.hs-near,.hs-store-head,.hs-provinces',
        '门店筛选与回填',
        'list',
        'D19-E868、E876–E880。品牌、城市和类型独立，地址多行，换车型保留原门店。附近门店切到所有门店时复用半屏面板',
        '长地址不能挤掉选择操作',
        '从试驾选择门店并返回，未采集的筛选条件提示缺样本',
      ],
      [
        'models',
        '.hs-grip,.hs-head,.hs-series,.hs-series button,.hs-trial,.hs-trial img',
        '车型与年款',
        'choice',
        'D19-E18–E20 和 E872–E875。半屏上滑展开，车系横滑、年款纵排。保留当前高度和已选车型',
        '减少车型与年款混淆',
        '切到 R7 选择 2027 款，返回核对试驾表单',
      ],
      [
        'manual',
        '.hs-manual,.hs-manual button,[data-journey=manualModels] .j-grid button,[data-journey=manualVersion] .hs-options',
        '指南车型与版本',
        'menu',
        '车型从左侧面板选，版本在局部菜单选，手册章节可展开',
        '区分局部车型菜单与一级导航',
        '切换 V8 后选择版本，关闭不切换业务页',
      ],
      [
        'feedback',
        '[data-journey=feedback] .j-grid button,[data-journey=feedbackForm] textarea,[data-journey=feedbackForm] .j-row,[data-journey=feedbackSave] .j-body',
        '反馈输入与保存提示',
        'form',
        'E1633 双列 11 类，按类别隔离草稿。描述限 500 字，避让键盘和系统栏。E508、E552 对应购车咨询、其他的保存提示',
        '避免误退出后丢失长文本',
        '输入后旋转，点标题返回并保存，再进入核对内容。丢弃后清空，不上传日志',
      ],
      [
        'switch',
        '[data-go^="toggle:"],[data-go^="audio:"]',
        '通知与隐私设置',
        'choice',
        '标签可换行，右侧独立表示开关状态，整行可点',
        '避免大字时状态开关与文字重叠',
        '切换后旋转，检查朗读状态，仅模拟显示，不更改设备设置',
      ],
      [
        'swap',
        '[data-journey=swap] .j-row,[data-journey=used] input,[data-go^="intent:"]',
        '置换与二手车查询',
        'form',
        '车型和证书输入分别放在独立页面，意向车型确认后回填',
        '避免误将旧车作为意向车型',
        '试填姓名并选车，返回后字段不丢失，不联网查询或提交',
      ],
      [
        'chapters',
        '[data-journey$=Help] summary,[data-journey=manual] summary,[data-journey=guide] summary',
        '帮助章节',
        'list',
        '标题整行可展开，长内容随正文滚动',
        '避免小窗叠加多层滚动',
        '折叠与展开不重置章节，没有正文样本时保留提示',
      ],
      [
        'localSearch',
        '[data-journey=oldBrand] .hs-query,[data-journey=messageSearch] .hs-query',
        '本地样本检索',
        'search',
        '匹配本地条目，输入区避让键盘',
        '不向线上发送检索内容',
        '输入无匹配词显示提示，清空后可继续检索',
      ],
      [
        'refresh',
        '[data-journey=refreshCar] .j-body,[data-journey=refreshCar] .j-foot button',
        '刷新车辆确认',
        'dialog',
        '车况页顶部下拉，提示唤醒与耗电。弹层按钮左右并列',
        '避免把刷新等同于车辆已唤醒',
        '取消回原页，继续仅显示离线提示',
      ],
      [
        'manualSearch',
        '.hs-query,[data-journey=manualSearch] .j-row',
        '手册检索',
        'search',
        '仅搜索本地章节，输入区避让键盘',
        '避免无结果时把空白误判为加载中',
        '搜索车窗，进章节后返回保留查询',
      ],
      [
        'finance',
        '.hs-loan,.hs-total button,.hs-loan .j-row,[data-journey=bank] .j-row,[data-journey^=loan] .j-row,[data-journey=repayment] .j-row',
        '金融试算参数',
        'choice',
        '点选后回填，底部仅显示截图对应金额',
        '防止以示意结果替代真实报价',
        '切换非样本期数后隐藏金额，恢复 12 期并查看明细',
      ],
      [
        'plug',
        '.hs-plug,.hs-plug b,[data-go=reviews],[data-go^="review:"]',
        '充电桩与评价',
        'list',
        '交流桩按编号顺排，空闲状态使用文字，评价按标签筛选',
        '不能把不同站点的桩与评价混用',
        '万科城查看交流桩和电费，金园站查看评价',
      ],
      [
        'notice',
        '[data-go^="notice:"],.hs-switch',
        '本地开关',
        'control',
        '文字和轨道分开，行内保留状态宽度',
        '不以颜色作为唯一信号',
        '切换通知后旋转，核对状态未丢失，无真实订阅',
      ],
      [
        'authorization',
        '[data-journey=travelConsent] .j-card,[data-journey=paymentExit] .j-body,[data-journey=sceneConsent] .j-body',
        '授权与离开确认',
        'dialog',
        '正文可滚动，退出与确认分开，保留来源页',
        '避免误触授权',
        '取消回到上一级，无外部跳转或支付请求',
      ],
      [
        'calendar',
        '[data-journey=weeks] .j-grid button,[data-journey=months] .j-grid button',
        '统计周期',
        'date',
        'E1513 周历固定星期行并对齐七列，E1521 月份六列。下拖把手可关闭',
        '日历需保持日期对应星期',
        '返回核对周期，禁用日期不可点，过小热区待实机检查',
      ],
      [
        'receipt',
        '.cp-receipt,.cp-receipt section,.cp-receipt .j-row,.cp-refund',
        '充电费用与结算',
        'list',
        'D19-E777、778 与 E780、781 分别对应 456、452 号枪。窄窗顺排，主体宽达到 ' + HimaLayout.limits.detail.width + ' 时费用和支付靠左、订单靠右',
        '按同一订单分别核对起止时间、电费与服务费，结束原因允许换行',
        '核对 ¥25.44 和 ¥31.68 两笔总额，切换姿态后仍是原订单。退款入口不执行交易',
      ],
      [
        'history',
        '.cp-time li,[data-journey=payments] .j-grid button',
        '账单与历史',
        'list',
        '按时间顺序列出节点，费用与订单字段分组，支持月份筛选',
        '订单摘要不推断费用明细',
        '切换支付和退款，选择上月，返回仍能看到当前筛选',
      ],
      [
        'software',
        '[data-journey=serviceSoftware] .j-card,[data-journey=moreGoods] .j-card',
        '待开通服务与更多好物',
        'grid',
        '服务列表单列，好物双列，价格位于名称下方',
        '区分服务开通与精选商城商品',
        '从服务打开软件，更多好物可返回，不执行开通',
      ],
    ])
      add('journey.' + key, selector, title, role, how, why, accept);

    add(
      'journey.cover',
      '.o-cover,.o-paper h1,.o-deck',
      '官方长文首屏',
      'image',
      '原版 392 宽，封面 392 × 294，正文上叠约 17，标题 20。适配时阅读列上限 560。',
      '保持首图、标题和摘要的主次',
      '滚出封面后显示详情栏，返回顶部恢复透明栏',
    );
    add(
      'journey.author',
      '.o-author,.o-author button,.o-badge',
      '头像、身份与关注',
      'row',
      '头像 42，关注外观 67 × 29。适配版按当前平台的项目热区扩展。',
      '身份标识紧随作者，关注独立靠右',
      '切换关注只更新本地状态，不改变正文位置',
    );
    add(
      'journey.reader',
      '.o-post,.o-copy,.o-poster,.o-shopping button,.o-shopping,.o-news,.o-paper,.o-media-gap',
      '图文正文与话题',
      'stack',
      '原版正文左右各 4.25%。带评论的存储空间文章及公告在容器宽 ≥ ' + HimaLayout.limits.content.width[3] + ' 且高 ≥ ' + HimaLayout.limits.content.height[0] + ' 时正文与评论分栏。',
      '保留原图文顺序，避免把社区帖套入文章模板',
      '长文插图等比，话题正文保留段落，缺失媒体不借用其他帖子',
    );
    add(
      'journey.reply',
      '.o-by button,.o-by,.o-reply,.o-comments,.o-empty',
      '评论列表与空态',
      'list',
      '头像 42，间隔 9，右列包含昵称、车标、点赞、正文和时间属地。分隔线从右列开始。',
      '评论与主文同一滚动面，空态独立',
      '公告显示采集到的五条评论，R7 显示没有评论，未采集内容单列说明',
    );
    add(
      'journey.interaction',
      '.o-footer,.o-footer button,.o-page .replica-comment-form textarea,.replica-comment-form button,.replica-comment-form',
      '写评论与互动计数',
      'row',
      '原版底部 58，输入胶囊占剩余宽度。适配版额外避让底部安全区。',
      '互动计数宽度随位数变化',
      '点赞、收藏、评论跳转与草稿可用，未接入发布服务',
    );
    add(
      'journey.brand',
      '.o-brands button,.o-brands,.o-models button,.o-models,.o-sky',
      '品牌与车系',
      'channel',
      L.shortPane ? '品牌、车系各自横向滚动，居中当前选择。留足点击热区。' : '两行左对齐，品牌选中放大，车型选中提高对比。按海报区域宽度计算。',
      '先切品牌再选车系，保持原片中的导航层级',
      '切到问界可看 M7、M8 和旧版 M9，缺少真机证据的选项只提示',
    );
    add(
      'journey.poster',
      '.o-car button,.o-car,.o-hero,.o-product',
      '车型主视觉',
      'image',
      L.shortPane ? '短窗将主图等比缩到左侧，品牌和操作区靠右。权益仍在下一段。' : '原版按 1176 × 2480 的 1/3 摆放，车图等比缩放',
      '车身、地平线和卖点保留相对位置',
      '不拉宽车身，缩窄回单列，首屏能看到所选车型',
    );
    add(
      'journey.purchase',
      '.o-ctas button,.o-ctas,.o-docked button,.o-docked,.o-buy button,.o-buy,.o-more,.o-base',
      '试驾与定购',
      'row',
      L.shortPane ? '短窗在车图右侧纵排两项操作，浏览权益后转至顶部。' : '原图两侧各 50 像素，两个等宽按钮。窄屏向下浏览后动作移至顶部。',
      '保留购车按钮层级，避免全页常驻双份入口',
      'M8 定购进入版本选择，试驾进入表单，不创建真实订单',
    );
    add(
      'journey.benefits',
      '.o-guides button,.o-guides,.o-tools button,.o-tools,.o-details,.o-editions button,.o-editions,.o-series button,.o-series,.o-spec',
      '权益、版本与配置表',
      'grid',
      '工具两列，版本与车型列表在容器宽 ' + HimaLayout.limits.showroom.width + ' 起两列，参数对比固定三列。',
      '只在容器能容纳两个完整卡片时分栏',
      '页面纵向滚动，参数名称和两款数值同排',
    );
    add(
      'journey.custom',
      '.o-preview,.o-tabs button,.o-tabs,.o-tiles button,.o-tiles,.o-options',
      '选配与车身预览',
      'grid',
      '容器宽 ' + HimaLayout.limits.showroom.width + ' 起左右 1.15 比 1。窄屏上车下选项，颜色和轮毂两列。',
      '使车色、轮毂和价格具有同一选择上下文',
      '星际蓝与 20 英寸组合可回看明细，未采集的组合不推算',
    );
    add(
      'journey.total',
      '.o-breakdown,.o-cost button,.o-cost',
      '预计总价与价格明细',
      'sheet',
      '明细底部展开，上限 560，保留总价与下一步。',
      '把选配变化与优惠分行，避免误读为实际报价',
      '关闭后保留本地选择，下一步不提交订单',
    );
    add(
      'journey.drawer',
      '.cp-grab,.cp-drawer,.cp-list',
      '站点列表抽屉',
      'sheet',
      'E602 / E220。常规窄窗按标题下方主体高度计算，拖动或点按把手切换 ' + HimaLayout.limits.stationMap.drawer.join('% / ') + '% 高度',
      '单手保留地图上下文，宽屏不遮挡地图',
      '折叠前后的筛选与地图偏移保留。列表滚到顶部才能向下收回',
    );
    add(
      'journey.marker',
      '.cp-pin,.cp-tools button',
      '站点标记与定位',
      'control',
      '热区 ≥ ' + hit + '，坐标随底图平移和缩放，按钮文字不缩放。',
      '避免缩放后无法点击或误读数字',
      '标记与卡片联动，定位仅复位历史底图，不请求 GPS',
      'touch',
    );
    add(
      'journey.station',
      '.cp-station,.cp-results',
      '站点信息',
      'list',
      '名称、距离、标签与交流余量分行。详情页继承站点标识。',
      '避免不同站点的价格、枪数和停车规则混用',
      '金园站 93/126，万科城站 10/12。返回保留列表位置',
    );
    add(
      'journey.query',
      '.cp-input,.cp-search button,.cp-sort button,.cp-chips button,.cp-chips',
      '站点检索与筛选',
      'search',
      '快捷项单行横滑，完整筛选三列。搜索仅匹配本地样本。',
      '窄屏给搜索词留出宽度',
      '筛选确认后生效，取消不写入，空结果可重置',
    );
    add(
      'journey.order',
      '.cp-order,.cp-item,.cp-time,.cp-time li,.cp-link,.cp-links,.cp-tiles button',
      '订单与履约节点',
      'list',
      '列表按时间纵排，费用与订单信息在容器 ≥ ' + HimaLayout.limits.detail.width + ' 时分栏。',
      '保留金额与时间的阅读顺序',
      '核对扫码充电、电费加服务费等于总额。没有明细的订单只展示已知字段',
    );
    add(
      'journey.plan',
      '[data-journey=planCar] input,[data-journey=planCar] label',
      '备车计划',
      'form',
      '勾选项整行可点，时间与计划名称独立。宽屏基本信息和设备分栏。',
      '避免勾选设备时丢失已填写内容',
      '校验时间和项目，离线不保存、不发送指令',
    );
    add(
      'journey.sheet',
      '.j-sheet .j-body,.j-heading',
      '底部选择面板',
      'sheet',
      '贴底、限宽 560，内容和底栏同程入场。网页动效 280ms，减少动态时取消过渡。',
      '保持选择与原任务的上下文',
      '关闭回到原位置，不清空未提交的输入',
    );
    add(
      'car.airEntry',
      '.climate header span',
      '空调详情入口',
      'control',
      '标题与电源分别响应，热区 ≥ ' + hit,
      '避免误触开关',
      '标题进入空调，开关仅提示车辆离线',
      'touch',
    );
    add(
      'service.entry',
      '.maintenance>div:first-child,.store strong',
      '维保与门店详情',
      'control',
      '标题或里程入口热区 ≥ ' + hit,
      '与下方去预约动作分离',
      '核对里程进入明细，预约进入项目选择',
      'touch',
    );
    add(
      'journey.period',
      '[data-go^="period:"],.j-period button',
      '报告周期',
      'date',
      '周报按周选择，月报六列，日历七列',
      '同一周的日期对应相同周期',
      '回到报告同步更新周期，不生成虚假里程',
    );
    add(
      'journey.shelf','.category-body nav,.category-body nav button,.category-results h2,.category-results h2 button,.category-results .products,.category-results .product,.category-results .product > img,.category-results .product > p,.category-results .product > span',
      '全部分类 · 目录和商品','grid',
      '左侧目录固定。右侧方图完整显示，标题最多 2–3 行，现价和原价可换行。D19-E911 与 E918 左栏指示在新车必备，适配版与软件服务标题对齐。',
      '按扣除目录的右栏实宽分列，维持可读性与商品身份。E926 的标准版和 10 米套装为不同商品。',
      '切换双12、软件服务、充电补能。打开详情再返回，核对分类、滚动位置、图片和价格。',
    );
    add(
      'journey.replies','[data-journey=storage] .o-comments,[data-journey=storage] .o-reply,.o-thread,.o-all-replies,.o-read-more',
      '图文评论与嵌套回复','list',
      'D19-E216 至 E218。单栏评论接在正文下方，横向空间充足时右栏独立滚动，二级回复向内缩进。',
      '评论定位沿用正文上下文。展开屏不能拉长行宽，显示的回复总数取样自真机。',
      '点击评论定位，折叠保留阅读位置与草稿。只展示已采到的回复，未验证的展开不发起请求。',
    );
    add(
      'journey.schedule',
      '[data-go^="slot:"],[data-go^="day:"]',
      '日期与时段',
      'choice',
      'E1418 / E1419 日期五格，时段两列、间距 8。主体宽 ≥ ' + HimaLayout.limits.detail.width + ' 时，日期仍通栏，时段扩为四列。',
      '让选择日期与剩余时段可同时对照',
      '切日期清除旧时段，已满禁用，回退保留选择。仅复现采集日期',
    );
    add(
      'journey.form',
      '.journey input,.journey textarea',
      '预约信息',
      'form',
      'E1504 联系人和手机分行，红星表示必填。描述限 100 字，常规高度 188，键盘弹出可压缩。',
      '保持输入顺序，避免展开时跨栏跳焦',
      '校验空姓名与手机号，不向服务器发送，不在标注导出中记录输入',
    );
    add(
      'journey.seat',
      '.j-seats button,.j-seats',
      '座椅功能',
      'control',
      '以座椅底图定位独立热区，M8 后排只保留加热。',
      '不同车型座位数和功能不同',
      '检查 M8 十个、M6 八个座椅热区，离线不执行',
      'touch',
    );
    add(
      'journey.vehicle',
      '.j-tires,.j-tires div,.j-vehicle,.j-power,.j-cabin',
      '车辆示意与读数',
      'stack',
      '车图等比放置，胎压按左右前后轮定位，异常增加文字。',
      '避免拉伸图像或颠倒轮位',
      '离线数据与车型联动，低压警示不能只靠颜色',
    );
    add(
      'journey.meter',
      '.j-meter,.j-health',
      '状态进度',
      'bar',
      '保养按已用天数除以周期，上限 100%。充电上限独立表达。',
      '过期项目需要独立识别',
      '核对 M6 两项过期，条形不越界',
    );
    add(
      'journey.map',
      '.cp-map,.cp-base',
      '历史地图底图',
      'map',
      '窄屏地图在上，容器 ≥ ' + HimaLayout.limits.stationMap.width + ' 时与站点信息并列。',
      '地图范围与选中站点一起查看',
      '缩放 1 至 2.6 倍并限制平移，不调用实时导航或向车辆发送位置',
    );
    add(
      'journey.tabs',
      '.j-tabs,.j-tabs button,.j-period button',
      '状态分页',
      'channel',
      '局部等高标签，状态与温控使用下划线，报告使用分段选项。',
      '同级切换不增加返回层级',
      '切换标签后返回上级页面',
    );
    add(
      'journey.action',
      '.j-foot,.j-foot button',
      '流程操作栏',
      'control',
      '底部独立避让。默认单按钮宽度不超过 196，双按钮各不超过 204，间距 12。',
      '保持主操作稳定，避免随内容滚走',
      '滚动到底可见末项，未实测提交仅本地提示',
      'touch',
    );
    add(
      'journey.picture',
      '.journey .j-banner,.journey .j-car',
      '真机素材',
      'image',
      '等比展示真机切片。家充桩图保留安装步骤，按钮独立布局。',
      '保留车型、内饰和配置差异',
      '切车型后底图与车型名称匹配',
    );
    add(
      'journey.grid',
      '.j-grid,.j-grid button,.j-parts,.j-pair',
      '局部网格',
      'grid',
      (el) =>
        {
          const g = el.closest('.j-grid,.j-parts,.j-pair'), style = getComputedStyle(g);
          const tracks = style.gridTemplateColumns;
          return (tracks === 'none' ? '按内容排列' : '当前 ' + tracks.split(' ').length + ' 列，实际列宽 ' + tracks) +
            '，列距 ' + style.columnGap + '，行距 ' + style.rowGap + '。测量层为组件容器，已扣除内边距。';
        },
      '项目组独立于系统基准栅格',
      '改变尺寸后保留选择，检查文字与热区',
    );
    add(
      'journey.row',
      '.j-row,.journey summary,.journey button',
      '详情行与操作',
      'row',
      '标题在前，值靠尾部且宽度 ≤ 68%，带箭头项可点击。',
      '兼容长型号、费用和状态说明',
      '核对长文本换行、返回路径及未实测动作的预览提示',
    );
    add(
      'journey.card',
      '.j-card,.j-empty,.j-body,.j-flow',
      '详情内容',
      'stack',
      '阅读流最大宽 560。图文与保养组在 720 起可并排，时段可扩列。',
      '保持表单单列，给并行比较保留空间',
      '空状态、离线与有效内容分别检查，末项不被底栏覆盖',
    );
    add(
      'car.switch',
      '.garage-trigger,.vehicle-option,.vehicle-option img',
      '切换车辆',
      'choice',
      '点击车名展开列表，当前项置顶。默认标记独立保留。',
      '避免把本次查看误作更改默认车',
      '核对车型、车况与保养信息联动，切换不发送控车命令',
    );
    add(
      'service.booking',
      '.book-service,.booking button',
      '维保预约',
      'control',
      '四类项目 → 日期与时段 → 联系人及描述，本地校验',
      '区分服务项目选择与预约提交',
      '退出不创建订单',
    );
    add(
      'shell.inset',
      '.status-bar,.axis-status',
      '系统状态区',
      'safe',
      vertical
        ? '系统状态靠侧边，外屏相机常驻，内屏不模拟相机启用。'
        : '读取窗口避让，本窗顶部 ' + top + unit + '。背景可延伸到边缘',
      '防止标题与系统图标相撞',
      '横屏和分屏重读四边，勿重复扣除',
      'safe',
    );
    add(
      'shell.top',
      '.app-header,.title-bar,.replica-route-header,.category-title,.replica-route-bar',
      '标题栏',
      'head',
      () =>
        (os === 'harmony' ? 'TitleBar 单行模板 ' : '标题行 ') +
        L.titleHeight +
        unit +
        '，另加顶部避让。' +
        material(),
      '短窗需要更多阅读高度',
      '弱光、关闭材质和深色下仍能辨认标题',
      'material',
    );
    add(
      'shell.back',
      '[data-route-back],[data-back]',
      '返回',
      'control',
      vertical ? '竖向工具区最上方放返回键，热区 ≥ ' + hit : '保留前导热区 ≥ ' + hit + '，返回上一层',
      rail ? '详情释放侧栏空间，需明确退出路径' : '保留返回路径，避免与内容和系统保留区重叠',
      '折叠后返回原频道和位置',
      'touch',
    );
    add(
      'shell.tool',
      '.header-tools button,.category-title button,.axis-more',
      '标题工具',
      'control',
      L.smallAxis
        ? '更多工具展开原有操作，保留五个一级入口。单项热区 ≥ ' + hit
        : vertical
          ? '侧边工具置于状态区之后，按功能分组，单项热区 ≥ ' + hit
          : '尾部图标不收缩，热区 ≥ ' + hit + '，标题优先让位',
      '避免搜索、消息和分类在窄窗被挤出',
      '末项可点，工具之间没有交叠',
      'tool',
    );
    add(
      'shell.nav',
      '.bottom-nav,.bottom-nav button',
      '一级导航',
      rail ? 'rail' : 'tab',
      () =>
        nav +
        (L.tabSize
          ? '。' + L.tabSize.join(' × ') + ' pt' + (L.smallAxis ? '，短窗优先保留页签，将工具收进更多' : '')
          : '') +
        '。' +
        (rail || vertical
          ? ''
          : { fixed: '导航常显。', title: '仅标题随浏览收起。', both: '向下浏览 16 收起，回看 8 恢复。' }[
              document.body.dataset.navigation
            ] || '') +
        material(),
      os === 'harmony'
        ? '手机与折叠屏通常用底部页签。设计图五项上限 360 vp，本预览跟随 HdsTabs 接口默认上限 328 vp。'
        : vertical
          ? 'Duo 将工具和页签排在同一边以保留垂直空间，无需添加侧边栏。'
          : os === 'ios'
            ? '普通 iPhone 与 Duo 竖向内屏使用水平页签。'
            : L.navReason,
      '内外屏切换保持当前项，详情层隐藏一级导航',
      'nav',
    );
    add(
      'shell.channel',
      '.channel-tabs,.channel-tab',
      '频道页签',
      'channel',
      '保留单行横滑，工具先占位，选中项与分页位移同步',
      '频道只切换当前页内容，与一级导航独立',
      '展开后仍选中同一频道，首列对齐正文左沿',
    );
    add(
      'shell.section',
      '.section-title,.section-title button',
      '分组标题',
      'row',
      '标题与本组内容起点对齐，更多入口靠右',
      '说明操作所属范围',
      '换栏后标题不跨到相邻分组',
    );
    add(
      'discover.search',
      '.search-field,.discover-search-tray',
      '发现搜索',
      'search',
      (el) =>
        el.closest('.device-campaign')
          ? '搜索入口通栏，随主图滚动'
          : (os === 'harmony' ? 'SearchBar 高 56 vp，输入面高 40，上下各 8。' : '') +
            (el.closest('.discover-page')?.querySelector('[data-panel="2"]:not([inert])')
              ? '广场首屏展示，随内容上滑收起，回滑 5 重新显示'
              : (el.closest('.discover-page')?.querySelector('[data-panel="1"]:not([inert])')
                  ? '动态首屏收起'
                  : '推荐、广场首屏展示') + '。回滑 5 露出，筛选吸顶时轻滑可唤出，持续向下浏览 52 收起'),
      '减少搜索占高，回看时可以快速重新检索',
      '推荐与动态整组收起时不留空带，广场回滑复现',
      'material',
    );
    add(
      'discover.promo',
      '.discover-promo',
      '推荐首屏',
      'grid',
      wide ? '左图宽取内容区 58% 和横幅宽度上限中的较小值，右侧排快捷入口' : short ? '推广与快捷区等宽并排' : '先轮播后入口',
      '避免展开后横幅挤走信息流',
      '搜索占独立一行，快捷区无重叠',
    );
    add(
      'discover.official','.d19-lead,.d19-open,.d19-by,.d19-by button','官方图文动态','stack',
      'D19-E213 作者、标题、话题和预览图顺序排列。小窗独占一行，三列起占两列，手动单列优先。',
      '让标题与正文主图保持关联，关注和查看详情分开响应',
      '从推荐打开图文，返回保留浏览位置，关注只影响本地',
    );
    add(
      'discover.banner',
      '.banner-carousel',
      '活动轮播',
      'hero',
      L.shortPane ? '可用高度不足 ' + HimaLayout.limits.content.tight + ' 且宽不足 ' + HimaLayout.limits.content.width[2] + '，左侧 16∶9 图，右侧快捷入口横滑' :
        '容器 16∶9，宽度受可用高度约束，图片等比放入',
      '完整保留活动文案',
      '横向切图时不带动一级导航',
      'image',
    );
    add(
      'discover.quick',
      '.quick-rail,.quick-action',
      '快捷入口',
      wide ? 'grid' : 'scroll',
      wide ? '三列两行，六项左右对齐' : L.shortPane ? '短窗并排，入口宽 60，保留横向滚动' : '单行，基准宽 80，最大宽 88，空间不足横滑',
      '维持六项入口的阅读顺序',
      '最后一项可见或可滑到，图文同一热区',
    );
    add(
      'discover.filters',
      '.brand-filter,.brand-options,.brand',
      '车型筛选',
      'scroll',
      '标签横向滚动，吸顶坐标跟随标题和搜索实际高度',
      '保留筛选上下文，避免吸顶出现断层',
      '切换车型后开合搜索，筛选不跳动',
    );
    add(
      'discover.switch',
      '.filter-tools,.filter-tools button',
      '筛选工具',
      'control',
      '固定在筛选尾部，给标签列表留下可滚区域',
      '排序与布局开关要始终可达',
      '切换单列后再展开，手动布局优先',
      'touch',
    );
    add(
      'discover.feed',
      '.feed-grid',
      '信息流',
      'grid',
      inFlow,
      '限制卡片密度并保证标题宽度',
      '两列保留瀑布流，其他列数按行排布，单列居中',
    );
    add(
      'discover.picture',
      '.feed-card > img',
      '信息流配图',
      'image',
      (el) =>
        el.closest('.single-layout') ? '单列展示，限高 320，完整放入图框' : '按卡片宽度等比缩放，高度随原图',
      '避免车身被裁切，保留图中文字',
      '换列后仍绑定相同文章',
      'image',
    );
    add(
      'discover.headline',
      '.feed-body > p',
      '卡片标题',
      'stack',
      '跟随卡片内容宽度，最多两行，超出截断',
      '保持作者行与标题分离',
      '最小卡宽下第二行不压住作者',
    );
    add(
      'discover.author',
      '.feed-meta',
      '作者信息',
      'row',
      '缩小作者可用宽度，优先保证点赞热区',
      '用户名长度不固定',
      '计数完整，头像不挤压操作',
    );
    add(
      'discover.card',
      '.feed-card,.post',
      '内容卡片',
      'stack',
      (el) => inFlow(el) + '，作者让位给点赞',
      '正文和操作共用有限宽度',
      '换栏不丢点赞，点击点赞不打开详情',
    );
    add(
      'discover.like',
      '.like,.save,.follow',
      '内容操作',
      'control',
      '独立热区 ≥ ' + hit + '，选中态与卡片分开处理',
      '防止与进详情的手势冲突',
      '触发后仅更新本地反馈',
      'touch',
    );
    add(
      'discover.topic',
      '.topics-card,.topics-card button',
      '推荐话题',
      'list',
      '随所在信息流占一格，参与数独立换行',
      '长话题不挤占相邻卡片',
      '尾部发布入口完整可见',
    );
    add(
      'discover.plaza',
      '.plaza-content',
      '广场',
      'grid',
      wide ? '搜索和品牌通栏，下方活动与话题等分，间隔 ' + gap : '品牌、活动、话题和图集依次排列',
      '活动配图与话题榜阅读节奏不同',
      '伸缩时标题与内容保持成组',
    );
    add(
      'discover.brand',
      '.brand-cards,.brand-cards button',
      '品牌入口',
      'grid',
      wide ? '六个入口通栏等分' : '手机三列两行，缩小图片并保留文字',
      '品牌图片需要清楚可辨',
      '六项均可达，按钮文字不压图',
    );
    add(
      'discover.event',
      '.activities,.activity,.activity button',
      '热门活动',
      'list',
      wide ? '左栏图片占 32%，报名区空间不足换行' : '图片与文案并列，报名信息允许换行',
      '日期和报名入口需同时可读',
      '最窄窗不截报名按钮',
    );
    add(
      'discover.list',
      '.topic-list,.topic-list button',
      '热门话题',
      'list',
      wide ? '置于活动右侧，与活动首行对齐' : '接在活动列表下方',
      '短标题可连续扫读',
      '参与数不盖住标题',
    );
    add(
      'discover.media',
      '.plaza-image',
      '车主图集',
      'image',
      wide ? '在话题栏下方等比展示，限高 280' : '随正文宽度缩放',
      '避免压过主要活动任务',
      '图像比例不变形',
      'image',
    );
    add(
      'discover.campaign',
      '.device-campaign,.device-campaign-more,.device-campaign-hero',
      '车型专题',
      'image',
      wide || short ? '主图和说明各半，图高受窗口约束' : '主图等比在前，说明在后',
      '避免竖版海报拉满展开屏',
      '保留整车，操作区与图像无交叠',
      'image',
    );
    add(
      'discover.cta',
      '.collection-actions,.collection-actions button',
      '车型操作',
      'control',
      '跟随说明排布，宽度不足换行',
      '固定浮层会遮住方屏上的海报',
      '可滚到两个入口，均不与导航重叠',
      'touch',
    );
    add(
      'shop.home',
      '.shop-content,.shop-section',
      '精选分区',
      'grid',
      wide
        ? '海报最多占正文 46%，其余空间扣除沟槽后三款车型等分，商品组跨满正文'
        : '手机直接展示活动商品双列，省略头图与车型入口',
      '入口只占首区，给商品足够列宽',
      '切换频道后商品不继承半栏宽度',
    );
    add(
      'shop.banner',
      '.shop-banner',
      '精选头图',
      'image',
      wide ? '正文宽的 46% 与限高 × 4/3 取小值，海报等比完整展示' : '图片等比放入，限高随窗口高度变化，上限 300',
      '压缩低窗首屏占用',
      '不裁掉海报内文字',
      'image',
    );
    add(
      'shop.model',
      '.product-rail,.product-rail button',
      '车型专属',
      wide ? 'row' : 'scroll',
      wide ? '头图旁剩余宽度扣两道沟槽，三张方卡等分' : '单项 92 至 160，保留横滑',
      '避免大屏图标拉伸',
      '三款车型图文一一对应',
    );
    add(
      'shop.grid',
      '.products',
      '商品栅格',
      'grid',
      L.shortPane ? '短窗单列，缩略图和文字分区，商品整行可点' : '每组 4 件，目标卡宽 ≥ ' + HimaLayout.limits.cards.products + '，按 1、2 或 4 列排满。列间 ' + gap + '、行间 16，当前 ' + products + ' 列',
      '每组只有四件，限制四列避免右侧空轨',
      '变宽不留第五、第六个空列',
    );
    add(
      'shop.thumb',
      '.select-page .product > img',
      '商品缩略图',
      'image',
      L.shortPane ? '左侧 76 方形画框，商品完整呈现' : '按卡片宽度等比显示，缩略图随商品 ID 更新',
      '避免折叠重排后图片和详情错配',
      '对照价格、标题及打开的商品',
      'image',
    );
    add(
      'shop.price',
      '.select-page .product > span,.replica-price',
      '商品价格',
      'stack',
      '价格独占文字行，在详情页与购买操作保持同栏',
      '核心决策信息不参与图片缩放',
      '货币符号与金额均可见',
    );
    add(
      'shop.tile',
      '.product',
      '商品卡',
      'stack',
      L.shortPane ? '短窗改为一行一件，保留商品标题和价格' : '占一格，缩略图等比，标题与价格纵排',
      '图、标题和价格绑定同一商品 ID',
      '从第二组进入详情仍是原商品',
    );
    add(
      'shop.category',
      '.category-body,.category-body nav,.category-body nav button',
      '分类目录',
      'list',
      '左侧固定目录，右侧独立滚动，顶部一起避让',
      '切换分类时保留目录位置',
      '横竖屏切换保持选中分类',
    );
    add(
      'shop.results',
      '.category-results,.category-results .products,.category-results .product',
      '分类结果',
      'grid',
      wide
        ? '在目录剩余宽度内按最小 218 自动分列，间距 12'
        : short
          ? '目录右侧两列，间距 12'
          : '目录右侧单列，左图右文',
      '此处已扣除目录，不能套用首页商品列数',
      '文字可换行，价格与缩略图不交叠',
    );
    add(
      'shop.detail',
      '.replica-product-body',
      '商品详情',
      'grid',
      wide || L.shortLandscape ? '图文各半，图集吸顶，底部操作与右栏对齐' : '先图后参数，底部预留操作区',
      '浏览参数时仍可核对商品',
      '折叠后保留当前详情，末段可滚出购买区',
    );
    add(
      'shop.gallery',
      '.gallery-frame,.replica-gallery,.replica-gallery figure,.replica-gallery figcaption',
      '商品图集',
      'hero',
      'D19-E193、D19-E199、D19-E201–D19-E205。方形容器内按原比例展示，受可用高度限制，分页点锚定图框',
      '商品图自带标注，裁切会丢信息',
      '单图隐藏分页点，多图切换不改变正文宽度',
      'image',
    );
    add(
      'shop.info',
      '.replica-product-info,.replica-price,.replica-benefits,.replica-product-description',
      '价格与商品说明',
      'stack',
      wide || L.shortLandscape ? '右半区纵排，详情说明不跨回左列' : '图集下方沿同一轴排布',
      '价格与规格需要连续核对',
      '长商品名不挤出价格和服务项',
    );
    add(
      'shop.fact',
      '.replica-fact,.replica-product-info summary',
      '商品属性',
      'control',
      '有后续路径才保留箭头，长值换行。全系车型直接显示',
      '规格、服务和适配范围用途不同',
      '已选打开规格，服务打开说明。全系车型行无展开，见 D19-E206',
      'touch',
    );
    add(
      'shop.more',
      '.product-more,.product-menu,.product-menu button',
      '商品更多操作',
      'control',
      '靠近触发按钮打开分享与咨询，收起后回到原图',
      'D19-E202、D19-E916。操作菜单不替换商品详情',
      '点击外部或返回键关闭。此处不外发消息',
      'touch',
    );
    add(
      'shop.purchase',
      '.replica-purchase,.replica-purchase button',
      '购买操作',
      'control',
      wide ? '固定右栏底部，按钮最宽 360' : '随窗口固定在底部，扣除手势区',
      '保持价格与购买路径在同一侧',
      '打开规格前不执行提交，演示不下单',
      'touch',
    );
    add(
      'shop.spec',
      '.replica-spec,.replica-spec-heading,.replica-selected,.replica-demo-car,.sku-variants,.product-terms',
      '规格面板',
      'sheet',
      '宽度 ≤ 440，' + (wide ? '上下避让后居中' : '底部展开') + '，内容超高内部滚动',
      'D19-E196、D19-E198、D19-E204。服务和规格各自滚动，未采集组合保留原选择，避免误报价格',
      '首帧可见关闭按钮，滚动可达确认',
      'sheet',
    );
    add(
      'shop.sku',
      '.replica-sku,.replica-sku button,.replica-buy-confirm',
      '规格与确认',
      'control',
      '规格项和主按钮分区，确认动作随面板内容滚动',
      '先确认车辆与规格，再进行高后果操作',
      '可见已选值与演示反馈，未提交订单',
      'touch',
    );
    add(
      'shop.query',
      '.replica-query,.replica-query input,.replica-query button',
      '商品搜索',
      'search',
      '标题行上限 692，输入区伸缩，保留两侧返回和提交',
      '搜索结果与输入保持相近阅读宽度',
      '横竖切换不清除关键词，导出不包含输入',
      'material',
    );
    add(
      'shop.words',
      '.replica-hot,.replica-history,.replica-hot-tags,.replica-hot button',
      '历史与热搜',
      'list',
      '搜索正文上限 660，词条独立可点',
      '避免展开后词条分散到屏幕两端',
      '点词条进结果，返回仍能清空历史',
    );
    add(
      'shop.result',
      '.replica-product-result,.replica-search-results',
      '商品搜索结果',
      'list',
      '结果纵排，容器上限 660，保留空结果说明',
      '缩短视线从图到价格的距离',
      '无结果时仍能返回搜索',
    );
    add(
      'car.page',
      '.car-content',
      '爱车布局',
      'grid',
      two + (wide ? '。左车况与展示，右车控与设置' : short ? '，车况与车图先并排' : '，车况先于操作'),
      '车辆状态与操作分区，避免左侧行高撑开右侧',
      '展开后每屏五项车控同排，折叠后设置可滚达',
    );
    add(
      'car.status',
      '.car-top,.door-pill,.compact-alert',
      '车况告警',
      'row',
      '告警在前，充电入口靠尾，窄于 355 收起标题附属提示',
      '车门异常需要独立可见',
      '正文告警不被充电入口遮盖',
    );
    add(
      'car.charge',
      '.charge-pill',
      '充电入口',
      'control',
      '和告警分居两端，最小热区 ' + hit,
      '充电是操作，车门是状态',
      '不误触相邻告警',
      'touch',
    );
    add(
      'car.range',
      '.range',
      '续航与电量',
      'stack',
      '里程、单位、电量与进度条同组，' + (mode === 2 || H < 480 ? '压缩里程字号至 34' : '优先显示里程大字'),
      'D19-E1 增程车型同时显示电量与燃油，纯电车型只显示电量。未知数据用双横线，不能把未知写成零。',
      '横屏检查 km 和电量条，不靠颜色传递状态',
    );
    add(
      'car.hero',
      '.car-model,.car-placeholder',
      '整车展示',
      'image',
      (wide ? '放入左栏' : short || L.shortPane ? '放在车况右侧' : '放在续航下方') + '，等比完整显示，限高按可用宽高重算',
      '大图不能挤走车控或裁掉车身。D19-E621 的 M8 Ultra 离线画面仅显示地平线，未知续航和电量用双横线。',
      '切屏不重载车辆，缺资源显示下载入口',
      'image',
    );
    add(
      'car.caption',
      '.car-caption',
      '车况时效',
      'stack',
      '跟随车图，离线和更新时间放在功能状态之前',
      '避免将缓存状态理解为实时状态',
      '离线文字和更新时间可辨',
    );
    add(
      'car.customize','[data-edit-controls]','快捷控制 · 更多','control',
      'D19-E1002 右端固定为更多，不参与排序。M6 不展示前备箱和充电口。',
      '用轻触补充长按操作，避免把编辑误认成控车',
      '点击进入八项编辑页。切换车型后原车顺序独立保存，仅在当前网页有效。','touch',
    );
    add(
      'car.controls',
      '.control-rail,.control',
      '车辆控制',
      wide ? 'grid' : 'scroll',
      wide
        ? '右栏五等分，多余项横滑，单格宽 = (栏宽 − 4 × 4) / 5，高 ≥ 84'
        : '已选项保持单行，空间不足横滑，热区 ≥ ' + hit,
      '固定车控顺序避免换行后误触，图标与文字同一热区',
      '展开后无 4+1，折回可访问前备箱。高亮仅为演示',
      'touch',
    );
    add(
      'car.info',
      '.info-grid',
      '车辆功能',
      'grid',
      wide ? '右栏内空调最小宽 170，剩余宽度按 1.15∶1 分配' : '每格最低 164，间距 12，不足两格改一列',
      '温度加减需要两个独立触控区',
      '按钮不盖数值，位置和电量完整',
    );
    add(
      'car.climate',
      '.climate,.temperature,.climate button',
      '空调调节',
      'control',
      '电源独占标题尾部，温度值居中，两端按键各 ≥ ' + hit,
      '连续调节时数值不能挤占触控区',
      '最低和最高值不溢出，未收到车辆回执不显示成功',
      'touch',
    );
    add(
      'car.location',
      '.info-stack section:first-child',
      '停车位置',
      'stack',
      '停泊状态和距离归组，放在辅助状态首项',
      '位置和电量需要分开识别',
      '距离和单位不折断，折叠后保留停泊状态',
    );
    add(
      'car.battery',
      '.info-stack section:last-child',
      '充电状态',
      'stack',
      '电量百分比与充电状态同组，置于位置下方',
      '剩余电量与是否在充电是不同信息',
      '同时显示百分比和充电状态',
    );
    add(
      'car.telemetry',
      '.info-stack,.info-stack section',
      '位置与充电状态',
      'stack',
      '两个状态卡纵排，随空调区降为单列',
      '保持数值与状态标签配对',
      '停泊与充电状态文字完整',
    );
    add(
      'car.more',
      '.car-more,.car-more img,.car-more .invite-card',
      '车辆延伸内容',
      'image',
      'D19-E623 ' + (wide ? '左栏车图下方' : '设置之后') + '，左大右二，三项各用独立素材',
      '利用左栏余量，不拉伸车控行距',
      '三项均不侵入控制列，缩窄保留阅读顺序',
      'image',
    );
    add(
      'service.page',
      '.service-content',
      '服务布局',
      'grid',
      two + (wide ? '。左充电与维保，右门店与服务入口' : ''),
      '相同任务保持同栏，避免跨行找入口',
      '两栏各自紧邻标题，单栏恢复原顺序',
    );
    add(
      'service.charge',
      '.charging-card,.charging-card > img',
      '充电卡片',
      'image',
      L.shortPane ? '短窗左图右操作，宣传图保持完整，扫码和站点入口独立' : (short ? '宣传图等比限高 152' : '宣传图随服务栏宽度等比呈现') + '，功能区单独占行',
      '图上文字和操作需要分开',
      '宣传图不遮扫码入口',
      'image',
    );
    add(
      'service.actions',
      '.charging-actions,.charging-actions button',
      '充电快捷操作',
      'row',
      L.shortPane ? '横幅右侧三等分，文字可换行，保留平台点击区域' : '三项等分，每项高度 ≥ 64',
      '高频操作保持固定顺序',
      '三项文字完整且可独立点击',
      'touch',
    );
    add(
      'service.maintenance',
      '.maintenance,.progress-track',
      '维保进度',
      'bar',
      'E1404 / E1405 蓝条约 77%，网页用已用天数 281 / 365 推算。E1492 逾期显示红条，保留预约入口',
      '避免剩余天数在半栏丢失',
      '同时显示里程与天数',
    );
    add(
      'service.store',
      '.store,.store img',
      '服务门店',
      'stack',
      '门店图片按栏宽等比，店名允许换行，保留导航位',
      '地址长度变化大',
      '距离和导航不压住店名',
    );
    add(
      'service.navigate',
      '.store button',
      '门店导航',
      'control',
      '导航与距离合并为尾部热区，最小边 ' + hit,
      '避免长地址挤掉定位操作',
      '门店名与距离能同时辨认，预览不发起真实导航',
      'touch',
    );
    add(
      'service.tools',
      '.service-grid,.service-grid button',
      '服务工具',
      'grid',
      '每格至少 ' + (wide ? 76 : 74) + '，列距 8，行距 16，空间不足换行',
      '按本栏宽度排版，避免套用全屏列数',
      '最后一行能滚到导航上方',
    );
    add(
      'mine.page',
      '.mine-content',
      '我的布局',
      'grid',
      L.accountGroups === 2 ? '左侧资料与快捷卡和右栏等高，右侧两个功能组并排，下方设置支持组五项等分。按原组顺序聚焦。' : wide ? '左右 2∶3，左栏至少 256，资料吸顶，右栏滚动' : '资料、快捷入口与设置按序纵排',
      '个人上下文保持稳定，功能列表可更长',
      '操作末项时资料不压右侧',
    );
    add(
      'mine.profile',
      '.profile,.profile-top',
      '个人资料',
      'stack',
      '头像、昵称与标识成组，统计信息另起一行',
      '避免统计数字和昵称竞争行宽',
      '折叠时资料先于设置显示',
    );
    add(
      'mine.stats',
      '.stats,.stats button',
      '个人统计',
      'row',
      '四项等分，数字在上、标签在下',
      '便于横向比较且避免跨行错配',
      '每项触控宽高 ≥ ' + hit,
      'touch',
    );
    add(
      'mine.quick',
      '.shortcuts,.shortcuts button',
      '个人快捷入口',
      'grid',
      wide || L.W < 355 ? '单列显示车辆和订单' : '两张卡片并排',
      '展开后左侧资料栏比整窗窄',
      '文字可读，图标不占标题空间',
    );
    add(
      'mine.support',
      '.mine-content .settings-list:last-child,.mine-content .settings-list:last-child button',
      '设置与支持',
      'grid',
      L.accountGroups === 2 ? '第三组横跨右侧两列，五个等宽入口，图标在上，名称在下' : '第三组保持原有顺序，整行可点',
      '保留原有分组，设置和帮助在宽屏首屏可见',
      '切为窄窗后五项都能按原顺序滚动到达',
    );
    add(
      'shell.settings',
      '.settings-list,.settings-item',
      '功能列表',
      'list',
      (el) => (wide && el.closest('.secondary-pane') ? '右侧功能栏' : '沿正文') + '单列，行高 ≥ 64，尾部保留箭头',
      '保持功能名、状态和跳转关系',
      '最后一行不被导航永久遮挡',
    );
    add(
      'scene.map',
      '.scene-map,.scene-map button',
      '充电站点地图',
      'map',
      wide ? '右栏地图高 310，站点列表占左侧两份，地图占三份' : '地图优先，列表在下。低窗压缩图高',
      '保留空间位置与列表选中项的对应',
      '点标记再折叠，站点与详情仍一致。示意地图无定位',
    );
    add(
      'scene.list',
      '.scene-list,.scene-list button',
      '场景选项',
      'list',
      (el) =>
        wide
          ? '左栏占 2/5，选中项联动右栏'
          : el.closest('[data-scene=stations]')
            ? '地图下方点选站点'
            : '单栏点记录进入详情',
      '列表是选中状态的来源',
      '切换窗口不重置选中项',
    );
    add(
      'scene.detail',
      '.scene-panel,.scene-return',
      '场景详情',
      'stack',
      (el) =>
        wide
          ? '右栏占 3/5，沟槽 12'
          : el.closest('[data-scene=records]')
            ? '单列详情，提供列表返回入口'
            : '与关联信息纵向排列',
      '小窗避免两个任务争抢宽度',
      '检查选择与详情对应，折叠后可返回',
    );
    add(
      'scene.score',
      '.scene-score,.scene-panel progress',
      '试驾评分',
      'bar',
      wide ? '左栏车图总评，右栏分项按行对齐' : '先总分后分项，进度条随正文宽度',
      '方便对照总分与分项',
      '每个分值都保留文字表示',
    );
    add(
      'scene.form',
      '.scene-form,.scene-form label',
      '预约表单',
      'stack',
      '始终居中单列，最大宽 440，标签置于字段上方',
      '跨栏填表会打断输入顺序',
      '折叠和旋转后保留草稿，不发起预约',
    );
    add(
      'scene.choice',
      '.scene-form select',
      '车型或门店',
      'choice',
      '行高 48，右侧预留展开指示位',
      '浏览器默认控件高度可能小于热区',
      '切换系统后仍选中同一值',
      'touch',
    );
    add(
      'scene.date',
      '.scene-form input[type=date]',
      '试驾日期',
      'date',
      '必填日期独占一行，按系统日期样式显示',
      '日期需要本地化格式和有效性校验',
      '留空显示校验，转屏保留已选日期',
    );
    add(
      'scene.text',
      '.scene-form input',
      '预约输入',
      'form',
      '占满表单可用行宽，字段上方保留标签',
      '避免用户输入时失去字段含义',
      '切换机型后草稿保留，JSON 不导出用户输入',
    );
    add(
      'scene.submit',
      '.scene-form button',
      '本地校验',
      'control',
      '占满表单一行，与最后一个字段分隔',
      '将输入和校验分开',
      '只反馈本地状态，不发起预约',
      'touch',
    );
    add(
      'scene.container',
      '.scene-container',
      '示例容器',
      'grid',
      (el) => el.closest('[data-scene]').dataset[wide ? 'expanded' : 'compact'],
      '布局服从当前任务，容器上限 1080',
      '切换窗口无需重建表单或选择',
    );
    add(
      'discover.article',
      '.replica-article-body,.replica-article-summary,.replica-author,.replica-comments,.replica-article-scroll',
      '图文阅读',
      'stack',
      '正文居中，最大宽 660，底部预留操作区',
      '限制横向阅读行长',
      '滚到评论时最后一条可见',
    );
    add(
      'discover.cover',
      '.replica-article-cover,.replica-article-inline',
      '图文配图',
      'image',
      '封面限高 420，正文图随内容列等比缩放',
      '防止图内文字被裁掉',
      '检查内外屏图片不变形',
      'image',
    );
    add(
      'discover.footer',
      '.replica-article-actions,.replica-article-actions button,[data-follow]',
      '文章操作',
      'control',
      '写评论让出尾部热区，点赞收藏独立响应，底部避让 ' + bottom,
      '避免相邻动作误触',
      '评论定位可用，草稿仅在预览保留',
      'touch',
    );
    add(
      'layer.close',
      '[data-close],.replica-spec-close',
      '关闭面板',
      'control',
      '面板顶部保留关闭热区 ≥ ' + hit,
      '不能只靠拖动退出',
      '短窗初始可见，关闭后恢复原页面',
      'touch',
    );
    add(
      'layer.sort',
      '.vehicle-sort-sheet,.vehicle-sort-grid,.vehicle-sort-grid button,.vehicle-sort-reset',
      '车型排序',
      'grid',
      '网格在面板剩余高度内滚动，底部恢复入口独立占位',
      '避免拖动排序与整层下拉抢手势',
      '拖动或方向键调整后，筛选条同步更新',
      'sheet',
    );
    add(
      'layer.search',
      '.os7-search-box,.os7-search-box input',
      '发现检索',
      'search',
      '面板内输入区占满一行，热区 ≥ ' + hit,
      '输入和结果要在同一操作范围内',
      '关键词即时过滤，返回后可继续阅读',
      'touch',
    );
    add(
      'layer.result',
      '.os7-search-results,.os7-result',
      '发现结果',
      'list',
      '缩略图与标题成行，最多四项，面板内滚动',
      '缩短检索到阅读的路径',
      '无匹配显示空状态，选结果后关闭弹层',
    );
    add(
      'layer.draft',
      '.replica-comment-form,.replica-comment-form textarea,.os7-draft,.os7-sheet textarea',
      '本地草稿',
      'form',
      '输入随所在面板宽度伸缩，超高在层内滚动',
      '键盘出现时需要保留输入与退出路径',
      '只做本地预览，真机另测键盘避让',
    );
    add(
      'layer.scan',
      '[data-scan-demo]',
      '模拟扫码',
      'control',
      '识别按钮置于示意图区下方，随面板滚动',
      '避免模拟反馈与实际设备权限混淆',
      '只更新示意状态，不调用摄像头',
      'touch',
    );
    add(
      'layer.compose',
      '.replica-comment-form button,.os7-component-primary',
      '草稿操作',
      'control',
      '主操作保持实体底色，与输入区分行',
      '防止把预览误认为实际发布',
      '反馈明确说明未发布',
      'touch',
    );
    add(
      'layer.resource',
      '.resource-sheet,.resource-sheet button,[data-download]',
      '车辆资源',
      'dialog',
      '确认框居中，最大宽度 440，两侧至少 16',
      '资源准备需单独确认',
      '取消和确认均可退出，只改变演示状态',
    );
    add(
      'layer.menu',
      '.os7-menu,.os7-menu button',
      '发布菜单',
      'menu',
      '靠近触发工具，菜单内部可滚动',
      '减少选择内容类型时的移动距离',
      '进入草稿页后可取消',
    );
    add(
      'layer.message',
      '.os7-message,.os7-message-list,.os7-code-preview',
      '消息与身份展示',
      'list',
      '限制在弹层宽度内，内容随层滚动',
      '保留当前上下文',
      '关闭后恢复原页面',
    );
    add(
      'layer.sheet',
      '.os7-sheet,[role=dialog]',
      '操作面板',
      'sheet',
      '面板限宽 480，顶部避让 ' + top + '，底部避让 ' + bottom + '，内容超高内部滚动',
      '避免折叠或方屏裁掉操作',
      '关闭按钮可达，遮罩阻断底层操作',
      'sheet',
    );
    add(
      'shell.scroll',
      '.scroll-content,.recommend-content,.replica-route-scroll,.tab-panel,.plain-scroll',
      '滚动容器',
      'list',
      '使用当前正文宽 ' + content + unit + '，为悬浮导航预留尾部空间',
      '系统避让与业务层各扣一次',
      '末项可滚出导航遮挡，换屏后保留阅读位置',
      'safe',
    );
    add(
      'shell.other',
      'input,select,textarea,button,[role=button],[role=link],summary',
      '待补充专项规则',
      'control',
      '仅检查热区 ≥ ' + hit,
      '此控件尚未登记',
      '补齐业务行为后再交付',
      'touch',
    );
    // A matching element is resolved before its ancestors. Within one element the most specific use wins.

    const selector = rules.map((r) => r.selector).join(',');
    const cache = new WeakMap();
    function find(el) {
      let r = cache.get(el);
      if (!r) {
        r = rules.find((rule) => el.matches(rule.selector));
        if (!r) return null;
        cache.set(el, r);
      }
      const how = typeof r.how === 'function' ? r.how(el) : r.how;
      return { ...r, how, nativeSuggestion: native[r.role][index] };
    }
    return { rules, find, selector };
  }
  window.HimaComponents = { create };
})();
