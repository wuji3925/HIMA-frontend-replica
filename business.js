// One canvas. Screenshot journeys own the page, local operations extend it.
(() => {
  const $ = (id) => document.getElementById(id);
  document.body.classList.add('integrated');
  $('businessTools').hidden = false;
  $('toggleEntries').onclick = (e) => {
    const b = e.currentTarget;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? '收起流程列表' : '全部流程与搜索';
  };
  const groups = {
    discover: { article: '文章与评论', publish: '发布草稿', topics: '热门话题', messages: '消息' },
    select: { search: '商品搜索', category: '全部分类', product: '商品详情' },
    car: {
      vehicle: '我的车辆',
      'garage-list': '车辆与购车订单',
      'vehicle-status': '车辆状态',
      climate: '空调',
      sentry: '哨兵模式',
      'demo-state': '体验状态',
    },
    service: {
      models: '选择车型',
      'booking-form': '预约试驾',
      maintain: '维保预约',
      stores: '服务门店',
      stations: '充电站点',
      station: '电站详情',
      finance: '金融试算器',
    },
    mine: {
      orders: '我的订单',
      bookings: '我的预约',
      points: '我的积分',
      settings: '设置',
      help: '帮助中心',
      feedback: '意见反馈',
      about: '关于我们',
    },
  };
  const ledger = [];
  const route = () => screen.querySelector('.rx-sheet-layer') || screen.querySelector('.rx-route:not([hidden])');
  const title = () => route()?.querySelector('.rx-sheet')?.ariaLabel || route()?.getAttribute('aria-label');
  const scroller = () => route()?.querySelector('.rx-sheet,.rx-scroll');
  function record(id, label, domain, phase = '默认', stateId = 'default') {
    return {
      pageId: id,
      stateId,
      title: label,
      domain,
      business: names[domain],
      stateLabel: phase,
      entry: names[domain] + (id === domain ? '' : ' → ' + label),
      version: '本地模拟 · 演示数据',
      role: '本地体验账号',
      evidenceId: 'REPLICA_GUIDE.md',
      observation: '业务逻辑模拟，非真机截图验收',
      replica: '复用 replica.js，浏览器本地保存',
      gaps: ['原生与后台待验'],
      platforms: Object.fromEntries(
        ['harmony', 'ios', 'android'].map((os) => [
          os,
          { web: '网页模拟', native: '未验', adaptation: '项目建议' },
        ]),
      ),
    };
  }
  for (const [domain, entries] of Object.entries(groups)) {
    ledger.push(record(domain, names[domain], domain));
    for (const [id, label] of Object.entries(entries)) ledger.push(record(id, label, domain));
  }
  function current(node) {
    const page = screen.querySelector('.rx-route:not([hidden])');
    const sheet = node?.querySelector('.rx-sheet');
    const origin = screen.querySelector('.journey:not([hidden])');
    const id = page?.dataset.route || (sheet ? 'confirmation' : state.main);
    const label = sheet?.ariaLabel || page?.getAttribute('aria-label') || names[state.main];
    const phase =
      sheet?.getAttribute('aria-label') ||
      page?.querySelector('.rx-tabs .active,.rx-status-label,[data-do^="sort:"].active')?.textContent.trim() ||
      (!page && channels[state.main]?.[state.channel[state.main]]) ||
      '默认';
    const r = record(id, label, state.main, phase, sheet ? 'sheet' : 'default');
    r.entry = [
      names[state.main],
      ...(origin ? [origin.ariaLabel] : []),
      ...Array.from(screen.querySelectorAll('.rx-route'), (el) => el.getAttribute('aria-label')),
    ].join(' → ');
    if (id === 'station' && !sheet)
      r.stateLabel =
        (page.querySelector('.rx-station-title')?.textContent || '当前站点') +
        ' · ' +
        (page.querySelector('[data-gun].selected')?.dataset.gun || '') +
        ' 号枪';
    if (sheet) r.entry += ' → ' + phase;
    return r;
  }
  const entries = {
    article: 'arrow',
    orders: 'orders',
    'booking-form': 'drive',
    maintain: 'booking',
    stations: 'stationMap',
    station: 'station',
    vehicle: 'car',
    climate: 'air',
    'vehicle-status': 'status',
    sentry: 'sentry',
    stores: 'stores',
    bookings: 'appointments',
    messages: 'messages',
    settings: 'settings',
    points: 'points',
    help: 'help',
    feedback: 'feedback',
    about: 'about',
  };
  function launch(id) {
    const item = ledger.find((x) => x.pageId === id);
    if (!item) return;
    if (id === 'demo-state' && !HimaBusiness.route() && !HimaBench.snapshot().locked) return HimaReplica.launch(id);
    if (entries[id] || names[id]) return HimaBench.navigate(entries[id] || id);
    if (HimaBench.snapshot().locked) $('lockState').click();
    HimaReplica.reset(() =>
      HimaRoutes.reset(() => {
        switchMain(item.domain);
        if (id === 'search') HimaRoutes.openSearch();
        else if (id === 'product') HimaRoutes.product(HimaMedia.byId('charger'));
        else HimaReplica.launch(id);
        BenchHost.refresh();
      }),
    );
  }
  function updateControls(id, locked) {
    $('flowBack').disabled = locked || !(route() || HimaRoutes.active() || layer);
    for (const b of $('businessTools').querySelectorAll('[data-task]'))
      b.setAttribute('aria-pressed', String((entries[b.dataset.task] || b.dataset.task) === id));
  }
  function sync(r, locked, original) {
    const u = new URL(location.href);
    if (locked) u.searchParams.set('locked', '1');
    else u.searchParams.delete('locked');
    if (r.pageId === 'booking-form' && r.title === '维保预约') u.searchParams.set('route', 'maintain');
    if (locked || original) u.searchParams.set('compare', original ? 'original' : 'target');
    else u.searchParams.delete('compare');
    BenchHost.syncURL(u);
    const standalone = new URL('./replica.html', u);
    for (const key of ['page', 'channel', 'scenario', 'route', 'item', 'kind'])
      if (u.searchParams.has(key)) standalone.searchParams.set(key, u.searchParams.get(key));
    share(standalone);
    $('replicaLink').href = standalone.href;
    updateControls(r.pageId, locked);
  }
  function share(u) {
    // Routes backed by local transactions or transient dialogs have no portable deep link.
    const id = u.searchParams.get('route');
    const fallback = {
      order: 'orders',
      payment: 'orders',
      checkout: 'orders',
      address: 'settings',
      booking: 'bookings',
      charging: 'stations',
    };
    if (id && u.searchParams.has('sample') && !ledger.some((r) => r.pageId === id)) {
      for (const key of ['route', 'item', 'q']) u.searchParams.delete(key);
      return;
    }
    if (id && !ledger.some((r) => r.pageId === id) && id !== 'search-results') {
      u.searchParams.delete('item');
      if (Object.hasOwn(fallback, id)) u.searchParams.set('route', fallback[id]);
      else u.searchParams.delete('route');
    }
    u.searchParams.delete('q');
    if (u.searchParams.get('route') === 'search-results') u.searchParams.set('route', 'search');
  }
  function start() {
    for (const [id, label] of Object.entries({
      article: '文章评论',
      search: '精选购物',
      orders: '我的订单',
      'booking-form': '预约试驾',
      maintain: '维保预约',
      stations: '充电服务',
      vehicle: '我的车辆',
      'demo-state': '体验状态',
    })) {
      const b = document.createElement('button');
      b.textContent = label;
      b.dataset.task = id;
      b.onclick = () => launch(id);
      $('businessTools').querySelector('.rx-journeys').append(b);
    }
    $('flowBack').onclick = () =>
      BenchHost.cfg.ime
        ? $('keyboard').click()
        : route()
          ? HimaReplica.back()
          : layer
            ? closeLayer()
            : HimaRoutes.back();
    $('copyLink').title = '复制当前业务入口与窗口。输入、账号、弹层和订单数据不会随链接传递。';
  }
  const retain = {
    product: '当前商品、轮播位置、规格和数量',
    station: '当前站点和已选电枪',
    stations: '站点排序与列表位置',
    charging: '充电会话、计时和订单关联',
    orders: '订单类型、状态筛选与滚动位置',
    article: '文章、收藏、评论草稿及阅读位置',
    'booking-form': '车型、城市、门店、日期、时段与勾选项',
    checkout: '已选商品、份数、收货方式与关联车型',
    climate: '车辆在线条件、温度及空调状态',
    search: '输入内容和搜索历史',
    'garage-list': '当前车辆或订单与分组顺序',
  };
  function layout(node, flow) {
    const width = flow.clientWidth,
      height = flow.clientHeight;
    const id = node.dataset.route,
      sheet = flow.classList.contains('rx-sheet');
    const { detail, contact, showroom } = HimaLayout.limits;
    const split = id === 'stations' || id === 'product',
      max = split || id === 'category' || flow.querySelector('.rx-grid') ? detail.max : contact.max;
    const edge = id === 'product' ? showroom.width : detail.width;
    const dual = split && width >= edge;
    flow.dataset.paired = String(dual);
    if (sheet) {
      const under = screen.querySelector('.rx-route:not([hidden])');
      if (under) layout(under, under.querySelector('.rx-scroll'));
    }
    const condition = sheet
      ? '面板限宽 ' + contact.max
      : split
        ? '正文宽 ≥ ' + edge + ' 时并排'
        : '正文限宽 ' + max + '，按可用宽度收缩';
    const result = sheet
      ? '面板在当前分区底部居中，内部滚动'
      : dual
        ? id === 'product'
          ? '商品图与购买信息并排'
          : '列表与站点地图并排'
        : id === 'category'
          ? '分类与商品独立滚动'
          : flow.querySelector('.rx-grid')
            ? '商品按可用宽度自动换列'
            : '单栏滚动，正文居中';
    return {
      pageId: id || 'sheet',
      componentBounds: { width, height },
      driver: 'componentBounds.width / height',
      condition,
      result,
      dual,
      why: sheet
        ? '保留来源页面，选择和数量在同一弹层内确认'
        : split
          ? '空间充足时可同时核对信息，窄屏优先保证操作宽度'
          : '限制阅读跨度和表单视线距离，减少横向查找',
      retain: sheet ? '来源页面、当前选择和未提交内容' : retain[id] || '当前页面、选项、输入及返回栈',
      fallback: '空间不足时在可用分区内滚动，操作避让键盘与系统区。材质不可用时使用实体底色',
      baseline: sheet ? '392 宽底部面板' : id === 'category' ? '392 宽分类与商品列表' : '392 × 827 · 单栏',
    };
  }
  function rules(add, L) {
    const hit = HimaLayout.systems[L.os].hit;
    const { detail, contact, showroom } = HimaLayout.limits;
    const tests = '切换机型和系统，检查选择、返回路径和触控范围';
    function rule(id, selector, name, role, how, why, accept = tests, source = 'layout') {
      add('business.' + id, selector, name, role, how, why, accept, source);
    }
    rule(
      'localPlan',
      '[data-go=validatePlan],.o-cost [data-go=stop]',
      '本地计划与方案',
      'control',
      '固定操作避让系统区和键盘，在当前窗口确认，成功后可从原页面回查',
      '将本地保存与车端执行、真实购车区分',
      '核对离线阻止备车，确认选车后重新打开配置',
    );
    rule(
      'session',
      '[data-records],[data-records] button,[data-local-comment]',
      '本地业务记录',
      'list',
      '按当前业务类型追加本机记录，沿用截图页面的列表宽度，长文本换行',
      '截图样本保持只读，新增记录需能与历史样本区分',
      '完成操作后从我的回查，取消预约后核对列表状态',
    );
    rule(
      'chargeAction',
      '[data-journey=scan] [data-go=stop]:first-of-type,[data-go=scan]',
      '扫码与选枪',
      'control',
      '保留原站点与费率，未选站先打开地图。选枪面板仅在有效选择后启用模拟充电',
      '网页无真实扫码及充电能力',
      '切端后核对站名、枪号，停止后查看同一条记录',
    );
    rule(
      'reserve',
      '[data-journey=contact] [data-go=check],[data-journey=drive] [data-go=check]',
      '预约确认',
      'control',
      '底栏避让键盘与系统区，先校验再确认；联系方式不进入本地记录',
      '保持原表单并防止重复提交',
      '切端保留门店时间与草稿，取消确认返回编辑，确认后查看详情',
    );
    rule(
      'climateControl',
      '[data-journey=air] [data-go=offline],[data-journey=sentry] .hs-start',
      '空调与哨兵',
      'control',
      'E1464 / E2258 的温度居中突出，圆形功能四列。空调与哨兵开关使用本地二次确认',
      '离线、未授权和低电量分支不可提示成功',
      '切换车辆分别检查温度与开关，关闭弹层不执行操作',
    );
    rule(
      'header',
      '.rx-head,.rx-bar',
      '业务标题与返回',
      'head',
      '标题栏避让顶部 ' + L.top + L.unit + '，长标题省略',
      '保持返回位置稳定',
      '逐层返回，先收模拟键盘',
      'safe',
    );
    rule(
      'back',
      '.rx-back,.rx-close',
      '返回或关闭',
      'control',
      '操作区至少 ' + hit + L.unit,
      '进入详情后隐藏一级导航',
      tests,
      'touch',
    );
    rule(
      'sheet',
      '.rx-sheet',
      '业务确认面板',
      'sheet',
      '面板限宽 ' + contact.max + '，下缘避让键盘和系统栏',
      '弹层不跨折痕，超高可滚动',
      '更改数量后展开、收起并确认',
      'sheet',
    );
    rule(
      'quantity',
      '.rx-stepper,.rx-stepper button,.rx-quantity',
      '购买数量',
      'control',
      '增减与数量同行，触控区至少 ' + hit + L.unit,
      '避免误触改变订单数量',
      '切屏核对数量、单价和合计',
      'touch',
    );
    rule(
      'sku',
      '.rx-sheet-product,.rx-tags,.rx-tags button',
      '规格与筛选',
      'choice',
      '按内容宽度换行，保留选中态',
      '不裁切规格和站点条件',
    );
    rule(
      'tab',
      '.rx-tabs,.rx-tabs button',
      '订单分类与状态',
      'channel',
      '单行横向滚动，当前项高亮',
      '避免窄屏挤压状态名称',
      '切换类型和筛选后旋转再返回',
    );
    rule(
      'gallery',
      '.rx-gallery,.rx-gallery img',
      '商品图集',
      'hero',
      '正文宽达到 ' + showroom.width + ' 时图文并排，图片等比适应当前列',
      '保持商品比例与当前图片',
      '滑到第二张后切换机型',
    );
    rule(
      'map',
      '.rx-map,.rx-map-pin',
      '站点示意图',
      'map',
      '站点列表正文宽达到 ' + detail.width + ' 时地图在右，窄屏置顶',
      '同时核对地图和距离。示意图无定位能力',
      '切换排序和姿态，保留选中站点',
    );
    rule(
      'gun',
      '.rx-guns,.rx-guns button',
      '充电枪选择',
      'choice',
      '等宽排列，保留可用、占用和选中状态',
      '避免误选占用枪位',
      '选枪后跨系统继续模拟充电',
    );
    rule(
      'charge',
      '.rx-charge-ring,.rx-chart-bars',
      '充电进度',
      'bar',
      '当前会话独立计时，进度居中',
      '调整窗口不重启计时',
      '结束后在订单中核对记录',
    );
    rule(
      'vehicle',
      '.rx-garage-row,.rx-list-car,.rx-garage-picker,[data-garage-title],.rx-garage-content button',
      '车辆与订单选择',
      'list',
      '按交付状态分组，窄屏收缩图片',
      '切换车型时保留当前订单上下文',
    );
    rule(
      'climate',
      '.rx-temp-row,.rx-temp-row button,.rx-degree',
      '空调温度',
      'control',
      '操作按钮和温度同组，界限由演示车辆配置给出',
      '避免切换设备改变档位',
      '分别核对离线、在线以及温度上下限',
    );
    rule(
      'query',
      '.rx-query,.rx-query input',
      '业务搜索',
      'search',
      '搜索框占用返回和提交之间的剩余宽度',
      '保持输入可编辑，搜索词不写入交付标注',
    );
    rule(
      'date',
      '.rx-field input[type=date]',
      '预约日期',
      'date',
      '使用系统日期选择器，字段随容器缩放',
      '避免自绘日期控件遮住表单',
    );
    rule(
      'switch',
      '.rx-switch',
      '状态开关',
      'switch',
      '开关与状态说明同排，交互范围包含可点击区域',
      '区分演示条件与实际车辆反馈',
      '在线和离线分别验证开关与提示',
      'touch',
    );
    rule(
      'consent',
      '.rx-consent,.rx-consent input',
      '确认勾选',
      'consent',
      '文字与勾选框共用可点区域，说明允许换行',
      '勾选结果保留在本次表单',
      '未勾选应拦截，主动勾选后切屏复查',
    );
    rule(
      'slider',
      '.rx-route input[type=range]',
      '数值调节',
      'slider',
      '轨道适应正文宽度，数值实时更新',
      '保持电量和试算参数',
      '调整后切屏核对当前值和关联结果',
    );
    rule(
      'choice',
      '.rx-route select',
      '联动选择',
      'choice',
      '控件随表单列收缩，不替用户更改选择',
      '保留城市门店联动、开关和同意状态',
    );
    rule(
      'form',
      '.rx-field,.rx-form,.rx-route input,.rx-route textarea,.rx-sheet input,.rx-sheet textarea',
      '业务表单',
      'form',
      '单列上限 ' + contact.max + '，底部按系统或键盘较大值避让',
      '保存当前 DOM 输入，提交校验不因切屏重复触发',
      '填写一半，切机型、模拟键盘和返回',
    );
    rule(
      'footer',
      '.rx-footer,.rx-article-actions,.rx-order-actions',
      '底部操作区',
      'row',
      '底部避让系统和键盘，窄屏操作允许换行',
      '保持确认与返回可达',
      '半折与横屏检查末项和主要操作',
      'safe',
    );
    rule(
      'order',
      '.rx-order-product,.rx-order-heading,.rx-order-total,.rx-status-label',
      '订单信息',
      'list',
      '图文同行，标题可换行，金额随业务状态同步',
      '单据与当前选择保持关联',
    );
    rule(
      'categories',
      '.rx-category-layout,.rx-category-nav,.rx-category-products,.rx-category-product',
      '商品分类',
      'grid',
      '分类与商品独立滚动，结果列按可用空间增减',
      '保留分类位置和结果',
    );
    rule(
      'products',
      '.rx-grid,.rx-product',
      '商品网格',
      'grid',
      '每列最小 144，按正文宽度自动换列',
      '保留图片与价格阅读空间',
    );
    rule(
      'article',
      '.rx-article-body,.rx-comments,.rx-comment,.rx-author',
      '文章和评论',
      'list',
      '阅读列上限 ' + contact.max + '，评论跟随正文',
      '保留评论输入与阅读顺序',
    );
    rule(
      'action',
      '.rx-route button,.rx-sheet button',
      '业务操作',
      'control',
      '热区目标 ≥ ' + hit + L.unit + '，主操作保留实体底色',
      '保持不同系统下的确认操作清晰',
      tests,
      'touch',
    );
    rule(
      'card',
      '.rx-card,.rx-row,.rx-empty,.rx-success',
      '业务信息组',
      'stack',
      '按任务分组，长文换行',
      '状态、说明和操作保持相邻',
    );
    rule(
      'scroll',
      '.rx-scroll,.rx-stations',
      '业务内容区',
      'list',
      '可用宽度按当前分区实测，底部保留系统避让',
      '避免半折后横跨折痕',
    );
  }
  window.HimaBusiness = {
    ledger,
    record,
    entries,
    updateControls,
    route,
    title,
    scroller,
    current,
    launch,
    start,
    sync,
    share,
    layout,
    rules,
  };
})();
