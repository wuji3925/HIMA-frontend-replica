(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { devices, systems, modes, resolve } = HimaLayout;
  const frame = $('frame'),
    space = $('space'),
    q = new URLSearchParams(location.search);
  const pick = (key, all, fallback) => (Object.hasOwn(all, key) ? key : fallback);
  const minWindow = HimaLayout.limits.pane.minimum;
  const clamp = (n) => Math.max(minWindow, Math.min(1920, Math.round(Number(n) || minWindow)));
  const round = (n) => Math.round(n * 10) / 10;
  const pair = (k, v) => '<div class="pair"><span>' + k + '</span><b>' + v + '</b></div>';
  const fields = ['width', 'height', 'safe', 'split', 'fold', 'inspect', 'bigText', 'ime'];
  const cfg = {
    os: pick(q.get('os'), systems, 'harmony'),
    model: q.get('model'),
    basis: q.get('basis') === 'design' ? 'design' : 'engineering',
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
    for (const opt of $('split').options) opt.disabled = cfg.width / Number(opt.value) < minWindow;
    if (cfg.width / Number(cfg.split) < minWindow) {
      $('split').value = '1';
      notice('分屏后不足 ' + minWindow + '，已切回全屏');
    }
    cfg.split = Number($('split').value);
    $('width').value = cfg.width;
    $('height').value = cfg.height;
  }
  // Coalesce bursts of device/size edits. Navigation must still commit synchronously
  // so browser Back lands on the correct sample even under WebKit's history quota.
  let urlTimer;
  const recent = [];
  function syncURL(u = new URL(location.href), force = false) {
    clearTimeout(urlTimer);
    const routeChanged = u.href !== location.href;
    for (const [key, val] of Object.entries(cfg)) u.searchParams.set(key, val);
    if (u.href === location.href) return;
    const now = performance.now();
    while (recent.length && recent[0] < now - 10000) recent.shift();
    if (!routeChanged && !force && recent.length >= 22) {
      urlTimer = setTimeout(() => syncURL(new URL(location.href),true), 300);
      return;
    }
    recent.push(now);
    history.replaceState(history.state, '', u);
  }
  function selectProfile(reset = true, restore) {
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
    if (cfg.os !== 'harmony') cfg.basis = 'engineering';
    const preset = HimaLayout.profile({ ...cfg, width: null, height: null });
    const [width, height] = preset.logical;
    $('width').value = restore?.width ?? (reset ? width : q.get('width') || width);
    $('height').value = restore?.height ?? (reset ? height : q.get('height') || height);
    if (reset) {
      $('split').value = '1';
      $('fold').value = 'none';
    }
    refresh();
  }
  // Only move the tab strip. scrollIntoView would also pan the scaled stage.
  function revealChannel() {
    const tab = pages.get(state.main)?.querySelector('.channel-tab.active');
    if (!tab || !tab.offsetWidth) return;
    const bar = tab.parentElement,
      bounds = bar.getBoundingClientRect(),
      rect = tab.getBoundingClientRect();
    if (rect.right > bounds.right) bar.scrollLeft += Math.ceil((rect.right - bounds.right) / scale);
    else if (rect.left < bounds.left) bar.scrollLeft += Math.floor((rect.left - bounds.left) / scale);
  }
  for (const page of pages.values()) page.addEventListener('channelchange', revealChannel);
  // Enlarge only the presentation stage. No route re-entry, screen reflow or change of the selected device.
  const focusButton=$('stageFocus');
  const focused=()=>document.body.classList.contains('focus-stage');
  let originY=0;
  function focusStage(on) {
    if (on) originY=window.scrollY;
    window.HimaFold?.cancel();
    document.body.classList.toggle('focus-stage',on);
    focusButton.setAttribute('aria-pressed',String(on));
    focusButton.title=on?'退出放大 · Esc':'放大画布';
    focusButton.setAttribute('aria-label',on?'退出放大':'放大画布');
    fit();
    if(!on) window.scrollTo({top:originY,behavior:'instant'});
    focusButton.focus({preventScroll:true});
  }
  focusButton.onclick=()=>focusStage(!focused());
  function fit() {
    const padding=focused()?16:38;
    scale = Math.max(0.05, Math.min(1.1, (space.clientWidth - padding) / L.w, (space.clientHeight - 20) / L.h));
    frame.style.width = L.paneW * scale + 'px';
    frame.style.height = L.paneH * scale + 'px';
    const radius =
      cfg.model === 'se' ? 3 : cfg.os === 'ios' ? Math.min(52, L.paneW * 0.12) : Math.min(36, L.paneW * 0.082);
    const corners = L.outer ? [14, radius, radius, 14] : [radius];
    frame.style.borderRadius = corners.map((r) => r * scale + 'px').join(' ');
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
    window.HimaBench?.fit(L, scale);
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
  function renderConfig() {
    return frame.classList.contains('live-reference')
      ? {...cfg, os:'harmony',model:'base',width:392,height:827,pose:0,split:1,fold:'none',safe:true,basis:'engineering'}
      : cfg;
  }
  function refresh() {
    read();
    render(renderConfig());
  }
  function render(cfg) {
    const was = window.HimaBusiness?.scroller() || screen.querySelector('.replica-route:not([hidden]) .replica-route-scroll') || activeScroller(),
      pos = was?.scrollTop;
    const rail = screen.querySelector('.car-page:not([hidden]) .control-rail');
    const travel = rail ? rail.scrollWidth-rail.clientWidth : 0;
    const progress = travel>1 ? rail.scrollLeft/travel : 0;
    const article = was?.closest('.journey:not([hidden])');
    article?.saveReaderPosition?.();
    const gallery = screen.querySelector('.rx-route:not([hidden]) .rx-gallery,.replica-route:not([hidden]) .replica-gallery');
    const slide = gallery?.clientWidth ? Math.round(gallery.scrollLeft/gallery.clientWidth) : 0;
    const anchor =
      pos > 0 &&
      [
        ...was.querySelectorAll('.j-card,.j-row,.o-reply,.o-reader p,.rx-card,.rx-row,.rx-field,.rx-article-body > *,.feed-card,.product,.settings-item,.service-grid,.control-rail,.section-title'),
      ].find(
        (el) => el.offsetWidth && el.getBoundingClientRect().bottom > was.getBoundingClientRect().top + 100 * scale,
      );
    const offset = anchor && (anchor.getBoundingClientRect().top - was.getBoundingClientRect().top) / scale;
    detail = Boolean(screen.querySelector('.rx-route:not([hidden]),.replica-route:not([hidden]),.category-page'));
    // Atomically reposition controls and content when the window changes shape.
    dismissTools();
    frame.classList.add('reflowing');
    const previous = L;
    L = resolve({ ...cfg, detail });
    registry = HimaComponents.create(L);
    hitSelector = registry.selector;
    W = L.content;
    H = L.paneH;
    const { os, model } = cfg,
      system = systems[os],
      wide = L.pairContent;
    document.body.dataset.osPreview = os;
    Object.assign(frame.dataset, {
      wide,
      accountGroups: L.accountGroups,
      short: L.shortLandscape,
      low: L.low,
      tight: L.tight,
      shortPane: L.shortPane,
      compact: L.mode === 2 || L.low,
      narrow: L.W < 355,
      rail: !!L.rail,
      axis: L.axis,
      smallAxis: L.smallAxis,
      outerLand: L.outer && L.paneW > L.paneH,
      outer: L.outer,
      model,
      safe: cfg.safe,
      island: os === 'ios' && L.top >= 50 && model !== 'duo',
      home: L.bottom > 0,
      mode: 'A' + L.mode,
    });
    const sizes = {
      'rail-width': L.rail,
      'form-max': HimaLayout.limits.contact.max,
      'detail-max': HimaLayout.limits.detail.max,
      'detail-gap': HimaLayout.limits.detail.gap,
      width: W,
      height: H,
      top: L.top,
      bottom: L.bottom,
      hit: system.hit,
      margin: L.margin,
      'title-height': L.titleHeight,
      'tab-w': L.tabSize?.[0] || 0,
      'tab-h': L.tabSize?.[1] || 0,
      'page-gap': L.gap,
      'axis-width': L.axisWidth,
      'hds-width': L.navWidth || 0,
      'car-height': Math.round(
        Math.min(wide ? 310 : L.mode === 2 ? 194 : 235, W * (wide ? 0.28 : 0.49), Math.max(115, L.H * 0.33)),
      ),
      hero: Math.round(Math.max(118, Math.min(300, L.H * 0.35))),
      banner: Math.round(Math.max(180, L.H * (wide ? 0.78 : 0.5))),
    };
    for (const [k, v] of Object.entries(sizes)) frame.style.setProperty('--' + k, v + 'px');
    frame.dataset.feed = L.feed;
    frame.style.setProperty('--feed', L.feed);
    frame.style.setProperty('--goods', L.products);
    document.querySelector('[data-setting=light]').closest('fieldset').hidden = os === 'android';
    $('unitLabel').textContent = '逻辑窗口 · ' + L.unit;
    const name = devices[os][model][0],
      d = L.device;
    const custom = d.custom || L.book || L.table || cfg.split !== 1;
    const pose = d.label + (d.rotated ? ' · 旋转' : '');
    $('modelTitle').textContent =
      name + ' · ' + (custom ? '自定义' : pose) + '  ' + L.w + ' × ' + L.h + ' ' + L.unit;
    $('deviceBasis').hidden = !d.design;
    for (const b of $('sizes').children) b.setAttribute('aria-pressed', String(b.dataset.basis === cfg.basis));
    $('pixelSize').textContent = d.pixels
      ? (os === 'ios' ? '截图 ' : '屏幕 ') + d.pixels.join(' × ') + ' px'
      : model === 'kit'
        ? '组件库 · 非实机'
        : '仅作布局测试';
    $('ratioNote').textContent =
      L.presetSource +
      ' · ' +
      d.sizeKind +
      (d.scale && !d.templateSize ? ' ' + d.scale + '×' : '') +
      ' · ' +
      d.logical.join(' × ') +
      ' ' +
      L.unit;
    const anchors = [];
    const addLink = (title, href) => {
      const a = document.createElement('a');
      a.textContent = title + ' ↗';
      a.target = '_blank';
      a.rel = 'noopener';
      a.href = href;
      anchors.push(a);
    };
    if (d.source) addLink(d.templateSize ? '模板尺寸' : os === 'ios' ? '截图规格' : '尺寸表', d.source);
    if (d.templateSize && os === 'ios') addLink('截图规格', HimaLayout.sources.capture);
    if (d.design)
      addLink(
        cfg.basis === 'design' ? '工程指南' : '设计表',
        cfg.basis === 'design'
          ? HimaLayout.profile({ ...cfg, basis: 'engineering' }).source
          : HimaLayout.sources.layout,
      );
    if (d.template && d.source !== d.template) addLink('设计资源', d.template);
    $('profileLinks').replaceChildren(...anchors);
    $('origin').textContent =
      (custom ? '当前为测试窗口。' : '') +
      (os === 'android'
        ? '示例 dp，需按设备校准。'
        : model === 'base'
          ? '原版截图参考，非官方设备。'
          : os === 'ios' && !d.templateSize
            ? 'pt 按截图倍率换算。'
            : os === 'harmony' && cfg.safe
              ? '模板上下占位 36 / 32 vp。'
              : '') +
      '安全区和外框为模拟。';
    $('navLabel').textContent = L.navLabel;
    $('navDoc').href = L.navSource;
    $('navNote').textContent =
      os === 'harmony'
        ? '手机与折叠屏保留底部五项。HdsTabs 居中，当前 ' + L.navWidth + ' × 56 vp。'
        : os === 'ios'
          ? model !== 'duo'
            ? '普通 iPhone 使用底部 Tab Bar。'
            : L.axis !== 'none'
              ? '状态、工具与页签沿同一侧排列。当前为竖向 Tab Bar，非 Sidebar。'
              : !custom
                ? '内屏竖向时恢复上下栏。'
                : '此测试窗口采用水平栏，原生位置由系统决定。'
          : L.navReason;
    if (L.tabSize)
      $('navNote').textContent +=
        ' 当前 ' + L.tabSize.join(' × ') + ' pt。' + (L.smallAxis ? '短窗保留五项页签，标题工具收进更多。' : '');
    $('navNote').dataset.home = $('navNote').textContent;
    $('gridBasis').textContent = 'HIMA · 当前分区';
    $('guides').hidden = !cfg.inspect;
    $('help').textContent = cfg.inspect
      ? '悬停查看尺寸，点击锁定，再点或按 Esc 解锁。蓝色为页面列，绿色为局部格。'
      : '开启后悬停或点选模块，查看实际尺寸、间距与原生组件建议。';
    $('columns').innerHTML = '<i></i>'.repeat(L.columns);
    materialStatus();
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
      pair('应用窗口 · ' + L.unit, L.w + ' × ' + L.h) +
      pair('平台窗口等级 · 模拟', L.platform.join(' / ')) +
      pair(L.activePane.scope + ' · 分区', L.paneW + ' × ' + L.paneH) +
      pair('局部等级 · 不作平台值', L.paneClass.join(' / ')) +
      pair('系统区 ↑ → ↓ ←', [L.top, L.systemInsets.right, L.bottom, L.systemInsets.left].join(' / ')) +
      (L.axisWidth ? pair('竖向工具预留', L.axisWidth) : '') +
      pair('可用 W × H', L.W + ' × ' + L.H + ' ' + L.unit) +
      pair('项目断点', modes[L.mode][1]) +
      (L.rail ? pair('侧导航 / 正文', L.rail + ' / ' + W) : '') +
      (cfg.fold !== 'none'
        ? pair(
            '模拟折痕 · ' + HimaLayout.limits.pane.hinge,
            L.book ? '仅预览左区' : L.table ? '仅预览上区' : '分区过窄，保持全窗',
          )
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
    revealChannel();
    if(gallery) gallery.scrollLeft=slide*gallery.clientWidth;
    if(rail) rail.scrollLeft=progress*(rail.scrollWidth-rail.clientWidth);
    if (article?.setReaderSplit) {
      const view = HimaLayout.component(article.dataset.journey,was.clientWidth,was.clientHeight,article,L);
      article.setReaderSplit(view.dual,true);
    } else if (anchor)
      was.scrollTop += (anchor.getBoundingClientRect().top - was.getBoundingClientRect().top) / scale - offset;
    void screen.offsetWidth;
    frame.classList.remove('reflowing');
    // Repositioning a list anchor on resize is not a downward swipe. Rebase the chrome on its new position.
    const page = pages.get(state.main);
    if (previous && (previous.content !== L.content || previous.paneH !== L.paneH)) page.os7Navigation = null;
    page.dispatchEvent(new Event('channelchange'));
    if (!cfg.inspect || !pinned) {
      mouse = null;
      choose(null);
    }
    if(!window.HimaBench?.ready) syncURL();
    window.HimaFold?.sync();
    explain();
  }
  function explain() {
    const cfg=renderConfig();
    for (const button of $('jump').children) {
      button.setAttribute('aria-pressed', String(button.dataset.page === state.main));
      button.disabled = false;
    }
    installToolMenus();
    const wide = L.pairContent;
    const route = window.HimaBusiness?.route() || screen.querySelector('.replica-route:not([hidden])');
    const scene = route?.dataset.scene;
    document.querySelector('.pager').hidden = !!(route || layer);

    if (detail !== Boolean(screen.querySelector('.rx-route:not([hidden]),.replica-route:not([hidden]),.category-page'))) {
      refresh();
      return;
    }
    $('previousButton').disabled = detail || !channels[state.main] || state.channel[state.main] === 0;
    $('nextButton').disabled = detail || !channels[state.main] || state.channel[state.main] === lastChannel(state.main);
    for (const btn of document.querySelectorAll('#examples [data-scene]')) {
      btn.disabled = !!(route && !scene) || Boolean(layer);
      btn.setAttribute('aria-pressed', String(btn.dataset.scene === scene));
    }
    const single = activeScroller()?.classList.contains('single-layout');
    const descriptions = {
      discover: [
        L.shortPane ? '短屏横幅和快捷入口并排，入口横滑。' : wide ? '横幅与快捷入口并排，信息流按卡片最小宽度重排。' : '信息流按卡片最小宽度重排，快捷入口可横滑。',
        '筛选吸顶，信息卡重排。',
        wide ? '品牌通栏，活动与话题分列。' : '品牌入口三列两行，活动和话题依次排列。',
        wide || L.shortLandscape ? '主图与操作等分两栏，按钮随正文滚动。' : '主图等比展示，预约与预订随文排列。',
      ][state.channel.discover],
      select: L.shortPane ? '短屏优先展示单列横卡，左图右文保留价格。' : state.channel.select
        ? '商品列表按可用宽度分列，每组四件。'
        : wide
          ? '头图和车型入口并排，商品区独立分列。'
          : '活动商品优先，图片等比展示。',
      car: wide
        ? '车况、车辆图在左，操控和设置在右。'
        : L.shortLandscape || L.shortPane
          ? '车况与车图横排，操作区在下方。'
          : L.mode === 2
            ? '阔屏限制车图高度，优先露出操作。'
            : '车况在前，车图完整显示，控制入口横滑。',
      service: L.shortPane ? '充电横幅与三项操作并排，保留操作热区。' : wide ? '充电与维保、门店与更多服务并列。' : '服务按任务纵向排列，入口自动换行。',
      mine: L.accountGroups === 2 ? '左侧资料与快捷卡，右侧两组功能并排，设置和帮助在下方。' : wide ? '个人资料与功能列表分区并列。' : '个人资料在前，功能列表纵向排列。',
    };
    $('rule').textContent = L.navLabel + '。' + descriptions[state.main];
    if (route)
      $('rule').textContent = scene
        ? route.dataset[wide ? 'expanded' : 'compact']
        : route.querySelector('.replica-product-body') && (wide || L.shortLandscape)
          ? '商品图片与参数并排，购买操作固定在底部。'
          : '详情、搜索按内容限宽。';
    else if (detail) $('rule').textContent = '分类导航与结果并排。';
    $('stageView').textContent =
      route?.getAttribute('aria-label') || (detail ? '全部分类' : $('pageTitle').textContent);
    const feed = state.main === 'discover' && state.channel.discover < 2,
      shop = state.main === 'select';
    const n = feed ? L.feed : L.products;
    $('gridFormula').textContent =
      shop && L.shortPane && !detail
        ? '短窗单列横卡，左侧等比缩略图，右侧标题与价格。'
        : feed && single && !detail
        ? '手动单列优先，容器上限 560。'
        : (feed || shop) && !detail
          ? (feed ? '信息卡' : '商品卡') +
            '最小宽 ' +
            (feed ? HimaLayout.limits.cards.article : HimaLayout.limits.cards.products) +
            '，上限 ' +
            (feed ? HimaLayout.limits.cards.articleMax : HimaLayout.limits.cards.group) +
            (feed ? ' 列。当前 ' : ' 列。四件一组，只排 1、2 或 4 列。当前 ') +
            n +
            ' 列，每卡 ' +
            round((W - 2 * L.margin - (n - 1) * L.gap) / n) +
            ' ' +
            L.unit +
            '。'
          : '页面基准列用于对齐。导航、车控与表单采用独立局部布局，开启标注查看。';
    if (route?.dataset.journey) {
      $('rule').textContent = route.dataset.evidence + '。网页演示，未采到的动作不执行。';
      $('gridFormula').textContent = route.dataset.journey === 'date'
        ? '日期横排五格，时段在正文宽度达到 ' + HimaLayout.limits.detail.width + ' 时由两列增至四列。'
        : route.querySelector('.o-show,.o-build,.o-series,.o-editions')
        ? '项目策略 · 容器宽度达到 ' +
          HimaLayout.limits.showroom.width +
          ' 时车型与权益、车身与选项左右排列，版本和配置列表改为两列。当前分区宽 ' +
          route.querySelector('.j-flow').clientWidth +
          '。'
        : route.querySelector('.o-reader')
          ? '项目策略 · 阅读列上限 560，正文左右各留 4.25%。原版 1176 像素按 392 逻辑宽复刻。'
          : route.querySelector('.cp-stage')
            ? '项目策略 · ' + HimaLayout.component('stationMap', W, L.H).condition
            : route.querySelector('.j-pair,.j-parts,.cp-receipt')
              ? '项目策略 · ' + HimaLayout.component(route.dataset.journey, route.querySelector('.j-flow').clientWidth, L.H, route, L).condition
              : '项目策略 · 单列阅读宽度上限 560，局部选项按内容独立分格。';
    }
    $('stageNote').textContent =
      (cfg.inspect
        ? pinned
          ? '已锁定 · Esc 解锁'
          : '标注中 · 点击锁定'
        : '交互预览 · ' + $('stageView').textContent) +
      '   /   ' +
      L.unit +
      ' · ' +
      (L.book ? '左半屏' : L.table ? '上半屏' : detail ? '详情布局' : L.navLabel);
    if (window.HimaBench?.ready) HimaBench.explain(route, L, cfg, registry);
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
      const pose = Number(e.target.dataset.pose);
      if (window.HimaFold) HimaFold.go(cfg.model, pose);
      else { cfg.pose = pose; selectProfile(); }
    }
  };
  $('sizes').onclick = (e) => {
    const basis = e.target.dataset.basis;
    if (!basis || basis === cfg.basis) return;
    const rotate = L.device.rotated;
    cfg.basis = basis;
    const [w, h] = HimaLayout.profile({ ...cfg, width: null, height: null }).logical;
    $('width').value = rotate ? h : w;
    $('height').value = rotate ? w : h;
    refresh();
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
  $('copyLink').title = '分享当前页面、状态、窗口与对照模式。草稿使用演示值，不分享填写内容或滚动位置';
  function shareURL() {
    const url = new URL(location.href);
    for (const [key,val] of Object.entries(cfg)) url.searchParams.set(key,val);
    url.searchParams.delete('view');
    if (window.HimaBusiness) HimaBusiness.share(url);
    return url;
  }
  $('copyLink').onclick = () => copy(shareURL().href);
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.target.closest?.('#mediaGuide') || $('mediaGuide').open) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          $('mediaGuide').close();
        }
        return;
      }
      if (e.key === 'Escape' && window.HimaFold?.cancel()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (e.key === 'Escape' && focused() && !cfg.ime) {
        e.preventDefault();
        e.stopImmediatePropagation();
        focusStage(false);
        return;
      }
      if (e.target === $('foldSlider')) return;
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
  let registry, hitSelector;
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
    const rule = registry.find(el);
    const { selector: match, title, role, id, why, accept, nativeSuggestion, sources } = rule;
    const flow = el.closest('.journey')?.querySelector('.j-flow');
    const pilot =
      flow && HimaLayout.component(el.closest('.journey').dataset.journey, flow.clientWidth, flow.clientHeight,el.closest('.journey'),L);
    const how =
      pilot && id.startsWith('journey.')
        ? (id === 'journey.card' ? '' : rule.how + '。') +
          pilot.condition +
          '。当前 ' +
          flow.clientWidth +
          ' × ' +
          flow.clientHeight +
          L.unit +
          '，' +
          pilot.result
        : rule.how;
    const label = el.closest('.rx-route,.rx-sheet,.scene-form,.replica-history,.replica-comment-form,.os7-draft,[data-records],[data-local-comment]')
      ? ''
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
    const groups =
      '.rx-grid,.rx-tags,.rx-tabs,.rx-guns,.rx-sheet-product,.rx-stepper,.rx-order-actions,.rx-footer,.rx-category-products,.rx-form,.rx-card,.rx-scroll,.o-ctas,.o-brands,.o-models,.o-tiles,.o-tabs,.o-tools,.o-guides,.o-build,.o-reply,.o-author,.o-hero,.o-series,.o-editions,.o-cost,.o-show,.cp-chips,.cp-results,.cp-tags,.cp-stage,.cp-tools,.cp-links,.j-pair,.j-parts,.j-grid,.j-tabs,.j-foot,.j-card,.j-body,.scene-container,.scene-form,.scene-list,.feed-grid,.products,.info-grid,.info-stack,.service-grid,.brand-cards,.shortcuts,.car-content,.bottom-nav,.quick-rail,.control-rail,.charging-actions,.mine-content,.service-content,.channel-tabs,.brand-options,.shop-content,.discover-promo,.stats,.header-tools,.filter-tools,.vehicle-sort-grid,.category-body,.collection-actions,.replica-product-body,.replica-article-actions,.topic-list,.activities,.plaza-content,.product-rail,.temperature,.device-campaign,.settings-list,.os7-search-results,.replica-hot-tags,.car-more,.car-top';
    const grid = el.closest(groups);
    const pane = el.closest('.pane');
    const container = el.closest(
      '.rx-scroll,.rx-grid,.rx-sheet,.rx-category-products,.o-build,.o-show,.o-reader,.o-series,.o-editions,.cp-stage,.j-pair,.j-parts,.j-body,.scene-container,.car-content,.mine-content,.service-content,.shop-content,.discover-promo,.device-campaign,.replica-product-body,.plaza-content',
    );
    const tracks = container && getComputedStyle(container).gridTemplateColumns;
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
      sys = systems[L.os];
    const isTarget = el.matches('button,input,select,textarea,[role=button],[role=link],summary');
    const localInfo = sameRow.length ? sameRow.map((b) => round(b.width / scale)) : [];
    const data = {
      ruleId: id,
      artwork: HimaArt.describe(el),
      official: platformEvidence(id),
      support: HimaDelivery.contract(role),
      observed:
        el.closest('[data-evidence]')?.dataset.evidence ||
        {
          'car.switch': 'r06 · E1386 / E1396　当前车辆在首位，默认标记独立。',
          'car.hero': 'D19-E340 Max+、D19-E1 M6。Ultra 沿用已有车型图，E621 仅见未加载场景。',
          'discover.banner': 'D19-E220、D19-E968 · 两张内容不同的 16∶9 活动图。圆点为原图内容。',
          'car.more': 'D19-E623 · 左侧了解新车，右侧充电与邀请。点击路径沿用网页模拟。',
          'car.status': 'r06 · E1463　车辆离线，页面保留历史状态。',
          'discover.brand': 'D19-E221　广场六张 3∶4 图卡分两行，每行三项。',
          'shop.home': 'D19-E192、D19-E908　窄屏从双 12 商品开始。展开态头图为项目扩展。',
          'service.maintenance': 'r06 · E1404　已行驶里程、保养余量、进度条与预约入口。',
          'service.booking': 'r06 · E1407–E1413　按项目预约。E1418 / E1419 切换日期，E1502 已选时段，E1504 联系人。',
          'mine.quick': 'r01 · E5　车辆和订单快捷入口并列。',
        }[id] ||
        null,
      measurementSource: 'Web 渲染实测，已还原预览缩放',
      strategySource: 'HIMA 项目策略与验收建议',
      how: el.closest('[data-journey]')
        ? how +
          '。项目动效 · ' +
          (document.body.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches
            ? '减少动态，直接切换。'
            : el.closest('.j-sheet')
              ? '面板上移 280 ms，收回 200 ms。'
              : '进入 260 ms，返回 200 ms，同层页签 170 ms。')
        : how,
      why,
      accept,
      sources,
      implementation: id.startsWith('business.') || el.closest('.rx-route,.rx-sheet')
        ? 'integration.js · replica.js · business.js · business.css' : el.closest('.o-page')
        ? 'original.js · original.css · journeys.js'
        : el.closest('[data-journey]')
          ? 'journeys.js · owner-scenes.js · journey-paths.js · journeys.css'
          : el.closest('[data-scene]')
            ? 'scenarios.js'
            : el.closest('.replica-route,.replica-spec')
              ? 'os7-routes.js'
              : el.closest('.os7-overlay,.discover-search-tray,.brand-filter')
                ? 'os7.js'
                : 'adaptive.css',
      gridPolicy: 'HIMA · CSS px 对应预览逻辑单位，热区按 DOM 边界检查',

      mode: 'A' + L.mode,
      parentColumns: tracks && tracks !== 'none' ? tracks.split(' ').map(parseFloat) : [],
      pane: pane?.offsetWidth
        ? {
            side: pane.matches('.primary-pane') ? '左' : '右',
            width: round(pane.getBoundingClientRect().width / scale),
          }
        : null,
      module: title + (label && title !== label ? ' · ' + label : ''),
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
        isTarget && !id.startsWith('business.') && el.matches('button') && !['tab', 'rail', 'channel', 'menu', 'search'].includes(role)
          ? 'Button'
          : nativeSuggestion,
      hit: isTarget
        ? (Math.min(width, height) + 0.1 < sys.hit ? '需复核' : '达标') + ' · 目标 ≥ ' + sys.hit + unit
        : null,
    };
    return { data, rect, base, sameRow, grid, role };
  }
  function materialStatus() {
    const system = systems[cfg.os];
    const mode = document.body.dataset;
    const flat = mode.light === 'off' && cfg.os !== 'android';
    $('solidRow').hidden = cfg.os === 'android';
    const rationale = {
      system:'系统已要求降低透明度', contrast:'系统启用了强制配色', unsupported:'浏览器不支持背景取样',
      reduce:'正在模拟降低透明度', auto:'已选择实体材质',
    };
    $('material').textContent = flat ? system.material.split(' · ')[0] + ' · 实体回退' : system.material;
    $('materialNote').textContent = flat ? rationale[mode.transparency] + '。顶部、搜索与页签改用实底，优先保留文字对比和操作位置。' : system.note;
  }
  document.addEventListener('hima:preferences', materialStatus);
  function platformEvidence(id) {
    if (frame.classList.contains('live-reference')) return '截图复刻参考画布。组件映射仅作适配建议。';
    if (L.os === 'harmony') {
      if (id === 'shell.nav') return '悬浮页签设计高 56 vp。HdsTabs 四项及以上默认宽度上限 328 vp。';
      if (id === 'shell.top') return '华为 Sketch 组件库的单行 TitleBar 高 56 vp。';
      if (id === 'shell.inset') return '模板状态栏高 36 vp，实机以窗口避让区为准。';
      if (id === 'discover.search') return '华为手机搜索模板行高 56 vp，输入面高 40 vp。';
    }
    if (L.os === 'ios' && id === 'shell.nav')
      return L.axis === 'none'
        ? 'iOS 27 UI Kit 无搜索页签的五项横栏示例为 346 × 62 pt。'
        : 'Duo 竖向五项页签模板 48 × 260 pt。空间紧张时优先保留导航。';
    return '下方平台资料提供设计方向。未核实该业务组件有官方固定尺寸或分栏比例。';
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
    $('selector').textContent = d.ruleId + ' · ' + d.selector + ' · ' + d.implementation;
    const media = $('materialForSelection');
    media.hidden = !d.artwork;
    if (d.artwork) {
      const a = d.artwork;
      media.dataset.art = a.id;
      media.textContent = a.title + ' · ' + a.advice + '　›' +
        (a.measurement ? '\n' + HimaArt.summary(a.measurement) : '');
    }
    const edge = d.pageColumns;
    const compact = (a) =>
      new Set(a).size === 1 ? a.length + ' × ' + a[0] : a.slice(0, 6).join(' / ') + (a.length > 6 ? ' …' : '');
    $('geometry').innerHTML =
      pair('实测宽 × 高', d.width + ' × ' + d.height + ' ' + d.unit) +
      (d.parentColumns.length > 1 ? pair('父级分栏', compact(d.parentColumns.map(round))) : '') +
      (d.pane ? pair(d.pane.side + '栏可用宽', d.pane.width + ' ' + d.unit) : '') +
      pair(
        '覆盖基准列',
        edge.length ? '第 ' + edge[0] + (edge.length > 1 ? '–' + edge.at(-1) : '') + ' 列' : '列外',
      ) +
      (d.rowWidths.length ? pair('局部格宽', compact(d.rowWidths)) : '') +
      (d.rowGaps.length ? pair('格间距', [...new Set(d.rowGaps)].join(' / ')) : '') +
      (d.hit ? pair('热区尺寸', d.hit) : '');
    $('styles').innerHTML =
      pair('X / Y', d.x + ' / ' + d.y) +
      pair('内距 ↑ → ↓ ←', d.padding.join(' / ')) +
      pair('距栅格左 / 右', d.offsetFromGridEdges.join(' / ')) +
      pair('圆角 / 字号', d.radius + ' / ' + d.fontSize) +
      pair('字重 / 行高', d.fontWeight + ' / ' + d.lineHeight) +
      (d.filter !== 'none' ? pair('背景滤镜', d.filter) : '');
    for (const k of ['official', 'how', 'why', 'accept']) $(k).textContent = d[k];
    $('observed').hidden = !d.observed;
    $('observed').textContent = d.observed ? '真机观察 · Android ' + d.observed : '';
    $('native').textContent = d.nativeSuggestion;
    const support = cfg.os === 'harmony' && d.support;
    $('support').hidden = !support;
    if (support)
      $('support').textContent = [
        support.api,
        support.capability,
        support.material,
        '回退至 ' + support.fallback,
      ].join('。');
    const evidence = $('evidence');
    const key = cfg.os + cfg.model + L.axis + d.ruleId;
    if (evidence.dataset.key !== key) {
      evidence.dataset.key = key;
      evidence.replaceChildren(
        ...d.sources.map(({ kind, label, url }) => {
          const a = document.createElement('a');
          a.textContent = kind + ' · ' + label + ' ↗';
          a.target = '_blank';
          a.rel = 'noopener';
          a.href = url;
          a.title = kind;
          return a;
        }),
      );
    }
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
        if (!cfg.inspect || !e.isTrusted) return;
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
    const cfg=renderConfig();
    const { unit, links, hit } = systems[cfg.os];
    return {
      preview: 'HIMA Web · 项目建议，真机待验',
      platform: cfg.os,
      model: devices[cfg.os][cfg.model][0],
      page: $('stageView').textContent,
      ...HimaBench.snapshot(),
      journey: window.HimaBusiness?.route()?.dataset.route || screen.querySelector('.replica-route:not([hidden])')?.dataset.journey,
      scene: screen.querySelector('.replica-route:not([hidden])')?.dataset.scene,
      view: window.HimaBusiness?.title() || screen.querySelector('.replica-route:not([hidden])')?.ariaLabel,
      options: cfg,
      targetDevice: {os:BenchHost.cfg.os,model:BenchHost.cfg.model,pose:BenchHost.cfg.pose},
      material:frame.classList.contains('live-reference')?'截图参考样式':$('material').textContent,
      transparency:cfg.os === 'android' ? 'opaque' : document.body.dataset.transparency,
      theme: document.body.dataset.theme,
      light: cfg.os === 'android' ? 'opaque' : document.body.dataset.light,
      navigation: HimaBench.snapshot().nav,
      navigationPreference: document.body.dataset.navigation,
      motion: document.body.dataset.motion,
      unit,
      minimumTouchTarget: hit,
      layout: {
        ...L,
        primaryNavigation: L.navigation,
        navigation: detail ? 'detail' : L.navigation,
        navLabel: $('navLabel').textContent,
        navSource: $('navDoc').href,
      },
      rule: modes[L.mode],
      decision: $('rule').textContent,
      grid: $('gridFormula').textContent,
      sources: links,
    };
  }
  $('copySpec').onclick = () => copy(JSON.stringify({ ...snapshot(), selected: measure(selection).data }, null, 2));
  function exportRules(format) {
    const base = frame.getBoundingClientRect();
    // Include the rest of the current scrollable page without scrolling it or exposing field values.
    const modules = [],
      items = [];
    for (const e of screen.querySelectorAll(hitSelector)) {
      if (e.closest('[hidden],[inert]') || !e.offsetWidth || getComputedStyle(e).visibility === 'hidden') continue;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const d = measure(e).data;
      modules.push(d);
      if (r.right <= base.left || r.left >= base.right || r.bottom <= base.top || r.top >= base.bottom) continue;
      const x = (Math.max(base.left, r.left) + Math.min(base.right, r.right)) / 2;
      const y = (Math.max(base.top, r.top) + Math.min(base.bottom, r.bottom)) / 2;
      if (e.contains(document.elementFromPoint(x, y))) items.push(d);
    }
    const data = { ...snapshot(), selected: selection ? measure(selection).data : null, visible: items, modules };
    Object.assign(data, HimaDelivery.describe(data, registry, modules));
    HimaBench.download(
      'HIMA-' + data.platform + '-' + data.options.model + '-' + data.scope + '.' + format,
      format === 'md' ? HimaDelivery.markdown(data) : data,
    );
    notice('已导出 ' + modules.length + ' 个模块，当前可见 ' + items.length + ' 个');
  }
  $('exportSpec').onclick = () => exportRules('json');
  $('exportMd').onclick = () => exportRules('md');
  for (const id of ['safe', 'inspect', 'bigText', 'ime'])
    $(id).checked = q.has(id) ? q.get(id) === 'true' : id === 'safe';
  for (const id of ['split', 'fold'])
    if ([...$(id).options].some((o) => o.value === q.get(id))) $(id).value = q.get(id);
  // Preserve the original actions, accessible names and listeners in the overflow menu.
  function dismissTools() {
    for (const more of screen.querySelectorAll('.axis-more[aria-expanded=true]'))
      more.setAttribute('aria-expanded', 'false');
  }
  function installToolMenus() {
    for (const tools of screen.querySelectorAll('.main-page .header-tools')) {
      if (tools.previousElementSibling?.matches('.axis-more')) continue;
      if (!tools.querySelector('button')) continue;
      const more = document.createElement('button');
      more.className = 'axis-more';
      more.textContent = '•••';
      more.setAttribute('aria-label', '更多工具');
      more.setAttribute('aria-expanded', 'false');
      tools.id ||= 'tools-' + tools.closest('.main-page').classList[1];
      more.setAttribute('aria-controls', tools.id);
      tools.before(more);
      more.onclick = () =>
        more.setAttribute('aria-expanded', String(more.getAttribute('aria-expanded') !== 'true'));
      tools.addEventListener('click', dismissTools);
    }
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.target.closest('.axis-more,.header-tools')) dismissTools();
    },
    true,
  );
  document.addEventListener(
    'keydown',
    (e) => {
      const trigger = screen.querySelector('.axis-more[aria-expanded=true]');
      if (e.key === 'Escape' && trigger) {
        dismissTools();
        trigger.focus();
      }
    },
    true,
  );
  const axisStatus = document.createElement('div');
  axisStatus.className = 'axis-status';
  axisStatus.setAttribute('aria-label', '模拟系统状态');
  axisStatus.innerHTML =
    '<span>9:41</span><svg viewBox="0 0 40 38" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 20a15 15 0 1 1 30 0M10 16q10-10 20 0m-16 4q6-6 12 0m-8 4q2-2 4 0"/><path d="M11 31h3m2 0h3m2 0h3m2 0h3" stroke-width="4"/></svg>';
  screen.append(axisStatus);
  for (const [id, label] of Object.entries(names)) {
    const jump = document.createElement('button');
    jump.textContent = label;
    jump.dataset.page = id;
    jump.onclick = () => {
      choose(null);
      HimaBench.navigate(id);
    };
    $('jump').append(jump);
  }
  window.BenchHost = {
    refresh,
    syncURL,
    fit,
    selectProfile,
    shareURL,
    notice,
    cfg,
    resetSelection: () => choose(null),
    layout: () => L,
    registry: () => registry,
    snapshot,
  };
  selectProfile(false);
  window.addEventListener('popstate', () => {
    const u = new URL(location.href);
    const scene = screen.querySelector('.replica-route:not([hidden])')?.dataset.scene;
    if (!scene) u.searchParams.delete('scene');
    for (const el of document.querySelectorAll('[data-setting]'))
      u.searchParams.set(el.dataset.setting, el.querySelector('[aria-pressed=true]').dataset.value);
    u.searchParams.set('motion', document.body.dataset.motion);
    if ($('reduceTransparency').checked && !$('reduceTransparency').disabled) u.searchParams.set('transparency', 'reduce');
    else u.searchParams.delete('transparency');
    syncURL(u);
  });
  new ResizeObserver(fit).observe(space);
  new MutationObserver(explain).observe($('pageTitle'), { childList: true });
  new MutationObserver(explain).observe(screen, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-expanded', 'hidden', 'aria-pressed', 'aria-current'],
  });
})();
