// The workbench observes existing journeys. No business requests or native capabilities.
window.HimaBench = (() => {
  const $ = (id) => document.getElementById(id);
  const trio = ['harmony', 'ios', 'android'];
  const pilots = ['showroom', 'stationMap', 'contact'];
  // 2026-12-15 browser runs. Record exactly the fixtures covered by the posture matrix.
  const matrixFixtures = { showroom: 'm8', stationMap: 'pin1', contact: 'draft' };
  const grade = (pageId, stateId) =>
    Object.fromEntries(
      trio.map((os) => [
        os,
        {
          adaptation: '项目建议',
          web: matrixFixtures[pageId] === stateId ? '2026-12-15 · Chromium / WebKit 窗口矩阵通过' : '未逐端验收',
          native: '未验',
        },
      ]),
    );
  const domains = {
    discover: 'topic messages arrow noticeDetail post ota announcements events event joined invites city',
    select: 'offers ads choose mall mallDetail',
    car: 'status tires alerts report reportMonth stats statsMonth months weeks version air seat battery sentry key wear permission vehicles auth manage controls parts adsInfo manual trunk window location parkingRemote valet sceneConsent cooler prepare planCar',
    mine: 'orders serviceOrders repairOrders settings security privacy services feedback help points rules about appointments reports purchase timeline oldHistory noHistory after etc swap',
    service:
      'booking date contact stores rescue home install drive models brands guide finance estimate insurance nearby s9t scan stationMap destination sorting filters nearStation station stationDC plugs tariff rateOnly parking sitePhoto parkingSteps charging paymentSetup discount invoices invoiceHistory chargeAlerts payments paymentDates chargeGuide chargeOrders bill billSummary software occupancy travel travelArea guideArticle showroom legacy edition m8Detail series compare config price',
  };
  const paths = {
    showroom: '服务 → 智选购车',
    stationMap: '服务 → 最优站点',
    booking: '服务 → 预约服务',
    date: '服务 → 预约服务 → 下一步',
    contact: '服务 → 预约服务 → 选择日期与时段 → 下一步',
    edition: '智选购车 → 问界 → M8 → 立即定购',
    config: '问界 M8 → 新 M8 → 立即定购',
    price: '新 M8 选配 → 预计总价',
    series: '智选购车 → 车型配置表',
    compare: '车型配置表 → 智界 RX',
    arrow: '发现 → 动态箭头寻车',
    noticeDetail: '发现 → 官方公告 → 积分到期提醒',
    announcements: '发现 → 官方公告',
    post: '广场 → 我和智界三周年的故事 → 帖子',
    station: '充电地图 → 万科城站',
    nearStation: '充电地图 → 金园站',
    charging: '服务 → 我的充电',
    orders: '我的 → 我的订单',
    drive: '服务 → 预约试驾',
  };
  const variants = {
    showroom: [
      ['v8', '享界 V8', 'E1900–1903'],
      ['m7', '问界 M7', 'E1968'],
      ['m8', '问界 M8', 'E1970'],
      ['m9', '问界 M9 · 历史素材', '142 / 143'],
    ],
    stationMap: [
      ['map', '附近推荐', 'E602'],
      ['list', '列表展开', 'E219'],
      ['pin0', '金园站', 'E602'],
      ['pin1', '万科城站', 'E602'],
      ['pin0-list', '金园站 · 列表', 'E219'],
      ['pin1-list', '万科城站 · 列表', 'E219'],
    ],
    booking: [
      ['default', '保养', 'E1409'],
      ['electrical', '机电', 'E1410'],
      ['body', '钣喷', 'E1411'],
      ['beauty', '美容', 'E1412'],
    ],
    date: [
      ['default', '15 日 · 待选', 'E1418'],
      ['15-slot', '15 日 · 已选', 'E1419'],
      ['16', '16 日 · 待选', 'E1500'],
      ['16-slot', '16 日 · 已选', 'E1502'],
    ],
    contact: [
      ['empty', '空表单', 'E1504'],
      ['draft', '本地示例草稿', 'E1504'],
    ],
    noticeDetail: [
      ['default', '积分到期提醒', 'E1723'],
      ['comments', '公告评论', 'E1726'],
    ],
  };
  const ledger = [];
  let selected,
    view,
    locked = false,
    original = false,
    navBusy = false,
    ready = false,
    renderKey,
    selectionAtLock,
    observing;
  const titles = { showroom: '智选购车', stationMap: '充电地图', contact: '预约表单' };
  const key = (r) => r.pageId + '/' + r.stateId;
  function add(pageId, stateId, title, domain, stateLabel, ref, method, entry, missing = []) {
    const gaps = [...missing];
    if (!ref) gaps.push('缺截图');
    if (!entry) gaps.push('缺流程');
    if (!pilots.includes(pageId) || !ref || missing.length) gaps.push('缺状态');
    const historical = ref?.startsWith('142') || Number(ref?.match(/^E(\d+)/)?.[1]) < 1365;
    ledger.push({
      pageId,
      stateId,
      title,
      domain,
      business: names[domain] || '待归类',
      stateLabel,
      entry: entry || '待验证',
      version: !ref ? '待核' : historical ? '历史截图 · 版本待核' : '3.0.4.260 样本库 / 页面版本待核',
      role: ['service', 'car'].includes(domain) ? '车主场景 · 权限待核' : '角色待验证',
      evidenceId: ref || null,
      observation: ref ? (gaps.includes('缺截图') ? '相关截图，缺当前态' : '截图观察') : '无对应截图',
      replica: method,
      platforms: grade(pageId, stateId),
      gaps: [...new Set(gaps)],
    });
  }
  function build() {
    for (const id of Object.keys(names)) {
      const tabs = channels[id] || ['首页'];
      const refs = {
        discover: ['E1711', null, 'E1733 / E1754'],
        select: ['E1765'],
        car: ['E1386 / E1396'],
        service: ['E1404'],
        mine: ['E5'],
      };
      tabs.forEach((label, index) =>
        add(id, String(index), names[id], id, label, refs[id]?.[index], '一级网页复刻', '一级导航 → ' + names[id]),
      );
    }
    for (const [id, item] of Object.entries(Journeys.catalog)) {
      const domain = Object.keys(domains).find((k) => domains[k].split(' ').includes(id));
      const title = titles[id] || Journeys.labelsById[id] || item.title;
      const ref = typeof item.ref === 'function' ? item.ref(Journeys.defaults(id)) : item.ref;
      const evidence =
        id === 'arrow' ? 'DET-01_01_article' : id === 'legacy' ? '142 / 143' : ref ? 'E' + ref : null;
      for (const [stateId, label, ev] of variants[id] || [['default', '默认', evidence]]) {
        const gap =
          (id === 'stationMap' && stateId.includes('pin')) || stateId === 'draft' || stateId === 'm9'
            ? ['缺截图']
            : id === 'contact'
              ? ['缺状态']
              : [];
        const method =
          {
            showroom: 'DOM 操作与车型海报切片',
            stationMap: '离线示意地图与站点列表',
            contact: '前端表单与本地草稿',
          }[id] || '网页复刻 · 局部待核';
        if (stateId === 'm9') gap.push('缺流程');
        add(id, stateId, title, domain, label, ev, method, stateId === 'm9' ? null : paths[id], gap);
      }
    }
  }
  const find = (id, variant) =>
    ledger.find((r) => r.pageId === id && r.stateId === variant) || ledger.find((r) => r.pageId === id);
  function current(route) {
    const id = route?.dataset.journey,
      d = route?.journeyState;
    if (!route && !layer) return find(state.main, String(state.channel[state.main] || 0));
    if (!id) return null;
    const variant =
      id === 'booking'
        ? variants.booking[d.kind][0]
        : id === 'date'
          ? d.slot
            ? d.day + '-slot'
            : d.day === 16
              ? '16'
              : 'default'
          : id === 'showroom'
            ? variants.showroom[d.show][0]
            : id === 'stationMap'
              ? d.pin == null
                ? d.expanded
                  ? 'list'
                  : 'map'
                : 'pin' + d.pin + (d.expanded ? '-list' : '')
              : id === 'contact'
                ? d.form?.some(Boolean)
                  ? 'draft'
                  : 'empty'
                : id === 'noticeDetail' && route.dataset.comments
                  ? 'comments'
                  : 'default';
    return find(id, variant);
  }
  function tree() {
    const root = $('pageTree'),
      q = $('pageQuery').value.toLowerCase().trim();
    const matches = ledger.filter((r) =>
      [r.title, r.pageId, r.stateId, r.stateLabel, r.business, r.evidenceId, r.entry, ...r.gaps]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
    const el = (tag, txt) => {
      const e = document.createElement(tag);
      e.textContent = txt;
      return e;
    };
    root.replaceChildren();
    function row(r, target, pin = false) {
      const btn = el('button', pin ? r.title : r.title + (r.stateLabel === '默认' ? '' : ' · ' + r.stateLabel));
      btn.dataset.record = key(r);
      btn.title = r.entry + ' / ' + (r.evidenceId || '缺截图');
      btn.onclick = () => navigate(r.pageId, r.stateId);
      btn.setAttribute(
        'aria-current',
        String(!!selected && (pin ? r.pageId === selected.pageId : key(r) === key(selected))),
      );
      target.append(btn);
    }
    if (!q) {
      const group = el('div', '');
      group.className = 'samples';
      pilots.forEach((id) => row(find(id), group, true));
      root.append(group);
    }
    for (const [domain, label] of Object.entries({ ...names, unknown: '待归类' })) {
      const items = matches.filter((r) => (r.domain || 'unknown') === domain);
      if (!items.length) continue;
      const folder = el('details', '');
      folder.open = !!q;
      folder.append(el('summary', label + '　' + items.length));
      items.forEach((r) => row(r, folder));
      root.append(folder);
    }
    if (!matches.length) root.append(el('p', '没有匹配的页面或证据'));
    $('ledgerCount').textContent = matches.length + ' / ' + ledger.length + ' 个状态 · 原生待验';
  }
  function setURL(r, route) {
    const u = new URL(location.href),
      s = u.searchParams;
    for (const k of ['sample', 'stateId', 'filters', 'sort', 'day', 'slot', 'kind']) s.delete(k);
    const d = route?.journeyState;
    if (r && d) {
      s.set('page', r.domain || state.main);
      s.set('sample', r.stateId === 'comments' ? 'comments' : r.pageId);
      s.set('stateId', r.stateId);
      if (r.pageId === 'stationMap') {
        if (d.tags?.length) s.set('filters', d.tags.join(','));
        if (d.sort) s.set('sort', d.sort);
      }
      if (['booking', 'date', 'contact'].includes(r.pageId) && d.kind) s.set('kind', d.kind);
      if (['date', 'contact'].includes(r.pageId)) {
        s.set('day', d.day);
        if (d.slot) s.set('slot', d.slot);
      }
    } else if (route?.dataset.scene) s.set('scene', route.dataset.scene);
    if (!route?.dataset.scene) s.delete('scene');
    if (locked) s.set('compare', original ? 'original' : 'target');
    else s.delete('compare');
    if (u.href !== location.href) history.replaceState(history.state, '', u);
    const base = new URL('./index.html', u);
    for (const k of ['page', 'channel', 'sample', 'stateId']) if (s.has(k)) base.searchParams.set(k, s.get(k));
    $('referenceLink').href = base.href;
  }
  const sampleDraft = ['示例车主', '13000000000', '检查充电接口'];
  function activate(r, initial) {
    if (!r) return;
    if (r.domain) switchMain(r.domain);
    if (names[r.pageId]) {
      pages.get(r.pageId)?.setChannel?.(Number(r.stateId));
      return;
    }
    const id = r.pageId,
      d = Journeys.defaults(id);
    if (id === 'showroom') d.show = variants.showroom.findIndex((v) => v[0] === r.stateId);
    if (id === 'stationMap' && initial) {
      d.tags = (params.get('filters') || '')
        .split(',')
        .filter((s) =>
          [
            '直流快充',
            '华为超充',
            '即插即充',
            '积分充电',
            '停车优惠',
            '交流慢充',
            '常用站点',
            '优惠活动',
            '优选',
            '车友充过',
            '室内',
            '雨棚',
          ].includes(s),
        );
      d.sort = [1, 2].includes(+params.get('sort')) ? +params.get('sort') : 0;
    }
    if (id === 'booking') d.kind = variants.booking.findIndex((v) => v[0] === r.stateId);
    if (['contact', 'date'].includes(id)) {
      if (initial && [1, 2, 3].includes(+params.get('kind'))) d.kind = +params.get('kind');
      d.day = (initial && params.get('day') === '16') || r.stateId.startsWith('16') ? 16 : 15;
      const slots = d.day === 15 ? [33, 34] : [29, 30, 31, 32];
      d.slot =
        initial && slots.includes(+params.get('slot'))
          ? +params.get('slot')
          : id === 'contact' || r.stateId.endsWith('-slot')
            ? slots[0]
            : 0;
      if (id === 'contact' && r.stateId === 'draft')
        d.form = (initial && history.state?.himaDraft) || sampleDraft.slice();
    }
    if (id === 'date' || id === 'contact') Journeys.open('booking', d);
    if (id === 'contact') Journeys.open('date', d);
    const node = Journeys.open(id, d);

    if (id === 'stationMap') {
      const pin = r.stateId.match(/^pin([01])/);
      if (pin) node.querySelector('[data-go="locate:' + pin[1] + '"]').click();
      if (r.stateId.endsWith('list')) node.querySelector('.cp-grab').click();
    }
    if (r.stateId === 'comments') {
      node.dataset.comments = 'true';
      Promise.all([...node.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() =>
        node.querySelector('[data-comments]')?.click(),
      );
    }
  }
  function navigate(id, variant) {
    if (navBusy) return;
    unlock();
    BenchHost.resetSelection();
    const r = find(id, variant);
    if (!r) return;
    if (layer) closeLayer();
    navBusy = true;
    HimaRoutes.reset(() => {
      navBusy = false;
      activate(r, false);
      BenchHost.refresh();
    });
  }
  function download(file, data) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], {
        type: typeof data === 'string' ? 'text/markdown;charset=utf-8' : 'application/json',
      }),
    );
    a.download = file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const base = $('baseline'),
    root = base.attachShadow({ mode: 'closed' });
  root.innerHTML =
    ['reference', 'os7-routes', 'journeys', 'original']
      .map((file) => '<link rel="stylesheet" href="./' + file + '.css">')
      .join('') +
    '<style>:host{--blue:#0a59f7;--canvas:#f4f6f7;font-family:"PingFang SC",system-ui,sans-serif;color:#131616}.screen{background:white}*{animation:none!important;transition:none!important}</style><div id="screen" class="screen has-route"></div>';
  function scaleBase() {
    const space = $('space'),
      z = Math.max(0.05, Math.min(1.1, (space.clientWidth - 38) / 392, (space.clientHeight - 20) / 827));
    base.style.width = 392 * z + 'px';
    base.style.height = 827 * z + 'px';
    root.querySelector('#screen').style.transform = 'scale(' + z + ')';
  }
  function toggleOriginal(on) {
    original = on;
    base.hidden = !locked;
    base.style.visibility = on ? 'visible' : 'hidden';
    $('windowBox').classList.toggle('underlay', on);
    $('targetView').setAttribute('aria-pressed', String(!on));
    $('rawView').setAttribute('aria-pressed', String(on));
    $('inspect').disabled = on;
    if (on) {
      scaleBase();
      BenchHost.resetSelection();
    }
  }
  function unlock() {
    locked = false;
    selectionAtLock = null;
    toggleOriginal(false);
    $('lockState').setAttribute('aria-pressed', 'false');
    $('lockState').textContent = '锁定对照';
    $('frame').classList.remove('comparing');
    root.querySelector('#screen').replaceChildren();
  }
  function lock() {
    if (!selected || !pilots.includes(selected.pageId)) return;
    const route = screen.querySelector('.journey:not([hidden])'),
      copy = route.cloneNode(true);
    copy.classList.remove('o-down', 'j-resumed');
    copy.querySelectorAll('.j-message').forEach((n) => n.remove());
    const reference = root.querySelector('#screen');
    copy.inert = true;
    reference.replaceChildren(copy);
    const fields = route.querySelectorAll('input,textarea');
    copy.querySelectorAll('input,textarea').forEach((e, i) => (e.value = fields[i].value));
    locked = true;
    toggleOriginal(false);
    selectionAtLock = key(selected);
    $('lockState').setAttribute('aria-pressed', 'true');
    $('lockState').textContent = '解锁对照';
    $('frame').classList.add('comparing');
    scaleBase();
    for (const selector of ['.j-flow', '.cp-list', '.cp-results', '.cp-chips']) {
      const src = route.querySelector(selector),
        dest = copy.querySelector(selector);
      if (!src || !dest) continue;
      const fraction = src.scrollTop / Math.max(1, src.scrollHeight - src.clientHeight);
      dest.scrollTop = fraction * Math.max(0, dest.scrollHeight - dest.clientHeight);
      dest.scrollLeft = src.scrollLeft;
    }
  }
  function setText(id, v) {
    if ($(id).textContent !== v) $(id).textContent = v;
  }
  function fit(L, scale) {
    const {
      appWindow: w,
      activePane: p,
      foldFeatures: [f],
    } = L;
    const box = $('windowBox');
    box.style.width = w.width * scale + 'px';
    box.style.height = w.height * scale + 'px';
    for (const id of ['unused', 'hinge']) $(id).hidden = !f;
    if (f) {
      const book = f.type === 'book';
      $('unused').style.cssText =
        'inset:' +
        (book ? '0 0 0 ' + (p.width + f.width) * scale + 'px' : (p.height + f.height) * scale + 'px 0 0 0');
      setText('unused', book ? '右区未模拟' : '下区未模拟');
      $('hinge').style.cssText =
        'top:' +
        f.y * scale +
        'px;left:' +
        f.x * scale +
        'px;width:' +
        f.width * scale +
        'px;height:' +
        f.height * scale +
        'px';
      $('hinge').title = '模拟折痕遮挡 · ' + HimaLayout.limits.pane.hinge + L.unit;
    }
    if (locked) scaleBase();
    if (view?.keyboard) $('keyboard').style.height = view.keyboard.height * scale + 'px';
  }
  function ensureFocus() {
    const field = screen.querySelector('[data-journey=contact]:not([hidden]) :is(input,textarea):focus');
    if (!field) return;
    const sc = field.closest('.j-flow'),
      r = field.getBoundingClientRect(),
      v = sc.getBoundingClientRect();
    const z = v.width / sc.clientWidth;
    if (r.bottom > v.bottom - 4) sc.scrollTop += (r.bottom - v.bottom + 5) / z;
    if (r.top < v.top + 4) sc.scrollTop -= (v.top - r.top + 5) / z;
  }
  function keyboard(L, cfg, id) {
    const enabled = id === 'contact' && cfg.ime;
    $('imeRow').hidden = id !== 'contact';
    const height = enabled
      ? Math.min(
          HimaLayout.limits.contact.keyboard,
          Math.max(0, L.paneH - L.top - L.titleHeight - HimaLayout.limits.contact.reserve),
        )
      : 0;
    const occlusion = Math.max(L.bottom, height);
    $('keyboard').hidden = !height;
    $('keyboard').style.height = height * parseFloat($('phone').style.getPropertyValue('--fit')) + 'px';
    $('frame').style.setProperty('--ime', height + 'px');
    $('frame').style.setProperty('--avoid', occlusion + 'px');
    $('frame').dataset.large = cfg.bigText;
    if (id === 'contact') requestAnimationFrame(ensureFocus);
    return { height, occlusion, source: '键盘模拟，短窗限高' };
  }
  function explain(route, L, cfg, registry) {
    const rec = current(route),
      id = rec?.pageId,
      contact = id === 'contact',
      flow = route?.querySelector('.j-flow');
    const isPilot = pilots.includes(id);
    selected = rec;
    if (locked && selectionAtLock !== key(rec || {})) unlock();
    if (observing !== route) {
      observing = route;
      if (contact && route.journeyState.form)
        history.replaceState({ ...history.state, himaDraft: route.journeyState.form }, '', location.href);
      if (!contact && cfg.ime) {
        $('ime').checked = cfg.ime = false;
      }
    }
    const ime = keyboard(L, cfg, id);
    const layout = flow && HimaLayout.component(id, flow.clientWidth, flow.clientHeight);
    const title = rec?.title || route?.getAttribute('aria-label') || '分类';
    const nav = route?.classList.contains('j-sheet')
      ? '弹层 · 关闭返回'
      : id === 'legacy'
        ? '旧版购车页签'
        : route || layer
          ? '详情 · 返回上层'
          : L.navLabel;
    const domain = rec?.domain || state.main;
    const navSummary = contact
      ? '先收键盘，返回保留本次预约草稿。'
      : id === 'stationMap'
        ? '返回来源页，站点列表和地图在同页联动。'
        : id === 'showroom'
          ? '试驾与定购为业务操作，详情隐藏一级页签。'
          : '叠层关闭后恢复上一级页面。';
    if (route || layer) {
      setText('navLabel', nav);
      setText('navNote', navSummary);
      $('navDoc').href = HimaDelivery.platforms[cfg.os].navigation;
    } else {
      setText('navLabel', L.navLabel);
      setText('navNote', $('navNote').dataset.home || '');
      $('navDoc').href = L.navSource;
    }
    const deviceState = layout?.result || $('gridFormula').textContent;
    if (layout) {
      setText(
        'gridFormula',
        layout.condition + '。实测 ' + flow.clientWidth + ' × ' + flow.clientHeight + ' ' + L.unit + '。',
      );
      setText('rule', layout.result + '。' + layout.why + '。');
    }
    if (rec && route) setText('stageView', title);
    if (!cfg.inspect && !original) setText('stageNote', '交互预览 · ' + title + ' / ' + nav);
    if (original) {
      setText('modelTitle', '原版参考画布 · 392 × 827');
      setText('stageNote', '原版静态对照 · 右侧为目标适配规则');
      setText('zoom', Math.round((base.offsetWidth / 392) * 100) + '%');
    }
    if (id === 'showroom') flow.onscroll?.();
    setText('crumb', (names[domain] || '待归类') + (title === names[domain] ? '' : ' / ' + title));
    setText('stateName', rec?.stateLabel || '独立模拟');
    for (const b of $('jump').children) b.setAttribute('aria-pressed', String(b.dataset.page === domain));
    $('lockState').disabled = $('rawView').disabled = !isPilot;
    const info = rec
      ? rec.platforms[cfg.os].web +
        '。' +
        rec.version +
        ' · ' +
        rec.role +
        '。' +
        (rec.entry || '') +
        '。' +
        rec.replica +
        '。' +
        (rec.gaps.join(' / ') || '已登记样板状态') +
        '。鸿蒙、iOS、Android 均为网页预览，原生未验。'
      : '仅作网页演示，未确认真机证据。';
    setText('ledgerInfo', info);
    const reason = layout?.why || $('rule').textContent;
    const comparison = layout
      ? {
          layout: layout.result,
          navigation: nav,
          retain: layout.retain,
          fallback: layout.fallback,
          why: reason,
          baseline: HimaLayout.component(id, 392, id === 'stationMap' ? 729 : 827).result,
        }
      : null;
    const evidenceAtRuntime = route?.dataset.evidence;
    view = {
      observedRoute: evidenceAtRuntime,
      record: rec || null,
      comparison,
      keyboard: ime,
      component: layout || null,
      nav,
      domain,
      locked,
      rendered: original ? '原版快照' : '目标适配',
      evidence: rec?.evidenceId || route?.dataset.evidence || '待验证',
    };
    const rows = layout
      ? [
          ['布局', deviceState],
          ['导航', nav],
          ['保留', layout.retain],
          ['回退', layout.fallback],
        ]
      : [
          ['页面', title],
          ['导航', nav],
        ];
    const evidence = rec?.evidenceId || route?.dataset.evidence || '截图待核';
    if (locked && layout) rows.unshift(['原版', comparison.baseline]);
    setText('pendingInfo', HimaDelivery.checks[cfg.os] + ' 当前仅模拟单个操作区，双区协同和原生材质未验证。');
    if (locked) markDiff(route);
    if (locked && layout)
      rows.push([
        '变化',
        view.changes.length
          ? view.changes.map((c) => c.name + ' ' + c.from[2] + '→' + c.to[2]).join('，') + '（宽）'
          : '检查区域的尺寸与位置相同',
      ]);
    const next = JSON.stringify([rows, evidence, locked, original, reason, cfg.bigText, ime.height]);
    if (renderKey !== next) {
      renderKey = next;
      const card = $('assessmentInfo');
      card.replaceChildren();
      const source = document.createElement('small');
      source.textContent = evidence + ' · ' + (rec?.evidenceId ? rec.observation : '待补证据');
      card.append(source);
      for (const [title, text] of rows) {
        const p = document.createElement('p'),
          b = document.createElement('b');
        b.textContent = title;
        p.append(b, document.createTextNode(text));
        if (locked && title === '布局' && text !== comparison?.baseline) p.className = 'changed';
        card.append(p);
      }
      if (layout) {
        const why = document.createElement('div');
        why.textContent =
          (locked ? '同态锁定 · ' : '项目策略 · ') + reason + (locked ? '。蓝框标出尺寸或位置变化的组件。' : '');
        card.append(why);
      }
    }
    for (const b of $('pageTree').querySelectorAll('[data-record]'))
      b.setAttribute(
        'aria-current',
        String(
          !!rec && (b.closest('.samples') ? b.dataset.record.split('/')[0] === id : b.dataset.record === key(rec)),
        ),
      );
    setURL(rec, route);
  }
  function markDiff(route) {
    const selectors = {
      '.o-hero': '海报',
      '.o-ctas': '操作区',
      '.o-details': '权益',
      '.cp-map': '地图',
      '.cp-list': '站点',
      '.j-card': '表单',
      '.j-foot': '底栏',
    };
    const changes = [];
    for (const [s, name] of Object.entries(selectors)) {
      const a = root.querySelector(s),
        b = route?.querySelector(s);
      if (!a || !b) continue;
      const box = (n) => [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight];
      const from = box(a),
        to = box(b),
        changed = from.some((v, i) => v !== to[i]);
      b.classList.toggle('is-diff', changed);
      a.style.outline = changed ? '2px solid #1578fb' : '';
      a.style.outlineOffset = '-2px';
      if (changed) changes.push({ selector: s, name, from, to });
    }
    view.changes = changes;
  }
  function snapshot() {
    return {
      ...view,
      ledgerVersion: 'r07 / DET-01',
      native: '三端均未验',
      supplementary: 'WAP / 微信小程序不计入原生验收',
    };
  }
  function start() {
    build();
    tree();
    ready = true;
    $('pageQuery').oninput = tree;
    $('ledgerSave').onclick = () => download('HIMA-pages.json', ledger);
    $('rawView').onclick = () => {
      if (!locked) lock();
      toggleOriginal(true);
      BenchHost.refresh();
    };
    $('targetView').onclick = () => {
      toggleOriginal(false);
      BenchHost.refresh();
    };
    $('lockState').onclick = () => {
      locked ? unlock() : lock();
      BenchHost.refresh();
    };
    for (const [id, wide] of [
      ['slim', false],
      ['broad', true],
    ])
      $(id).onclick = () => {
        const cfg = BenchHost.cfg;
        cfg.model = { harmony: ['pura70', 'xt'], ios: ['iphone', 'duo'], android: ['phone', 'fold7'] }[cfg.os][
          +wide
        ];
        cfg.pose = 0;
        BenchHost.selectProfile();
      };
    $('keyboard').onclick = () => {
      $('ime').checked = false;
      BenchHost.refresh();
    };
    screen.addEventListener('focusin', () => requestAnimationFrame(ensureFocus));
    // Avoid one History API write per keystroke on WebKit. Keep drafts out of share URLs.
    let draftTimer;
    function rememberDraft() {
      clearTimeout(draftTimer);
      const form = screen.querySelector('[data-journey=contact]:not([hidden])')?.journeyState.form;
      if (form) history.replaceState({ ...history.state, himaDraft: form }, '', location.href);
    }
    window.addEventListener('pagehide', rememberDraft);
    screen.addEventListener('change', (e) => {
      if (e.target.closest('[data-journey=contact]')) rememberDraft();
    });
    screen.addEventListener('input', (e) => {
      const contact = e.target.closest('[data-journey=contact]');
      if (!contact) return;
      clearTimeout(draftTimer);
      draftTimer = setTimeout(rememberDraft, 180);
      explain(contact, BenchHost.layout(), BenchHost.cfg, BenchHost.registry());
    });
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && BenchHost.cfg.ime) {
          e.preventDefault();
          e.stopImmediatePropagation();
          $('keyboard').click();
        }
      },
      true,
    );
    for (const type of ['click', 'keydown', 'beforeinput', 'pointerdown', 'touchstart', 'wheel'])
      screen.addEventListener(
        type,
        (e) => {
          if (locked) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        },
        { capture: true, passive: false },
      );
    screen.addEventListener(
      'click',
      (e) => {
        if (!locked && BenchHost.cfg.ime && e.target.closest('[data-route-back],[data-go="back"]')) {
          e.preventDefault();
          e.stopImmediatePropagation();
          $('keyboard').click();
        }
      },
      true,
    );
    const sample = params.get('sample'),
      r = find(
        sample === 'comments' ? 'noticeDetail' : sample,
        sample === 'comments' ? 'comments' : params.get('stateId'),
      );
    if (r && !HimaRoutes.active()) activate(r, true);
    BenchHost.refresh();
    if (pilots.includes(selected?.pageId) && ['original', 'target'].includes(params.get('compare'))) {
      lock();
      toggleOriginal(params.get('compare') === 'original');
      BenchHost.refresh();
    }
  }
  return {
    get ready() {
      return ready;
    },
    start,
    ledger,
    snapshot,
    fit,
    explain,
    navigate,
    download,
  };
})();
