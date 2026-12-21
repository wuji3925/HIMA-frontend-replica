// The workbench observes existing journeys. No business requests or native capabilities.
window.HimaBench = (() => {
  const $ = (id) => document.getElementById(id);
  const business = window.HimaBusiness;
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
          web: window.HimaWebReview?.keys.includes(pageId + '-' + stateId)
            ? HimaWebReview.date +
              ' · Chromium / WebKit 路由与窗口检查通过' +
              (matrixFixtures[pageId] === stateId ? ' · 样板专项通过' : '')
            : '尚无本状态的双引擎检查记录',
          native: '未验',
        },
      ]),
    );
  const domains = {
    discover:
      'assistant gallery film popular guide topic messages messageSearch conversation vehicleMessages storage arrow noticeDetail post ota announcements event',
    select: 'offers ads choose shopCatalog',
    car: 'refreshCar status tires alerts report reportMonth stats statsMonth months weeks version air seat battery sentry key wear permission support controls adsInfo location parkingRemote valet sceneConsent cooler prepare planCar',
    mine: 'events joined invites city brands profile editSignature avatarView favorites myPosts browsing invite connect rights exam examVideo pointsGoods pointsDetail recommendations followers blocked notifications audioSettings videoSettings licenses feedbackLog feedbackForm feedbackSave deliveryHelp rightsHelp chargerHelp appHelp agreements terms dataPolicy autoTerms sharing sdkList dataList vehicles auth manage chargeOrders bill billSummary software occupancy mall mallDetail s9t orders serviceOrders repairOrders settings security privacy services feedback help points rules about appointments reports purchase timeline oldHistory noHistory purchaseDetail purchaseHistory purchaseMap after',
    service:
      'oldBrand intention used promise serviceSoftware moreGoods travelConsent manual manualVersion manualModels manualSearch intro center manualOTA trunk window parts etc swap reviews loanTerm loanType bank repayment storeCity storeType storeBrand paymentExit booking date contact stores rescue home install drive models finance estimate insurance nearby scan stationMap destination sorting filters nearStation station stationDC plugs tariff rateOnly parking sitePhoto parkingSteps charging paymentSetup discount invoices invoiceHistory chargeAlerts payments paymentDates chargeGuide travel travelArea guideArticle showroom legacy edition m8Detail series compare config price',
  };
  const paths = {
    profile: '我的 → 个人主页',
    editSignature:'我的 → 个人主页 → 点击个性签名',
    avatarView:'我的 → 个人主页 → 点击头像',
    favorites: '我的 → 收藏',
    myPosts: '我的 → 发布',
    browsing: '我的 → 浏览记录',
    invite: '我的 → 邀请好友',
    exam: '我的 → 新手考试',
    rights: '我的 → 车主权益',
    connect: '我的 → 车屏互联',
    assistant: '发现 → 智能助手',
    gallery: '发现 → 广场 → 视频图集',
    popular: '发现 → 热门活动',
    refreshCar: '爱车 → 顶部下拉刷新',
    feedbackForm: '我的 → 意见反馈 → 维修保养',
    feedbackSave: '我的 → 意见反馈 → 购车咨询 → 返回保存提示',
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
    storage: '发现 → 推荐 → 官方产品经理 · 行车记录仪录像总被覆盖',
    arrow: '发现 → 动态箭头寻车',
    noticeDetail: '发现 → 官方公告 → 积分到期提醒',
    announcements: '发现 → 官方公告',
    post: '广场 → 我和智界三周年的故事 → 帖子',
    station: '充电地图 → 万科城站',
    nearStation: '充电地图 → 金园站',
    charging: '服务 → 我的充电',
    invites: '我的 → 我的活动 → 邀请活动',
    city: '我的 → 我的活动 → 城市活动',
    joined: '我的 → 我的活动 → 已报名活动',
    oldHistory: '我的 → 我的订单 → 购车订单 → 问界新 M8 → 订单历史',
    s9t: '我的 → 预约试驾 → 试驾报告 → 享界 S9T',
    purchaseDetail: '我的 → 我的订单 → 购车订单 → 滑至末尾 → 最后一笔享界 S9',
    purchaseHistory: '我的 → 我的订单 → 购车订单 → 最后一笔享界 S9 → 订单历史',
    purchaseMap: '我的 → 我的订单 → 购车订单 → 最后一笔享界 S9 → 体验中心 → 距离',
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
      ['list', '列表展开', 'E220'],
      ['pin0', '金园站', 'E602'],
      ['pin1', '万科城站', 'E602'],
      ['pin0-list', '金园站 · 列表', 'E220'],
      ['pin1-list', '万科城站 · 列表', 'E220'],
    ],
    trunk: [['default', '默认', 'E1612 / E1615 / E1616']],
    window: [['default', '默认', 'E1620 / E1622 / E1623']],
    booking: [
      ['default', '保养', 'E1409'],
      ['electrical', '机电', 'E1410'],
      ['body', '钣喷', 'E1411'],
      ['beauty', '美容', 'E1412'],
    ],
    date: [
      ['default', '15 日 · 待选', 'E1418'],
      ['15-slot', '15 日 · 已选', 'E1418'],
      ['16', '16 日 · 待选', 'E1419'],
      ['16-slot', '16 日 · 已选', 'E1502'],
    ],
    contact: [
      ['empty', '空表单', 'E1504'],
      ['draft', '本地示例草稿', 'E1504'],
    ],
    storage: [
      ['default','正文','D19-E214 / D19-E215 / D19-E216'],
      ['discussion','评论与回复','D19-E217 / D19-E218'],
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
  const titles = {
    bill: '充电订单详情 · 456号枪',
    billSummary: '充电订单详情 · 452号枪',
    feedbackForm: '反馈表单',
    feedbackSave: '反馈保存提示',
    vehicleMessages: '车辆消息',
    showroom: '智选购车',
    stationMap: '充电地图',
    contact: '预约表单',
  };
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
    Object.assign(variants, OwnerRoutes.variants);
    variants.booking.push(['m6', 'M6 · 保养', 'E1497'], ['m6-electric', 'M6 · 机电', 'E1498']);
    const direct = {
      car: 'status 车辆状态|tires 车辆状态 → 胎压|alerts 车辆状态 → 提醒|air 空调|seat 空调 → 座椅|battery 电量|controls 长按快捷控制|sentry 哨兵模式|key 数字车钥匙|wear 数字车钥匙 → 穿戴钥匙|report 行车报告|reportMonth 行车报告 → 月报|stats 充电统计|statsMonth 充电统计 → 月报|version 车辆软件版本|adsInfo 高阶功能包|location 车辆位置|parkingRemote 遥控泊车|valet 泊车代驾辅助|sceneConsent 智慧场景|cooler 冷暖箱|prepare 一键备车',
      service:
        'stores 体验中心|parts 维保服务 → 更多|rescue 道路救援|scan 扫码充电|etc ETC服务|manual 车主指南|home 我的家充桩|finance 金融试算器|swap 置换服务|insurance 车险|travelConsent 尊出行 → 信息授权|travel 尊出行（支持城市）|serviceSoftware 软件',
      mine: 'settings 设置|vehicles 我的车辆|orders 我的订单|events 我的活动|feedback 意见反馈|points 我的积分|help 帮助中心|about 关于我们|appointments 预约试驾|reports 预约试驾 → 试驾报告',
      discover: 'messages 消息|ota 升级尝鲜|event 广场 → 热门活动|topic 广场 → 热门话题|guide 广场 → 购车攻略',
      select: 'ads 软件 → 华为 ADS',
    };
    for (const [domain, items] of Object.entries(direct))
      for (const item of items.split('|')) {
        const split = item.indexOf(' ');
        paths[item.slice(0, split)] = names[domain] + ' → ' + item.slice(split + 1);
      }
    const step = {
      intention: '意向车型',
      oldBrand: '旧车车型',
      feedbackSave: '返回保存提示',
      weeks: '选择时间',
      months: '选择时间',
      storeBrand: '所有品牌',
      storeType: '全部类型',
      storeCity: '深圳市',
      manualModels: '车型菜单',
      manualVersion: 'V8 → 版本',
      manualSearch: '搜索',
      paymentExit: '返回',
      support: '帮助',
      stationDC: '金园站 → 直流',
      plugs: '万科城站 → 交流',
      trunk: '用户手册 → 后备箱',
      window: '用户手册 → 车窗',
      reviews: '用户评价',
      estimate: '调整首付比例 → 查看详情',
      planCar: '新建预约备车',
      loanTerm: '贷款期数',
      auth: '授权我的车辆',
      manage: '我管理的车辆',
    };
    function entry(id) {
      if (paths[id]) return paths[id];
      const parent = OwnerRoutes.sequence(id).at(-1);
      if (!parent || !entry(parent)) return;
      return entry(parent) + ' → ' + (step[id] || Journeys.labelsById[id] || Journeys.catalog[id].title);
    }
    const entryUsers = '服务 → 服务门店 → 类型选用户中心',
      entryAito = entryUsers + ' → 品牌选问界',
      entryExperience = entryAito + ' → 类型选体验中心',
      entryM7 = entryExperience + ' → 深圳龙岗万国城 → 预约试驾',
      entryM6 = entryM7 + ' → 车型 → 展开 → M6',
      entryR7 = paths.drive + ' → 车型 → 展开 → R7';
    const captured = {
      'shopCatalog/default':'精选 → 全部分类 → 双12',
      'shopCatalog/software':'精选 → 全部分类 → 软件服务',
      'shopCatalog/energy':'精选 → 全部分类 → 充电补能',
      'controls/m6':'爱车 → 切换至问界 M6 → 横滑快捷控制至末尾 → 更多',
      'storage/discussion':paths.storage+' → 上滑至评论',
      'stores/default':'服务 → 服务门店', 'stores/users':entryUsers, 'stores/aito-users':entryAito,
      'stores/aito':entryExperience, 'drive/new-m7':entryM7, 'models/new-m7':entryM7+' → 车型',
      'models/trial-m6':entryM6, 'drive/trial-m6':entryM6+' → 选择问界 M6',
      'models/r7':entryR7, 'drive/r7':entryR7+' → 2027 款',
      'nearby/default':entryM6+' → 选择问界 M6 → 门店',
      'nearby/all':entryM6+' → 选择问界 M6 → 门店 → 所有门店',
    };
    for (const id of Object.keys(names)) {
      const tabs = channels[id] || ['首页'];
      const refs = {
        discover: ['D19-E220 / D19-E968 / E1711', 'E71', 'D19-E221 / E1733 / E1754'],
        select: ['D19-E192 / E1765'],
        car: ['D19-E340 / D19-E1 / D19-E621 / E1463'],
        service: ['E1404 / D19-E45 / D19-E8'],
        mine: ['D19-E151 / E5'],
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
        id === 'arrow' ? 'DET-01_01_article' : id === 'legacy' ? '142 / 143' : ref ? String(ref).startsWith('D19-') ? ref : 'E' + ref : null;
      for (const [stateId, label, ev] of variants[id] || [['default', '默认', evidence]]) {
        const gap = ['scan', 'noHistory'].includes(id) || (id === 'date' && stateId === '15-slot')
          ? ['缺截图', '缺状态']
          : (id === 'stationMap' && stateId.includes('pin')) || stateId === 'draft' || stateId === 'm9'
            ? ['缺截图']
            : id === 'contact'
              ? ['缺状态']
              : [];
        const method = [
          'dataPolicy',
          'terms',
          'autoTerms',
          'dataList',
          'sharing',
          'sdkList',
          'licenses',
          'recommendations',
        ].includes(id)
          ? '仅目录或摘要 · 无完整正文'
          : ['film', 'examVideo', 'gallery'].includes(id)
            ? '媒体封面切片 · 无视频流'
            : ['feedbackForm', 'feedbackSave', 'swap', 'planCar', 'drive'].includes(id)
              ? '本地表单 · 不提交'
              : id.endsWith('Help')
                ? '章节目录 · 未复刻完整答案'
                : {
                    purchase: '连续滚动记录局部复刻，末笔享界 S9 有详情样本。未采集的订单去向不联动',
                    profile:'个人主页动态首屏，昵称随页面，签名修改只在本次预览生效',
                    editSignature:'对照编辑和取消帧。确定仅修改内存里的签名，不提交服务器',
                    avatarView:'全屏查看，沿用已公开缩略图，不另存大图',
                    myPosts:'首条动态和下条文字节选，草稿来自本地记录',
                    favorites:'收藏首屏节选。未展示的用户资料和未采集图文不补造',
                    home:'同组两张竖图，滑动与双图并排为项目设计。勘测及扫码无实机落点',
                    install:'三步说明原图。网页切换手势和按钮响应仅为预览',
                    s9t: '四段试驾报告，车型、数据与配置按帧还原。顾问信息为示例，分享不发送',
                    purchaseDetail: '关闭订单。仅还原已观察的图文、金额和按钮，购买人信息不显示原值',
                    purchaseMap: '只预览选择面板，不发送到车或打开外部地图',
                    stationDC: 'E438 金园站直流空态，其他站的同一页签仅模拟',
                    rateOnly: 'E224 金园站历史六段慢充费率，不接实时价格',
                    date: '按日期更新半小时时段。15 日已选仅模拟',
                    center: 'E573 仅显示媒体加载中，保留正文节选，不代填目录封面',
                    trunk: '按已采集段落复刻，未见的关闭按键等片段省略',
                    window: '车窗按键和中控屏分段节选，图号与原始标注一并保留',
                    intro: '图文节选，未确认手册与车型版本',
                    manualOTA: '保留系统升级示意与文字节选，无更新操作',
                    scan: 'E2477 只展示充电服务文章，扫码与选枪为本地模拟',
                    showroom: 'DOM 操作与车型海报切片',
                    stationMap: '离线示意地图与站点列表',
                    contact: '前端表单与本地草稿',
                  }[id] || '网页复刻 · 局部待核';
        if (stateId === 'm9') gap.push('缺流程');
        add(id, stateId, title, domain, label, ev, method, stateId === 'm9' ? null : captured[id + '/' + stateId] || entry(id), gap);
      }
    }
  }
  const find = (id, variant) =>
    ledger.find((r) => r.pageId === id && r.stateId === variant) || ledger.find((r) => r.pageId === id);
  function current(route) {
    const id = route?.dataset.journey,
      d = route?.journeyState;
    if (!route && !layer) {
      const home=find(state.main, String(state.channel[state.main] || 0));
      const v=garage[0];
      if (state.main==='car') return {...home, role:v.model+' · 离线样本',
        evidenceId:v.managed?'D19-E1 / D19-E1002':v.default?'D19-E621 / D19-E620 / D19-E623':'D19-E340 / D19-E631 / E1463'};
      if (state.main==='service' && v.managed) return {...home,role:v.model+' · 维保提示',evidenceId:'D19-E45 / D19-E8'};
      return home;
    }
    if (!id) return null;
    const variant =
      OwnerRoutes.variant(id, d) ||
      (id === 'booking'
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
                : id === 'storage' && route.dataset.comments
                  ? 'discussion'
                : id === 'noticeDetail' && route.dataset.comments
                  ? 'comments'
                  : 'default');
    const record = find(id, variant);
    if (record && (id === 'manual' || id === 'manualVersion') && d.v8Guide) {
      const exact = !d.manualBook && !d.manualVersion;
      return {
        ...record,
        stateLabel: 'V8 ' + (d.manualVersion ? '纯电版' : '增程版') + ' · ' + record.stateLabel,
        evidenceId: id === 'manualVersion' ? 'E755' : d.manualBook ? 'E571 / E1618' : 'E571',
        ...(!exact && {
          observation:'V8 增程版有截图，当前组合仅作交互预览',
          gaps:[...new Set([...record.gaps,'缺截图'])],
        }),
      };
    }
    if (record && id === 'drive') {
      const exact = route.querySelector('.trial-art');
      const expectedShop = ['new-m7','trial-m6'].includes(variant) ? trialStores[4] : trialStores[0];
      return {
        ...record,
        stateLabel: d.model,
        entry: d.trialFromStore ? '服务 → 服务门店 → ' + d.driveStore + ' → 预约试驾' : record.entry,
        ...(!exact || d.driveStore !== expectedShop ? {
          evidenceId: exact ? record.evidenceId : 'D19-E17（仅表单）',
          observation: exact ? '车型海报有图，门店组合为预览' : '表单参考，当前年款海报待采集',
          gaps: [...new Set([...record.gaps,'缺截图'])],
        } : {}),
      };
    }
    if (record && id === 'models') {
      const missing = [2,6].includes(d.seriesR) && !d.modelsFull;
      return {
        ...record,
        stateLabel: record.stateLabel + (d.modelsFull ? ' · 展开' : ' · 半屏'),
        evidenceId: modelProof(d),
        ...(missing && { observation:'同车系展开截图，半屏为模拟', gaps:[...new Set([...record.gaps,'缺截图'])] }),
      };
    }
    if (record && id === 'nearby' && [1,2].includes(himaTrialModels.indexOf(d.model))) {
      return { ...record, evidenceId: d.provinces ? 'D19-E24' : 'D19-E22 / D19-E23',
        entry: '服务 → 预约试驾 → 智界 R7 → 门店' + (d.provinces ? ' → 所有门店' : '') };
    }
    if (record && id === 'stores' && storeProof(d) === 1882)
      return { ...record, evidenceId:'E1882', observation:'历史门店列表参考，筛选组合待核' };
    if (record && (id === 'feedbackForm' || id === 'feedbackSave')) {
      const category = d.category || '维修保养';
      const exact = id === 'feedbackForm' || ['购车咨询','其他'].includes(category);
      return {
        ...record,
        entry: '我的 → 意见反馈 → ' + category + (id === 'feedbackSave' ? ' → 返回保存提示' : ''),
        evidenceId: 'E' + Journeys.catalog[id].ref(d),
        ...(!exact && { observation:'相关截图，缺当前态', gaps:[...new Set([...record.gaps,'缺截图'])] }),
      };
    }
    if (record && ((id === 'stationDC' && d.stationIndex === 1) || (id === 'plugs' && d.stationIndex === 0))) {
      return { ...record, evidenceId:id === 'plugs' ? 'E610' : 'E1869', observation:'相关截图，缺当前态',
        replica:'仅站点概况有截图，当前枪型页为本地模拟', gaps:[...new Set([...(record.gaps || []), '缺截图'])] };
    }
    return record;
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
      const groups = new Map();
      for (const r of items) {
        const section = r.entry.split(' → ')[1] || r.title;
        if (!groups.has(section)) groups.set(section, []);
        groups.get(section).push(r);
      }
      for (const [section, records] of groups) {
        if (q || records.length < 3) {
          records.forEach((r) => row(r, folder));
          continue;
        }
        const sub = el('details', '');
        sub.append(el('summary', section + '　' + records.length));
        records.forEach((r) => row(r, sub));
        folder.append(sub);
      }
      root.append(folder);
    }
    if (!matches.length) root.append(el('p', '没有匹配的页面或证据'));
    $('ledgerCount').textContent = matches.length + ' / ' + ledger.length + ' 个状态 · 原生待验';
  }
  function setURL(r, route) {
    const u = new URL(location.href),
      s = u.searchParams;
    if (business.route()) return business.sync(r, locked, original);
    business.updateControls(r?.pageId, locked);
    s.set('page',state.main);
    if(channels[state.main])s.set('channel',state.channel[state.main]||0);
    else s.delete('channel');
    for (const k of ['route','item','mode']) s.delete(k);
    for (const k of ['sample', 'stateId', 'filters', 'sort', 'day', 'slot', 'kind']) s.delete(k);
    const d = route?.journeyState;
    OwnerRoutes.serialize(s, d, r?.pageId);
    if ((!d && r?.pageId === 'car') ||
        (!s.has('vehicle') && state.main==='service' && OwnerRoutes.carId(garage[0])!=='max'))
      s.set('vehicle',OwnerRoutes.carId(garage[0]));
    if (route && !d && ['product','search'].includes(r?.pageId)) {
      s.set('route',r.pageId);
      if(route.dataset.item) s.set('item',route.dataset.item);
    }
    if (r && d) {
      s.set('page', r.domain || state.main);
      s.set('sample', r.stateId === 'comments' ? 'comments' : r.pageId);
      s.set('stateId', r.stateId);
      if (r.pageId === 'stationMap' || OwnerRoutes.sequence(r.pageId).includes('stationMap')) {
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
    if (locked) s.set('locked','1'); else s.delete('locked');
    if (locked || original) s.set('compare', original ? 'original' : 'target');
    else s.delete('compare');
    BenchHost.syncURL(u);
    const base = new URL('./index.html', u);
    for (const [k, v] of s)
      if (
        ![
          'compare',
          'os',
          'model',
          'pose',
          'inspect',
          'width',
          'height',
          'fold',
          'split',
          'ime',
          'bigText',
          'theme',
          'light',
          'motion',
        ].includes(k)
      )
        base.searchParams.set(k, v);
    $('referenceLink').href = base.href;
    // Only primary tabs and their channels share a route contract with the independent demo.
    const replica = new URL('./replica.html', u);
    const domain = r?.domain || state.main;
    replica.searchParams.set('page', domain);
    if (channels[domain]) replica.searchParams.set('channel', state.channel[domain] || 0);
    $('replicaLink').href = replica.href;
  }
  const sampleDraft = ['示例车主', '13000000000', '检查充电接口'];
  function activate(r, initial) {
    if (!r) return;
    if (r.domain) switchMain(r.domain);
    if (names[r.pageId]) {
      pages.get(r.pageId)?.setChannel?.(Number(r.stateId),false,'archive');
      return;
    }
    const id = r.pageId,
      d = Journeys.defaults(id);
    if (id === 'showroom') d.show = variants.showroom.findIndex((v) => v[0] === r.stateId);
    if ((id === 'stationMap' || OwnerRoutes.sequence(id).includes('stationMap')) && initial) {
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
    const chain = OwnerRoutes.prepare(id, r.stateId, d, initial ? params : null);
    if (
      ['car', 'service'].includes(r.domain) &&
      d.v !== garage[0] &&
      (r.domain === 'car' || ['parts', 'booking', 'date', 'contact'].includes(id))
    )
      OwnerRoutes.selectCar(d.v);
    for (const parent of chain) Journeys.open(parent, d);
    const node = Journeys.open(id, d);

    if (id === 'stationMap') {
      const pin = r.stateId.match(/^pin([01])/);
      if (pin) node.querySelector('[data-go="locate:' + pin[1] + '"]').click();
      if (r.stateId.endsWith('list')) node.querySelector('.cp-grab').click();
    }
    if (['comments','discussion'].includes(r.stateId)) {
      node.dataset.comments = 'true';
      Promise.all([...node.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => {
        if (node.hidden || !node.isConnected) return;
        if (r.stateId==='discussion') node.openCapturedDiscussion?.();
        else node.openComments?.(true);
      });
    }
  }
  function navigate(id, variant) {
    if (navBusy) return;
    if (locked) unlock();
    BenchHost.resetSelection();
    const r = find(id, variant);
    if (!r) return;

    if (layer) closeLayer();
    navBusy = true;
    HimaReplica.reset(() => HimaRoutes.reset(() => {
      navBusy = false;
      activate(r, false);
      BenchHost.refresh();
    }));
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
    ['reference', 'os7-routes', 'journeys', 'original', 'replica', 'capture']
      .map((file) => '<link rel="stylesheet" href="./' + file + '.css?v=fold26r11">')
      .join('') +
    '<style>:host{--blue:#0a59f7;--canvas:#f4f6f7;font-family:"PingFang SC",system-ui,sans-serif;color:#131616}.screen{background:white}*{animation:none!important;transition:none!important}</style><div id="screen" class="screen has-route"></div>';
  function scaleBase() {
    const space = $('space'),
      z = Math.max(0.05, Math.min(1.1, (space.clientWidth - (document.body.classList.contains('focus-stage') ? 16 : 38)) / 392, (space.clientHeight - 20) / 827));
    base.style.width = 392 * z + 'px';
    base.style.height = 827 * z + 'px';
    root.querySelector('#screen').style.transform = 'scale(' + z + ')';
  }
  function toggleOriginal(on) {
    original = on;
    base.hidden = !locked;
    base.style.visibility = on ? 'visible' : 'hidden';
    $('windowBox').classList.toggle('underlay', on && locked);
    const raw = on && !locked;
    $('frame').classList.toggle('live-reference', raw);
    screen.toggleAttribute('data-adaptive-viewport', !raw);
    screen.querySelectorAll('[data-journey=shopCatalog]').forEach(node=>HimaShopCatalog.indicator(node,raw));
    for (const style of document.querySelectorAll('link[rel=stylesheet]')) {
      if (/\/(adaptive|os7|os7-components|os7-top|os7-refinement)\.css/.test(style.href))
        // Keep loaded sheets attached. Re-activating the link itself can
        // defer layout until after the reader has measured the old 392px.
        if (style.sheet) style.sheet.disabled = raw;
    }
    $('targetView').setAttribute('aria-pressed', String(!on));
    $('rawView').setAttribute('aria-pressed', String(on));
    $('inspect').disabled = on && locked;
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
    if (!selected) return;
    const active = business.route() || screen.querySelector('.replica-route:not([hidden])');
    const route = active || pages.get(state.main),
      copy = route.cloneNode(true);
    copy.classList.remove('o-down', 'j-resumed');
    if (copy.dataset.journey==='shopCatalog') HimaShopCatalog.indicator(copy);
    copy.querySelectorAll('.j-message').forEach((n) => n.remove());
    const reference = root.querySelector('#screen');
    copy.inert = true;
    reference.classList.toggle('has-route', !!active);
    reference.replaceChildren();
    if (!active || active.classList.contains('j-sheet')) {
      const under = host.cloneNode(false);
      under.append(active ? pages.get(state.main).cloneNode(true) : copy);
      under.querySelectorAll('.axis-more,.axis-status,.os7-only').forEach((e) => e.remove());
      const track = under.querySelector('.tab-track');
      if (track) track.style.transform = 'translate3d(' + -392 * (state.channel[state.main] || 0) + 'px,0,0)';
      reference.append(under, nav.cloneNode(true));
      if (active && active.previousElementSibling?.matches('.journey'))
        reference.append(active.previousElementSibling.cloneNode(true));
    }
    if (active?.classList.contains('rx-sheet-layer')) {
      const parent = screen.querySelector('.rx-route:not([hidden])') || screen.querySelector('.replica-route:not([hidden])');
      if (parent) reference.append(parent.cloneNode(true));
      else reference.append(host.cloneNode(true), nav.cloneNode(true));
    }
    if (active) reference.append(copy);
    const spec=screen.querySelector('.replica-spec-overlay');
    if(spec) reference.append(spec.cloneNode(true));
    const fields = route.querySelectorAll('input,textarea');
    copy.querySelectorAll('input,textarea').forEach((e, i) => (e.value = fields[i].value));
    copy
      .querySelectorAll('select')
      .forEach((e, i) => (e.selectedIndex = route.querySelectorAll('select')[i].selectedIndex));
    locked = true;
    toggleOriginal(false);
    selectionAtLock = key(selected);
    $('lockState').setAttribute('aria-pressed', 'true');
    $('lockState').textContent = '解锁对照';
    $('frame').classList.add('comparing');
    scaleBase();
    for (const selector of [
      '.rx-scroll',
      '.rx-sheet',
      '.rx-gallery',
      '.rx-tabs',
      '.rx-category-products',
      '.j-flow',
      '.cp-list',
      '.cp-results',
      '.cp-chips',
      '.plain-scroll',
      '[data-panel="' + (state.channel[state.main] || 0) + '"]',
    ]) {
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
    const field = screen.querySelector(
      '.journey:not([hidden]) .j-flow :is(input,textarea):focus,.rx-scroll :focus,.rx-sheet :focus',
    );
    if (!field) return;
    const side = field.closest('[data-journey=drive] .j-pair > div+div');
    const sc = side && getComputedStyle(side).overflowY === 'auto' ? side : field.closest('.j-flow,.rx-scroll,.rx-sheet'),
      r = field.getBoundingClientRect(),
      v = sc.getBoundingClientRect();
    const z = v.width / sc.clientWidth;
    if (!Number.isFinite(z) || !z) return;
    // A half-folded pane can have fewer than ten spare pixels above the IME.
    // Use one signed correction with a margin that actually fits the viewport.
    const padding = Math.max(0, Math.min(5*z, (v.height-r.height)/2));
    const target = Math.max(v.top+padding, Math.min(r.top, v.bottom-r.height-padding));
    if (Math.abs(r.top-target) > .25*z) sc.scrollTop += (r.top-target)/z;
  }
  function keyboard(L, cfg, id) {
    const field = !!(
      business.route() || screen.querySelector('.replica-route:not([hidden])')
    )?.querySelector('input:not([type=checkbox]):not([type=range]),textarea:not([hidden] *)');
    const enabled = field && cfg.ime;
    $('imeRow').hidden = !field;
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
    if (id === 'drive') {
      const footer = screen.querySelector('.journey[data-journey=drive]:not([hidden]) .j-foot');
      if (footer) {
        const trial=footer.parentElement;
        const title=trial.querySelector('.trial-title'), card=title?.nextElementSibling;
        // Measure the whole group so that a wrapped dealer name or a larger
        // system font centres with its CTA. If space runs out the fields
        // scroll, while the CTA stays clear of the keyboard.
        if (title?.offsetHeight && card) {
          const css=getComputedStyle(title.parentElement);
          const fields=title.offsetHeight+parseFloat(getComputedStyle(title).marginBottom)+
            card.offsetHeight+parseFloat(getComputedStyle(card).marginBottom)+parseFloat(css.paddingBottom);
          trial.style.setProperty('--trial-fields',Math.ceil(fields)+'px');
        }
        trial.style.setProperty('--trial-foot',footer.offsetHeight+'px');
      }
    }
    if (field) requestAnimationFrame(ensureFocus);
    return { height, occlusion, source: '键盘模拟，短窗限高' };
  }
  function explain(route, L, cfg, registry) {
    const business = window.HimaBusiness.route() ? window.HimaBusiness : null;
    const rec = business ? business.current(route) : current(route) || window.HimaIntegration?.record(route),
      id = rec?.pageId,
      contact = id === 'contact',
      flow = business ? business.scroller() : route?.querySelector('.j-flow');
    const canLock = Boolean(rec);
    if (selected?.pageId!==rec?.pageId || observing!==route) BenchHost.wholeView();
    selected = rec;
    if (locked && selectionAtLock !== key(rec || {})) unlock();
    if (observing !== route) {
      observing = route;
      if (contact && route.journeyState?.form)
        history.replaceState({ ...history.state, himaDraft: route.journeyState.form }, '', location.href);
      if (!route?.querySelector('input,textarea') && cfg.ime) {
        $('ime').checked = cfg.ime = false;
      }
    }
    const ime = keyboard(L, cfg, id);
    const layout =
      business && flow
        ? business.layout(route, flow)
        : flow
          ? HimaLayout.component(id, flow.clientWidth, flow.clientHeight, route, original && !locked ? null : L)
          : null;
    if (route?.setReaderSplit) route.setReaderSplit(Boolean(layout?.dual));
    const title = rec?.title || route?.getAttribute('aria-label') || '分类';
    const specOpen = !!screen.querySelector('.replica-spec-overlay');
    const nav =
      specOpen || layer || business && route?.matches('.rx-sheet-layer,[data-route=garage-list]')
        ? '弹层 · 关闭返回'
        : id === 'manualModels'
          ? '车型侧栏 · 关闭返回'
          : id === 'manualVersion'
            ? '版本菜单 · 关闭返回'
            : route?.classList.contains('j-sheet')
              ? '弹层 · 关闭返回'
              : id === 'legacy'
                ? '旧版购车页签'
                : route || layer
                  ? '详情 · 返回上层'
                  : original && !locked ? '原版五项底栏' : L.navLabel;
    const domain = rec?.domain || state.main;
    const navSummary = business
      ? '返回时先收模拟键盘，再关闭面板或返回上层。'
      : contact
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
    if (original && !locked) {
      // Preserve the OS tool layer's controls when opening search or sorting over the reference.
      const overlayStyles = $('overlayStyle');
      if (overlayStyles.sheet && overlayStyles.sheet.disabled === !!layer)
        overlayStyles.sheet.disabled = !layer;
      setText('navNote', route ? navSummary : '截图参考画布保留五项底栏。');
      setText('navLabel', route ? nav : '原版五项底栏');
      setText('material','截图参考样式');
      setText('materialNote','392 × 827 为项目复刻尺寸。系统材质及规范见目标适配。');
      setText('stageNote', '原版可操作 · 392 × 827 · 切换适配保留本页');
    }
    if (original && locked) {
      setText('modelTitle', '原版参考画布 · 392 × 827');
      setText('stageNote', '原版静态对照 · 右侧为目标适配规则');
      setText('zoom', Math.round((base.offsetWidth / 392) * 100) + '%');
    }
    if (id === 'models' && !window.HimaFold?.preparing) {
      const series=flow.querySelector('.hs-series');
      const active=series?.querySelector('.on');
      if(active && series.offsetWidth) {
        const token=active.dataset.go+'@'+series.clientWidth;
        if(series.dataset.selection!==token) {
          series.dataset.selection=token;
          series.scrollLeft=active.offsetLeft-series.offsetLeft-(series.clientWidth-active.offsetWidth)/2;
        }
      }
    }
    if (id === 'showroom' || id === 'legacy') {
      for (const bar of flow.querySelectorAll('.o-brands,.o-models')) {
        if (!L.low || original) {delete bar.dataset.selection;continue;}
        const active=bar.querySelector('[aria-pressed=true]');
        const token=active?.textContent+'@'+bar.clientWidth;
        if (!active || bar.dataset.selection===token) continue;
        if (!bar.dataset.draggable) {
          bar.dataset.draggable='true';
          setupHorizontal(bar);
        }
        bar.dataset.selection=token;
        bar.scrollLeft=active.offsetLeft-bar.offsetLeft-(bar.clientWidth-active.offsetWidth)/2;
      }
      flow.onscroll?.();
    }
    setText('crumb', (names[domain] || '待归类') + (title === names[domain] ? '' : ' / ' + title));
    setText('stateName', rec?.stateLabel || '独立模拟');
    for (const b of $('jump').children) b.setAttribute('aria-pressed', String(b.dataset.page === domain));
    $('lockState').disabled = !canLock;
    $('rawView').disabled = false;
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
          baseline: layout.baseline || HimaLayout.component(id, 392, id === 'stationMap' ? 729 : 827, route).result,
        }
      : rec
        ? {
            layout: route ? (specOpen ? '规格弹层 · 超高内部滚动' : $('rule').textContent) : deviceState,
            navigation: nav,
            retain: route ? '商品、选择、输入和返回路径' :
              ({service:'所选车辆、保养状态和列表位置',car:'所选车辆、控件顺序和列表位置',mine:'当前账号和列表位置'})[id] || '当前频道与滚动位置',
            fallback: route ? '缩小宽度时单列滚动' : '空间不足回到底部页签',
            why: reason,
            baseline: route ? '392 × 827 · 单列详情' : '392 × 827 · 一级底栏',
          }
        : null;
    const evidenceAtRuntime = screen.querySelector('.replica-spec-overlay')?.dataset.evidence || route?.dataset.evidence;
    view = {
      operation: HimaIntegration.describe(route,rec),
      mode: 'integrated',
      routeStackDepth: (history.state?.himaDepth || 0) + HimaReplica.depth(),
      sheet: route?.querySelector('.rx-sheet')?.ariaLabel || (specOpen ? (screen.querySelector('.replica-spec-overlay [role=dialog]')?.ariaLabel || '选择商品规格') : layer?.ariaLabel || null),
      observedRoute: evidenceAtRuntime,
      record: rec || null,
      comparison,
      keyboard: ime,
      component: layout || null,
      nav,
      domain,
      locked,
      rendered: original ? (locked ? '原版快照' : '原版复刻') : '目标适配',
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
    if(view.operation) rows.push(['交互',view.operation.policy]);
    if (!layout && comparison)
      rows.push(['布局', comparison.layout], ['保留', comparison.retain], ['回退', comparison.fallback]);
    if (locked && comparison) rows.unshift(['原版', comparison.baseline]);
    setText('pendingInfo', HimaDelivery.checks[cfg.os] + ' 当前仅模拟单个操作区，双区协同和原生材质未验证。');
    if (locked) markDiff(route || pages.get(state.main));
    if (locked)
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
      if (comparison) {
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
    if (!window.HimaFold?.preparing) {
      setURL(rec, route);
      // Carry the state key, public profile and overlay toggle only. Never
      // forward the page URL, form values, or user-supplied assets.
      const sample = new URLSearchParams({mode:'fold', model:cfg.model, pose:cfg.pose});
      if (rec?.pageId && rec?.stateId) sample.set('key',rec.pageId+'-'+rec.stateId);
      if(cfg.inspect)sample.set('grid','1');
      if(rec?.pageId==='car')sample.set('vehicle',OwnerRoutes.carId(garage[0]));
      const state = sample.get('key'), examples = window.HimaWebReview?.foldExamples;
      if (state && examples && !examples.includes(state)) {
        const view = new URLSearchParams({scope:cfg.model,pose:cfg.pose});
        if(cfg.inspect)view.set('grid','1');
        $('foldAlbum').href = './docs/fold/contact/ledger.html#'+state+'&'+view;
      } else {
        $('foldAlbum').href = './docs/fold/index.html#'+sample;
      }
      window.HimaArtGuide?.refresh();
    }
  }
  function markDiff(route) {
    const selectors = {
      '.rx-bar': '业务标题',
      '.rx-scroll': '正文',
      '.rx-sheet': '确认面板',
      '.rx-footer': '操作栏',
      '.rx-form': '表单',
      '.rx-gallery': '图集',
      '.rx-map': '地图',
      '.rx-guns': '枪位',
      '.o-hero': '海报',
      '.o-ctas': '操作区',
      '.o-details': '权益',
      '.cp-map': '地图',
      '.cp-list': '站点',
      '.j-card': '卡片',
      '.j-tabs': '页签',
      '.j-grid': '选项',
      '.j-body': '正文',
      '.j-pair > div': '信息栏',
      '.j-parts': '列表',
      '.o-reader': '阅读区',
      '.j-heading': '弹层标题',
      '.car-model': '车型',
      '.feed-grid': '信息流',
      '.shop-content': '商城',
      '.service-grid': '服务入口',
      '.mine-content': '个人中心',
      '.app-header': '标题栏',
      '.hs-filter': '筛选',
      '.j-seats': '座椅',
      '.j-foot': '底栏',
    };
    const changes = [];
    for (const [s, name] of Object.entries(selectors)) {
      const a = (root.querySelector('.journey:not([hidden])') || root).querySelector(s),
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
      ledgerVersion: 'r07 / D19 / DET-01 + 本地流程',
      native: '三端均未验',
      supplementary: 'WAP / 微信小程序不计入原生验收',
    };
  }
  function start() {
    if (params.has('vehicle'))
      OwnerRoutes.selectCar(garage.find((v) => OwnerRoutes.carId(v) === params.get('vehicle')));
    build();
    {
      business.start();
      screen.addEventListener('click', (e) => {
        if (e.target.closest('.rx-route,.rx-sheet'))
          queueMicrotask(() => { if (business.route()) BenchHost.refresh(); });
      });
    }
    tree();
    ready = true;
    $('pageQuery').oninput = tree;
    $('ledgerSave').onclick = () => download('HIMA-pages.json', ledger);
    function changeView(on) {
      // The style swap itself can clamp the scroll offset or remove a
      // scroll pane. Measure the visible line before taking off the styles.
      const reader=BenchHost.readingSurface()?.closest('.journey:not([hidden])');
      reader?.saveReaderPosition?.();
      toggleOriginal(on);
      BenchHost.refresh({savedReader:reader});
    }
    $('rawView').onclick = () => changeView(true);
    $('targetView').onclick = () => changeView(false);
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
        const model = HimaLayout.quickSizes[cfg.os][+wide];
        HimaFold.go(model, 0);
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
        if (
          !locked &&
          BenchHost.cfg.ime &&
          e.target.closest('[data-route-back],[data-go="back"],.rx-back,.rx-close')
        ) {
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
    HimaReplica.restoreEntry();
    BenchHost.refresh();
    if (selected && ['original', 'target'].includes(params.get('compare'))) {
      if(params.get('compare') === 'target' || params.get('locked') === '1') lock();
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
