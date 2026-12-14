(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { devices, systems, modes, resolve } = HimaLayout;
  const frame = $('frame'),
    space = $('space'),
    q = new URLSearchParams(location.search);
  const pick = (key, all, fallback) => (Object.hasOwn(all, key) ? key : fallback);
  const clamp = (n) => Math.max(280, Math.min(1920, Math.round(Number(n) || 280)));
  const round = (n) => Math.round(n * 10) / 10;
  const pair = (k, v) => '<div class="pair"><span>' + k + '</span><b>' + v + '</b></div>';
  const fields = ['width', 'height', 'safe', 'split', 'fold', 'inspect'];
  const cfg = {
    os: pick(q.get('os'), systems, 'harmony'),
    model: q.get('model'),
    pose: Number(q.get('pose')) || 0,
  };
  let L,
    scale,
    selection,
    pinned = false,
    timer,
    raf,
    mouse,
    detail;
  function notice(t) {
    $('notice').textContent = t;
    $('notice').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => ($('notice').hidden = true), 2000);
  }
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      notice('已复制');
    } catch {
      const el = document.createElement('textarea');
      el.value = t;
      document.body.append(el);
      el.select();
      const ok = document.execCommand('copy');
      el.remove();
      if (ok) notice('已复制');
      else prompt('手动复制', t);
    }
  }
  function read() {
    for (const k of fields) cfg[k] = $(k).type === 'checkbox' ? $(k).checked : $(k).value;
    cfg.width = clamp(cfg.width);
    cfg.height = clamp(cfg.height);
    for (const opt of $('split').options) opt.disabled = cfg.width / Number(opt.value) < 280;
    if (cfg.width / Number(cfg.split) < 280) {
      $('split').value = '1';
      notice('分屏后不足 280，已切回全屏');
    }
    cfg.split = Number($('split').value);
    $('width').value = cfg.width;
    $('height').value = cfg.height;
  }
  function syncURL() {
    const u = new URL(location.href);
    for (const [key, val] of Object.entries(cfg)) u.searchParams.set(key, val);
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }
  function selectProfile(reset = true) {
    const list = devices[cfg.os];
    cfg.model = pick(cfg.model, list, Object.keys(list)[0]);
    const [, ...poses] = list[cfg.model];
    if (!poses[cfg.pose]) cfg.pose = 0;
    $('device').replaceChildren(...Object.keys(list).map((key) => new Option(list[key][0], key)));
    $('device').value = cfg.model;
    $('poses').hidden = poses.length < 2;
    $('poses').innerHTML = poses
      .map(
        ([name], i) =>
          '<button data-pose="' + i + '" aria-pressed="' + (i === cfg.pose) + '">' + name + '</button>',
      )
      .join('');
    $('platforms')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.os === cfg.os));
    const [, width, height] = poses[cfg.pose];
    $('width').value = reset ? width : q.get('width') || width;
    $('height').value = reset ? height : q.get('height') || height;
    if (reset) {
      $('split').value = '1';
      $('fold').value = 'none';
    }
    refresh();
  }
  function fit() {
    scale = Math.max(0.05, Math.min(1.1, (space.clientWidth - 38) / L.paneW, (space.clientHeight - 20) / L.paneH));
    frame.style.width = L.paneW * scale + 'px';
    frame.style.height = L.paneH * scale + 'px';
    frame.style.borderRadius = Math.min(36, L.paneW * 0.082) * scale + 'px';
    phone.style.cssText =
      '--duo-scale:' +
      scale +
      ';--fit:' +
      scale +
      ';width:' +
      L.content * scale +
      'px;height:' +
      L.paneH * scale +
      'px;left:' +
      (L.left + L.rail) * scale +
      'px;top:0';
    $('zoom').textContent = Math.round(scale * 100) + '%';
    const edge = L.margin + L.left + L.rail;
    $('guides').style.setProperty('--edge-top', L.top * scale + 'px');
    $('guides').style.setProperty('--edge-bottom', L.bottom * scale + 'px');
    $('columns').style.cssText =
      'left:' +
      edge * scale +
      'px;width:' +
      (L.content - 2 * L.margin) * scale +
      'px;gap:' +
      L.gap * scale +
      'px;grid-template-columns:repeat(' +
      L.columns +
      ',1fr)';
    schedule();
  }
  function refresh() {
    read();
    const was = screen.querySelector('.replica-route:not([hidden]) .replica-route-scroll') || activeScroller(),
      pos = was?.scrollTop;
    const anchor =
      pos > 0 &&
      [
        ...was.querySelectorAll('.feed-card,.product,.settings-item,.service-grid,.control-rail,.section-title'),
      ].find(
        (el) => el.offsetWidth && el.getBoundingClientRect().bottom > was.getBoundingClientRect().top + 100 * scale,
      );
    const offset = anchor && (anchor.getBoundingClientRect().top - was.getBoundingClientRect().top) / scale;
    detail = Boolean(screen.querySelector('.replica-route:not([hidden]),.category-page'));
    L = resolve({ ...cfg, detail });
    W = L.content;
    H = L.paneH;
    const { os, model } = cfg,
      system = systems[os],
      wide = L.mode >= 4;
    document.body.dataset.osPreview = os;
    Object.assign(frame.dataset, {
      wide,
      short: L.mode === 3,
      compact: L.mode === 2 || L.H < 480,
      narrow: L.W < 355,
      rail: !!L.rail,
      island: os === 'ios' && L.top >= 50 && model !== 'duo',
      home: L.bottom > 0,
      mode: 'A' + L.mode,
    });
    const sizes = {
      width: W,
      height: H,
      top: L.top,
      bottom: L.bottom,
      hit: system.hit,
      margin: L.margin,
      'car-height': Math.round(
        Math.min(wide ? 310 : L.mode === 2 ? 194 : 235, W * (wide ? 0.28 : 0.59), Math.max(115, L.H * 0.33)),
      ),
      hero: Math.round(Math.max(118, Math.min(300, L.H * 0.35))),
      banner: Math.round(Math.max(180, L.H * 0.5)),
    };
    for (const [k, v] of Object.entries(sizes)) frame.style.setProperty('--' + k, v + 'px');
    frame.dataset.feed = L.feed;
    frame.style.setProperty('--feed', L.feed);
    frame.style.setProperty('--goods', L.products);
    document.querySelector('[data-setting=light]').closest('fieldset').hidden = os === 'android';
    $('unitLabel').textContent = '逻辑窗口 · ' + L.unit;
    const [name, ...poses] = devices[os][model],
      [pose, w, h] = poses[cfg.pose];
    const custom = cfg.width !== w || cfg.height !== h;
    $('modelTitle').textContent =
      name + ' · ' + (custom ? '自定义' : pose) + '  ' + L.paneW + ' × ' + L.paneH + ' ' + L.unit;
    $('origin').textContent =
      (custom ? '预设 ' + w + ' × ' + h + '，当前自定义。' : '') +
      (os === 'android'
        ? '示例 dp，需用设备实际窗口校准。'
        : os === 'ios'
          ? '逻辑 pt 预设，系统栏为模拟值。'
          : model === 'base'
            ? '原版截图的逻辑画布。'
            : '逻辑尺寸取自分享记录，避让值为模拟。');
    $('guides').hidden = !cfg.inspect;
    $('help').textContent = cfg.inspect
      ? '悬停查看尺寸，点击锁定，再点或按 Esc 解锁。蓝色为页面列，绿色为局部格。'
      : '开启后悬停或点选模块，查看实际尺寸、间距与原生组件建议。';
    $('columns').innerHTML = '<i></i>'.repeat(L.columns);
    $('material').textContent = system.material;
    $('materialNote').textContent = system.note;
    $('sources').innerHTML = Object.entries(system.links)
      .map(([k, url]) => '<a href="' + url + '" target="_blank" rel="noopener">' + k + ' ↗</a>')
      .join('');
    $('mode').textContent = 'A' + L.mode + ' ' + modes[L.mode][0];
    $('thresholds').innerHTML = modes
      .map(
        ([m, t], i) =>
          '<div class="' + (i === L.mode ? 'current' : '') + '">' + pair('A' + i + ' ' + m, t) + '</div>',
      )
      .join('');
    $('decision').innerHTML =
      pair('窗口 · H/W', L.w + ' × ' + L.h + ' · ' + L.ratio) +
      pair(os === 'ios' ? 'Size Class 推断' : '平台窗口等级', L.platform.join(' / ')) +
      pair('避让 · 上右下左', [L.top, L.right, L.bottom, L.left].join(' / ')) +
      pair('可用 W × H', L.W + ' × ' + L.H + ' ' + L.unit) +
      pair('决策条件', modes[L.mode][1]) +
      (L.rail ? pair('侧导航 / 正文', L.rail + ' / ' + W) : '') +
      (cfg.fold !== 'none'
        ? pair('折痕 · 16', L.book ? '仅预览左区' : L.table ? '仅预览上区' : '分区过窄，保持全窗')
        : '');
    $('ruler').style.cssText = '--edge:' + (L.margin / W) * 100 + '%;--gap:' + (L.gap / W) * 100 + '%';
    $('ruler').innerHTML = Array.from({ length: L.columns }, (_, i) => '<i>' + (i + 1) + '</i>').join('');
    $('gridNumbers').innerHTML =
      pair('基准列 · ' + L.unit, L.columns + ' × ' + round(L.column)) +
      pair('边距 M / 沟槽 G', L.margin + ' / ' + L.gap) +
      pair(
        '列宽计算',
        '(' + W + ' − ' + 2 * L.margin + ' − ' + (L.columns - 1) + ' × ' + L.gap + ') / ' + L.columns,
      );
    for (const [id, p] of pages) if (p.os7Motion) p.os7Motion.to(-state.channel[id] * W, 'instant', 0);
    fit();
    if (anchor)
      was.scrollTop += (anchor.getBoundingClientRect().top - was.getBoundingClientRect().top) / scale - offset;
    pages.get(state.main).dispatchEvent(new Event('channelchange'));
    if (!cfg.inspect || !pinned) {
      mouse = null;
      choose(null);
    }
    explain();
    syncURL();
  }
  function explain() {
    const wide = L.mode >= 4;
    const route = screen.querySelector('.replica-route:not([hidden])');
    const scene = route?.dataset.scene;
    if (detail !== Boolean(route || screen.querySelector('.category-page'))) {
      refresh();
      return;
    }
    $('previousButton').disabled = detail || !channels[state.main] || state.channel[state.main] === 0;
    $('nextButton').disabled = detail || !channels[state.main] || state.channel[state.main] === 3;
    for (const btn of document.querySelectorAll('#examples [data-scene]')) {
      btn.disabled = !!(route && !scene) || Boolean(layer);
      btn.setAttribute('aria-pressed', String(btn.dataset.scene === scene));
    }
    const single = activeScroller()?.classList.contains('single-layout');
    const descriptions = {
      discover: [
        '信息流按卡片最小宽度重排，快捷入口可横滑。',
        '筛选吸顶，信息卡重排。',
        '品牌入口随宽度换行，活动区横滑。',
        '主视觉等比展示，配置纵向阅读。',
      ][state.channel.discover],
      select: wide ? '头图和车型入口并排，商品区独立分列。' : '限制头图高度，商品等比展示。',
      car: wide
        ? '车况、车辆图在左，操控和设置在右。'
        : L.mode === 2
          ? '阔屏限制车图高度，优先露出操作。'
          : '车况在前，车图完整显示，控制入口横滑。',
      service: wide ? '充电与维保、门店与更多服务并列。' : '服务按任务纵向排列，入口自动换行。',
      mine: wide ? '个人资料与功能列表分区并列。' : '个人资料在前，功能列表纵向排列。',
    };
    $('rule').textContent =
      (L.rail ? '侧导航常显。' : L.mode === 3 ? '低高度优先，保留底栏。' : '底部导航。') + descriptions[state.main];
    if (route)
      $('rule').textContent = scene
        ? route.dataset[wide ? 'expanded' : 'compact']
        : route.querySelector('.replica-product-body') && wide
          ? '商品图片与参数并排，购买操作固定在底部。'
          : '详情、搜索按内容限宽。';
    else if (detail) $('rule').textContent = '分类导航与结果并排。';
    $('stageView').textContent =
      route?.getAttribute('aria-label') || (detail ? '全部分类' : $('pageTitle').textContent);
    const feed = state.main === 'discover' && state.channel.discover < 2,
      shop = state.main === 'select';
    const n = feed ? L.feed : L.products;
    $('gridFormula').textContent =
      feed && single && !detail
        ? '手动单列优先，容器上限 560。'
        : (feed || shop) && !detail
          ? (feed ? '信息卡' : '商品卡') +
            '最小宽 ' +
            (feed ? 160 : 152) +
            '，上限 ' +
            (feed ? 5 : 6) +
            ' 列。当前 ' +
            n +
            ' 列，每卡 ' +
            round((W - 2 * L.margin - (n - 1) * L.gap) / n) +
            ' ' +
            L.unit +
            '。'
          : '页面基准列用于对齐。导航、车控与表单采用独立局部布局，开启标注查看。';
    $('stageNote').textContent =
      (cfg.inspect
        ? pinned
          ? '已锁定 · Esc 解锁'
          : '标注中 · 点击锁定'
        : '交互预览 · ' + $('stageView').textContent) +
      '   /   ' +
      L.unit +
      ' · ' +
      (L.book ? '左半屏' : L.table ? '上半屏' : detail ? '详情布局' : L.rail ? '侧边导航' : '底部导航');
    $('resourceRow').hidden = state.main !== 'car';
    $('resources').checked = state.carReady;
    if (selection && (!selection.isConnected || selection.closest('[hidden],[inert]'))) choose(null);
    schedule();
  }
  $('platforms').onclick = (e) => {
    const os = e.target.dataset.os;
    if (os && os !== cfg.os) {
      cfg.os = os;
      cfg.model = '';
      cfg.pose = 0;
      selectProfile();
    }
  };
  $('device').onchange = (e) => {
    cfg.model = e.target.value;
    cfg.pose = 0;
    selectProfile();
  };
  $('poses').onclick = (e) => {
    if (e.target.dataset.pose !== undefined) {
      cfg.pose = Number(e.target.dataset.pose);
      selectProfile();
    }
  };
  $('resetSize').onclick = () => selectProfile();
  $('rotate').onclick = () => {
    [$('width').value, $('height').value] = [$('height').value, $('width').value];
    refresh();
  };
  for (const key of fields) $(key).onchange = refresh;
  $('resources').onchange = (e) => {
    state.carReady = e.target.checked;
    pages.get('car').classList.toggle('car-ready', state.carReady);
    if (!state.carReady) showDownload();
    else if (layer?.querySelector('.resource-sheet')) closeLayer();
  };
  $('copyLink').title = '分享当前平台、机型、一级页面与示例场景，不含输入或滚动位置';
  $('copyLink').onclick = () => {
    const url = new URL(location.href);
    url.searchParams.delete('view');
    if (url.protocol === 'file:') {
      copy('https://wuji3925.github.io/HIMA-frontend-replica/os7.html' + url.search);
    } else copy(url.href);
  };
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && cfg.inspect) {
        e.stopImmediatePropagation();
        if (pinned) choose(null);
        else {
          $('inspect').checked = false;
          refresh();
        }
      }
      if (e.target.closest('.ui') && e.key.startsWith('Arrow')) e.stopPropagation();
    },
    true,
  );
  // Geometry uses transformed client rectangles, then removes only the stage zoom.
  const roles = [
    ['.scene-map', '站点地图', 'map'],
    ['.scene-panel', '详情面板', 'card'],
    ['.scene-list', '选项列表', 'list'],
    ['.scene-form', '预约表单', 'form'],
    ['.scene-form label', '表单字段', 'form'],
    ['.scene-score', '评分总览', 'card'],
    ['.scene-container', '场景布局', 'grid'],
    ['.bottom-nav button', '一级导航项', 'nav'],
    ['.service-grid button,.charging-actions button', '服务入口', 'control'],
    ['.header-tools button', '标题工具', 'control'],
    ['.like', '点赞', 'control'],
    ['.brand-cards button', '品牌卡', 'card'],
    ['.shortcuts button', '个人快捷入口', 'control'],
    ['.bottom-nav', '一级导航', 'nav'],
    ['.app-header,.title-bar,.replica-route-header,.category-title', '顶部导航', 'head'],
    ['.status-bar', '系统状态区', 'safe'],
    ['.channel-tabs,.channel-tab', '频道页签', 'nav'],
    ['.search-field,.replica-query,.os7-search', '搜索栏', 'search'],
    ['.brand-filter,.brand-options,.brand,.filter-tools', '车型筛选', 'row'],
    ['.banner-carousel,.shop-banner,.replica-gallery', '轮播主图', 'hero'],
    ['.quick-rail,.quick-action,.product-rail,.brand-cards', '快捷入口', 'grid'],
    ['.feed-grid', '信息流', 'grid'],
    ['.feed-card,.topics-card,.post', '内容卡片', 'card'],
    ['.activities,.activity', '热门活动', 'row'],
    ['.product,.replica-product-info', '商品信息', 'card'],
    ['.products', '商品栅格', 'grid'],
    ['.car-top,.range,.car-caption', '车况信息', 'card'],
    ['.car-model,.device-campaign-hero', '车型展示', 'hero'],
    ['.control-rail,.control', '车辆控制', 'control'],
    ['.info-grid,.climate,.info-stack', '车辆功能', 'grid'],
    ['.profile,.stats,.shortcuts', '个人信息', 'card'],
    ['.settings-list,.settings-item', '设置列表', 'list'],
    ['.service-grid,.charging-actions', '服务入口', 'grid'],
    ['.charging-card,.maintenance,.store', '服务卡片', 'card'],
    ['.os7-sheet,.os7-menu,.resource-sheet,.replica-spec,[role=dialog]', '弹层', 'sheet'],
    ['.section-title', '分组标题', 'head'],
    ['.replica-article-body,.replica-article-summary,.replica-comments,.replica-article-cover', '图文详情', 'card'],
    ['.replica-article-actions,.replica-purchase,.collection-actions', '底部操作', 'control'],
    ['input,textarea,button,[role=button]', '操作控件', 'control'],
    [
      '.car-content,.mine-content,.service-content,.shop-content,.plaza-content,.discover-promo,.replica-route-scroll,.scroll-content,.category-body',
      '页面容器',
      'list',
    ],
  ];
  const native = {
    map: ['Map', 'Map', 'GoogleMap'],
    form: ['TextInput', 'TextField', 'TextField'],
    nav: ['Tabs', 'TabView', 'NavigationBar'],
    head: ['Navigation', 'NavigationStack', 'TopAppBar'],
    safe: ['AvoidArea', 'safeAreaInsets', 'WindowInsets'],
    search: ['Search', 'searchable', 'SearchBar'],
    row: ['List', 'ScrollView', 'LazyRow'],
    hero: ['ImageFit.Contain', 'scaledToFit', 'ContentScale.Fit'],
    grid: ['GridRow / GridCol', 'LazyVGrid', 'LazyVerticalGrid'],
    card: ['Column', 'VStack', 'Card'],
    control: ['Button', 'Button', 'Button'],
    list: ['List', 'List', 'LazyColumn'],
    sheet: ['bindSheet', 'sheet', 'ModalBottomSheet'],
  };
  const hitSelector = roles.map((r) => r[0]).join(',');
  function closest(el) {
    return el?.closest(hitSelector) || null;
  }
  function measure(el) {
    const rect = el.getBoundingClientRect(),
      base = frame.getBoundingClientRect(),
      css = getComputedStyle(el);
    const x = (rect.left - base.left) / scale,
      y = (rect.top - base.top) / scale,
      width = rect.width / scale,
      height = rect.height / scale;
    const [match, title, role] = roles.find(([sel]) => el.matches(sel));
    const label = el.matches('.scene-form button')
      ? '本地校验'
      : el.getAttribute('aria-label') ||
        el.getAttribute('title') ||
        (el.matches('button,.section-title') ? el.innerText.trim().slice(0, 14) : '');
    const token = match.split(',').find((s) => el.matches(s));
    const selector =
      token === 'button' && el.parentElement.classList.length
        ? '.' + el.parentElement.classList[0] + ' > button'
        : token;
    const text = el.querySelector(':scope > span:not(:empty),:scope > p,.feed-body > p,:scope > strong') || el;
    const type = getComputedStyle(text);
    const grid = el.closest(
      '.scene-container,.feed-grid,.products,.info-grid,.service-grid,.brand-cards,.shortcuts,.car-content,.bottom-nav,.quick-rail,.control-rail,.charging-actions,.mine-content,.service-content,.channel-tabs,.brand-options,.shop-content,.discover-promo',
    );
    const trackEls = grid
      ? [
          ...grid.querySelectorAll(
            frame.dataset.feed === '2' && grid.matches('.feed-grid') && !grid.closest('.single-layout')
              ? ':scope > .feed-column'
              : ':scope > :not(.feed-column),:scope > .feed-column > *',
          ),
        ].filter((e) => e.getBoundingClientRect().width > 0)
      : [];
    const local = trackEls.map((e) => e.getBoundingClientRect());
    const row =
      local.find(
        (a) => a.left <= rect.left + 1 && a.right > rect.left && a.top <= rect.top + 1 && a.bottom > rect.top,
      ) || local[0];
    const sameRow = local.filter((b) => b.top <= row.top + 1 && b.bottom > row.top).sort((a, b) => a.left - b.left);
    const start = L.left + L.rail + L.margin,
      step = L.column + L.gap;
    const crossed = Array.from({ length: L.columns }, (_, i) => i + 1).filter(
      (i) => x + width > start + (i - 1) * step + 0.5 && x < start + (i - 1) * step + L.column - 0.5,
    );
    const unit = L.unit,
      sys = systems[cfg.os];
    const isTarget = el.matches('button,input,select,textarea,[role=button],[role=link]');
    const localInfo = sameRow.length ? sameRow.map((b) => round(b.width / scale)) : [];
    const data = {
      module: title + (label ? ' · ' + label : ''),
      selector,
      unit,
      x: round(x),
      y: round(y),
      width: round(width),
      height: round(height),
      gridContainer: grid?.className || null,
      offsetFromGridEdges: [round(x - start), round(start + W - 2 * L.margin - x - width)],
      pageColumns: crossed,
      padding: [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(parseFloat),
      radius: css.borderTopLeftRadius,
      fontSize: type.fontSize,
      fontWeight: type.fontWeight,
      lineHeight: type.lineHeight,
      ink: type.color,
      background: css.backgroundColor,
      filter: css.backdropFilter || css.webkitBackdropFilter || 'none',
      rowWidths: localInfo,
      rowGaps: sameRow.slice(1).map((b, i) => round((b.left - sameRow[i].right) / scale)),
      nativeSuggestion:
        role === 'nav' && L.rail
          ? ['Navigation', 'NavigationSplitView', 'NavigationRail'][['harmony', 'ios', 'android'].indexOf(cfg.os)]
          : native[role][['harmony', 'ios', 'android'].indexOf(cfg.os)],
      hit: isTarget
        ? (Math.min(width, height) + 0.1 < sys.hit ? '需复核' : '达标') + ' · 目标 ≥ ' + sys.hit + unit
        : null,
    };
    return { data, rect, base, sameRow, grid, role };
  }
  function choose(el, lock = false) {
    selection = el;
    pinned = !!el && lock;
    $('measurement').hidden = !el;
    $('guides').classList.toggle('pinned', pinned);
    $('pin').textContent = pinned ? '解锁' : '锁定';
    for (const k of ['badge', 'outline', 'tracks']) $(k).hidden = !el;
    if (L) explainStage();
    schedule();
  }
  function explainStage() {
    if (cfg.inspect) $('stageNote').textContent = pinned ? '已锁定 · Esc 解锁' : '标注中 · 悬停测量，点击锁定';
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw() {
    raf = 0;
    if (!cfg.inspect) return;
    if (!pinned && mouse) {
      const target = document.elementFromPoint(...mouse);
      if (screen.contains(target) && closest(target) !== selection) choose(closest(target));
    }
    if (!selection) return;
    if (!selection.isConnected || !selection.offsetWidth) return choose(null);
    const { data: d, rect, base, sameRow, grid, role } = measure(selection);
    const x = rect.left - base.left,
      y = rect.top - base.top;
    $('elementName').textContent = d.module;
    $('selector').textContent =
      d.selector +
      ' · ' +
      (selection.closest('[data-scene]')
        ? 'scenarios.js'
        : selection.closest('.replica-route')
          ? 'os7-routes.js'
          : 'adaptive.css');
    const edge = d.pageColumns;
    const compact = (a) =>
      new Set(a).size === 1 ? a.length + ' × ' + a[0] : a.slice(0, 6).join(' / ') + (a.length > 6 ? ' …' : '');
    $('geometry').innerHTML =
      pair('宽 × 高', d.width + ' × ' + d.height + ' ' + d.unit) +
      pair('X / Y', d.x + ' / ' + d.y) +
      pair(
        '覆盖基准列',
        edge.length ? '第 ' + edge[0] + (edge.length > 1 ? '–' + edge.at(-1) : '') + ' 列' : '列外',
      ) +
      (d.rowWidths.length ? pair('局部格宽', compact(d.rowWidths)) : '') +
      (d.rowGaps.length ? pair('格间距', [...new Set(d.rowGaps)].join(' / ')) : '') +
      pair('内距 ↑ → ↓ ←', d.padding.join(' / ')) +
      pair('距栅格左 / 右', d.offsetFromGridEdges.join(' / ')) +
      pair('圆角 / 字号', d.radius + ' / ' + d.fontSize) +
      pair('字重 / 行高', d.fontWeight + ' / ' + d.lineHeight) +
      (d.filter !== 'none' ? pair('背景滤镜', d.filter) : '') +
      (d.hit ? pair('点击范围', d.hit) : '');
    const tips = {
      map: '切换分栏时保留选中站点。',
      form: '表单最大宽 440，折叠后保留输入。',
      hero: '等比展示，避免裁车。',
      grid: '按可用宽度重排，局部格宽以实测为准。',
      control: '保留操作反馈，检查点击范围。',
      nav: L.rail ? '侧边导航常显。' : '随浏览方向显隐，保留当前项。',
      search: '文字实色，搜索随滚动收展。',
      sheet: '内容限宽，短窗内可滚动。',
      safe: '系统提供避让值，预览为模拟。',
    };
    $('implementation').textContent =
      '建议 ' + d.nativeSuggestion + ' · ' + (tips[role] || '按内容自适应，保持当前状态。');
    $('parentModule').disabled = !closest(selection.parentElement);
    $('outline').style.cssText =
      'left:' + x + 'px;top:' + y + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px';
    const badge = $('badge');
    badge.textContent = d.width + ' × ' + d.height + ' ' + d.unit;
    badge.style.left = Math.max(4, Math.min(x, base.width - badge.offsetWidth - 5)) + 'px';
    badge.style.top = Math.max(4, Math.min(base.height - 26, y < 26 ? y + 4 : y - 24)) + 'px';
    const bounds = grid?.getBoundingClientRect();
    $('tracks').replaceChildren(
      ...sameRow.map((b) => {
        const i = document.createElement('i'),
          left = Math.max(b.left, bounds.left);
        if (b.width > 38 && b.height > 27) i.textContent = round(b.width / scale);
        i.style.cssText =
          'left:' +
          (left - base.left) +
          'px;top:' +
          (b.top - base.top) +
          'px;width:' +
          Math.max(0, Math.min(bounds.right, b.right) - left) +
          'px;height:' +
          b.height +
          'px';
        return i;
      }),
    );
  }
  screen.addEventListener(
    'pointermove',
    (e) => {
      if (cfg.inspect && !pinned) {
        mouse = [e.clientX, e.clientY];
        schedule();
      }
    },
    true,
  );
  screen.addEventListener('pointerleave', () => (mouse = null));
  for (const type of ['pointerdown', 'pointerup', 'click'])
    phone.addEventListener(
      type,
      (e) => {
        if (!cfg.inspect) return;
        e.stopImmediatePropagation();
        if (type === 'click') {
          e.preventDefault();
          mouse = null;
          const el = closest(e.target);
          choose(el, !pinned || selection !== el);
        }
      },
      true,
    );
  screen.addEventListener('scroll', schedule, true);
  screen.addEventListener('transitionend', schedule, true);
  $('pin').onclick = () => choose(selection, !pinned);
  $('parentModule').onclick = () => choose(closest(selection.parentElement), true);
  function snapshot() {
    const { unit, material, links, hit } = systems[cfg.os];
    return {
      preview: 'HIMA Web · 项目建议，真机待验',
      platform: cfg.os,
      model: devices[cfg.os][cfg.model][0],
      page: $('pageTitle').textContent,
      scene: screen.querySelector('.replica-route:not([hidden])')?.dataset.scene,
      view: screen.querySelector('.replica-route:not([hidden])')?.ariaLabel,
      options: cfg,
      material,
      theme: document.body.dataset.theme,
      light: cfg.os === 'android' ? 'opaque' : document.body.dataset.light,
      navigation: document.body.dataset.navigation,
      motion: document.body.dataset.motion,
      unit,
      minimumTouchTarget: hit,
      layout: L,
      rule: modes[L.mode],
      decision: $('rule').textContent,
      grid: $('gridFormula').textContent,
      sources: links,
    };
  }
  $('copySpec').onclick = () => copy(JSON.stringify({ ...snapshot(), selected: measure(selection).data }, null, 2));
  $('exportSpec').onclick = () => {
    const base = frame.getBoundingClientRect();
    const items = [...screen.querySelectorAll(hitSelector)]
      .filter((e) => {
        if (e.closest('[hidden],[inert]')) return false;
        const r = e.getBoundingClientRect();
        if (
          !r.width ||
          !r.height ||
          r.right <= base.left ||
          r.left >= base.right ||
          r.bottom <= base.top ||
          r.top >= base.bottom
        )
          return false;
        const x = (Math.max(base.left, r.left) + Math.min(base.right, r.right)) / 2,
          y = (Math.max(base.top, r.top) + Math.min(base.bottom, r.bottom)) / 2;
        return e.contains(document.elementFromPoint(x, y));
      })
      .map((e) => measure(e).data);
    const a = document.createElement('a');
    a.download = 'HIMA-' + cfg.os + '-' + cfg.model + '-' + state.main + '.json';
    a.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { ...snapshot(), selected: selection ? measure(selection).data : null, visible: items },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    notice('已导出 ' + items.length + ' 个可见模块');
  };
  for (const id of ['safe', 'inspect']) $(id).checked = q.has(id) ? q.get(id) === 'true' : id === 'safe';
  for (const id of ['split', 'fold'])
    if ([...$(id).options].some((o) => o.value === q.get(id))) $(id).value = q.get(id);
  state.carReady = true;
  pages.get('car')?.classList.add('car-ready');
  selectProfile(false);
  window.addEventListener('popstate', () => {
    const u = new URL(location.href);
    const scene = screen.querySelector('.replica-route:not([hidden])')?.dataset.scene;
    if (!scene) u.searchParams.delete('scene');
    for (const el of document.querySelectorAll('[data-setting]'))
      u.searchParams.set(el.dataset.setting, el.querySelector('[aria-pressed=true]').dataset.value);
    u.searchParams.set('motion', document.body.dataset.motion);
    history.replaceState(history.state, '', u);
    syncURL();
  });
  new ResizeObserver(fit).observe(space);
  new MutationObserver(explain).observe($('pageTitle'), { childList: true });
  new MutationObserver(explain).observe(screen, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'aria-pressed', 'aria-current'],
  });
})();
