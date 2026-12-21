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
    const lowDetail='分区净高 < '+HimaLayout.limits.content.height[0]+unit+' 时';
    const spreadRule='HIMA 正文宽 ≥ '+HimaLayout.limits.content.spread+unit+' 且可用高 ≥ '+
      HimaLayout.limits.content.height[0]+unit+' 时使用三栏。扣除平台导航后实宽 '+content+unit+'，沟槽 '+gap+unit+'。';
    const serviceRule='正文扣除平台导航后，宽 ≥ '+HimaLayout.limits.content.width.at(-1)+unit+
      ' 且可用高 ≥ '+HimaLayout.limits.content.height[0]+unit+' 时使用三栏。当前正文 '+content+unit+'，沟槽 '+gap+unit+'。';
    const pairHeightRule=()=>{
      const t=HimaLayout.limits.dashboard;
      return '标题、系统和导航避让后净高 '+L.dashboardRoom+unit+'，双栏最小高度 '+L.pairHeight+unit+
        '（上限 '+t.fillMax+'）。净高超过 '+t.padStart+' 后每多 '+t.padStep+' 增加 1 单位留白，最多 '+t.padMax+
        '，当前 '+(Math.round(L.pairPad*10)/10)+unit+'。卡片内容和行距共享余量，图片保持原比例。文字放不下则整页滚动。';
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
        : '按正文宽 ' + content + '、最小卡宽 ' + HimaLayout.limits.cards.article + '、沟槽 ' + gap +
          ' 计算。信息流两侧各 ' + L.feedInset + unit +
          (L.feedInset<margin?'，仅此处收窄以容纳两列，置顶卡仍对齐页边':'')+
          '。当前 ' + feed + ' 列，上限 ' + HimaLayout.limits.cards.articleMax +
          (feed>=3?'。按实际卡高和沟槽换算行跨度，短卡下方可继续排下一张':'');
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
        'E255 从充电服务定位到通知设置的中段，E2410 从设置打开顶部。窄窗纵向滚动。按正文宽度在 '+HimaLayout.limits.detail.width+' 和 '+HimaLayout.limits.content.width.at(-1)+' 分为两栏和三栏，标题不与开关拆分。',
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
        'controlSlots',
        '[data-journey=controls] .j-grid button,[data-journey=controls] .j-grid',
        '自定义控制 · 按钮槽位',
        'grid',
        'E1477 与 D19-E1000。每行四个按钮，图标与增减标记对齐。窄区长名称按词分行，放大文字时保留两行高度。',
        '不要为了填满展开屏改变车控顺序。按钮整体可点，长按拖动的草稿随车型保存。',
        '在外屏添加泊车代驾辅助，展开并重排，再折回。检查名称、增减标记、取消和保存。',
      ],
      [
        'chargeActions',
        '.cp-hero + .j-grid,.cp-hero + .j-grid button',
        '我的充电 · 四个入口',
        'grid',
        'E2387。图标顶边齐平，家充桩多留一字宽。大字模式改两列，保留地图、即插即充、家充桩、指南的先后顺序。',
        '短窗优先保留完整标题与触控面积，向下滚动看订单',
        '折回单屏，检查家充桩末字与系统手势条，展开后原地进入指南',
      ],
      [
        'chargeSummary',
        '.capture-limit,.capture-scale,.capture-ticks,[data-journey=battery] .j-power',
        '电量与充电上限',
        'bar',
        'E1469 / E1533 电量和上限分别取值。分段刻度保留 50% 和 100%，窄窗说明换行。'+lowDetail+'电量与车图分占同一行，开始充电另起一行。',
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
        '[data-journey=drive] .j-banner,[data-journey=drive] .j-pair,[data-journey=drive] .j-foot,.trial-copy,.trial-copy strong,.trial-copy button',
        '试驾海报与表单',
        'form',
        'D19-E17、E21、E870、E875 的 V8、R7、新 M7、M6 各用一张独立海报。保留完整车身和标题。单列且分区高度小于 '+HimaLayout.limits.content.height[0]+' 时，在图外保留车型与填写入口，图宽不超过同排净宽 54%。固定返回键右侧再留 8 给字段，表单卷入时不遮挡标签。主体宽达到 ' + HimaLayout.limits.showroom.width + ' 后左图固定，右侧按标题、字段和操作区的实高整体居中。矮窗双栏预留返回热区与 8 间距，压缩卡片内边距，行高至少为 44 或本端热区高度，取较大值。键盘抬起时字段独立滚动。窄窗时钟与信号随海报选色，分栏后信号按表单底色选色，居中时钟单独铺系统底色。',
        '保留主图与当前车型的关联，非样本车型不借用 V8 配图',
        '切换车型、输入手机再开关键盘，预约按钮应完整可见',
      ],
      [
        'vehicleDiagram',
        '.j-cabin,.j-cabin img,.j-power,.j-power img,[data-journey=sentry] .j-banner',
        '整车和座舱示意',
        'image',
        '容器宽 ≥ '+HimaLayout.limits.detail.width+' 时车辆、电量或温度在左，控制在右。车型变化按对应内饰或透视图替换，数字与状态独立渲染。'+lowDetail+'电量与整车同排，温度与标签同排，车图按剩余高度缩放',
        'E1464、E1539 的座舱不同，M6 与 M8 的充电读数和离线提示也不同',
        '完整显示车图，深色按车型轮廓衔接底色，电量状态独立。更多功能增加右侧高度。折回后检查设备、温度和充电提示',
      ],
      [
        'vehicleSummary',
        '.j-vehicle,.j-vehicle .j-car',
        '当前车辆核对',
        'image',
        '预约页面正文宽 ≥ '+HimaLayout.limits.detail.width+unit+' 时车图与车型上下排列。'+lowDetail+'改为左右并排，图宽最多为卡内 43% 且不超过 164'+unit+'。矮双栏让门店在下方通栏，窄窗保持图文相邻。',
        'E1409 和 E1497 车辆不同。深色共用透明底车图，保持车漆和轮廓。图片不应推动预约类型或门店移位',
        '核对所选车型与授权状态，切换后仍为同一辆车，保留已选预约类型',
      ],
      [
        'maintenanceType',
        '[data-journey=booking] .j-grid,[data-journey=booking] [data-go^="kind:"]',
        '维保预约类型',
        'choice',
        'E1409–E1412 原图每行三项。适配时四个胶囊改为两行两列，整格响应，选中保留蓝底。',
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
        'E438 的直流空态只对应金园。E1875 万科城交流保留枪号和空闲文字，底部扫码入口独立。'+lowDetail+'直流插图和说明同排，在信用付上方。',
        '单站价格、状态与补能操作需保持同一上下文',
        '直流空态切回概况，交流列表可滚至末项。扫码和计费只做本地演示',
      ],
      [
        'personalCover',
        '.cp-personal,.cp-personal strong,.cp-personal button,.cp-personal img,.cp-photo,.cp-profile-tabs,.cp-signature,.cp-counts,.cp-profile-link',
        '个人主页 · 资料与动态','list',
        'D19-E152 至 E158。窄屏头像 62，资料在上，动态区上缘圆角。正文宽达到 '+HimaLayout.limits.detail.width+' 后按 2∶3 分栏，头像等比、签名换行，编辑入口在同一组。',
        '资料与动态阅读区各有独立信息密度，不将头像放大填满一栏',
        '点设置进入隐私管理，点签名取消或本地确认，点头像预览后返回。相册无连续证据。',
      ],
      [
        'personalPost',
        '.cp-moment,.cp-moment h3,.cp-moment p,.cp-moment img,.cp-figures,.cp-social-author,.cp-topics',
        '收藏与发布 · 动态节选','list',
        'E1693、E1697。正文宽达到 '+HimaLayout.limits.detail.width+' 后两条并排，图宽约占本栏 75%，保留原图比例，统计与日期允许换行。',
        '首屏仅观察到两条，完整图和下一条文本分别排版，不以相同图片拼满列表',
        '折回时检查计数、图片及本地草稿显示。未采后续内容不联动。',
      ],
      [
        'personalSheet',
        '.cp-edit-signature,.cp-edit-signature input,.cp-edit-signature label,.cp-edit-signature button,.cp-avatar-full,.cp-avatar-full img',
        '签名编辑与头像大图','form',
        'D19-E155、E157。编辑框上限 420，16 字计数，键盘弹出后在剩余空间居中。头像直径取安全区短边减 16，上限 560。演示仅有现成低清圆形头像。',
        '输入操作不跟随整屏放大，避免软键盘压住确认区',
        '切换姿态保留草稿，取消回到原值，确认只修改当前会话。',
      ],
      [
        'chargerPoster',
        '.cc-page,.cc-page .j-banner,.cc-strip,.cc-viewport,.cc-switch,.cc-switch button',
        '家充桩介绍与安装步骤',
        'image',
        'E1806 / E1807 可见双页指示和相同操作栏。两张海报均为 1176 × 1640，按原比例放置。点击左右页签或滑动切图，宽窗点选海报后折回保留该页。',
        '并排和切换手势是项目策略，截图无法证明具体手势或时长',
        '选中安装流程后展开再折回。横屏滚动核对第三步不被底栏遮挡，不触发真实购买。',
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
        'trialChoice',
        '[data-journey=models] .j-body,[data-journey=nearby] .j-body,[data-journey=nearby] .hs-near',
        '试驾选择面板','sheet',
        '面板宿主宽 ≥ '+HimaLayout.limits.showroom.width+' 时沿右侧表单栏停靠。较窄窗口底部居中，面板内独立滚动。',
        '保留海报和已填字段的上下文，避免大屏弹层切过两栏',
        '选车系并折叠，核对当前车系和展开状态，切换门店后保留手机号草稿',
      ],
      [
        'models',
        '.hs-grip,.hs-head,.hs-series,.hs-series button,.hs-trial,.hs-trial img',
        '车型与年款',
        'choice',
        'D19-E18–E20、E872–E875。上滑展开，车系横滑、年款纵排。宿主宽达到 '+HimaLayout.limits.showroom.width+' 时贴合右栏，折回保留车系和高度状态',
        '减少车型与年款混淆',
        '切到 R7 选择 2027 款，返回核对试驾表单',
      ],
      [
        'manualCover',
        '.hs-manual > img',
        '车主指南 · 车型封面',
        'image',
        'M6 取 E1600，V8 取 E571，同一车型不同版本共用横图。按原图比例居中，标题与页签独立绘制。分栏且安全区内高 ≥ '+HimaLayout.limits.content.height[0]+' 时封面跟随目录，最多占滚动区扣除底部避让和上下各 16 的余高',
        '横图只跟随所在栏。三屏不把封面拉宽至整窗，避免盖住目录或裁掉车轮',
        '核对机盖、前后轮和尾门。展开时目录较短则对齐底边，目录超长时左栏停靠，矮窗两栏一起滚动',
      ],
      [
        'manual',
        '.hs-manual,.hs-manual button,[data-journey=manualModels] .j-grid button,[data-journey=manualModels] .j-heading button,[data-journey=manualVersion] .hs-options,[data-journey=manualVersion] .hs-options button',
        '指南车型与版本',
        'menu',
        '车主指南内，车型面板从左侧进入，版本菜单左缘对齐 V8 按钮，下方留 8。翻转时按各自栏宽跟随按钮，靠边保留 12',
        'E758 为局部车型选择，E755 为版本弹出菜单。展开后仍与左栏车型相邻，避免挡住右栏章节',
        '选择 V8 纯电版，展开、折回并刷新，版本应保持。菜单不碰标题与底部系统区',
      ],
      [
        'feedback',
        '[data-journey=feedback] .j-grid button,[data-journey=feedbackForm] textarea,[data-journey=feedbackForm] .j-row,[data-journey=feedbackSave] .j-body',
        '反馈输入与保存提示',
        'form',
        'E1633 原版双列 11 类，按类别隔离草稿。正文宽达到 '+HimaLayout.limits.detail.width+' 后左描述右附件，描述限 500 字，避让键盘和系统栏。E508、E552 对应购车咨询、其他的保存提示',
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
        'manualText',
        '.lesson-text,.lesson-section figure,.lesson-section .j-banner,.lesson-loading,.journey:has(.lesson-text) .j-body>.j-banner',
        '车主手册图解与正文',
        'list',
        '正文容器宽 ≥ '+HimaLayout.limits.detail.width+' 时图解与对应说明并排，窄窗按章节纵向阅读。题号、图注均保留',
        'E573 是等待媒体的画面。车窗图上的 1 至 4 应对应同一段按键说明，不能裁掉编号或用目录图代替加载画面',
        '不用额外宽版。图片等比缩放，大字模式下说明换行。切换姿态后保留章节和进度',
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
        '.hs-loan,.hs-total button,.hs-loan .j-row,.hs-finance-options,.hs-finance-options .j-row,.j-body:has(.hs-finance-options) .j-heading',
        '金融试算参数',
        'choice',
        '期数、方式、机构、方案共用单选面板。标题和关闭固定，选项独立滚动，宽屏居中限宽 '+HimaLayout.limits.contact.max+'。结果栏与表单对齐。',
        'E457、E459、E461、E1827 的勾选即回填。E1814、E1831 是历史样本，不能用来推算新报价。',
        '窄屏选 24 期，确认收起且月供隐藏。展开恢复 12 期，改选调整首付比例后查看 E1834。关闭面板不改选择。',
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
        'order-line',
        '.cp-shipment,.cp-shipment-item,.cp-shipment img,[data-journey=mall] .cp-bar-action',
        '精选订单与金额',
        'grid',
        '从一列到两列、三列，日期、方形缩图、商品与金额不拆开。时间和名称可换行，价格保持完整。退货入口随标题栏',
        'D19-E163 至 E165 的七条历史订单保持原顺序，单个卡片不依赖相邻订单高度',
        '滚到最后一笔，折起再展开。末价和结束提示可达，返回仍是原列表',
      ],
      [
        'promotion',
        '.cp-promotion,.cp-specials,.cp-specials>section,.cp-specials img,[data-journey=offers] .j-body>.j-banner',
        '双 12 活动商品',
        'grid',
        '礼品总览与两件商品分开布局。窄窗顺序阅读，宽窗左右两块。'+lowDetail+'宽窗顶边对齐，长图允许滚动。商品内部保持两列',
        'E1751 里活动商品在礼品之后，直降金额、名称和售价均为商品字段',
        '展开再折回，检查两张商品图和价格同列，最后一行可滚至报名栏上方',
      ],
      [
        'credit',
        '.cp-credit,.cp-redemptions,.cp-perk,.cp-reward,.cp-credit img,.cp-perk img,.cp-reward img,[data-journey=points] .cp-bar-action',
        '积分与商品图',
        'grid',
        '积分和横幅同栏，兑换列表保留三行。'+lowDetail+'按余额下方可用高度和 1090∶450 等比缩放。更多页按两列或三列放六幅方图，名称与价格独立布局',
        'E1675 的积分海报和 E430 的商品图承担不同任务。商品图不能撑开整屏',
        '切换窗口，确认横幅按钮不缺、每个价格贴近所属商品，更多→Pura X View 可返回',
      ],
      [
        'channel-list',
        '.cp-feature,.cp-story,.cp-story img,.cp-topic-post',
        '活动与指南目录',
        'list',
        '窄窗封面在上。宽窗固定左栏封面，右栏图文按采集顺序阅读。目录缩图为 4:3，缺图直接使用原文字',
        'D19-E102、E103 和 E81 分别记录活动或指南各自的封面与缩图。单纯拉伸主题图会挤出目录',
        '折返时检查首条、末条与未取得完整封面的条目，不得用其他文章的图补位',
      ],
      [
        'city-chooser',
        '.cp-places,.cp-places button,.cp-places summary,[data-journey=storeCity] .j-heading',
        '服务门店 · 选择城市',
        'list',
        '按 E493 从底部展开，保留门店列表背景。面板限制阅读宽度，省份纵向滚动，字母索引指向可见分组',
        '只复刻 E493 可见的省份和已知的深圳市。其余城市缺少证据',
        '深圳市 → 选择城市 → 返回。原有品牌与门店类型不变，横屏仍可滚到广东省',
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
        '服务列表单列，好物按正文宽度换列，价格位于名称下方',
        '区分服务开通与精选商城商品',
        '从服务打开软件，更多好物可返回，不执行开通',
      ],
    ])
      add('journey.' + key, selector, title, role, how, why, accept);

    add(
      'journey.bulletins',
      '[data-journey=announcements] .o-cover,[data-journey=announcements] .o-paper,.o-bulletins,.o-topic-lead,.o-news,.o-news>img,.o-news>div,.o-news small,.o-news small img',
      '公告封面和资讯条目',
      'list',
      'E1721 中封面与各条目缩略图均为 4∶3。正文容器宽 ≥ '+HimaLayout.limits.detail.width+' 时左右分栏，左侧专题图和简介，右侧保留公告原顺序。窄窗恢复通栏封面。',
      '让列表条目在三屏展开后仍然可读。文字可换行，浏览数不压缩标题',
      '打开第一篇，返回后折叠，检查封面、标题栏和浏览量。只收录三条完整可见条目',
    );
    add(
      'journey.cover',
      '.o-cover,.o-paper h1,.o-deck',
      '官方长文首屏',
      'image',
      el=>{
        const reader=el.closest('.o-reader');
        const cover=reader?.querySelector('.o-cover');
        if(!cover)return '标题和摘要随段落宽度换行。';
        const policy='封面实测 '+cover.offsetWidth+' × '+cover.offsetHeight+' '+unit+'。';
        if(!el.closest('[data-adaptive-viewport]'))return '原版封面 392 × 294，正文上叠约 17，标题 20。';
        if(getComputedStyle(el.closest('.replica-article-scroll')||reader).getPropertyValue('--compact-intro').trim()==='1'){
          const inline=el.closest('[data-composition=featureReader]')?false:getComputedStyle(reader).display==='grid';
          return policy+lowDetail+'预留标题与评论操作高度，再按 4∶3 限制封面宽度。'+
            (inline?'当前封面与标题同排，正文通栏，评论跟在文末。':'标题在封面下方，滚动查看全文。');
        }
        return policy+(getComputedStyle(reader).display!=='grid'?'窄屏随文阅读，标题叠在封面下沿。':
          el.closest('[data-composition=featureReader]')?'左栏封面、标题、作者可放下时固定，右栏图文接续。折叠时按可见段落恢复位置，操作条在底部。':
            '左栏按文章原比例放图，右栏独立滚动评论。');
      },
      '保持首图、标题和摘要的主次',
      '通栏封面滚出后显示详情，分栏时标题始终可见。检查工具栏与正文不重叠',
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
      'journey.articleDiagram',
      '[data-journey=ota] .o-prose>.o-diagram,.o-prose .o-caption',
      '文章插图和图注',
      'image',
      '地图保持 1076∶514。图注使用可换行文本，按当前字号重排。两个图例分别放在对应小节。',
      'E1745 保留两幅完整导航图。E2477 支付说明和入口属于同一小节。',
      '切到深色与大字，检查两张图的末行、注释和段落，切换姿态后不丢失阅读位置',
    );
    add(
      'journey.lookup',
      '[data-journey=guideArticle] .o-prose>.o-query,[data-journey=guideArticle] .o-prose>img',
      '充电指南与站点查询',
      'row',
      el=>{
        const body=el.closest('.o-prose');
        const row=getComputedStyle(body).display==='grid';
        return '充电覆盖图保持 1076∶514。分栏时，插图限高取 124 与（滚动区高 − 标题区 − 270 的正文预算 − 三个热区高度）中的大值。按列宽等比缩小。'+(row?'查询入口移至插图右侧，保留家充和信用支付入口。':
          '查询在插图上方，其他两项紧跟各自说明。')+'大字或短横屏允许下滑，底部评论条独立。';
      },
      'E2476、E2477 的覆盖图用于说明。图文与查询入口分开，保留真实按钮热区。',
      '检查日期独立成行。站点查询、家充和信用支付可点。大字可滚动至末项。切换姿态后回到同段。',
    );
    add(
      'journey.reader',
      '.o-post,.o-copy,.o-poster,.o-shopping button,.o-shopping,.o-news,.o-paper,.o-media-gap',
      '图文正文与话题',
      'stack',
      el=>el.closest('[data-composition=featureReader]') ?
        'OTA 说明和充电指南使用相邻截图已出现的正文，保留首屏标题和作者。展开时不放大空白或加载占位。':
        '原版正文左右各 4.25%。带评论的存储空间文章及公告在容器宽 ≥ ' + HimaLayout.limits.detail.width + ' 且高 ≥ ' + HimaLayout.limits.content.height[0] + ' 时正文与评论分栏。',
      '保留原图文顺序，避免把社区帖套入文章模板',
      '长文插图等比，话题正文保留段落，缺失媒体不借用其他帖子',
    );
    add(
      'journey.reply',
      '.o-by button,.o-by,.o-reply,.o-comments,.o-empty',
      '评论列表与空态',
      'list',
      el => {
        if (el.closest('.o-empty')) return '保留采集到的空态，未采集内容单列说明。';
        const route=el.closest('[data-journey]');
        const flow=route?.hasAttribute('data-split-reader') ? '评论在右栏独立滚动。' : '评论随正文滚动。';
        const rows=route?.dataset.journey==='noticeDetail' ?
          '按 E1726 折算，单行评论的头像纵向间距为 130，正文换行时整行增高。打开公告评论链接时，首条头像与内容上沿相距约 5 个预览单位。' : '';
        return flow+'头像 42，间隔 9，分隔线从文字列开始。'+rows;
      },
      '以当前可读的回复定位，避免换列时按整篇进度跳到另一条评论',
      '公告保留采集到的五条评论，R7 保留空态。阅读中切换原版、目标适配，再展开和折回，核对首条可读回复、点赞和草稿。',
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
      L.low ? '品牌、车系各自横向滚动，居中当前选择。留足点击热区。' : '两行左对齐，品牌选中放大，车型选中提高对比。按海报区域宽度计算。',
      '先切品牌再选车系，保持原片中的导航层级',
      '切到问界可看 M7、M8 和旧版 M9，缺少真机证据的选项只提示',
    );
    add(
      'journey.m8Posters',
      '[data-composition=posters] .o-product,[data-composition=posters] .o-product img',
      'M8 海报与权益',
      'image',
      L.low ? '首张竖图按净高等比限宽。正文达 '+HimaLayout.limits.detail.width+' 后整车吸顶，权益在旁边滚动，操作区独立在右侧。' : '车图宽度不超过正文区净高的 60%。两张原比例长图不裁切，操作区单独留高。',
      '海报的文字和车身在同一张图上，过度放大会把车挤出首屏',
      '展开并排阅读、收起纵向浏览，滑到底时权益末行可见','image',
    );
    add(
      'journey.m8Actions',
      '[data-composition=posters] .o-buy,[data-composition=posters] .o-buy button',
      'M8 试驾与定购',
      'row',
      L.low ? '可用高不足 '+HimaLayout.limits.content.height[0]+'，右侧宽度按页面 24% 取值，限制为 136 至 204。上下两项操作间距 12。' : '两项操作等宽，栏内净宽上限 560，间隔 12。正文区预先扣除按钮和底部安全区高度。',
      '让试驾与定购始终可达，底部操作栏不压住车身',
      '转屏后保持车型。试驾打开表单，定购进入选择版型，不提交真实订单','touch',
    );
    add(
      'journey.chargerActions',
      '[data-composition=charger] .j-foot,[data-composition=charger] .j-foot button',
      '家充桩操作',
      'row',
      '宽窗共用一组勘测、定购和扫码，窄屏分行，矮窗操作贴右，双图与按钮排为三列。勘测、扫码不做未采集跳转，定购在验收台打开本地商品详情。',
      '避免操作覆盖安装说明第 3 步',
      '安装流程可前进、返回。购买和扫码仅作界面预览','touch',
    );
    function measuredSize(node, units=unit){
        if (!node || !node.offsetWidth) return '暂未显示';
        const css=getComputedStyle(node),fmt=(v,px)=>Math.round((parseFloat(v)||px)*10)/10;
        return fmt(css.width,node.offsetWidth)+' × '+fmt(css.height,node.offsetHeight)+' '+units;
    }
    function offerNotes(el,section){
      const show=el.closest('.o-show');
      const size=measuredSize;
      if(!show) {
        if(section==='poster')return '主图保留车头、地平线与完整车身。权益图按照各自原始比例排列。';
        return el.closest('.o-docked')?'海报操作已滚过标题下沿，车型与按钮随顶栏显示。回到首图时退出。':
          '底部按钮区保留系统避让距离。正文滚动到末尾仍能看完权益。';
      }
      if(!show.closest('[data-adaptive-viewport]'))return '参考窗口 392 × 827。保留原始海报比例和自上而下的阅读顺序。';
      const hero=show.querySelector('.o-hero'),photo=show.querySelector('.o-car img');
      const detail=show.querySelector('.o-details'),benefit=detail.querySelector(':scope>img');
      const links=detail.querySelector('.o-links');
      const separate=links && getComputedStyle(links).display==='block';
      const wide=getComputedStyle(show).display==='grid';
      if(section==='poster')return '主视觉 '+size(hero)+'，其中车图 '+size(photo)+'。'+
        (wide?'翻转时按两个稳定姿态的实测宽度等比过渡，右侧切栏时车图不随余量拉宽。':'沿原稿保留车身、价格和地平线。')+
        (benefit?'同一车型各用一套主图。':'没有独立权益长图，工具与门店直接接续。');
      if(section==='purchase'){
        const group=show.querySelector('.o-ctas'),buttons=[...group.querySelectorAll('button')];
        const vertical=getComputedStyle(group).flexDirection==='column';
        return (vertical?'车图右侧纵排':'海报下方横排')+buttons.length+' 项操作，单项 '+size(buttons[0])+'。'+
          (wide?'右侧内容已独立，隐藏向下提示。':'操作区滑过标题后将入口交给顶部，回滑时还原。');
      }
      const guide=el.closest('.o-guides button,.o-guides')?.querySelector('img');
      if(guide)return '两篇指南各一张 26∶11 图，当前图框 '+size(guide)+'。两张卡片等宽并排，标题独立换行。展开或横竖切换后重新量高。';
      const store=el.closest('[data-go=stores]')?.querySelector('img');
      if(store)return '门店实景 '+size(store)+'。'+(separate?'放在右侧工具列表下方。短栏可放下时跟随视口，较高时先滚到栏尾。':'跟在工具网格后，可向下滚动。')+'折回时保留阅读位置。';
      return (benefit?'第一张权益图框 '+size(benefit)+'，保持图片原比例。':'本车型没有独立权益图。')+
        (separate?'将配置、金融等四项移到右栏，列表 '+size(links)+'。':'四项工具按两行两列排列，门店在后。')+
        '页尾折回时保持末尾，阅读中途返回原位置。';
    }
    add(
      'journey.poster',
      '.o-car button,.o-car,.o-hero,.o-product',
      '车型主视觉',
      'image',
      el=>offerNotes(el,'poster'),
      '车身、地平线和卖点保留相对位置',
      '不拉宽车身，缩窄回单列，首屏能看到所选车型',
    );
    add(
      'journey.purchase',
      '.o-ctas button,.o-ctas,.o-docked button,.o-docked,.o-buy button,.o-buy,.o-more,.o-base',
      '试驾与定购',
      'row',
      el=>offerNotes(el,'purchase'),
      '保留购车按钮层级，避免全页常驻双份入口',
      'M8 定购进入版本选择，试驾进入表单，不创建真实订单',
    );
    add(
      'journey.offerGuide',
      '.o-guides button,.o-guides',
      '购车指南双卡',
      'grid',
      el=>offerNotes(el,'guide'),
      '图片按原比例展示，标题另排，避免展开时覆盖图片或被卡片截断',
      '在享界 V8 页检测两张配图与标题，双屏和三屏来回切换，标题不得叠图',
    );
    add(
      'journey.offerStore',
      '.o-details [data-go=stores]',
      '购车页门店实景',
      'image',
      el=>offerNotes(el,'store'),
      '门店与车型工具放在同一阅读区，保证窄屏和展开时入口都可达',
      '滚动到门店后折叠，保持页尾，点击后进入门店列表',
    );
    add(
      'journey.benefits',
      '.o-tools button,.o-tools,.o-details,.o-details>img,.o-links,.o-editions img,.o-editions button,.o-editions,.o-series button,.o-series,.o-spec',
      '权益、版本与配置表',
      'grid',
      el=>el.closest('.o-show')?offerNotes(el,'detail'):
        el.closest('.o-editions,.o-series')?'保留年款和原图比例。卡组上下平分空余高度，矮窗选版时车型名和车图并排。E1973 按轮胎落点对齐，两版车漆共用明暗两种主题，不裁车体':'参数名称与两款对应值按行比较',
      '控制长图阅读宽度，避免将同一权益或入口重复占位',
      '切换车型后核对权益图和入口，参数名称与两款数值同排',
    );
    add(
      'journey.custom',
      '.o-preview,.o-preview img,.o-tabs button,.o-tabs,.o-tiles img,.o-tiles button,.o-tiles,.o-options',
      '选配与车身预览',
      'grid',
      (el) => {
        const img=el.closest('.o-options')?.querySelector('.o-tiles img');
        return '容器宽 ' + HimaLayout.limits.showroom.width + ' 起左右 1.15 比 1。窄屏上车下选项。'+
          lowDetail+'车图完整落在总价栏上方，单栏使用滚动区高度的 53%，至少 76'+unit+'，轮毂图与款式并排。'+
          (img?'轮毂两列，实测图框 '+img.clientWidth+' × '+img.clientHeight+'。左右并排时预留页签、名称和价格高度，短窗滚动。':'每种可见车色使用对应车身样张，颜色两列。');
      },
      '使车色、轮毂和价格具有同一选择上下文',
      '星际蓝与 20 英寸组合可回看明细，未采集的组合不推算',
    );
    add(
      'journey.total',
      '.o-breakdown,.o-breakdown aside,.o-cost button,.o-cost',
      '预计总价与价格明细',
      'sheet',
      '底部明细上限 '+HimaLayout.limits.contact.max+'，条件与优惠同一深色背景，保留总价与下一步。',
      '把选配变化与优惠分行，避免误读为实际报价',
      '关闭后保留本地选择，下一步不提交订单',
    );
    add(
      'journey.drawer',
      '.cp-grab,.cp-drawer,.cp-list',
      '站点列表抽屉',
      'sheet',
      'E602 / E220。常规窄窗按标题下方主体高度计算，拖动或点按把手切换 ' + HimaLayout.limits.stationMap.drawer.join('% / ') + '% 高度',
      '单手保留地图上下文。宽窗净高 > '+HimaLayout.limits.stationMap.short+' 时列表按结果收高，地图延伸至卡片下方，站点位置避让列表',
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
      '名称与距离分列，标签和直流、交流余量分行。窄窗拉起抽屉，宽窗点「展开」，已选站点优先。A2、C 区仅有 E220 列表，点击提示缺详情。',
      'E220 只证明部分列表内容。E610、E1869 各自支持一个详情，避免站点间串用价格、枪数和停车规则',
      '金园 93/126、万科城 10/12 可进详情。另核对 A2 交流 40/62、C 区直流 12/12 不可发起充电。返回保留列表位置',
    );
    add(
      'journey.query',
      '.cp-destination,.cp-input,.cp-search button,.cp-sort button,.cp-chips button,.cp-chips',
      '站点检索与筛选',
      'search',
      '搜索页返回与输入同一行，宽屏输入区限宽 '+HimaLayout.limits.contact.max+'，结果避让键盘。地图快捷项单行横滑，完整筛选三列。',
      'E604 只保留一个输入入口。窄屏避免重复标题挤掉结果，宽屏约束输入与结果的扫读距离。',
      '输入万科城，开关键盘模拟并折叠，查询保留且结果可滚到。只匹配本地样本，取消筛选不写入。',
    );
    add(
      'journey.keyCard',
      '.key-cover,.key-cover img,.key-cover small,.key-cover b',
      '数字钥匙 · 状态卡','list',
      '手机钥匙和穿戴钥匙共用车系标识。矮窗限高只作用于标识，状态与说明随字号换行，申请栏独立避让。',
      'E2263 和 E1486 的卡片构图一致，但支持能力不同。不能被动裁掉开通状态',
      '切换两类钥匙，确认文字改变。折回外屏再开启大字，开通状态仍能读到',
    );
    add(
      'journey.driveReport',
      '.report-panel,.report-panel .rp-summary,.report-panel img,.rp-features,.rp-features button,.rp-agent,.rp-savings,.rp-build,.rp-end button',
      '试驾报告 · 四段阅读','grid',
      '窄屏逐段上滑。标题随字号换行，过矮时整段滚动。顾问信息、车型、费用分别与对应图片同组。',
      '四帧记录各有含义，不能用其他车辆或推算的里程代替。展开后先按段落排版，再测量六张配置图的实际列宽',
      '首段、试驾车型与末段分别展开再折回，保留阅读段落。单列手动阅读可吸附，分栏时自由滚动。顾问、福利与分享只作本地反馈',
    );
    add(
      'journey.subscription',
      '[data-journey=ads] .j-body>.j-banner,[data-journey=ads] .j-card,[data-journey=ads] :is(.ads-close,.capture-ads,.capture-ads img)',
      'ADS 订购 · 海报与方案','sheet',
      '正文宽 ≥ '+HimaLayout.limits.detail.width+' 时海报与方案并排。矮单栏先留出价格卡片和购买栏，再等比缩小主图。',
      'E1784、E1785 价格和周期属于浮层。仅将图像作为背景，关闭、周期、车型可以独立操作',
      '打开可辨认价格，切换包月或包年后再折叠，仍保留所选方案。购买只作提示',
    );
    add(
      'journey.cars',
      '[data-journey=purchase] .j-card,[data-journey=purchase] .cp-links,[data-journey=purchase] .cp-link,.cp-auto,.cp-auto img',
      '购车订单 · 配置与单价','list',
      (el) => el.closest('[data-journey=purchaseDetail]') ?
        '车型图与列表共用。矮窗与配置顶端对齐，避开底栏。详情展开完整配置，宽 ≥ '+HimaLayout.limits.detail.width+' 时将门店、订单和购买人信息放到右侧。' :
        HimaLayout.component('purchase',el.closest('.j-flow').clientWidth).condition+'。2∶1 车图保留整车，配置最多三行，金额独占一行。',
      '同车型可对应多笔订单。按顺序逐行排布，按钮靠下对齐，不能用车名作唯一标识',
      '从最后一笔享界 S9 进入详情。收折、返回后仍能找到原记录。未采集节点不补造',
    );
    add(
      'journey.software',
      '[data-journey=software] .j-card,.cp-item,.cp-item img,.cp-placed,.cp-total,.cp-number',
      '软件订单 · 规格与金额','list',
      '正文宽 ≥ '+HimaLayout.limits.detail.width+' 时两笔交易并排，方图独立缩放，单价与合计分别靠右。',
      '长名称换行，避免将订单总额误当商品单价',
      '窄屏、大字与双屏均能核对数量、单价、总额及状态',
    );
    add(
      'journey.pickMap',
      '[data-journey=purchaseMap] .j-flow,[data-journey=purchaseMap] button,[data-journey=purchaseDetail] .cp-contact,[data-journey=purchaseDetail] .cp-contact button',
      '体验中心 · 导航选择','sheet',
      '门店与距离成组，点距离在当前分区底部打开三行面板，取消靠安全区上方。',
      '地图选择不跨铰链，保留门店上下文和滚动位置',
      '取消或返回后回到详情，发送到车、电话和外部地图仅提示',
    );
    add(
      'journey.order',
      '.cp-order,.cp-time,.cp-time li,.cp-link,.cp-links,.cp-tiles button',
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
      '勾选框视觉尺寸 22，标签整行响应。宽屏按基本信息和设备分栏，法定工作日不计入设备项。',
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
      'journey.travel',
      '[data-journey=travel] .j-pair .j-banner,[data-journey=travel] .j-body>.j-grid,[data-journey=travel] .j-body>.j-grid button',
      '尊出行 · 切换与车型图',
      'grid',
      '正文宽 ≥ '+HimaLayout.limits.detail.width+unit+' 时图文并排。'+lowDetail+'车图收至租车和包车切换下方，单栏收至切换右侧。图幅按 1000∶560 完整显示。',
      'E2196 和 E2199 的地址、时间和方案保持关联，避免长表单把车图推到底部操作区',
      '租车切到包车，选择套餐，折回再展开。检查所选方案、图上座位数和地点入口。预订只预览',
    );
    add(
      'journey.empty',
      '.j-empty,.j-empty img',
      '结果为空',
      'stack',
      lowDetail+'插图宽度至多 48'+unit+'，减少顶部占位，直流页横排，保留原因和原有操作',
      '区分暂无数据和内容还在加载。插图与提示形成同组',
      '检查报告、服务订单与充电枪明细。筛选、去预约及扫码区分别可见',
    );
    add(
      'journey.film',
      '[data-journey=film] .j-banner,[data-journey=film] p',
      '视频封面和说明',
      'image',
      lowDetail+'先为系统区和说明留高，再按宽高容纳整帧',
      '视频样本只有封面，说明必须在画面外可见',
      '翻转后完整显示上下边缘。没有视频文件时保留说明',
    );
    add(
      'journey.seat',
      '.j-seats button,.j-seats',
      '座椅功能',
      'control',
      '以实际图宽的 30% 和 70% 为前两排按钮组中心。第二排纵向位置 M6 约 68%、M8 约 64%。M8 第三排仅加热。深色只渐隐周边，热区维持原图坐标。'+lowDetail+'保留热区，纵向滚动查看后排。',
      '不同车型座位数和功能不同',
      '检查 M8 十个、M6 八个座椅热区，离线不执行',
      'touch',
    );
    add(
      'journey.vehicle',
      '.j-tires,.j-tires div,.j-tires img',
      '车辆示意与读数',
      'stack',
      '车图等比居中，深色只处理车外底色，保留两侧后视镜。胎压按左右前后轮定位。展开时显示轮位名称，低压告警保留文字与数值。矮窗先给页签与时间留高，每轮的胎压和温度各占一行。',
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
      'journey.parkingMap',
      '.cp-location .cp-map,.cp-location .cp-base,.cp-location .cp-place',
      '车辆位置与停泊信息',
      'map',
      '浅色窄窗保留历史截屏。深色全程和浅色宽窗显示离线分层示意，地名避让车标、工具与停车卡。宽 ≥ '+HimaLayout.limits.stationMap.width+' 时停车卡靠左下角，宽不超过 356。车标与道路分离，缩放不放大车标。矮窗工具改为横排。',
      '一条停车状态无需占用完整列表列。距车标保留视野，底部避让手势区',
      '缩放后再折叠，地图不能露出空边。复位后应看到车标和更新时间。当前画面不提供实时车控',
    );
    add(
      'journey.map',
      '.cp-stage:not(.cp-location) .cp-map,.cp-stage:not(.cp-location) .cp-base',
      '站点地图与离线示意',
      'map',
      '窄屏地图在上，容器 ≥ ' + HimaLayout.limits.stationMap.width + ' 时与站点信息并列。窄窗宿主高 > '+HimaLayout.limits.stationMap.overlayMinHeight+' 时底图延伸到标题后方。',
      '浅色窄窗保留历史截屏。深色全程和浅色宽窗按历史截图分层绘制道路和地名，地名字号保持 13，避让站点、工具与抽屉。展开时列表按结果收高，站点标记避开列表，原生交付需地图 SDK',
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
      'journey.parkingGuide',
      '[data-journey=parkingSteps] .j-banner,[data-journey=sitePhoto] .j-banner',
      '充电站说明图','image',
      '扣除标题栏和底部系统区后等比居中，空余填深色，保留说明的最后一行。无需另配横稿。',
      'E617、E620 是服务介绍与降锁步骤，不能作为停车位实景使用',
      '切到方形外屏再转向，手势条不压图。返回原站点。',
    );
    add(
      'journey.eventBanner',
      '[data-journey=event] .j-body>.j-banner',
      '活动详情头图',
      'image',
      el=>window.HimaArt?.forElement(el)?.strategy||'保留活动标题完整，操作独立放在底部。',
      'E1750 截图含旧返回键，样图单独遮去。新稿不含导航图标，保持约 1.88∶1。',
      '小窗不截主标题，展开后左侧头图和右侧报名信息对齐，页面仅有一个可点击的返回键',
    );
    add(
      'journey.picture',
      '.journey .j-banner,.journey .j-car',
      '业务配图',
      'image',
      (el)=>window.HimaArt?.forElement(el)?.strategy||'等比展示已核实的切片，按钮独立布局。',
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
          let g = el.closest('.j-grid,.j-parts,.j-pair');
          while(g.parentElement && getComputedStyle(g).display==='contents')g=g.parentElement;
          const style = getComputedStyle(g);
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
      '阅读流最大宽 ' + HimaLayout.limits.contact.max + '。图文与保养组在 ' + HimaLayout.limits.detail.width + ' 起可并排，时段可扩列。',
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
        (vertical ? '。项目预览中侧边工具在'+(L.axis==='left'?'左，标题行右':'右，标题行左')+
          '侧留 ' + L.titleEdge + unit + ' 圆角间距。原生读取安全区。' : '，另加顶部避让。') +
        material(),
      vertical ? '返回移到侧边后，标题与尾部按钮仍需避开外框圆角' : '短窗需要更多阅读高度',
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
      wide ? '左图宽取内容区 58% 和横幅宽度上限中的较小值，右侧排快捷入口' : L.low ? '先分配横幅实际宽度，剩余空间给入口。方形外屏图宽上限 154，其他短窗取内容宽 40% 和图宽上限的较小值' : '先轮播后入口',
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
      '活动文案完整可见。改变姿态时保留当前素材，避免松手时轮换',
      '横向切图不带动一级导航。展开、折回或取消后，当前图重新展示一个完整周期。减少动态时只手动切换',
      'image',
    );
    add(
      'discover.quick',
      '.quick-rail,.quick-action',
      '快捷入口',
      wide ? 'grid' : 'scroll',
      wide ? '三列两行，六项左右对齐' : L.shortPane ? '短窗并排，入口宽 60，保留横向滚动' : L.low ? '横幅右侧单排六项，单项至少 68，不足横滑' : '单行，基准宽 80，最大宽 88，空间不足横滑',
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
      '双列保留原分组。三至五列按卡片实际高度补齐空位，置顶内容占两列。图片晚到时复核行跨度，翻转停在双屏也不能叠卡。手动单列居中。',
    );
    add(
      'discover.picture',
      '.feed-card > img',
      '信息流配图',
      'image',
      (el) =>
        el.closest('.single-layout') ? '单列展示，限高 320，完整放入图框' : '按卡片宽度等比缩放，高度随原图',
      '避免车身被裁切，保留图中文字',
      '一图多列复用。加载前按源图宽高预留位置，换列后仍绑定相同文章',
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
      '按头像、身份标签和点赞所需宽度分配空间，作者名超长时在尾部省略',
      '用户名长度不固定',
      '窄外屏下身份标签和计数均完整，点进详情保留作者全名',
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
      wide ? '六个入口通栏等分，按钮与图片一起按 3∶4 缩放' : '三列两行，每行按图片实际宽度 × 4/3 重算高度',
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
      L.low ? '左侧保留车身与标题，右侧依次放搜索、车型和两项操作，低高度收起重复副标题' : wide ? '主图按原比例居中，图高受窗口约束，说明和操作独占另一栏' : '主图按安全高度等比缩放，下方保留车型名与两个独立按钮',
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
      el => wide && !el.closest('.shop-content')
        ? '频道列表净宽 '+L.rackWidth+unit+'，两侧各 '+L.rackInset+unit+'。每组四件，四列时为两行价签和底栏留高。此频道商品顺序待核。'
        : wide
        ? '海报与三张车型方卡等高。首组净宽 '+L.shopWidth+'，两侧各 '+L.shopInset+'。根据安全区、导航和商品标题价格反算宽度，优先完整露出第一排价格'
        : '手机直接展示活动商品双列，省略头图与车型入口',
      '四列时保留单卡最小宽 '+HimaLayout.limits.cards.products+'。可用高度不足时允许纵向滚动，不缩小文字。',
      '切入推荐，检查车型卡与活动齐平，首组价格在底栏上方或可完整滚出',
    );
    add(
      'shop.banner',
      '.shop-banner',
      '精选头图',
      'image',
      wide ? '行高 = (正文净宽 − 3 道沟槽) ÷ (1176/886 + 3)。头图原比例展示，三款车型保持方形' : '不展示扩展头图，保留商品列表',
      '压缩低窗首屏占用',
      '不裁掉海报内文字',
      'image',
    );
    add(
      'shop.model',
      '.product-rail,.product-rail button',
      '车型专属',
      wide ? 'row' : 'scroll',
      wide ? '项目扩展。历史素材头图旁剩余宽度扣两道沟槽，三张方卡等分' : '窄屏收起扩展入口，保留商品列表',
      '避免大屏图标拉伸',
      '三款车型图文一一对应',
    );
    add(
      'shop.grid',
      '.products',
      '商品栅格',
      'grid',
      L.low ? '短窗 '+products+' 列横卡，缩略图和文字分区，商品整行可点' : '每组 4 件，目标卡宽 ≥ ' + HimaLayout.limits.cards.products + '，按 1、2 或 4 列排满。列间 ' + gap + '、行间 '+HimaLayout.limits.shop.rowGap+'，当前 ' + products + ' 列',
      '每组只有四件，限制四列避免右侧空轨',
      '变宽不留第五、第六个空列',
    );
    add(
      'shop.thumb',
      '.select-page .product > img',
      '商品缩略图',
      'image',
      el => el.closest('[data-product-id=ads]')
        ? 'E1778 订阅缩略图，方形图框，完整展示标志和三辆车。频道内排序待核'
        : L.shortPane ? '左侧 76 方形画框，商品完整呈现' : L.low ? '左侧方图，边长取容器宽度 13%，限制在 56 至 106，完整呈现商品' : '按卡片宽度等比显示，缩略图随商品 ID 更新',
      '避免折叠重排后图片和详情错配',
      '对照价格、标题及打开的商品',
      'image',
    );
    add(
      'shop.price',
      '.select-page .product > span,.replica-price',
      '商品价格',
      'stack',
      el => wide && el.closest('.select-page .tab-panel:not([data-panel="0"])')
        ? '四列双排时，每行预留 '+HimaLayout.limits.shop.namePrice+unit+' 给标题与价格，净宽上限 '+L.rackWidth+unit+'。高度不足就纵向滚动'
        : '价格独占文字行，在详情页与购买操作保持同栏',
      '核心决策信息不参与图片缩放',
      '货币符号与金额均可见',
    );
    add(
      'shop.tile',
      '.product',
      '商品卡',
      'stack',
      L.low ? '短窗每行 '+products+' 件，保留商品标题和价格' : '占一格，缩略图等比，标题与价格纵排',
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
      L.spread ? spreadRule+'按 1.15∶1∶0.9 分为车况、常用控制和设置。'
        : two + (wide ? '。左车况与展示，右车控与两列设置。'+spreadRule+pairHeightRule() : short ? '，左侧车况和车图，右侧五项快捷操作，设置在第二行' : L.low ? '，车况和车图并排，快捷操作单独一行' : '，车况先于操作'),
      '车辆状态与操作分区，避免左侧行高撑开右侧',
      '展开后每屏五项车控同排，折叠后设置可滚达。Mate XT 慢拖并折回，核对位置和电量先移到空调下方，设置移至右栏，卡片不相交。',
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
      '里程、单位、电量与进度条同组，' + (short || L.shortPane ? '压缩里程字号至 30' : mode === 2 || L.low ? '压缩里程字号至 34' : '优先显示里程大字'),
      'D19-E1 增程车型同时显示电量与燃油，纯电车型只显示电量。未知数据用双横线，不能把未知写成零。',
      '横屏检查 km 和电量条，不靠颜色传递状态',
    );
    add(
      'car.hero',
      '.car-model,.car-placeholder',
      '整车展示',
      'image',
      (el) => {
        const photo=el.querySelector('img');
        if(!photo || el.matches('.car-placeholder'))return '下载入口留在车况下方。素材缺失时不借用其他车型图片。';
        if(!el.closest('[data-adaptive-viewport]'))return '原版车图 '+measuredSize(photo,'px')+'，保持采集画面的车身与地平线比例。';
        return (wide ? '左栏' : L.low ? '车况右侧' : '续航下方')+'图框 '+measuredSize(el)+'，图像 '+measuredSize(photo)+
          '。图宽 = min(框内宽，框内高 × 原图宽高比)，双轴居中，明暗复用 1 张。';
      },
      '大图不能挤走车控或裁掉车身。D19-E621 的 M8 Ultra 离线画面仅显示地平线，未知续航和电量用双横线。',
      '切屏不重载车辆，缺资源显示下载入口。锁定车图从双屏慢拖到三屏，图框宽度保持在两端实测值之间，车身不拉伸。转成短横屏，检查图片四边都在父框内，轮胎下缘完整。',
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
      L.spread ? '中栏五等分，多余项横滑。单格宽 = (栏宽 − 左右各 4 − 4 × 2) / 5，高 ≥ 84。'+spreadRule
        : short ? '低高度右栏五等分，保留横滑。单格宽 = (栏宽 − 左右各 4 − 4 × 2) / 5。'
        : wide
        ? '右栏五等分，多余项横滑，单格宽 = (栏宽 − 左右各 4 − 4 × 4) / 5，高 ≥ 84'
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
      L.spread ? '中栏按空调、位置、电量顺排，空调操作独占一行，位置与电量卡不缩成窄条。'
        : wide ? '右栏内空调最小宽 170，剩余宽度按 1.15∶1 分配' : '每格最低 164，间距 12，不足两格改一列',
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
      L.serviceColumns===3 ? serviceRule+'左侧充电、中间门店，下方维保跨两栏。右栏为独立工具网格。'
        : two + (wide ? '。首行充电和门店等高，维保与服务入口标题对齐。'+serviceRule+pairHeightRule() : ''),
      '相同任务保持同栏，避免跨行找入口',
      '左右标题基线对齐，三栏时维保按钮避开底部页签，单栏恢复原顺序',
    );
    add(
      'service.charge',
      '.charging-card,.charging-card > img',
      '充电卡片',
      'image',
      L.low ? '短窗左图右操作，宣传图保持完整，扫码和站点入口独立' : '宣传图随服务栏宽度等比呈现，功能区单独占行',
      '图上文字和操作需要分开',
      '宣传图不遮扫码入口。锁定横幅并展开第三屏，复用同一张图，宽度在两个停点之间连续变化。',
      'image',
    );
    add(
      'service.actions',
      '.charging-actions,.charging-actions button',
      '充电快捷操作',
      'row',
      L.low ? '横幅右侧三等分，文字可换行，保留平台点击区域' : wide ? '三项等分，单项高 ≥ 56。按同排较高的卡片伸展下方操作区。' : '三项等分，每项高度 ≥ 64',
      '高频操作保持固定顺序',
      '三项文字完整且可独立点击',
      'touch',
    );
    add(
      'service.maintenance',
      '.maintenance,.progress-track,.maintenance-note',
      '维保进度',
      'bar',
      (el)=>{
        const card=el.closest('.maintenance');
        const spread=card.closest('[data-adaptive-viewport]') && L.serviceColumns===3;
        const measure=node=>measuredSize(node,card.closest('[data-adaptive-viewport]')?unit:'px');
        return (spread?'跨两栏，进度在左，预约列占内宽 21%，最小 100。净高 '+L.dashboardRoom+unit+
          '，余量留给卡片内距与行距，右栏工具与维保卡底部对齐。':'')+
          '卡片 '+measure(card)+'，去预约 '+measure(card.querySelector('.book-service'))+'。'+
          'D19-E45、E1492 逾期显示红条，提醒独立排在进度下方，允许换行。仅“去预约”触发预约。正常状态参照 E1404、E1405 按已用天数 281 / 365 推算蓝条。';
      },
      '避免剩余天数在半栏丢失',
      '切到 M6，里程、天数和提醒都要完整，预约按钮单独可点。展开第三屏时，先向右留出按钮空间，再上移。卡片上下沿跟随相邻行，途中按钮不盖进度条，卡底不被截断。切回 M8 隐藏提醒。',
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
      L.serviceColumns===3 ? serviceRule+'工具在右，内部三列，行距 12，列距 6。每项至少高 58。末行只有一项时横排图标与标签。'
        : wide ? '工具四列，列距 4，行距 '+(Math.round((4+L.pairPad/2)*10)/10)+unit+'，最小行高 48，单独的末项横排通栏。大字允许换行，末行可滚至页签上方。' : '单栏服务工具随栏宽换行，保留原顺序。',
      '按本栏宽度排版，避免套用全屏列数',
      '最后一行能滚到导航上方。双栏转三栏时，「更多服务」标题先与「维保服务」齐行。标题左边越过门店卡右边后，标题和工具一起升入右栏。锁定同一入口慢拖，核对组内四列改三列，图标不压扁，标签不重叠。折回时顺序不变。',
    );
    add(
      'mine.page',
      '.mine-content',
      '我的布局',
      'grid',
      L.accountGroups===3 ? '资料、车辆、订单与三组功能分别上下对齐。' :
        wide ? '上排左侧资料、右侧车辆与订单。两组功能左右并排，设置与帮助通栏。' : '资料、快捷入口与设置按序纵排',
      '正文宽 '+L.content+unit+'，扣除系统、标题和导航后可用高约 '+L.dashboardRoom+unit+'。按净宽与安全区内高选择列数，避免一列空置、另一列超出视口。',
      '按资料、快捷卡和三组功能的顺序聚焦，缩放字号时高度随文字增长，最后一项可滚出导航区。',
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
      (el)=>!el.closest('[data-adaptive-viewport]') ? '原版中车辆和订单并排。' :
        L.accountQuickColumns===1 ? (wide?'右侧车辆和订单分两行，与左侧资料卡等高。':'受净宽或字号限制，车辆和订单各占一行。') :
          L.accountGroups===3?'车辆和订单分居第二、三列，顶边与资料卡对齐。':'车辆和订单并排，右侧图标与文字分开。',
      '保持入口顺序，快捷卡复用矢量图标，浅色与深色都不额外交图。',
      '文字可读，图标不占标题空间',
    );
    add(
      'mine.support',
      '.mine-content .settings-list:last-child,.mine-content .settings-list:last-child button',
      '设置与支持',
      'grid',
      L.accountGroups===3 ? '第三组与前两组并排，每项独占一行，行首图标，行尾箭头。' :
        wide ? '第三组横跨两栏，五个等宽入口，图标在上，名称在下。' : '第三组保持原有顺序，整行可点。',
      '按正文净宽重排，设置和帮助保留在同一个分组中。',
      '双屏慢拖至三屏，五项从底部横排进入右栏，文字跟随各自图标，不得交叉。折回后仍能按原顺序滚动到达。',
    );
    add(
      'mine.groups',
      '.mine-content .settings-list,.mine-content .settings-item',
      '个人与车主服务',
      'list',
      (el)=>{
        const list=el.closest('.settings-list');
        const [,,pair,spread]=HimaLayout.limits.content.width;
        if (!list.closest('[data-adaptive-viewport]'))return '原版按组纵排，一行一个入口。';
        return '安全区内高达 '+HimaLayout.limits.content.height[0]+unit+' 时，以正文净宽 '+pair+' / '+spread+unit+
          ' 分为两栏或三栏，其他情况纵排。当前 '+L.accountGroups+' 栏，组宽高 '+measuredSize(list)+'，首项 '+measuredSize(list.firstElementChild)+'。';
      },
      '先扣导航占位，以免将 Android 侧栏占用的宽度也分给正文。分组内部顺序不变。',
      '拖动至三屏，原两组仍保留在左侧和中间，第三组进入右侧。换回双屏，最后一项仍可点击。',
    );
    add(
      'car.settings',
      '.car-content .settings-list,.car-content .settings-item',
      '车辆设置',
      L.carSettingsColumns===2 ? 'grid':'list',
      (el) => {
        const extra=el.closest('[data-vehicle=m6]')!=null;
        const list=el.closest('.settings-list');
        if(!list.closest('[data-adaptive-viewport]'))return '原版按车型顺序纵排，整行可点。';
        const dimensions='设置区 '+measuredSize(list)+'，首项 '+measuredSize(list.querySelector('.settings-item:not([hidden])'))+'。';
        if(L.carSettingsColumns===2)
          return '双栏内按原顺序分成两列。扣除系统栏、标题和导航后参考高度 '+L.carRoom+unit+
            '，'+(extra?'M6 十项五行，行高至少 48':'M8 八项四行，行高至少 52')+'。'+dimensions+'整格可点，大字换行、超高整体滚动。';
        return (L.spread?'独立第三栏，与车况和控制栏底边对齐，余量均分给各行。':'沿正文')+
          '单列，行高 ≥ '+(L.spread&&extra?56:64)+'，尾部保留箭头。'+dimensions;
      },
      '右侧没有独立设置栏时利用横向余量，避免功能长期落在浮动页签下面。M6 和 M8 各自保留可用功能。',
      '切换车辆与展开状态，逐项核对名称和状态。锁定数字车钥匙，从双屏拖到三屏，组内两列变一列，图标不压扁，状态不挤出行框。末项可完整滚到导航外并可点击。',
      'touch',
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
