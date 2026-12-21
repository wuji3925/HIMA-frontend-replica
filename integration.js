// Bind local transactions to the existing screenshot DOM. Only continuations without a
// captured destination (confirmation, payment etc.) use the supplementary route renderer.
function installWorkbenchActions(api) {
  const {
    data,
    persist,
    id,
    now,
    esc,
    button,
    row,
    card,
    mount,
    modal,
    on,
    confirm,
    closeSheet,
    needLogin,
    openBooking,
    openOrders,
    openCharging,
    product,
    checkout,
    controlError,
  } = api;
  const local = (fn) => {
    if (!needLogin(fn)) fn();
  };
  function reserve(d, page, service) {
    const maintenance = page === 'contact';
    const time = (n) => Math.floor(n / 2) + ':' + (n % 2 ? '30' : '00');
    const choice = {
      kind: maintenance ? '维保预约' : '预约试驾',
      model: maintenance ? d.v.model : d.model,
      store: maintenance ? d.store : d.driveStore,
      service: maintenance ? service : '',
      date: maintenance ? '2026-12-' + d.day : '待门店确认',
      time: maintenance ? time(d.slot) + '–' + time(d.slot + 1) : '待定',
    };
    const previous = data.bookings.find((x) => x.id === d.bookingId && x.status === 'confirmed');
    if (previous && Object.keys(choice).every((k) => previous[k] === choice[k])) return openBooking(previous.id);
    local(() =>
      confirm(
        '确认' + choice.kind,
        [
          choice.model,
          choice.service,
          choice.store,
          choice.date,
          choice.time,
          '仅保存本地演示记录，不向门店发送信息。',
        ]
          .filter(Boolean)
          .join(' · '),
        () => {
          const booking = { ...choice, id: id('booking'), status: 'confirmed', created: now() };
          d.bookingId = booking.id;
          data.bookings.unshift(booking);
          persist();
          openBooking(booking.id);
        },
      ),
    );
  }
  function charge(s) {
    if (data.activeCharge) return openCharging();
    const guns = s.ref === 610 ? ['01', '02', '03', '04'] : ['1194001', '1194002', '1194003', '1194004'];
    local(() =>
      modal(
        '选择充电枪',
        '<h3>' +
          esc(s.name) +
          '</h3><p class="rx-copy">¥' +
          s.price +
          '/度起 · 交流充电</p><p class="rx-muted">手动选枪模拟扫码。电量与费用仅作演示。</p><div class="rx-guns">' +
          guns.map((g) => '<button data-gun="' + g + '">' + g + '</button>').join('') +
          '</div>' +
          button('开始模拟充电', 'start'),
        (n) => {
          const start = n.querySelector('[data-do=start]');
          start.disabled = true;
          let gun;
          const choices = n.querySelectorAll('[data-gun]');
          for (const el of choices)
            el.onclick = () => {
              gun = el.dataset.gun;
              for (const b of choices) {
                b.setAttribute('aria-pressed', String(b === el));
                b.classList.toggle('selected', b === el);
              }
              start.disabled = false;
            };
          start.onclick = () => {
            if (!gun || data.activeCharge) return;
            data.activeCharge = {
              id: id('charge'),
              station: String(s.ref),
              name: s.name,
              gun,
              kwh: 0,
              rate: Number(s.price),
              power: 7,
              started: now(),
            };
            persist();
            closeSheet();
            openCharging();
          };
        },
      ),
    );
  }
  function purchase(item, quantity = 1) {
    const p = product(item.id === 'charging-gun' ? 'gun' : item.id);
    if (!p) return showToast('尚未采集该商品的结算信息');
    local(() => checkout(p, item.sku || p.skus[0], p.digital ? 1 : quantity));
  }
  function control(v, action, run, notify = showToast) {
    const msg = controlError();
    if (msg) {
      if (!data.logged) return api.openLogin();
      return confirm(msg, '当前条件不允许执行。前往本地体验状态调整车辆条件？', api.openDemo);
    }
    confirm(action, '仅调整 ' + v.model + ' 的本地模拟状态，不会下发指令。', () => {
      if (controlError()) return notify(controlError());
      run();
      persist();
    });
  }
  const vehicle = (v) =>
    ((data.vehicles ??= {})[v.model] ??= { hvac: false, temp: v.temp, locked: true, sentry: false });
  function localRows(node, key, items, render, open) {
    const body = node.querySelector('.j-body');
    if (!body) return;
    body.querySelector('[data-records]')?.remove();
    if (!items.length) return;
    const list = document.createElement('div');
    list.dataset.records = key;
    list.className = 'j-card';
    for (const x of items) {
      const b = document.createElement('button');
      b.className = 'j-row';
      b.textContent = render(x);
      b.onclick = () => open(x);
      list.append(b);
    }
    body.prepend(list);
  }
  function records(node, key) {
    if (['appointments', 'repairOrders', 'serviceOrders'].includes(key)) {
      const bookings = data.bookings.filter((b) =>
        key === 'appointments' ? b.kind === '预约试驾' : b.kind !== '预约试驾',
      );
      localRows(
        node,
        key,
        bookings,
        (b) =>
          b.model +
          ' · ' +
          (b.service || b.kind) +
          ' · ' +
          b.date +
          ' ' +
          b.time +
          ' · ' +
          (b.status === 'confirmed' ? '已预约' : '已取消'),
        (b) => openBooking(b.id),
      );
    }
    if (key === 'chargeOrders')
      localRows(
        node,
        key,
        data.charges,
        (c) => c.name + ' · ' + c.gun + '号枪 · ' + c.kwh + '度 / ¥' + c.total,
        (c) => {
          mount(
            'local-bill',
            '充电订单详情',
            card(
              '<h2>' +
                esc(c.name) +
                '</h2>' +
                [
                  ['充电枪', c.gun],
                  ['开始', c.started],
                  ['结束', c.ended],
                  ['充电量', c.kwh + ' kWh'],
                  ['费用', '¥' + Number(c.total).toFixed(2)],
                ]
                  .map(([k, v]) => row(k, '', v))
                  .join(''),
            ) + '<p class="rx-muted">本地计时记录，未产生真实费用。</p>',
          );
        },
      );
    if (key === 'prepare')
      localRows(
        node,
        key,
        vehicle(node.journeyState.v).plans || [],
        (p) => p.time + ' · ' + p.name + ' · ' + p.items.join('、'),
        (p) =>
          confirm('删除本地备车计划', p.name, () => {
            const car = vehicle(node.journeyState.v);
            car.plans = car.plans.filter((x) => x !== p);
            persist();
            records(node, key);
          }),
      );
    if (key === 'events')
      localRows(
        node,
        key,
        data.events,
        (title) => title + ' · 已报名',
        () => Journeys.open('event'),
      );
    if (key === 'purchase')
      localRows(
        node,
        key,
        data.configurations || [],
        (x) => x.name + ' · ' + x.total,
        (x) => {
          const d = Journeys.defaults('config');
          Journeys.open('config', Object.assign(d, { color: x.color, wheel: x.wheel, show: 2 }));
        },
      );
    if (key === 'mall')
      localRows(
        node,
        key,
        data.orders,
        (o) => product(o.product)?.title + ' × ' + o.qty + ' · 查看订单',
        (o) => api.openOrder(o.id),
      );
    if (key === 'messages')
      localRows(
        node,
        key,
        [...data.orders, ...data.bookings],
        (x) => x.created + ' · ' + (x.kind || '精选订单') + '通知',
        (x) => (x.kind ? openBooking(x.id) : api.openOrder(x.id)),
      );
    if (key === 'myPosts')
      localRows(
        node,
        key,
        data.drafts,
        (x) => x.title + ' · 草稿',
        () => api.openPersonalList('发布'),
      );
    if (key === 'feedbackLog')
      localRows(
        node,
        key,
        data.feedback || [],
        (x) => x.date + ' · ' + x.content,
        (x) => modal('反馈记录', '<p class="rx-copy">' + esc(x.content) + '</p>'),
      );
    if (key === 'favorites' || key === 'browsing')
      localRows(
        node,
        key,
        (key === 'favorites' ? data.favorites : data.history).filter((k) => ['arrow', 'noticeDetail', 'storage'].includes(k)),
        (k) => Journeys.catalog[k].title,
        (k) => Journeys.open(k),
      );
    if (node.querySelector('[data-records]')) node.querySelectorAll('.j-empty').forEach((e) => (e.hidden = true));
  }

  function publishComment(key, field) {
    const text = field.value.trim();
    if (!text) return showToast('请输入评论内容');
    local(() => {
      (data.comments[key] ??= []).unshift({ text, created: now(), author: data.nickname });
      field.value = '';
      field.closest('form').hidden = true;
      persist();
      const node = field.closest('.journey');
      node.querySelector('.replica-write').textContent = '写评论...';
      renderComments(node, key);
      node.querySelector('[data-local-comment]')?.scrollIntoView({ block: 'center' });
    });
  }
  function renderComments(node, key) {
    const target = node.querySelector('.o-comments h2');
    if (!target) return;
    node.querySelectorAll('[data-local-comment]').forEach((e) => e.remove());
    for (const c of [...(data.comments[key] || [])].reverse()) {
      const p = document.createElement('div');
      p.dataset.localComment = '';
      p.innerHTML =
        '<b>' + esc(c.author) + '</b><p>' + esc(c.text) + '</p><small>' + esc(c.created) + ' · 本地评论</small>';
      target.after(p);
    }
  }
  function reader(node, key) {
    if (!node.querySelector('.o-comments')) return;
    renderComments(node, key);
    data.history = [key, ...data.history.filter((x) => x !== key)].slice(0, 40);
    for (const [sel, field] of [
      ['data-save', 'favorites'],
      ['data-like', 'likes'],
      ['data-follow', 'follows'],
    ]) {
      const el = node.querySelector(field === 'follows' ? '[data-follow]' : '.o-footer [' + sel + ']');
      if (!el) continue;
      const toggle = el.onclick;
      if (data[field].includes(key)) toggle?.();
      el.onclick = () => {
        toggle?.();
        data[field] = data[field].includes(key) ? data[field].filter((x) => x !== key) : [key, ...data[field]];
        persist();
      };
    }
  }
  return { ...api, reserve, charge, purchase, control, vehicle, records, publishComment, reader };
}

window.HimaIntegration = (() => {
  let stations;
  const actions = () => HimaReplica.actions;
  const visible = () => screen.querySelector('.journey:not([hidden])');
  const operations = {
    booking: '车辆、维保类型与门店随下一步保留',
    date: '选择未满时段，返回可重选',
    contact: '校验联系人与手机后确认，本地记录可取消。联系方式不写入记录',
    drive: '车型、门店和输入随窗口保留，确认后可在预约试驾查看',
    stationMap: '地图与列表联动，所选站点带入充电流程',
    scan: '选枪模拟扫码，结束后可在充电订单查看',
    air: '按车辆保存温度与开关，离线或受限时阻止操作',
    sentry: '在线、储存卡及电量条件检查后模拟开启',
    prepare: '查看与删除当前车辆的本地备车计划',
    planCar: '选择时间与项目，车辆在线时确认保存，离线不保存',
    config: '配置保留车型、颜色与轮毂，下一步仅保存选车方案',
    purchase: '选车方案与历史订单分开，可重新查看配置',
    car: '使用当前车辆，离线时可调整本地体验条件',
    service: '从本页直接预约、选择门店或进入充电流程',
    storage: '正文与评论共用一个阅读位置，点赞、收藏和评论只在本地保存',
    arrow: '收藏与本地评论随文章保留',
    noticeDetail: '评论草稿保留在本页，发送仅写本地',
    orders: '本地记录与截图订单分开标识',
    chargeOrders: '可回查模拟充电量、枪号及费用',
  };
  function describe(route, rec) {
    const id = rec?.pageId || state.main;
    const sourcePage = visible()?.dataset.journey || state.main;
    const sheet = route?.querySelector('.rx-sheet');
    const policy = sheet?.querySelector('[data-gun]')
      ? '保留站点和选中枪号，确认后开始本地计时'
      : sheet
        ? '确认仅影响本地记录。取消后返回原页面并保留输入'
        : route?.dataset.route === 'booking'
          ? '本地预约详情，取消后同步来源列表'
          : route?.dataset.route === 'charging'
            ? '同一模拟充电会话持续计时，结束后可回查'
            : id === 'product'
              ? '保留商品、图库位置和规格数量，确认后进入本地结算'
              : operations[id] || '保留当前页面、已选项和返回层级';
    return { pageId: id, sourcePage, policy, scope: '浏览器模拟 · 原生与后台未验' };
  }
  function syncHome() {
    const page = pages.get('car');
    if (!page || !window.HimaReplica) return;
    const a = actions(),
      v = garage[0],
      c = a.vehicle(v);
    if (a.homeMode() !== 'Vehicle' || page.dataset.garageMode) a.syncGarageHome(page);
    const caption = page.querySelector('.car-caption')?.firstChild;
    if (caption)
      caption.textContent = caption.textContent.replace(
        /车辆(不)?在线/,
        a.data.car.online ? '车辆在线' : '车辆不在线',
      );
    const t = page.querySelector('.temperature strong');
    if (t) t.textContent = c.temp.toFixed(1);
    const power = page.querySelector('.climate button');
    if (power) power.setAttribute('aria-pressed', String(c.hvac));
    for (const el of page.querySelectorAll('.control-rail .control:not([data-edit-controls])')) {
      const name = el.getAttribute('aria-label');
      const pressed = name === '车锁' ? !c.locked : !!c[name];
      if (el.getAttribute('aria-pressed') !== String(pressed)) el.setAttribute('aria-pressed', String(pressed));
    }
  }
  function mount(node, d, id) {
    const a = actions();
    a.records(node, id);
    a.reader(node, id);
    if (id === 'air') {
      const c = a.vehicle(d.v);
      for (const b of node.querySelectorAll('[data-go=offline]')) {
        const label = b.textContent.trim();
        if (/^\d+\.\d$/.test(label)) {
          const val = c.temp + Number(label) - d.v.temp;
          b.textContent = val.toFixed(1);
          b.dataset.temp = val;
          const range = HimaRecoveredRules.temperatureRange(a.data.car);
          b.disabled = val * 10 < range.min || val * 10 > range.max;
        } else b.setAttribute('aria-pressed', String(label.includes('智能空调') ? c.hvac : !!c[label]));
      }
    }
    if (id === 'sentry' && a.vehicle(d.v).sentry) node.querySelector('.hs-start').textContent = '立即关闭';
    if (id === 'scan') {
      const s = stations[d.stationIndex];
      node.dataset.evidence = '扫码入口 · 扫码界面缺截图，选枪仅限本地模拟';
      const target = node.querySelector('.j-card');
      target.querySelector('h3').textContent = s ? s.name : '扫码充电';
      const action = target.querySelector('button');
      action.querySelector('span').textContent = a.data.activeCharge
        ? '继续模拟充电'
        : s
          ? '选择充电枪'
          : '选择充电站';
      action.querySelector('small').textContent = '本地模拟';
      target.querySelector('button:last-child').dataset.go = 'guideArticle';
      target.querySelector('button:last-child span').textContent = '查看充电服务说明';
    }
    if (id === 'points') {
      const points = node.querySelector('.cp-credit b');
      points.textContent = a.data.points;
      const banner = node.querySelector('.cp-credit img');
      banner.setAttribute('role', 'button');
      banner.tabIndex = 0;
      banner.onclick = () => a.openPoints();
      banner.onkeydown = (e) => {
        if (e.key === 'Enter') banner.click();
      };
    }
    if (['event', 'offers'].includes(id) && a.data.events.includes('双12年终回馈'))
      node.querySelector('.j-foot button').textContent = '已报名 · 去记录';
    if (id === 'status' && a.data.car.online) {
      const text = [...node.querySelectorAll('.j-row')].find((r) => r.textContent.includes('车辆行驶状态'));
      if (text) text.querySelector('small').textContent = '停泊中（本地在线）';
    }
    if (id === 'settings') {
      const address = Array.from(node.querySelectorAll('.j-row')).find((el) => el.textContent === '收货地址');
      if (address) {
        const b = document.createElement('button');
        b.className = address.className;
        b.textContent = address.textContent;
        b.onclick = () => a.openAddress();
        address.replaceWith(b);
      }
    }
  }
  function handle({ node, id, d, b, action, draw, notify }) {
    const a = actions(),
      car = a.data.car;
    if (id === 'scan' && action === 'stop' && b === node.querySelector('.j-card button')) {
      if (d.stationIndex == null && !a.data.activeCharge) Journeys.open('stationMap', d);
      else a.charge(stations[d.stationIndex || 0]);
      return true;
    }
    if (action === 'offline' && (id === 'air' || (id === 'sentry' && b.matches('.hs-start')))) {
      const c = a.vehicle(d.v),
        label = b.textContent.trim();
      const error =
        id === 'air'
          ? car.lowBattery
            ? '电量过低'
            : car.poweredOn
              ? '车辆已上电启动'
              : car.petMode
                ? '宠物模式开启'
                : ''
          : !c.sentry && (car.battery <= 25 || !car.storageCard)
            ? '需要电量高于25%并插入储存卡'
            : '';
      if (error) {
        notify(error);
        return true;
      }
      const update = () => {
        if (id === 'sentry') c.sentry = !c.sentry;
        else if (b.dataset.temp) c.temp = Number(b.dataset.temp);
        else if (label.includes('智能空调')) c.hvac = !c.hvac;
        else c[label] = !c[label];
        draw();
      };
      if (b.dataset.temp && !a.controlError()) {
        update();
        a.persist();
      } else a.control(d.v, label, update, notify);
      return true;
    }
    if (id === 'planCar' && action === 'validatePlan' && !a.controlError()) {
      const items = [...node.querySelectorAll('label.j-row:not(.plan-weekday) input:checked')].map((e) => e.ariaLabel);
      const time = node.querySelector('[type=time]').value;
      if (!time || !items.length) return false;
      const name = node.querySelector('[aria-label=计划名称]').value.trim() || '备车计划';
      const work = node.querySelector('[aria-label=法定工作日]').checked;
      a.control(
        d.v,
        '保存备车计划',
        () => {
          const c = a.vehicle(d.v);
          (c.plans ??= []).unshift({ name, time, items, work });
          const prev = screen.querySelector('[data-journey=prepare]');
          if (prev) a.records(prev, 'prepare');
          history.back();
        },
        notify,
      );
      return true;
    }
    if (action === 'stop' && ['event', 'offers'].includes(id) && b.closest('.j-foot')) {
      const title = '双12年终回馈';
      if (a.data.events.includes(title)) a.openPublish();
      else
        a.confirm('报名活动', title + ' · 仅在本地模拟报名', () => {
          a.data.events.push(title);
          a.persist();
          for (const el of screen.querySelectorAll(
            '[data-journey=event] .j-foot button,[data-journey=offers] .j-foot button',
          ))
            el.textContent = '已报名 · 去记录';
        });
      return true;
    }
    if (id === 'topic' && action === 'stop' && b.closest('.j-foot')) {
      a.openPublish();
      return true;
    }
    if (id === 'myPosts' && action === 'createPost') {
      a.openPublish();
      return true;
    }
    if (['home','install'].includes(id) && action === 'stop' && b.matches('.j-primary')) {
      HimaRoutes.product(HimaMedia.byId('charger'));
      return true;
    }
    if (id === 'ads' && action === 'stop' && b.closest('.j-foot')) {
      const p = a.product(d.plan ? 'ads' : 'ads-year');
      const model = d.target?.model || d.v.model;
      const proceed = () => a.checkout(p, (d.plan ? '包月' : '按年') + ' · ' + model, 1, model);
      if (!a.needLogin(proceed)) proceed();
      return true;
    }
    if (['price', 'config'].includes(id) && action === 'stop' && b.closest('.o-cost')) {
      const total = node.querySelector('.o-cost strong').textContent;
      a.confirm('保存选车方案', '问界 新M8 · ' + total + '。仅保存在本机购车订单中，不会下定或扣款。', () => {
        const configurations = (a.data.configurations ??= []);
        if (!configurations.some((c) => c.wheel === d.wheel && c.color === d.color))
          configurations.unshift({ name: '问界 新M8 · 选车方案', total, color: d.color, wheel: d.wheel });
        a.persist();
        Journeys.open('purchase', d);
      });
      return true;
    }
    if (id === 'feedbackForm' && action === 'validateFeedback') {
      const content = node.querySelector('textarea').value.trim();
      if (content.length < 10) return false;
      (a.data.feedback ??= []).unshift({ content, date: a.now() });
      a.persist();
      Journeys.open('feedbackLog', d);
      return true;
    }
    if (id === 'settings' && action === 'stop' && b.textContent === '退出登录') {
      a.confirm('退出登录', '仅退出本地体验账号', () => {
        a.data.logged = false;
        a.persist();
        notify('已退出体验账号');
      });
      return true;
    }
    return false;
  }
  function homeClick(e, id, offline) {
    const el = e.target,
      a = actions();
    if (HimaBench.snapshot().locked) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return true;
    }
    if (el.closest('.header-tools [aria-label=消息]')) {
      e.stopImmediatePropagation();
      Journeys.open('messages');
      return true;
    }
    if (el.closest('.header-tools [aria-label=扫一扫]')) {
      e.stopImmediatePropagation();
      Journeys.open('scan');
      return true;
    }
    if (offline) {
      e.stopImmediatePropagation();
      const v = garage[0],
        name = offline.getAttribute('aria-label'),
        c = a.vehicle(v);
      if (a.controlError()) {
        showToast(a.controlError() + '，未执行控车');
        return true;
      }
      if (offline.closest('.climate')) {
        const car = a.data.car;
        if (car.lowBattery || car.poweredOn || car.petMode) {
          showToast('当前车辆条件不支持远程空调控制');
          return true;
        }
        if (name === '空调开关') a.control(v, name, () => (c.hvac = !c.hvac));
        else {
          const { min, max, step } = HimaRecoveredRules.temperatureRange(car);
          c.temp = Math.max(min, Math.min(max, c.temp * 10 + (name === '降低温度' ? -step : step))) / 10;
          a.persist();
        }
      } else {
        a.control(v, name, () => {
          if (name === '车锁') c.locked = !c.locked;
          else c[name] = !c[name];
          showToast(name + ' · 已更新模拟状态');
        });
      }
      return true;
    }
    if (el.closest('.garage-trigger') && a.data.garage.orderCount > 0) {
      e.stopImmediatePropagation();
      a.openGarageList();
      return true;
    }
    if (id) return false;
    if (
      el.closest(
        '[data-garage-title],[data-do^=garage-],.header-tools [aria-label=发布],.topic-list button,.activity,.post,.service-grid button,.settings-item,.quick-action,.shortcuts button,.charging-actions button',
      )
    ) {
      a.handleRoot(e);
      return e.cancelBubble;
    }
    return false;
  }
  function resume() {
    const node = visible();
    if (node && !HimaBusiness.route()) actions().records(node, node.dataset.journey);
  }
  return {
    resume,
    registerStations: (list) => (stations = list),
    syncHome,
    homeClick,
    mount,
    handle,
    describe,
    record(node) {
      if (!node) return null;
      const id = node.querySelector('.replica-product-body')
        ? 'product'
        : node.querySelector('.replica-query')
          ? 'search'
          : null;
      if (!id) return null;
      const r = HimaBusiness.record(id, node.ariaLabel, state.main);
      const popup = screen.querySelector('.replica-spec-overlay');
      r.evidenceId = popup?.dataset.evidence || node.dataset.evidence || (id === 'product' ? 'DET-02_01–03' : 'SEA-02_02–05');
      r.observation = '设备样本 · 订单和支付为本地模拟';
      r.replica = '商品与搜索页面复刻';
      if (id === 'product') {
        const item = HimaMedia.byId(node.dataset.item);
        r.stateLabel = popup?.querySelector('[role=dialog]')?.ariaLabel || item?.title || '详情';
        r.entry = '精选 → ' + (item?.title || '商品') + (popup ? ' → ' + r.stateLabel : '');
        if (node.dataset.item === 'tent' || (popup && !popup.dataset.evidence)) {
          r.observation = popup ? '商品来源参考，规格弹层为模拟' : '商品卡观察，详情待采集';
          r.gaps.push('缺截图');
        }
      }
      return r;
    },
  };
})();
