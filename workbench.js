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
    const poseOrder=poses.map((_,i)=>i);
    // Preset IDs and deep links stay stable. Keep the cover on the same
    // side as the drag control, without treating orientation as a detent.
    if(HimaLayout.hinges[cfg.model])poseOrder.reverse();
    $('poses').innerHTML = poseOrder
      .map(i => '<button data-pose="' + i + '" aria-pressed="' + (i === cfg.pose) + '">' + poses[i][0] + '</button>')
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
  // Inspect the existing DOM without selecting another preset or changing
  // its logical size. Fold snapshots must always begin from the whole view.
  const slices=$('focusSlices'), stageBox=$('windowBox');
  let slice='all', pan;
  function wholeView() {
    pan?.cancel();
    if (slice==='all') return;
    slice='all';
    fit();
  }
  slices.onclick=e=>{
    const side=e.target.closest('[data-slice]')?.dataset.slice;
    if(!side || side===slice || space.classList.contains('folding'))return;
    const from=stageBox.getBoundingClientRect();
    slice=side; fit();
    if (document.body.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches||
        !stageBox.animate || !from.width) return;
    const to=stageBox.getBoundingClientRect();
    if(!to.width)return;
    pan=stageBox.animate([
      {transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+')'},
      {transform:'none'}
    ],{duration:216,easing:'cubic-bezier(.22,.76,.28,1)'});
  };
  // Keyboard navigation must never put focus on an invisible control.
  stageBox.addEventListener('focusin',e=>{
    if(slice==='all')return;
    const box=e.target.getBoundingClientRect(),area=space.getBoundingClientRect();
    if(box.right<area.left+4 || box.left>area.right-4) wholeView();
  });
  let fittedWidth=0,fittedHeight=0,fitFrame=0;
  function fit() {
    pan?.cancel();
    const padding=focused()?16:38;
    fittedWidth=space.clientWidth;
    fittedHeight=space.clientHeight;
    const whole=Math.max(0.05, Math.min(1.1,(fittedWidth-padding)/L.w,(fittedHeight-20)/L.h));
    const detail=Math.min(1.1,(fittedHeight-72)/L.h,whole*2.85);
    const offer=focused() && detail>=whole*1.28 && !stageBox.classList.contains('underlay') &&
      !frame.classList.contains('live-reference') && !L.book && !L.table;
    if (offer || !slices.hidden) {
      // Preserve access to a centred card (and the floating tabs) even
      // when the middle of a three-panel layout straddles two views.
      const middle=detail>whole*1.9 || L.spread;
      if (!offer || (!middle && slice==='.5'))slice='all';
      slices.hidden=!offer;
      slices.querySelector('[data-slice=".5"]').hidden=!middle;
      for(const button of slices.querySelectorAll('button'))
        button.setAttribute('aria-pressed',String(button.dataset.slice===slice));
      $('sliceScale').textContent='局部 '+(detail/whole).toFixed(1)+'×';
      space.classList.toggle('magnified',slice!=='all');
    }
    scale=slice==='all'?whole:detail;
    if(slice!=='all')
      space.style.setProperty('--slice-offset',8+(fittedWidth-padding-L.w*scale)*Number(slice)+'px');
    else space.style.removeProperty('--slice-offset');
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
  // Preserve DOM order and event targets. Only the height of each picture
  // card changes, so a short card can take the next free slot in its column.
  function packFeed(root=frame) {
    const columns=Number(root.dataset.feed);
    if (columns<3 || !root.querySelector('#screen[data-adaptive-viewport]')) return;
    const groups=root.querySelectorAll('.discover-page:not([hidden]) .tab-panel:not(.single-layout) .feed-grid');
    const gap=parseFloat(root.style.getPropertyValue('--page-gap'));
    for (const list of groups) {
      if (!list.offsetWidth) continue;
      const cards=[...list.querySelectorAll('.feed-card,.topics-card,.d19-lead')].filter(el=>el.offsetHeight);
      const heights=cards.map(el=>Math.ceil(parseFloat(getComputedStyle(el).height)+gap));
      cards.forEach((el,i)=>{
        if (el.style.getPropertyValue('--rows')!==String(heights[i])) el.style.setProperty('--rows',heights[i]);
      });
      if (!list.hasAttribute('data-packed')) list.setAttribute('data-packed','');
    }
  }
  if ('ResizeObserver' in window) {
    const observer=new ResizeObserver(()=>packFeed());
    for (const card of frame.querySelectorAll('.feed-card,.topics-card,.d19-lead')) observer.observe(card);
  }
  function refresh(options) {
    read();
    render(renderConfig(), options?.savedReader);
  }
  // Paint the same logical geometry into the live window and both copies
  // used during the second hinge turn. Do not mutate the workbench here.
  function applyGeometry(frame,L,cfg) {
    const W=L.content, H=L.paneH, {os,model}=cfg, system=systems[os], wide=L.pairContent;
    Object.assign(frame.dataset, {
      wide,
      accountGroups: L.accountGroups,
      spread:L.spread,
      carSettings:L.carSettingsColumns,
      serviceColumns:L.serviceColumns,
      short: L.shortLandscape,
      low: L.low,
      tight: L.tight,
      shortPane: L.shortPane,
      compact: L.mode === 2 || L.low,
      narrow: L.W < 355,
      rail: !!L.rail,
      axis: L.axis,
      lateral: L.left + L.right > 0,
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
      'title-edge': L.titleEdge,
      'tab-w': L.tabSize?.[0] || 0,
      'tab-h': L.tabSize?.[1] || 0,
      'page-gap': L.gap,
      'feed-inset':L.feedInset,
      'shop-width':L.shopWidth,
      'rack-width':L.rackWidth,
      'shop-row-gap':HimaLayout.limits.shop.rowGap,
      'shop-intro':HimaLayout.limits.shop.headerGap,
      'shop-heading':HimaLayout.limits.shop.groupHeader,
      'axis-width': L.axisWidth,
      'hds-width': L.navWidth || 0,
      'dashboard-room':L.dashboardRoom,
      'pair-height':L.pairHeight,
      'pair-pad':L.pairPad,
      'car-height': Math.round(
        Math.min(wide ? 310 : L.mode === 2 ? 194 : 235, W * (wide ? 0.28 : 0.49), Math.max(115, L.H * 0.33)),
      ),
      hero: Math.round(Math.max(118, Math.min(300, L.H * 0.35))),
      banner: Math.round(Math.max(180, L.H * (wide ? 0.78 : 0.5))),
    };
    for (const [k, v] of Object.entries(sizes)) frame.style.setProperty('--' + k, v + 'px');
    frame.dataset.feed = L.feed;
    frame.style.setProperty('--feed', L.feed);
    frame.style.setProperty('--account-quick',L.accountQuickColumns);
    frame.style.setProperty('--goods', L.products);
    frame.style.setProperty('--shop-share',L.shopBannerRatio);
  }
  const chargeOffsets=new WeakMap();
  function readingSurface() {
    return window.HimaBusiness?.scroller() || screen.querySelector('.replica-route:not([hidden]) .replica-route-scroll') || activeScroller();
  }
  function render(cfg, savedReader) {
    const was = readingSurface(), pos = was?.scrollTop;
    const rail = screen.querySelector('.car-page:not([hidden]) .control-rail');
    const travel = rail ? rail.scrollWidth-rail.clientWidth : 0;
    const progress = travel>1 ? rail.scrollLeft/travel : 0;
    const article = was?.closest('.journey:not([hidden])');
    if (article !== savedReader) article?.saveReaderPosition?.();
    article?.rememberBackdrop?.();
    const gallery = screen.querySelector('.rx-route:not([hidden]) .rx-gallery,.replica-route:not([hidden]) .replica-gallery');
    const slide = gallery?.clientWidth ? Math.round(gallery.scrollLeft/gallery.clientWidth) : 0;
    // A charging reminder can move from the middle of the list to the
    // first row in a new column. Keep the group's heading in sight when it
    // was being viewed, without forcing users back from other sections.
    const alerts=article?.dataset.journey==='chargeAlerts' && was.querySelector('.hs-note-pack:last-child h3');
    const currentOffset=alerts && (alerts.getBoundingClientRect().top-was.getBoundingClientRect().top)/scale;
    // The heading plus one control must remain visible, even in Pura X's
    // square cover. Clamping to a viewport percentage caused a 68 px jump
    // just by previewing and then cancelling an unfold.
    const alertRoom=()=>Math.max(0,was.clientHeight-88);
    const pinGroup=alerts && currentOffset >= -32 && currentOffset <= Math.min(164,alertRoom());
    if (pinGroup && L?.content < HimaLayout.limits.detail.width)
      chargeOffsets.set(alerts,currentOffset);
    const orderTail=article?.dataset.journey==='purchase' && pos>0 &&
      was.scrollHeight-was.clientHeight-pos<=2;
    const anchor =
      pos > 0 && !orderTail &&
      [
        ...was.querySelectorAll('.j-card,.j-row,.o-reply,.o-reader p,.lesson-text :is(h3,h4,p,li,figure),.rx-card,.rx-row,.rx-field,.rx-article-body > *,.feed-card,.product,.settings-item,.service-grid,.control-rail,.section-title'),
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
      system = systems[os];
    document.body.dataset.osPreview = os;
    applyGeometry(frame,L,cfg);
    document.querySelector('[data-setting=light]').closest('fieldset').hidden = os === 'android';
    $('unitLabel').textContent = '逻辑窗口 · ' + L.unit;
    const name = devices[os][model][0],
      d = L.device;
    const custom = d.custom || L.book || L.table || cfg.split !== 1;
    const pose = d.label + (d.rotated ? ' · 旋转' : '');
    const stageTitle=$('modelTitle'), details=document.createElement('span');
    details.textContent=(custom ? '自定义' : pose)+'  '+L.w+' × '+L.h+' '+L.unit;
    const separator=document.createElement('span');
    separator.textContent=' · ';
    stageTitle.replaceChildren(name,separator,details);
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
    if (d.panelSource) addLink('屏幕参数', d.panelSource);
    if (d.postureSource) addLink(os === 'android' ? '折叠顺序' : '姿态指南', d.postureSource);
    if (d.template && d.source !== d.template) addLink('设计资源', d.template);
    $('profileLinks').replaceChildren(...anchors);
    $('origin').textContent =
      (custom ? '当前为测试窗口。' : '') +
      (os === 'android'
        ? (d.panelSource ? '屏幕像素来自厂商，dp 是测试窗口。' : '示例 dp，需按设备校准。')
        : model === 'base'
          ? '原版截图参考，非官方设备。'
          : os === 'ios' && !d.templateSize
            ? 'pt 按截图倍率换算。'
            : os === 'harmony' && cfg.safe
              ? '模板上下占位 36 / 32 vp。'
              : '') +
      '安全区和外框为模拟。' + (d.postureNote || '');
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
      ? '悬停看尺寸，点击锁定，再点或按 Esc 解锁。'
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
      pair('网页手势条', '<span id="gesturePreview"></span>') +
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
    packFeed();
    revealChannel();
    if(gallery) gallery.scrollLeft=slide*gallery.clientWidth;
    if(rail) rail.scrollLeft=progress*(rail.scrollWidth-rail.clientWidth);
    article?.positionBackdrop?.();
    if (article?.setReaderSplit) {
      const view = HimaLayout.component(article.dataset.journey,was.clientWidth,was.clientHeight,article,L);
      article.setReaderSplit(view.dual,true);
    } else if(article?.restoreReadingPosition) {
      article.restoreReadingPosition();
    } else if(article?.restoreReport) {
      article.restoreReport();
    } else if (orderTail) {
      // The final S9 can be in the middle of a three-column row. A generic
      // first-visible anchor loses it when reflowing into one column.
      was.scrollTop=was.scrollHeight;
    } else if(pinGroup && previous && (previous.content!==L.content || previous.H!==L.H)) {
      const titleTop=(alerts.getBoundingClientRect().top-was.getBoundingClientRect().top)/scale;
      // A top-aligned group in a right column needs no scroll.
      const desired=chargeOffsets.get(alerts) ?? 96;
      was.scrollTop = Math.round(was.scrollTop + titleTop - Math.min(desired,alertRoom()));
    } else if (anchor)
      was.scrollTop = Math.round(was.scrollTop + (anchor.getBoundingClientRect().top - was.getBoundingClientRect().top) / scale - offset);
    // A ResizeObserver runs after the fold has cloned its next face.
    // Switch the overlaid title synchronously at the bulletin grid boundary.
    article?.syncBulletinHeader?.();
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
  // Use the same resolved tracks for the acceptance summary and the pointer
  // inspector. A constrained product shelf can be much narrower than its page.
  function gridWidths(css) {
    if (!css.display.endsWith('grid')) return [];
    const widths=css.gridTemplateColumns.split(' ').map(parseFloat);
    return widths.every(Number.isFinite) ? widths.filter(n=>n>0) : [];
  }
  function pageTracks(single) {
    const panel=activeScroller();
    const [selector,label]={
      discover:[['.feed-grid','信息流'],['.feed-grid','动态'],['.brand-cards','品牌入口'],['.device-campaign','车型专区']][state.channel.discover],
      select:['.products','商品区'],car:['.car-content','爱车'],service:['.service-content','服务'],mine:['.mine-content','我的'],
    }[state.main]||[];
    const box=selector && panel?.querySelector(selector);
    if(!box?.clientWidth) return '按当前内容排布，开启标注查看对应组件。';
    const css=getComputedStyle(box),tracks=gridWidths(css),widths=tracks.map(round);
    const unit=frame.classList.contains('live-reference')?'px':L.unit;
    const w=round(box.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight));
    const net=widths.length?round(tracks.reduce((sum,w)=>sum+w,0)+(widths.length-1)*(parseFloat(css.columnGap)||0)):w;
    const equal=widths.every(x=>Math.abs(x-widths[0])<.2);
    const columns=widths.length>1 ?
      widths.length+' 栏，'+(equal?'每栏约 '+widths[0]:'栏宽 '+widths.join(' / '))+'，间距 '+(parseFloat(css.columnGap)||0)+'。':
      widths.length?'单列。':'';
    let specs='';
    if(!frame.classList.contains('live-reference')){
      if(selector==='.feed-grid') specs=single?'手动单列优先，内容最宽 560。':'信息流两侧各 '+L.feedInset+'，卡片目标最小宽 '+HimaLayout.limits.cards.article+'，最多 '+HimaLayout.limits.cards.articleMax+' 列。';
      if(state.main==='select') specs=L.low?'横卡左图右文，保留价格。':'四件一组。';
      if(state.main==='service' && widths.length===3)specs='维保区跨前两栏。';
    }
    return label+'净宽 '+net+' '+unit+'。'+columns+specs;
  }
  // Read the painted pseudo-element. The workbench and handoff must not
  // maintain a second list of dark pages, nor present CSS as SDK dimensions.
  let markerDirty = false;
  function gesturePreview() {
    const marker=getComputedStyle(screen,'::before');
    const keyboard=$('keyboard');
    const active=screen.hasAttribute('data-adaptive-viewport') && frame.dataset.home==='true' &&
      marker.display!=='none' && Number(marker.opacity)>0 && !frame.classList.contains('live-reference');
    const policy='仅网页预览。原生端按系统避让信息布局，手势条由系统绘制。';
    if(!active || (keyboard && !keyboard.hidden))
      return {visible:false,description:active?'键盘遮挡区':'未叠加',policy};
    const rgb=marker.backgroundColor.match(/[\d.]+/g)?.slice(0,3).map(Number);
    const tone=rgb && rgb[0]+rgb[1]+rgb[2]>382?'浅色':'深色';
    const box=[parseFloat(marker.width),parseFloat(marker.height)];
    return {visible:true,description:tone+' · '+box.join(' × ')+' CSS px',box,bottom:parseFloat(marker.bottom),
      color:marker.backgroundColor,policy};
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
        L.low ? '短屏横幅和快捷入口并排，宽度不足时入口横滑。' : wide ? '横幅与快捷入口并排，信息流按卡片最小宽度重排。' : '信息流按卡片最小宽度重排，快捷入口可横滑。',
        '筛选吸顶，信息卡重排。',
        wide ? '品牌通栏，活动与话题分列。' : '品牌入口三列两行，活动和话题依次排列。',
        L.low ? '左图右操作，搜索与两项操作在同一栏。' : wide ? '主图与操作等分两栏，按钮随正文滚动。' : '按可用高度为主图限高，两个独立操作在下方并排。',
      ][state.channel.discover],
      select: L.low ? '短屏优先展示 '+L.products+' 列横卡，左图右文保留价格。' : state.channel.select
        ? (wide && L.products===4 ? '两排各四件，价签单独留高，商品区净宽 '+L.rackWidth+L.unit+'。' : '商品列表按可用宽度分列，每组四件。')
        : wide
          ? '头图和车型入口并排，商品区独立分列。'
          : '活动商品优先，图片等比展示。',
      car: L.spread ? '左侧保留整车与车况，中间放快捷控制和空调，右侧纵排车辆设置。' : wide
        ? '左侧车况与整车，右侧快捷控制和两列设置。扣除标题与导航后为该区域预留 '+L.carRoom+L.unit+' 高。'
        : L.low
          ? (L.shortLandscape ? '车况和车图在左，快捷控制在右，设置继续向下滚动。' : '车况与车图横排，操作区在下方。')
          : L.mode === 2
            ? '阔屏限制车图高度，优先露出操作。'
            : '车况在前，车图完整显示，控制入口横滑。',
      service: L.low ? '充电横幅与三项操作并排，保留操作热区。' : L.serviceColumns===3 ? '充电与门店平行，下面共用维保区，右侧独立展示服务工具。' : wide ? '充电与门店、维保与更多服务各自齐行。' : '服务按任务纵向排列，入口自动换行。',
      mine: L.accountGroups===3 ? '资料、车辆、订单各占一栏，下方三组功能对齐。' : wide ? '资料与快捷卡并排，两组业务入口在下方，设置和帮助通栏。' : '个人资料在前，功能列表纵向排列。',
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
    $('gridFormula').textContent = detail ? $('rule').textContent : pageTracks(single);
    if (route?.dataset.journey) {
      $('rule').textContent = route.dataset.evidence + '。网页演示，未采到的动作不执行。';
      const flow=route.querySelector('.j-flow');
      const activeRule=flow && HimaLayout.component(route.dataset.journey,flow.clientWidth,flow.clientHeight,route,L);
      if(activeRule) $('gridFormula').textContent='项目策略 · '+activeRule.condition+'。'+activeRule.result;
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
    markerDirty=true;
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
  // Use resolved, painted tracks. A 12-column page grid, a three-part
  // composition and the cells in the selected row are different measures.
  const partitions='.j-power,.rp-features,.cp-specials,.cp-perk,.cp-shipment-item,.cp-story,.cc-strip,.o-product,.o-build,.o-show,.o-reader,.o-series,.o-editions,.j-pair,.j-parts,.j-grid,.lesson-section,.j-tires,.select-page .products,.shop-content .product-rail,.brand-cards,.j-body,.car-content,.mine-content .pane,.mine-content,.service-content,.shop-content,.discover-promo,.device-campaign,.replica-product-body,.plaza-content,.cp-stage,.rx-category-products';
  function sectionsFor(el) {
    if(frame.classList.contains('live-reference'))return null;
    function readGrid(container) {
      const css=getComputedStyle(container);
      const widths=gridWidths(css);
      if(widths.length<2)return [];
      let left=container.getBoundingClientRect().left+
        (parseFloat(css.paddingLeft)+container.clientLeft-container.scrollLeft)*scale;
      const gap=parseFloat(css.columnGap)||0;
      return widths.map(w=>{
        const right=left+w*scale;
        const interval={left,right,width:round(w)};
        left=right+gap*scale;
        return interval;
      });
    }
    let root=el.closest(partitions),cols=[];
    while(root && (cols=readGrid(root)).length<2) root=root.parentElement?.closest(partitions);
    if (!root || cols.length>6) return null;
    let owner=el;
    if (root.matches('.o-show')) {
      const detail=root.querySelector('.o-details');
      const nested=detail && readGrid(detail);
      if (nested?.length===2) cols=[cols[0],...nested];
      owner=el.closest('.o-hero,.o-links,.o-details>img,.o-details')||el;
    } else {
      // Display:contents creates no box. Use its actual grid child, e.g.
      // the maintenance card that occupies columns one and two.
      let node=el;
      while(node && node!==root) {
        if(node.offsetWidth) owner=node;
        if(root.matches('.mine-content .primary-pane') && node.matches('.shortcuts button')) break;
        if(root.matches('.car-content') && L.spread &&
           node.matches('.info-grid,.control-rail,.settings-list')) break;
        node=node.parentElement;
      }
    }
    const r=owner.getBoundingClientRect(),active=[];
    const gaps=cols.slice(1).map((c,i)=>round((c.left-cols[i].right)/scale));
    cols.forEach(({left,right},i)=>{
      if(Math.min(right,r.right)-Math.max(left,r.left)>.75*scale)active.push(i+1);
    });
    if(!active.length)return null;
    const i=active[0]-1, last=active.at(-1)-1;
    const side=active.length===cols.length?'通':active.length>1 ?
      '第 '+(i+1)+'–'+(last+1)+' 列跨':cols.length===2?['左','右'][i]:
      cols.length===3?['左','中','右'][i]:'第 '+(i+1);
    return {side,width:round((cols[last].right-cols[i].left)/scale),active,
      columns:cols.map(c=>c.width),gaps,container:root.classList[0]};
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
        ? (id === 'journey.card' ? '' : rule.how.replace(/。$/,'') + '。') +
          pilot.condition +
          '。当前 ' +
          flow.clientWidth +
          ' × ' +
          flow.clientHeight +
          L.unit +
          '，' +
          pilot.result
        : rule.how;
    const label = el.closest('.rx-route,.rx-sheet,.scene-form,.replica-history,.replica-comment-form,.os7-draft,.cp-signature,.cp-edit-signature,[data-records],[data-local-comment]')
      ? ''
      : el.getAttribute('aria-label') ||
        el.getAttribute('title') ||
        (el.matches('button,.section-title') ? el.innerText.trim().slice(0, 14) : '');
    // Native selector lists inside :is(), :not() and :has() contain commas.
    // Keep those predicates intact for the export as well as the visual picker.
    const token = match.includes('(') ? match : match.split(',').find((s) => el.matches(s));
    const selector =
      token === 'button' && el.parentElement.classList.length
        ? '.' + el.parentElement.classList[0] + ' > button'
        : token;
    const text = el.querySelector(':scope > span:not(:empty),:scope > p,.feed-body > p,:scope > strong') || el;
    const type = getComputedStyle(text);
    const groups =
      '.rp-features,.report-panel,.capture-ads,.rx-grid,.rx-tags,.rx-tabs,.rx-guns,.rx-sheet-product,.rx-stepper,.rx-order-actions,.rx-footer,.rx-category-products,.rx-form,.rx-card,.rx-scroll,.o-reader,.o-news,.cp-personal>div:first-child,.cp-counts,.cp-profile-tabs,.cp-social-author,.cp-figures,.cp-edit-signature>div,.cc-strip,.o-product,.o-buy,.o-ctas,.o-brands,.o-models,.o-tiles,.o-tabs,.o-tools,.o-guides,.o-build,.o-reply,.o-author,.o-hero,.o-details,.o-links,.o-series,.o-editions,.o-cost,.o-show,.hs-series,.hs-filter,.hs-store-actions,.j-tires,.cp-chips,.cp-results,.cp-tags,.cp-stage,.cp-tools,.cp-links,.j-pair,.j-parts,.j-grid,.lesson-section,.j-tabs,.j-foot,.j-card,.j-body,.scene-container,.scene-form,.scene-list,.feed-grid,.products,.info-grid,.info-stack,.service-grid,.brand-cards,.shortcuts,.car-content,.bottom-nav,.quick-rail,.control-rail,.charging-actions,.mine-content,.service-content,.channel-tabs,.brand-options,.shop-content,.discover-promo,.stats,.header-tools,.filter-tools,.vehicle-sort-grid,.category-body,.collection-actions,.replica-product-body,.replica-article-actions,.topic-list,.activities,.plaza-content,.product-rail,.temperature,.device-campaign,.settings-list,.os7-search-results,.replica-hot-tags,.car-more,.car-top';
    let grid=el.closest(groups);
    while(grid && !grid.offsetWidth) grid=grid.parentElement?.closest(groups);
    const pane=sectionsFor(el);
    const container = el.closest(
      '.rp-features,.report-panel,.rx-scroll,.rx-grid,.rx-sheet,.rx-category-products,.o-product,.o-build,.o-details,.o-show,.o-reader,.cc-strip,.o-series,.o-editions,.cp-stage,.j-pair,.j-parts,.j-grid,.lesson-section,.hs-filter,.j-tires,.j-card:has(.capture-rate),[data-composition=readings] .j-card,.j-body,.scene-container,.car-content,.mine-content .pane,.mine-content,.service-content,.shop-content,.discover-promo,.device-campaign,.replica-product-body,.plaza-content',
    );
    const tracks = container && getComputedStyle(container).gridTemplateColumns;
    // display:contents yields several independently painted items. A wrapper
    // can have no box of its own. Do not count hidden slides or overlays as
    // neighbouring cells, or measure the full scroll view as one green cell.
    const cells=[];
    const collect = node => {
      for (const child of node.children) {
        const style=getComputedStyle(child);
        if (style.display==='contents' ||
            (child.matches('.feed-column') && (frame.dataset.feed!=='2'||grid.closest('.single-layout')))) {
          collect(child);
          continue;
        }
        if (style.visibility!=='visible' || style.display==='none' ||
            style.position==='absolute' || style.position==='fixed') continue;
        const box=child.getBoundingClientRect();
        if(box.width && box.height) cells.push({child,box});
      }
    };
    if(grid)collect(grid);
    const clipRow = grid?.matches('.control-rail,.hs-series,.cp-chips,.o-tabs,.o-brands,.o-models') ? grid.getBoundingClientRect() : null;
    const row=cells.find(({child})=>child.contains(el))?.box ||
      cells.find(({box:b})=>b.left<=rect.left+1 && b.right>rect.left && b.top<=rect.top+1 && b.bottom>rect.top)?.box ||
      cells[0]?.box;
    // Compare vertical intersections so centred flex items of different
    // heights count as one row. Long cards can intersect several short ones.
    // Project one sample line through the selected item to avoid duplicates.
    const axis=row && Math.max(row.top, Math.min(row.bottom-.5,
      el===grid ? row.top+Math.min(row.height/2,8*scale) : rect.top+rect.height/2));
    const neighbours=cells.map(c=>c.box).filter(b=>b.top<=axis+.25 && b.bottom>axis-.25)
      .sort((a,b)=>a.left-b.left);
    const sameRow=neighbours.some((b,i)=>i && b.left<neighbours[i-1].right-.5*scale)
      ? [] : neighbours;
    const start = L.left + L.rail + L.margin,
      step = L.column + L.gap;
    const crossed = Array.from({ length: L.columns }, (_, i) => i + 1).filter(
      (i) => x + width > start + (i - 1) * step + 0.5 && x < start + (i - 1) * step + L.column - 0.5,
    );
    const unit = L.unit,
      sys = systems[L.os];
    const isTarget = el.matches('button,input,select,textarea,[role=button],[role=link],summary');
    const localInfo = sameRow.map(b=>round(b.width/scale));
    const onScreen = sameRow.filter(r=>!clipRow || (r.right>clipRow.left+1 && r.left<clipRow.right-1));
    const full = onScreen.filter(r=>!clipRow || (r.left>=clipRow.left-1 && r.right<=clipRow.right+1));
    const data = {
      ruleId: id,
      artwork: HimaArt.describe(el),
      official: platformEvidence(id),
      support: HimaDelivery.contract(role),
      observed:
        el.closest('.select-page .tab-panel:not([data-panel="0"])') ?
          (el.closest('[data-product-id="ads"]')?'E1778 仅对照 ADS 商品缩图。':'')+'所选频道没有同态真机整页图。栏目与商品排列为项目模拟。' :
        el.closest('[data-evidence]')?.dataset.evidence ||
        {
          'car.switch': 'r06 · E1386 / E1396　当前车辆在首位，默认标记独立。',
          'car.hero': 'D19-E340 Max+、D19-E1 M6。Ultra 沿用已有车型图，E621 仅见未加载场景。',
          'discover.banner': 'D19-E220、D19-E968 · 两张内容不同的 16∶9 活动图。圆点为原图内容。',
          'car.more': 'D19-E623 · 左侧了解新车，右侧充电与邀请。点击路径沿用网页模拟。',
          'car.status': 'r06 · E1463　车辆离线，页面保留历史状态。',
          'discover.brand': 'D19-E221　广场六张 3∶4 图卡分两行，每行三项。',
          'shop.home': 'D19-E192、D19-E908　窄屏从双 12 商品开始。展开态头图为项目扩展。',
          'car.settings': 'D19-E340 / D19-E1 / D19-E621 · 车型决定设置项。两列重排为项目适配建议。',
          'service.maintenance': 'r06 · E1404　已行驶里程、保养余量、进度条与预约入口。',
          'service.booking': 'r06 · E1407–E1413　按项目预约。E1418 / E1419 切换日期，E1502 已选时段，E1504 联系人。',
          'mine.quick': 'D19-E151 / E5　车辆和订单快捷入口并列，卡片用双色图标。',
          'mine.groups': 'D19-E151 / E5　资料、快捷卡与下方功能列表依次展示。宽窗分组为项目建议。',
          'mine.support': '沿用复刻页中的第三组入口。横排或单独分栏为项目建议。',
        }[id] ||
        null,
      measurementSource: 'Web 渲染实测，已还原预览缩放',
      strategySource: 'HIMA 项目策略与验收建议',
      how: el.closest('[data-journey]')
        ? how +
          '。项目动效 · ' +
          (document.body.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches
            ? '减少动态，直接切换。'
            : el.closest('[data-journey=editSignature]')
              ? '签名框居中淡入和缩放 200 ms，退出淡出 160 ms。'
            : el.closest('[data-journey=avatarView]')
              ? '全屏淡入 200 ms，退出淡出 160 ms。'
            : el.closest('.j-sheet')
              ? '面板上移 280 ms，收回 200 ms。'
              : '进入 260 ms，返回 200 ms，同层页签 170 ms。')
        : how,
      why: pilot && (pilot.composition || ['showroom','legacy'].includes(pilot.pageId)) && !why.includes(pilot.why) ? why+'。'+pilot.why : why,
      accept,
      sources,
      composition:pilot?.composition || ((L.serviceColumns===3 && el.closest('.service-content')) || (L.spread && el.closest('.car-content'))?'spread':undefined),
      implementation: id.startsWith('business.') || el.closest('.rx-route,.rx-sheet')
        ? 'integration.js · replica.js · business.js · business.css' : pilot?.composition || el.closest('.service-content,.car-content')
        ? 'layout-rules.js · fold-layout.css · '+(el.closest('.o-page')?'original.js':pilot?.composition?'journeys.js · owner-scenes.js':'adaptive.css · fold-stage.js')
        : el.closest('.cp-stage')
        ? 'journey-paths.js · district-layout.js · journeys.css · fold-layout.css'
        : el.closest('.o-page')
        ? 'original.js · original.css · journeys.js · fold-layout.css'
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
      pane,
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
      rowActive: sameRow.flatMap((area,i)=>Math.min(rect.right,area.right)-Math.max(rect.left,area.left)>.5*scale ? [i+1] : []),
      strip:clipRow ? {total:sameRow.length,fullyVisible:full.length,partial:onScreen.length-full.length,
        viewport:round(clipRow.width/scale),offset:round(grid.scrollLeft)} : undefined,
      rowGaps: sameRow.slice(1).map((b, i) => Math.max(0,round((b.left - sameRow[i].right) / scale))),
      nativeSuggestion:
        isTarget && !id.startsWith('business.') && el.matches('button') && !['tab', 'rail', 'channel', 'menu', 'search'].includes(role)
          ? 'Button'
          : nativeSuggestion,
      hit: isTarget
        ? (Math.min(width, height) + 0.1 < sys.hit ? '需复核' : '达标') + ' · 目标 ≥ ' + sys.hit + unit
        : null,
    };
    return { data, rect, base, sameRow:sameRow.length>1?onScreen:[], grid, role };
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
    if(!el) {
      $('imageOverlap').hidden=true;
      for (const col of $('columns').children) col.removeAttribute('data-covered');
    }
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
    if (markerDirty) {
      markerDirty=false;
      const label=$('gesturePreview');
      if (label) label.textContent=gesturePreview().description;
    }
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
        (a.measurement ? '\n' + HimaArt.summary(a.measurement)+
          (a.measurement.viewport?.occlusion?'。红色斜线标出相交范围，按外接矩形估算。':'') : '');
    }
    const edge = d.pageColumns;
    Array.from($('columns').children).forEach((col,i)=>col.toggleAttribute('data-covered',edge.includes(i+1)));
    const compact = (a) =>
      new Set(a).size === 1 ? a.length + ' × ' + a[0] : a.slice(0, 6).join(' / ') + (a.length > 6 ? ' …' : '');
    const diagram=$('measuredPanes');
    diagram.hidden=!d.pane;
    if(d.pane) {
      const {columns,active}=d.pane;
      diagram.style.gridTemplateColumns=columns.map(n=>n+'fr').join(' ');
      diagram.setAttribute('aria-label','所在分栏 '+active.join('、')+'，各栏宽 '+columns.join('、')+' '+d.unit);
      diagram.replaceChildren(...columns.map((w,i)=>{
        const part=document.createElement('span');
        part.dataset.active=active.includes(i+1);
        part.textContent=String(w);
        part.title='第 '+(i+1)+' 栏 · '+w+' '+d.unit;
        return part;
      }));
    }
    $('geometry').innerHTML =
      pair('实测宽 × 高', d.width + ' × ' + d.height + ' ' + d.unit) +
      (d.pane ? pair('所在分栏',d.pane.active.join(' + ')+' / '+d.pane.columns.length+' 栏 · '+d.pane.width+' '+d.unit)+
        pair('栏间距',[...new Set(d.pane.gaps)].join(' / ')+' '+d.unit) : '') +
      (d.parentColumns.length>1 && d.pane?.columns.join()!==d.parentColumns.map(round).join() ? pair('父级网格', compact(d.parentColumns.map(round))) : '') +
      pair(
        '覆盖基准列',
        edge.length ? '第 ' + edge[0] + (edge.length > 1 ? '–' + edge.at(-1) : '') + ' 列 · 每列 '+round(L.column)+' '+d.unit : '列外',
      ) +
      (d.rowWidths.length > 1 ? pair('局部格宽', compact(d.rowWidths) + ' ' + d.unit) : '') +
      (d.strip ? pair('横滑 · 完整可见', d.strip.fullyVisible+' / '+d.strip.total+(d.strip.partial?'，另露出 '+d.strip.partial+' 项':'')) : '') +
      (d.rowGaps.length ? pair('格间距', [...new Set(d.rowGaps)].join(' / ')+' '+d.unit) : '') +
      (d.hit ? pair('热区尺寸', d.hit) : '');
    // Keep the numerals off the artwork and captions. The tinted row inside
    // the canvas and the numbered diagram in the panel have the same order.
    const local=$('rowDiagram');
    const duplicate=d.pane && d.pane.columns.join()===d.rowWidths.join() && d.pane.gaps.join()===d.rowGaps.join();
    local.hidden=d.rowWidths.length<2 || d.rowWidths.length>6 || !!duplicate;
    if(!local.hidden) {
      local.setAttribute('aria-label','行内格宽 '+d.rowWidths.join('、')+' '+d.unit+'。所选第 '+d.rowActive.join('、')+' 格');
      local.style.gridTemplateColumns=d.rowWidths.map(w=>'minmax(0,'+Math.max(w,.1)+'fr)').join(' ');
      local.replaceChildren(...d.rowWidths.map((w,i)=>{
        const part=document.createElement('span');
        part.dataset.active=String(d.rowActive.includes(i+1));
        part.textContent=String(w);
        part.title='第 '+(i+1)+' 格 · '+w+' '+d.unit;
        return part;
      }));
      for(const part of local.children) if(part.scrollWidth>part.clientWidth+1)part.textContent='';
    }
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
    // The selected component may include a caption or padding. Anchor the
    // overlap to the actual image, never to the component's outer outline.
    const blocked=$('imageOverlap'), hit=d.artwork?.measurement?.viewport?.occlusion;
    const img=hit && HimaArt.imageFor(selection,HimaArt.forElement(selection));
    blocked.hidden=!img;
    if(img) {
      const b=img.getBoundingClientRect(), [left,top,w,h]=hit;
      blocked.style.cssText='left:'+(b.left-base.left+b.width*left/100)+'px;top:'+
        (b.top-base.top+b.height*top/100)+'px;width:'+b.width*w/100+'px;height:'+b.height*h/100+'px';
    }
    const badge = $('badge');
    badge.textContent = d.width + ' × ' + d.height + ' ' + d.unit;
    // Never stamp dimensions over the module above, particularly a store
    // heading, price or the last row of another card. Use the stage toolbar.
    badge.toggleAttribute('data-pinned',pinned);
    badge.title = d.module + ' · ' + badge.textContent;
    const bounds = grid?.getBoundingClientRect();
    $('tracks').replaceChildren(
      ...sameRow.map((b) => {
        const i = document.createElement('i'),
          left = Math.max(b.left, bounds.left);
        i.toggleAttribute('data-active', Math.min(rect.right,b.right)-Math.max(rect.left,b.left)>.5*scale);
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
        gesturePreview: gesturePreview(),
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
    packFeed, applyGeometry, wholeView, readingSurface,
    refresh,
    explain,
    syncURL,
    fit,
    selectProfile,
    shareURL,
    notice,
    cfg,
    resetSelection: () => choose(null),
    selectedElement: () => selection,
    // The same visible element must exist at both stops. Never compare a
    // different card that merely shares a selector or happens to be next.
    foldSelection() {
      if(!cfg.inspect || !pinned || !selection?.offsetWidth || !selection.offsetHeight)return;
      const {data}=measure(selection);
      // Count tracks in the selected group, not the application's baseline
      // grid. A single final item can span the entire row of a 4-column grid.
      const group=selection.closest('.service-content .service-grid,.car-content .settings-list,.mine-content .shortcuts,.mine-content .stats,.mine-content .settings-list:last-child,.mine-content .pane');
      const columns=group ? gridWidths(getComputedStyle(group)).length || 1 : null;
      return {element:selection,name:data.module.split(' · ')[0],w:data.width,h:data.height,columns};
    },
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
  // During a desktop → mobile resize WebKit can report the old desktop
  // tracks at the new viewport width before applying the mobile grid. Never
  // write the scaled phone size back from within that observer delivery.
  function requestFit() {
    if(fitFrame)return;
    fitFrame=requestAnimationFrame(()=>{
      fitFrame=0;
      // A zero-width canvas can still have the horizontal padding of
      // #space. Preserve the last scale until the grid has a content box.
      if(!L || !$('canvas').clientWidth || space.clientWidth<=(focused()?16:38) || space.clientHeight<=20)return;
      if(space.clientWidth!==fittedWidth || space.clientHeight!==fittedHeight)fit();
    });
  }
  window.addEventListener('resize',()=>{
    // Re-evaluate the host grid in this resize task, before fitting against
    // its next content box. Only the host is capped, never the device viewport.
    $('canvas').style.maxWidth=window.innerWidth+'px';
    requestFit();
  });
  new ResizeObserver(requestFit).observe(space);
  new MutationObserver(explain).observe($('pageTitle'), { childList: true });
  new MutationObserver(explain).observe(screen, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-expanded', 'hidden', 'aria-pressed', 'aria-current', 'data-edge-card'],
  });
})();
