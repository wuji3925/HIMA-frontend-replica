// Screenshot-backed scenes shared by both previews. No map SDK, device permissions or network requests.
window.installOwnerPaths = ({ add, storyList, btn, row, rows, card, tiles, foot, tabs, choice, art, empty, pair }) => {
  const stations = [
    {
      name: '深圳金园公寓A区西侧负一层交流站',
      dist: 0.1,
      price: '0.45',
      count: '93/126',
      tags: ['华为', '积分充电', '内部站点', '车友充过', '交流慢充'],
      ref: 610,
    },
    {
      name: '万科城--地面揽湖阁',
      dist: 1.42,
      price: '1.50',
      count: '10/12',
      tags: ['蔚蓝快充', '积分充电', '车友充过', '交流慢充'],
      ref: 1869,
    },
  ];
  // E220 exposes these two complete list cards, but no map coordinate,
  // tariff breakdown or order flow. Never add them to the routable stations.
  const listOnly = [
    {
      name: '深圳金园公寓A2区负一层交流站',
      dist: 0.28,
      price: '0.45',
      count: '40/62',
      tags: ['华为', '积分充电', '内部站点', '车友充过', '交流慢充'],
    },
    {
      name: '深圳金园公寓C区地面超充站',
      dist: 0.31,
      price: '0.81',
      dc: true,
      count: '12/12',
      tags: ['华为', '高压快充', '华为超充', '即插即充', '积分充电', '直流快充'],
    },
  ];
  window.HimaIntegration?.registerStations(stations);
  const filters = [
    ['资源类型', '直流快充', '华为超充', '交流慢充'],
    ['资源特性', '即插即充', '积分充电', '停车优惠', '常用站点', '优惠活动'],
    ['推荐等级', '优选', '车友充过'],
    ['站点环境', '室内', '雨棚'],
  ];
  const order = ['综合排序', '距离优先', '价格优先'];
  const selected = (d) => stations[d.stationIndex ?? 1];
  const tags = (s) =>
    '<div class="cp-tags">' +
    s.tags
      .slice(0, -1)
      .map((n) => (n === '积分充电' ? '<span class="cp-points-tag">' : '<span>') + n + '</span>')
      .join('') +
    '</div>';
  const stationCard = (s, extra) =>
    btn(
      '<div class="cp-site-title"><strong>'+s.name+'</strong><small>'+s.dist.toFixed(2)+'km</small></div>'+
      tags(s)+'<div class="cp-site-power"><span><em>直流</em> '+(s.dc?s.count:'-/-')+'</span>'+
      '<span><b>交流</b> '+(s.dc?'-/-':s.count)+'</span><strong>¥'+s.price+'<small>/度起</small></strong></div>',
      s.i == null ? 'stationPreview' : s.i ? 'station' : 'nearStation',
      'cp-station' + (extra?' cp-more-result':''),
    );
  const results = (d) => {
    const list = [{...stations[0],i:0}, ...listOnly, {...stations[1],i:1}]
      .filter((s) => (d.tags || []).every((t) => s.tags.includes(t)) && s.name.includes(d.query || ''));
    if (d.sort === 2) list.sort((a, b) => Number(a.price) - Number(b.price));
    else if (d.sort === 1) list.sort((a, b) => a.dist - b.dist);
    // Keep the active pin first when opening the list, resizing or returning.
    // Do not remount the first card during the drawer gesture.
    const pin = d.pin;
    if (pin != null) list.sort((a,b) => Number(b.i === pin) - Number(a.i === pin));
    const extra = s => pin != null ? s.i !== pin : s.i == null && !d.tags?.length && !d.query;
    return (
      list.map(s => stationCard(s, extra(s))).join('') ||
      '<p>样本站点中没有匹配结果</p>' + btn('清空筛选', 'clearStations', 'j-link')
    );
  };
  const map = (
    car = false,
  ) => `<div class="cp-map ${car ? 'cp-car' : ''}" ${window.HimaMapPlans?'data-diagram':''} aria-label="${car ? '历史停车位置' : '充电地图'}"><div class="cp-base">${window.HimaMapPlans?.[car?'parking':'district']||''}</div>
${car ? '' : stations.map((s, i) => btn(s.count, 'locate:' + i, 'cp-pin pin' + i)).join('')}
<div class="cp-tools">${car ? btn(svg('bolt') + '充电', 'stationMap') + btn(svg('car') + '位置', 'center') : ''}${btn('＋', 'zoom:1') + btn('−', 'zoom:-1') + btn(svg('location') + '定位', 'center')}${car ? btn(svg('sound') + '闪灯鸣笛', 'offline') : ''}</div><small>历史画面 · 非实时</small></div>`;
  const listToggle = (d, mini=false) =>
    '<button class="cp-near-toggle'+(mini?' cp-mini-more':'')+'" aria-expanded="'+!!d.expanded+
    '" data-go="drawer">'+(mini?'':'附近推荐 ')+'<span>展开</span><span>收起</span></button>';
  const banner = () => btn('ⓘ 开通信用支付，享受先充后付体验　 去开通 ›', 'paymentSetup', 'cp-ad');
  add(
    'location',
    '位置',
    1474,
    () =>
      '<div class="cp-stage cp-location">' +
      map(true) +
      '<div class="cp-place">' +
      row('停泊中', '1064 km') +
      '<p>车辆不在线　最后更新于 03/24 18:53</p></div></div>',
  );
  add(
    'stationMap',
    '充电地图',
    (d) => (d.expanded ? 220 : 602),
    (d) => `<div class="cp-stage">${map()}<div class="cp-drawer" data-expanded="${!!d.expanded}">${banner()}
<div class="cp-list"><button class="cp-grab" aria-label="展开或收起站点列表" aria-expanded="${!!d.expanded}" data-go="drawer"><i></i></button>
<div class="cp-search">${btn(svg('search') + '搜索目的地和充电站', 'destination')}${listToggle(d,true)}${btn('排序', 'sorting', 'cp-mini-sort')}${btn(svg('filter') + '筛选', 'filters')}</div>
<div class="cp-sort"><span><i>深圳市龙岗区坂田街道</i>附近推荐</span>${listToggle(d)}${btn(order[d.sort || 0] + ' ▾', 'sorting')}</div>
<div class="cp-chips">${['直流快充', '华为超充', '即插即充', '积分充电', '停车优惠', '交流慢充'].map((t) => choice(t, 'quickFilter', t, (d.tags || []).includes(t))).join('')}</div>
<div class="cp-results">${results(d)}</div></div></div></div>`,
  );
  add(
    'destination',
    '搜索目的地和充电站',
    604,
    (d) =>
      '<label class="cp-destination">' + svg('search') +
      '<input type="search" class="cp-input" aria-label="搜索目的地和充电站" placeholder="搜索目的地和充电站" enterkeyhint="search" autocomplete="off"></label><div class="cp-results"></div>',
  );
  add(
    'sorting',
    '排序方式',
    606,
    (d) =>
      rows(order.map((name, i) => [name, (d.sort || 0) === i ? '✓' : '', 'sortBy:' + i])) + foot('取消', 'back'),
  );
  add(
    'filters',
    '筛选',
    608,
    (d) =>
      filters
        .map(
          ([label, ...options]) =>
            '<h3>' +
            label +
            '</h3>' +
            tiles(
              options.map((t) => choice(t, 'tag', t, (d.pending || []).includes(t))),
              3,
            ),
        )
        .join('') +
      '<footer class="j-foot">' +
      btn('重置', 'resetTags') +
      btn('确定', 'applyTags', 'j-primary') +
      '</footer>',
  );
  const stationFoot = (s) =>
    '<footer class="j-foot capture-scan">' +
      btn(s.ref === 610 ? 'ⓘ 开通信用支付，享受先充后付体验' : 'ⓘ 开通即插即充，插枪即充，无需扫码', s.ref === 610 ? 'paymentSetup' : 'guideArticle','capture-promo') +
      btn('扫码充电','scan','j-primary') + '</footer>';
  const stationTabs = (id, s) =>
    tabs(
      [
        ['概况', s.ref === 610 ? 'nearStation' : 'station'],
        ['直流 -/-', 'stationDC'],
        ['交流 ' + s.count, 'plugs'],
      ],
      id,
    );
  for (const [index, id] of ['nearStation', 'station'].entries()) {
    const s = stations[index];
    add(id, '站点详情', s.ref, (d) => {
      d.stationIndex = index;
      return (
        stationTabs(id, s) +
        pair(
          card(
            '<h3>' +
              s.name +
              '</h3>' +
              tags(s) +
              row(
                index ? '深圳市龙岗区万科城揽湖阁地面' : '深圳市龙岗区华为金园公寓A区西侧负一层',
                s.dist.toFixed(2) + 'km',
              ),
          ) +
            card(row('所有充电站均可积分充电', '立即了解', 'guideArticle')) +
            card(tiles([btn('-/-<br>直流', 'tab:stationDC'), btn('空闲' + s.count + '<br>交流', 'tab:plugs')])),
          card(
            rows([
              ['收费标准', '¥' + s.price + '/度起', index ? 'tariff' : 'rateOnly'],
              ['停车费用', '以场站实际收费为准', 'parking'],
              ['营业时间', index ? '--' : '周一至周日 00:00–24:00'],
              ['服务电话', index ? '400-6699-238' : '0755-89247411', 'stop'],
            ]),
          ) +
            (index
              ? ''
              : tiles([btn('站点图片', 'sitePhoto'), btn('扫码图示', 'parkingSteps')]) +
                card(row('用户评价（38）', '4.8 ★★★★★','reviews'))),
        ) +
        stationFoot(s)
      );
    });
  }
  add(
    'stationDC',
    '站点详情',
    (d) => selected(d).ref === 610 ? 438 : 1869,
    (d) => stationTabs('stationDC', selected(d)) +
      empty(d.stationIndex === 0 ? '以场站实际充电枪为准' : '本站直流明细暂无样本') + stationFoot(selected(d)),
  );
  add(
    'plugs',
    '站点详情',
    (d) => (selected(d).ref === 610 ? 610 : 1875),
    (d) =>
      stationTabs('plugs', selected(d)) +
      (selected(d).ref === 610
        ? card(row('交流', '空闲 93 / 126') + '<p>样本未包含单桩明细</p>')
        : '<h3 class=capture-priority>空闲优先</h3>' +
          [1, 2, 3, 4]
            .map((i) =>
              btn('<span>119400'+i+'<small>桩号　••••••••••••<br>交流　7 kW | 220–220 V<br>价格　¥1.50/度</small></span><b>空闲</b>','tariff','hs-plug'),
            )
            .join('')) +
      stationFoot(selected(d)),
  );
  // Captured historical rates; do not apply these to the charging simulator.
  const tariffRows = (periods) =>
    '<div class="capture-rate-title">慢充资费包</div>' +
    card(periods.map(([time, total, electricity, service], i) =>
      `<div class="capture-rate"><div>¥${total}<small>/度</small><small>电价 ¥${electricity}/度</small><small>服务费 ¥${service}/度</small></div><div>${time}${i ? '' : '<b>当前时间段</b>'}</div></div>`
    ).join('')) + '<p> *价格仅供参考，请以实际场站收费为准</p>';
  add(
    'tariff',
    '收费标准',
    1872,
    () => tariffRows([['00:00~23:59','1.50','0.70','0.80']]),
  );
  add('rateOnly', '收费标准', 224, () => tariffRows([
    ['00:00~08:00','0.45','0.23','0.22'],
    ['08:00~10:00','0.98','0.73','0.25'],
    ['10:00~12:00','1.26','1.12','0.14'],
    ['12:00~14:00','0.98','0.73','0.25'],
    ['14:00~19:00','1.26','1.12','0.14'],
    ['19:00~23:59','0.98','0.73','0.25'],
  ]));
  add(
    'parking',
    '停车费用',
    611,
    () => card('以场站实际收费为准。停车费用由停车场收取，具体以停车场收费规则为准。') + foot('知道了', 'back'),
  );
  add('sitePhoto', '站点图片', 617, () => art('sitePhoto', '鸿蒙智行智能充电服务'));
  add('parkingSteps', '扫码图示', 620, () => art('parkingSteps', '降地锁步骤说明'));
  add('charging', '我的充电', 2387, () =>
    pair(
      btn(art('chargeAd', '提前装桩，提车满电'), 'home', 'cp-hero') +
        tiles(
          [
            ['location', '充电地图', 'stationMap'],
            ['bolt', '即插即充', 'guideArticle'],
            ['charger', '我的家充桩', 'home'],
            ['book', '充电指南', 'chargeGuide'],
          ].map(([icon, n, key]) => btn(svg(icon) + '<br>' + n, key)),
          4,
        ),
      '<div class="cp-tiles">' +
        tiles(
          [
            ['充电订单', '本月充电：0.00度', 'chargeOrders'],
            ['占位订单', '本月占位：0次', 'occupancy'],
            ['支付账单', '本月消费：¥0.00', 'payments'],
            ['家充记录', '暂未绑定', 'home'],
          ].map(([n, t, id]) => btn(n + '<p>' + t + '</p>', id)),
        ) +
        '</div>' +
        card(
          rows([
            ['支付设置', '', 'paymentSetup'],
            ['停车减免', '', 'discount'],
            ['申请发票', '', 'invoices'],
            ['通知设置', '', 'chargeAlerts'],
          ]),
        ),
    ),
  );
  add(
    'paymentSetup',
    '信用支付设置',
    233,
    () =>
      card(
        rows(
          ['积分信用', '芝麻信用分', '微信支付分'].map((t, i) => [
            t + '<p>' + ['单次上限 1,500 积分', '开通要求 550 分', '开通要求 500 分'][i] + '</p>',
            '未开通',
            'stop',
          ]),
        ),
        '先充后付（按下列顺序支付）',
      ) + card('开通信用支付后，可按顺序抵扣充电费用。', '功能说明'),
  );
  add(
    'discount',
    '停车减免规则',
    2379,
    () =>
      card('部分合作站点支持停车减免，具体以场站规则为准。请核对充电时使用的车牌。') +
      tiles(
        ['粤', '·', '•', '•', '•', '•', '•', '•'].map((t) => '<span>' + t + '</span>'),
        8,
      ),
  );
  add('invoices', '可开票订单', 261, () => row('开票记录', '', 'invoiceHistory') + empty('暂无可开票订单'));
  add('invoiceHistory', '开票记录', 263, () => row('2026年12月') + empty('没有开票记录'));
  add(
    'payments',
    '支付账单',
    (d) => [590, 591, 592][d.payment || 0],
    (d) =>
      row((d.periodLabel || '本月') + ' ▾', '消费金额：0.00元', 'paymentDates') +
      tiles(
        ['全部', '支付', '退款'].map((t, i) => choice(t, 'payment', i, (d.payment || 0) === i)),
        3,
      ) +
      empty('没有账单'),
  );
  add(
    'paymentDates',
    '选择时间',
    593,
    (d) =>
      rows(
        ['近三个月', '上月', '本月'].map((t) => [
          t,
          (d.pendingDate || '本月') === t ? '✓' : '',
          'periodLabel:' + t,
        ]),
      ) + foot('确定', 'savePeriod', true).replace('上一步', '取消'),
  );
  add('chargeGuide','充电指南','D19-E102 / D19-E103 / D19-E108',() =>
    art('guideHero','充电指南') + storyList('充电指南','充电指南、家充桩选购使用指导、充电分享',9,[
      ['guide-1','鸿蒙智行智能充电服务（2026年11月28日更新）','官方充电小顾问','187.8w','guideArticle'],
      ['guide-2','先充电，后付费！一步开启“不花钱”的充电体验（20…','官方充电小顾问','19.2w'],
      ['guide-3','为什么等车期间要安装家充桩','官方充电小顾问','104.2w'],
      [null,'华为家充桩｜鸿蒙智行官方…','官方充电小顾问','40.8w'],
      ['guide-5','购买家充桩，如何不踩雷？','官方充电小顾问','7.5w'],
      ['guide-6','交流慢充无法拔枪怎么办？','官方充电小顾问','1.9w'],
      ['guide-7','超充快充无法拔枪怎么办','官方充电小顾问','8.6w'],
      ['guide-8','车辆补能｜充电服务操作指南','官方产品经理','3.0w'],
      ['guide-9','车辆补能｜华为家充桩操作指南','官方充电小顾问','1.7w'],
    ]));
  const bills = [
    ['2026/08/23 16:58:56', '22.02', '25.44', '456'],
    ['2026/08/07 20:43:36', '43.75', '31.68', '452'],
  ];
  add(
    'chargeOrders',
    '充电订单',
    1455,
    () =>
      bills
        .map(([date, kwh, sum, gun], i) =>
          card(
            btn(
              `<div>${date}<span>已支付</span></div>${stations[0].name}(${gun}号枪)<br>${kwh}度/¥${sum}`,
              i ? 'billSummary' : 'bill',
              'cp-order',
            ) + btn('写评价', 'stop', 'cp-link'),
          ),
        )
        .join('') + '<p>— 没有更多订单了 —</p>',
  );
  // HIMA-20261219 r04. Keep the historical second-order URL stable.
  const receipts = [
    ['21.45', '3.99', '6684', 'A011', '16:59:02', '2026/08/23', '20:13:37', '03:14:35', '20:13:53'],
    ['21.38', '10.30', '6388', 'A00D', '20:43:42', '2026/08/08', '03:04:46', '06:21:04', '03:05:05'],
  ];
  function receipt(i) {
    const [date, kwh, total] = bills[i];
    const [power, service, order, pile, start, endDay, endTime, duration, paid] = receipts[i];
    return '<h3 class="capture-finished">充电已结束</h3><p>本次消费已完成结算，感谢您的使用</p>' +
      '<div class="cp-receipt"><section>' +
      card(rows([
        ['充电', '¥' + total],
        ['电费', '¥' + power],
        ['充电服务费', '¥' + service],
        ['总费用', '¥' + total],
      ]), '费用信息') + '</section><section>' +
      card(rows([
        ['订单编号', '0585••••' + order],
        ['充电站', stations[0].name],
        ['充电桩', 'CN4403••••' + pile],
        ['充电方式', '扫码充电'],
        ['车牌号', '粤B•••••'],
        ['开始时间', date.slice(0, 10) + ' ' + start],
        ['结束时间', endDay + ' ' + endTime],
        ['充电时长', duration],
        ['充电度数', kwh + '度'],
        ['结束原因', '电池已充电至设置的SOC上限，车辆主动停止'],
      ]), '订单信息') + '</section><section>' +
      card(rows([
        ['支付方式', '芝麻信用分'],
        ['消费金额', '¥' + total],
        ['支付时间', endDay + ' ' + paid],
      ]), '支付信息') + '</section></div>' + foot('申请发票', 'invoices');
  }
  add('bill', '订单详情', 'D19-E777 / D19-E778', () => receipt(0));
  add('billSummary', '订单详情', 'D19-E780 / D19-E781', () => receipt(1));
  const endOrders = '<p class="cp-end">— 没有更多订单了 —</p>';
  add('software', '软件订单', 'D19-E161 / E1452', () =>
    [
      ['2026/05/22 15:57','package','无麦K歌 适配M6/M9/M8/M7 一次性购买','499','1779••••1946'],
      ['2026/03/09 10:30','membership','爱奇艺黄金VIP会员年卡 年卡黄金VIP会员','258','1773••••6533'],
    ].map(([date,img,name,sum,number]) => card(
      '<div class="cp-placed">'+date+'<span>交易关闭</span></div>'+
      '<div class="cp-item">'+art(img,name)+'<div>'+name+'<p>x1</p></div><span>¥'+sum+'</span></div>'+
      '<div class="cp-number">订单编号　'+number+'</div>'+
      '<div class="cp-total">合计　<span>¥'+sum+'</span></div>',
    )).join('')+endOrders);
  add('occupancy', '占位订单', 2091, () => empty('没有订单'));
  // D19-E784, E788–794 and E177. Separate matching vehicles are separate orders.
  // Only the last S9 has an observed detail path. No phone, name or order ID from the captures.
  const m6Long=['m6','问界 M6 Max+ 长续航版 · 纯电 · 后驱 · 五座 · 钛空银 · 电光橙 · 21英寸黑曜风刃轮毂 · 有副…','303,800'];
  const lastS9=['s9','享界 S9 Max · 纯电 · 四驱 · 五座 · 100度 · 浩宇蓝 · 琥珀棕 · 21英寸星辉锻铣轮毂 · 标准套件 · 无智能投影巨幕系统 · 有后排零重力座椅套装 · 物理外后视镜 · 无智慧电动门'];
  const closedOrders=[
    ['v8max','享界 V8 Max · 800V 增程 · 后驱 · 七座 · 56度电池包 · 旷野金 · 摩卡棕 · 19英寸六芒星恒轮…','331,800','timeline'],
    ['v8ultra','享界 V8 Ultra · 800V 增程 · 后驱 · 七座 · 56度电池包 · 云雾白 · 摩卡棕 · 19英寸六芒星恒轮…','365,800','noHistory'],
    ['newm8','问界 新M8',null,'oldHistory'],
    ['h5','尚界 H5 Pro · 增程 · 后驱 · 五座 · 原野绿 · 琥珀棕 · 20英寸多辐星璨轮毂 · 有科技选装','176,800'],
    ['rx','智界 RX Ultra+ · 纯电 · 四驱 · 五座 · 闪蝶蓝 · 赤影白 · 22英寸五辐锋影轮毂 · 有主驾智能环抱…'],
    ['h5max','尚界 H5 Max+ · 增程 · 后驱 · 五座 · 原野绿 · 琥珀棕 · 20英寸多辐星璨轮毂 · 有科技选装','196,800'],
    ['m6ice','问界 M6 Max · 纯电 · 后驱 · 五座 · 流光青 · 电光橙 · 21英寸黑曜风刃轮毂 · 无后排娱乐屏…','253,800'],
    ['m6','问界 M6 Max+ · 纯电 · 后驱 · 五座 · 钛空银 · 电光橙 · 21英寸黑曜风刃轮毂 · 无后排娱乐屏套…','273,800'],
    m6Long,m6Long,
    ['h5green','尚界 H5 Pro · 增程 · 后驱 · 五座 · 原野绿 · 凝夜紫 · 20英寸多辐轮毂 · 有科技选装'],
    ['r7','智界 R7 Ultra · 纯电 · 四驱 · 五座 · 暗夜紫 · 标配黑曜套件 · 赤茶橘 · 21英寸黑曜双十辐高性…','335,800'],
    ['s9tblue','享界 S9T Ultra · 纯电 · 四驱 · 五座 · 100度电池包 · 浩宇蓝 · 松露棕 · 21英寸星辉锻铣轮毂 · 标…','408,800'],
    ['z7t','尚界 Z7T Max+ · 五座 · 纯电 · 后驱 · 晚山新绿 · 20英寸双五辐炫金轮毂 · 有运动套件 · 闪金…','288,800'],
    ['s9t','享界 S9T Ultra · 纯电 · 四驱 · 五座 · 100度电池包 · 星玫粉 · 星云红 · 21英寸星辉锻铣轮毂 · 标…','412,800'],
    m6Long,
    ['v9','七座 · 四驱 · 智界 V9 Ultra+ · 增程 · 有森林级车载制氧系统 · 有尊享零重力座椅 · 53度电池…'],
    ['z7tultra','尚界 Z7T Ultra · 五座 · 纯电 · 四驱 · 晚山新绿 · 20英寸双五辐黑曜轮毂 · 有运动套件 · 闪金…','324,800'],
    ['m9','问界 M9'],
    ['z7tmax','尚界 Z7T Max · 五座 · 纯电 · 后驱 · 晚山新绿 · 20英寸双五辐星芒轮毂 · 有运动套件 · 缥云…','263,800'],
    ['m8','问界 M8 Max · 增程 · 五座 · 长续航 · 无踏板 · 896线双光路图像级激光雷达 · 无智能激光投影…','395,800'],
    ['s9', lastS9[1].split(' · 无智能')[0]+'…'], lastS9,
  ];
  function orderCar([img,name,value], detail=false) {
    return art('order-'+img+'.jpg',name.split(' · ')[0])+'<span><span class="cp-trim">'+name+
      '</span><span class="cp-quote">'+(value?'¥ '+value:'暂无报价')+'</span>'+(detail?'x1':'')+'</span>';
  }
  const actions = (history,repeat='stop') =>
    btn('订单历史',history||'stop','cp-link')+btn('再次订购',repeat,'cp-link');
  add('purchase','购车订单','D19-E784 / D19-E788 / D19-E789 / D19-E790 / D19-E791 / D19-E177 / D19-E792 / D19-E794',() =>
    closedOrders.map((order,i)=>{
      const last=order===lastS9;
      return card('<div class="cp-status">交易关闭</div>'+
        (last?btn(orderCar(order),'purchaseDetail','cp-auto'):'<div class="cp-auto">'+orderCar(order)+'</div>')+
        '<div class="cp-links">'+actions(last?'purchaseHistory':order[3],i<3?'showroom':'stop')+'</div>');
    }).join('')+endOrders);
  const historyBody=(number,closed,submitted)=>
    row('订单编号',number)+'<ol class="cp-time"><li>交易关闭<p>'+closed+
      '</p></li><li>提交订单<p>'+submitted+'</p></li></ol>';
  add('timeline','订单历史',2067,()=>historyBody('2873••••0508','2026/12/15 10:23:19','2026/12/14 16:22:52'));
  add('oldHistory','订单历史','D19-E785 / D19-E786',()=>historyBody('2873••••8806','2026/10/27 17:43:04','2026/10/27 16:38:35'));
  function addOrderDetails(){
    const offers=[
      [art('order-trunk.jpg','TPE后备箱垫'),'TPE后备箱垫 适配…','368'],
      [art('order-mate.jpg','HUAWEI Mate X8'),'HUAWEI Mate X8','13999'],
      ['<img class="j-banner" alt="华为家充桩" src="./assets/d19/wallbox.webp">','华为家充桩 7…','3800'],
    ].map(([img,name,price])=>'<div>'+img+'<span>'+name+'</span><small>¥'+price+'</small></div>').join('');
    add('purchaseDetail','订单详情','D19-E795 / D19-E797 / D19-E798',()=>
      pair(
        '<h2>交易关闭</h2>'+card('<div class="cp-auto">'+orderCar(lastS9,true)+'</div>')+
        '<h3 class="cp-recommend">为您准备'+btn('更多 '+svg('chevron'),'stop')+'</h3><div class="cp-offers">'+offers+'</div>',
        card('华为智能生活馆 · 深圳卓悦中心'+
          '<p>营业时间　10:00–22:00</p><p>地址　广东省深圳市福田区福田街道岗厦社区福华路346号岗厦城 L1-L2</p>'+
          '<div class="cp-contact">'+btn(svg('phone')+' 打电话','stop')+btn(svg('navigation')+' 14.67km','purchaseMap')+'</div>','体验中心')+
        card(rows([['订单编号','2873••••7386'],['下单时间','2025/11/12 22:23:49'],['支付意向金','¥ 0'],['支付定金','¥ 3000']]),'订单信息')+
        card(rows([['姓名','••'],['手机','•••••••••••']]),'购买人信息'),
      )+'<footer class="j-foot cp-links">'+actions('purchaseHistory')+'</footer>');
    add('purchaseHistory','订单历史','D19-E799 / D19-E800',()=>
      historyBody('2873••••7386','2025/11/12 22:27:40','2025/11/12 22:23:49'));
    add('purchaseMap','导航选择','D19-E803',()=>
      btn('发送到车','stop')+btn('高德地图','stop')+btn('取消','back'));
  }
  add('noHistory', '订单历史', 2064, () => empty('这笔订单没有历史节点样本'));
  add('mall','精选订单','D19-E163 / D19-E164 / D19-E165',() => [
    ['2026/03/09 10:29','nova15u','【鸿蒙智行专享】nova 15 Ultra 256GB 带感绿 双卡…','4199'],
    ['2026/03/09 10:28','blanket','尊享羊绒毛毯 浅棕色','3480'],
    ['2026/01/30 14:56','nova15p','【鸿蒙智行专享】nova 15 Pro 256GB 好搭紫 双卡…','3499'],
    ['2025/12/29 18:09','rope','【精选用户专享】鸿蒙智选 沃莱智能跳绳S2 曜石黑…','109'],
    ['2025/12/05 18:33','mate80','【精选用户专享】HUAWEI Mate 80 Pro Max…','7999'],
    ['2025/12/02 10:49','mate80','【精选用户专享】HUAWEI Mate 80 Pro 12GB+512GB…','6499'],
    ['2025/10/25 17:55','scent','檀玛香氛（大师系列）适配智界 · 瑰意单支装','158'],
  ].map(([stamp,key,name,price],i)=>card(
    '<section class="cp-shipment"><div><time>'+stamp+'</time><span>交易关闭</span></div>'+
    btn(art('order-'+key+'.jpg','')+'<span>'+name+'<small>×1</small></span><b>¥'+price+'</b>',
      i?'notSampled':'mallDetail','cp-shipment-item')+
    '<small>订单编号　•••••••••••••••</small><div>共计　<b>¥'+price+'</b></div></section>')).join('')+
    '<p class="cp-finish">— 没有更多订单了 —</p>');
  add('mallDetail', '订单详情', 2085, () => '<p class="cp-limit">真机记录仅加载了标题，暂无详情内容</p>');
  add(
    'after',
    '售后/退款',
    (d) => [2129, 2127, 2131][d.afterTab],
    (d) =>
      tiles(
        ['售后申请', '售后进度', '退款进度'].map((n, i) => choice(n, 'refundTab', i, d.afterTab === i)),
        3,
      ) +
      (d.afterTab === 2
        ? [
            ['109.00', '2025-12-29 18:12:52'],
            ['7999.00', '2025-12-19 10:16:52'],
            ['6499.00', '2025-12-17 10:10:53'],
          ]
            .map(([sum, date]) =>
              card(row('退款金额', '¥' + sum) + row('退款状态', '退款成功') + row(date, '退款详情', 'stop')),
            )
            .join('')
        : empty(d.afterTab ? '您没有该类记录' : '没有可申请的订单')),
  );
  add(
    'etc',
    'ETC服务',
    2176,
    () =>
      card(
        '是否前往车载内置 ETC 服务开通？' + row('支持广东、福建、重庆、四川等地区') + row('无需安装设备，快速通行'),
      ) + foot('开通', 'stop', true).replace('上一步', '取消'),
  );
  add(
    'swap',
    '置换服务',
    2186,
    (d) =>
      card(
        row('姓名', '<input placeholder="请输入姓名" aria-label="姓名">') +
          row('手机号', '<input type="tel" placeholder="请输入手机号" aria-label="手机号">') +
          row('验证码', '获取验证码', 'stop') +
          row('旧车车型','请选择旧车车型','oldBrand')+row('车辆所在地','请选择所在地','stop')+row('意向车型',d.intentName||'请选择','intention')+row('意向门店','请选择','stop')+row('认证二手车','','used'),
      ) + foot('我要卖车', 'stop'),
  );
  add(
    'travel',
    '尊出行',
    (d) => (d.charter ? 2199 : 2196),
    (d) =>
      tiles(['租车出行', '包车出行'].map((t, i) => choice(t, 'charter', i, (d.charter || 0) === i))) +
      pair(
        card(
          row('合肥', '请输入取车地点', 'travelArea') +
            row('合肥', '请输入还车地点', 'travelArea') +
            row('12月15日 15:15', '12月18日 15:15'),
        ) + art('travel', '尊界 V800 上海专享'),
        d.charter
          ? card(
              tiles(
                ['¥2,688<br>4小时(75km)', '¥3,368<br>8小时(150km)'].map((n, i) =>
                  choice(n, 'ride', i, (d.ride ?? 1) === i),
                ),
              ) + row('服务权益', '专属管家'),
              '选择套餐',
            )
          : card(row('尊界 V800', '上海专享'), '选择车型'),
      ) +
      foot('立即预订', 'stop'),
  );
  add('travelArea', '提示', 2191, () => card('当前已开通城市为合肥市、上海市。') + foot('知道了', 'back'));
  add(
    'parkingRemote',
    '遥控泊车辅助',
    2275,
    () => card('遥控泊车辅助需要开通数字车钥匙') + foot('开通', 'stop', true).replace('上一步', '取消'),
  );
  add(
    'valet',
    '泊车代驾辅助',
    2278,
    () =>
      card('为了保障您的用车安全，本次操作需验证您的身份。点击确定以继续。') +
      foot('确定', 'stop', true).replace('上一步', '取消'),
  );
  add(
    'sceneConsent',
    '“智慧场景”隐私声明与用户协议',
    2361,
    () =>
      card('请阅读智慧场景隐私声明与用户协议。此处仅展示入口，未授权服务。') +
      foot('同意', 'stop', true).replace('上一步', '取消'),
  );
  add('cooler', '冷暖箱', 2269, () =>
    pair(
      art('cooler', '车内冷暖箱'),
      card(
        tiles(
          ['关闭', '制冷', '制热'].map((n, i) => btn(n, 'offline', i ? '' : 'on')),
          3,
        ) + row('温度', '--'),
        '工作模式',
      ) + card(row('定时关闭', '请选择', 'offline')),
    ),
  );
  add(
    'prepare',
    '一键备车',
    2281,
    () =>
      art('ready', '立即备车或预约备车') +
      card(row('立即备车', '关闭', 'offline') + row('立即备车设置', '', 'stop')) +
      foot('新建预约备车', 'planCar'),
  );
  const equipment = [
    '空调',
    '空气净化',
    '前除霜',
    '座椅加热',
    '座椅通风',
    '方向盘加热',
    '后视镜加热',
    '冷暖箱',
    '电池预热',
  ];
  add(
    'planCar',
    '新建备车计划',
    2283,
    (d) =>
      pair(
        card(
          row('出行时间', '<input type="time" aria-label="出行时间">') +
            row('周期', '单次') +
            '<label class="j-row plan-weekday">法定工作日<small><input type="checkbox" aria-label="法定工作日"></small></label>' +
            row('名称', '<input aria-label="计划名称" placeholder="请输入" maxlength="20">'),
        ),
        [equipment.slice(0, 3), equipment.slice(3, 7), equipment.slice(7)]
          .map((list) =>
            card(
              list
                .map(
                  (t) =>
                    `<label class="j-row">${t}<small><input type="checkbox" aria-label="${t}"></small></label>`,
                )
                .join(''),
            ),
          )
          .join(''),
      ) + foot('保存', 'validatePlan'),
  );
  add(
    'messages',
    '消息',
    1700,
    () =>
      tiles(
        ['系统消息', '服务消息', '车辆消息', '互动消息'].map((t, i) =>
          btn(svg(['bell', 'shield', 'car', 'comment'][i]) + '<br>' + t, i===2?'vehicleMessages':'stop'),
        ),
        4,
      ) + btn(svg('search'), 'messageSearch', 'capture-search').replace('<button ', '<button aria-label="搜索好友、群聊、会话" ') +
      card(
        rows([
          ['官方运营经理<br><small>零下20°C自驾1千公里真实体验</small>', '12/12', 'conversation'],
          ['官方产品经理<br><small>不下雪，也要防结冰</small>', '12/10', 'stop'],
          ['官方充电小顾问<br><small>掌握高效技巧！解锁8大智慧补能体验</small>', '12/06', 'chargeGuide'],
          ['官方资讯<br><small>还记得你的第一台鸿蒙设备吗？</small>', '12/03', 'announcements'],
          ['参见', '12/01', 'stop'],
          ['官方活动福利官', '11/30', 'stop'],
        ]),
      ),
  );
  function mount(node, d, id) {
    if (id === 'messages') {
      const bar = node.querySelector('.replica-route-bar');
      bar.querySelector('.capture-search')?.remove();
      bar.append(node.querySelector('.j-flow .capture-search'));
    }
    // E604 has a single search line alongside Back. Keep this input in the
    // route so focus, IME avoidance and the query survive a simulated fold.
    const bar = node.querySelector('.replica-route-bar');
    bar?.querySelector('.cp-destination')?.remove();
    const search = node.querySelector('.j-flow .cp-input');
    if (search) {
      bar.append(search.closest('.cp-destination'));
      search.oninput = () => {
        const text = search.value.trim();
        node.querySelector('.cp-results').innerHTML = text ? results({ query: text }) : '';
      };
      search.focus({ preventScroll: true });
    }
    const mapEl = node.querySelector('.cp-map');
    if (!mapEl) return;
    const drawer = node.querySelector('.cp-drawer'),
      grip = node.querySelector('.cp-grab');
    const updateLabels = window.HimaMapPlans?.watch?.(mapEl);
    const mapState = (d[id] ||= { x: 0, y: 0, zoom: 1 });
    const paint = () => {
      const z = mapState.zoom;
      for (const [key, size] of [
        ['x', mapEl.clientWidth],
        ['y', mapEl.clientHeight],
      ]) {
        const limit = (size * (z * 1.16 - 1)) / 2;
        mapState[key] = Math.min(limit, Math.max(-limit, mapState[key]));
      }
      const { x, y } = mapState;
      mapEl.style.setProperty('--cp-x', x + 'px');
      mapEl.style.setProperty('--cp-y', y + 'px');
      mapEl.style.setProperty('--cp-zoom', z);
      mapEl.querySelectorAll('.cp-pin').forEach((el, i) => {
        // Keep pins in the unoccluded part of the map on the wide floating-list layout.
        el.style.setProperty('--pin-x', .5 + (i ? .16 : -.15) * z);
        el.style.left = 'calc(var(--cp-reserve,0px) + (100% - var(--cp-reserve,0px)) * var(--pin-x))';
        el.style.top = 45 + (i ? -12 : 9) * z + '%';
      });
      updateLabels?.();
    };
    paint();
    // Re-opening a child sheet can redraw the parent. Retain the selected station.
    if (drawer && stations[d.pin]) {
      drawer.querySelector('.cp-results').innerHTML = results(d);
      mapEl.querySelectorAll('.cp-pin').forEach((p, i) => p.setAttribute('aria-pressed', String(i === d.pin)));
    }
    let suppress = false;
    function drag(el, start, move, end) {
      el.onpointerdown = (e) => {
        if (e.button !== 0 || e.target.closest('.cp-tools,.cp-pin')) return;
        const scale = el.getBoundingClientRect().width / el.offsetWidth;
        el.setPointerCapture(e.pointerId);
        const x = e.clientX,
          y = e.clientY;
        start();
        el.onpointermove = (ev) => {
          if (e.pointerId === ev.pointerId) move((ev.clientX - x) / scale, (ev.clientY - y) / scale);
        };
        el.onpointerup = el.onpointercancel = (ev) => {
          el.onpointermove = null;
          end((ev.clientY - y) / scale);
        };
      };
    }
    let ox, oy;
    drag(
      mapEl,
      () => {
        ox = mapState.x;
        oy = mapState.y;
      },
      (x, y) => {
        mapState.x = ox + x;
        mapState.y = oy + y;
        paint();
      },
      () => {},
    );
    mapEl.onwheel = (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      mapState.zoom = Math.max(1, Math.min(2.6, mapState.zoom - e.deltaY * 0.003));
      paint();
    };
    const expand = (active) => {
      d.expanded = active;
      drawer.dataset.expanded = String(active);
      drawer.querySelectorAll('[data-go="drawer"]').forEach(button=>button.setAttribute('aria-expanded', String(active)));
      node.dataset.evidence = 'r07 · E' + (active ? '220' : '602') + '　充电地图 · r02/r03 历史截图' +
        (d.pin == null ? '' : ' · 单站选择为本地模拟');
    };
    if (grip) {
      let height;
      drag(
        grip,
        () => {
          height = drawer.offsetHeight;
          drawer.style.transition = 'none';
        },
        (_, dy) => {
          drawer.style.height = height - dy + 'px';
        },
        (dy) => {
          drawer.style.transition = '';
          drawer.style.height = '';
          if (Math.abs(dy) > 8) {
            suppress = true;
            expand(dy < 0);
            setTimeout(() => (suppress = false), 300);
          }
        },
      );
      let touchStart;
      drawer.addEventListener(
        'touchstart',
        (e) => {
          touchStart = grip.offsetWidth ? e.touches[0].clientY : null;
        },
        { passive: true },
      );
      drawer.addEventListener(
        'touchend',
        (e) => {
          if (e.target.closest('.cp-grab,.cp-chips') || !touchStart) return;
          const delta = e.changedTouches[0].clientY - touchStart;
          if (delta < -32) expand(true);
          if (
            delta > 32 &&
            drawer.querySelector('.cp-results').scrollTop <= 0 &&
            drawer.querySelector('.cp-list').scrollTop <= 0
          )
            expand(false);
        },
        { passive: true },
      );
      drawer.onwheel = (e) => {
        if (!grip.offsetWidth) return;
        const list = drawer.querySelector('.cp-results');
        if (e.deltaY > 0 && !d.expanded) expand(true);
        else if (e.deltaY < 0 && list.scrollTop === 0 && list.parentElement.scrollTop === 0 && d.expanded)
          expand(false);
      };
    }
    node.querySelector('.cp-stage').onclick = (e) => {
      const control = e.target.closest('[data-go]');
      if (!control) return;
      const [key, val] = control.dataset.go.split(':');
      if (!['drawer', 'locate', 'center', 'zoom'].includes(key)) return;
      e.stopPropagation();
      if (key === 'drawer') {
        if (!suppress) expand(!d.expanded);
        return;
      }
      if (key === 'locate') {
        d.tags = [];
        drawer.querySelectorAll('.cp-chips button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        const i = Number(val);
        d.pin = i;
        d.stationIndex = i;
        drawer.querySelector('.cp-results').innerHTML = results(d);
        drawer.querySelector('.cp-results').scrollTop = 0;
        expand(false);
        mapEl
          .querySelectorAll('.cp-pin')
          .forEach((p, j) => p.setAttribute('aria-pressed', i === j ? 'true' : 'false'));
        return;
      }
      if (key === 'center') {
        delete d.pin;
        delete d.stationIndex;
        if (drawer) expand(d.expanded || false);
        Object.assign(mapState, { x: 0, y: 0, zoom: 1 });
        if (drawer) {
          drawer.querySelector('.cp-results').innerHTML = results(d);
          mapEl.querySelectorAll('.cp-pin').forEach((p) => p.removeAttribute('aria-pressed'));
        }
      } else mapState.zoom = Math.max(1, Math.min(2.6, mapState.zoom + Number(val) * 0.25));
      paint();
    };
  }
  function handle({ node, action, val, d, draw, notify }) {
    const toggle = (arr, name) => (arr.includes(name) ? arr.filter((t) => t !== name) : [...arr, name]);
    function previous() {
      const parent = [...screen.querySelectorAll('[data-journey]:not(.j-leaving)')].at(-2);
      parent?.dispatchEvent(new Event('refreshJourney'));
      history.back();
    }
    switch (action) {
      case 'stationPreview':
        notify('只有站点列表截图，暂无该站详情');
        return true;
      case 'filters':
        d.pending = [...(d.tags || [])];
        return false;
      case 'paymentDates':
        d.pendingDate = d.periodLabel;
        return false;
      case 'periodLabel':
        d.pendingDate = val;
        break;
      case 'savePeriod':
        d.periodLabel = d.pendingDate || '本月';
        previous();
        return true;
      case 'payment':
      case 'charter':
      case 'ride':
        d[action] = Number(val);
        break;
      case 'refundTab':
        d.afterTab = Number(val);
        break;
      case 'tag':
        d.pending = toggle(d.pending || [], val);
        break;
      case 'resetTags':
        d.pending = [];
        break;
      case 'applyTags':
        delete d.pin;
        d.tags = d.pending || [];
        d.expanded = true;
        previous();
        return true;
      case 'clearStations':
        d.tags = [];
        if (node.querySelector('.cp-input')) {
          node.querySelector('.cp-input').value = '';
          node.querySelector('.cp-results').innerHTML = '';
          return true;
        }
        break;
      case 'quickFilter':
        delete d.pin;
        d.tags = toggle(d.tags || [], val);
        d.expanded = true;
        break;
      case 'sortBy':
        d.sort = Number(val);
        previous();
        return true;
      case 'validatePlan': {
        const time = node.querySelector('[type=time]');
        if (!time.value) {
          time.focus();
          notify('请选择出行时间');
        } else if (!node.querySelector('label.j-row:not(.plan-weekday) input[type=checkbox]:checked')) notify('请选择备车项目');
        else notify('车辆不在线，未保存计划');
        return true;
      }
      default:
        return false;
    }
    draw();
    return true;
  }
  return {
    mount,
    handle,
    addOrderDetails,
    sheets: [
      'purchaseMap',
      'parking',
      'sorting',
      'filters',
      'paymentDates',
      'parkingRemote',
      'valet',
      'etc',
      'sceneConsent',
      'travelArea',
    ],
  };
};
