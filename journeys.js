// E numbers refer to HIMA r07 frames. Navigation is local and never sends form values.
(() => {
  const catalog = {},
    add = (id, title, ref, render) => (catalog[id] = { title, ref, render });
  const btn = (text, go, cls = '') => `<button class="${cls}" data-go="${go}">${text}</button>`;
  const row = (label, val = '', go = '') =>
    go
      ? btn(`<span>${label}</span><small>${val}</small>${svg('chevron')}`, go, 'j-row')
      : `<div class="j-row"><span>${label}</span><small>${val}</small></div>`;
  const rows = (items) => items.map((i) => row(...i)).join('');
  const card = (html, title = '') => (title ? `<h3>${title}</h3>` : '') + `<div class="j-card">${html}</div>`;
  const pair = (a, b) => `<div class="j-pair"><div>${a}</div><div>${b}</div></div>`;
  const tiles = (items, cols = 2) => `<div class="j-grid" style="--n:${cols}">${items.join('')}</div>`;
  const foot = (text, go, prev = false) =>
    `<footer class="j-foot">${prev ? btn('上一步', 'back') : ''}${btn(text, go, 'j-primary')}</footer>`;
  const tabs = (ids, current) =>
    `<div class="j-tabs">${ids.map(([name, id]) => btn(name, id === current ? 'stay' : 'tab:' + id, id === current ? 'on' : '')).join('')}</div>`;
  const choice = (text, type, value, selected, disabled = false) =>
    `<button data-go="${type}:${value}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>${text}</button>`;
  const art = (name, label) => name.endsWith('.jpg')
    ? '<img class="j-banner" src="./assets/journeys/' + name + '" alt="' + label + '">'
    : `<img class="j-banner" src="./assets/journeys/${name}.webp${['charger','ads'].includes(name) ? '?v=24' : ''}" alt="${label}">`;
  const carPic = (v) =>
    art(v.managed ? 'm6card' : v.default ? 'ultra' : 'maxcard', v.model).replace('j-banner', 'j-car');
  const vehicle = (v) =>
    card(
      `<div class="j-vehicle">${carPic(v)}<div>${v.model}<p>${v.managed ? '我管理的车辆' : '授权我的车辆'}</p></div></div>`,
    );
  const empty = (text) => `<div class="j-empty">${art('emptyBox', '')}${text}</div>`;
  const meter = (percent, warn = false) =>
    `<div class="j-meter ${warn ? 'warn' : ''}"><i style="width:${percent}%"></i></div>`;
  const statusTabs = (id) =>
    tabs(
      [
        ['状况', 'status'],
        ['胎压', 'tires'],
        ['提醒', 'alerts'],
      ],
      id,
    );
  add(
    'status',
    '车辆状态',
    (d) => (d.v.managed ? 1368 : d.v.default ? 1393 : 1400),
    ({ v }) =>
      statusTabs('status') +
      card(
        rows(
          [
            ['总里程', v.managed ? '0 km' : (v.default ? 124.5 : 1060.9) + ' km'],
            ...(v.managed ? [['增程器里程', '0 km']] : []),
            ['小计里程', v.managed ? '0 km' : (v.default ? 124.2 : 1060.7) + ' km'],
            ['平均电耗', v.managed ? '0 kWh/100km' : v.default ? '32.58 kWh/100km' : '21.13 kWh/100km'],
            ...(v.managed ? [['平均油耗', '0 L/100km']] : []),
            ['PM2.5', (v.managed ? '0' : v.default ? '--' : '9') + ' μg/m³'],
            ['车辆行驶状态', '--（车辆不在线）'],
            ['车辆挡位', v.managed ? 'N挡' : 'P挡'],
            ['远光灯状态', '已关闭'],
            ['近光灯状态', v.managed || v.default ? '已关闭' : '已开启'],
            ['后视镜加热状态', '左(未加热) / 右(未加热)'],
            ['后视镜折叠状态', v.managed ? '左(折叠) / 右(折叠)' : '左(展开) / 右(展开)'],
            ['遮阳帘状态', v.default ? '已打开' : '已关闭'],
            ['电池预热状态', '未加热'],
          ],
        ),
      ) +
      '<p>状态更新 ' + (v.managed ? '2026/02/04 10:32' : v.default ? '2026/09/23 16:52' : '2026/03/24 18:53') + '</p>',
  );
  const tires = ['左前', '右前', '左后', '右后'];
  add(
    'tires',
    '车辆状态',
    (d) => (d.v.managed ? 1370 : 1401),
    ({ v }) =>
      statusTabs('tires') +
      `<div class="j-tires"><i><img src="./assets/journeys/tire.webp" width="494" height="1080" alt="轮位示意"></i>${tires.map((n) => `<div aria-label="${n}">${v.managed ? '<span><b class="warn">ⓘ 低压</b> <br>0.0 bar</span><br><span>正常 <br>0℃</span>' : '<span>正常 <br>' + (n.endsWith('前') ? '2.4' : '2.5') + ' bar</span><br><span>正常 <br>19℃</span>'}</div>`).join('')}</div><p>${v.managed ? '状态更新 2026/02/04 10:32' : '状态更新 2026/03/24 18:53'}</p>`,
  );
  add(
    'alerts',
    '车辆状态',
    ({v}) => v.managed ? 'D19-E616' : v.default ? 'D19-E625' : 'D19-E639',
    ({ v }) => statusTabs('alerts') + card(
      (v.managed ? ['左前/右前/左后/右后胎压异常'] :
        v.default ? ['车门未锁','右后车窗未关','左前胎压异常'] : ['右前车门未关'])
        .map(label => '<div class="hs-alert">' + label + '</div>').join(''), '状态提醒'),
  );
  for (const [id, title] of [
    ['report', '行车报告'],
    ['stats', '充电统计'],
  ]) {
    for (const monthly of [false, true]) {
      const current = id + (monthly ? 'Month' : '');
      add(
        current,
        title,
        (d) =>
          monthly
            ? id === 'report'
              ? d.period === 10
                ? 1524
                : d.period === 1 ? 1377 : 1376
              : d.period === 4
                ? 1530
                : d.period === 1 ? 1381 : 1380
            : id === 'report'
              ? d.period ? 1375 : 1374
              : 1379,
        (d) => {
          const label = !d.period
            ? (monthly ? '本月' : '本周') + '（数据更新至2026年12月14日）'
            : monthly ? d.period === 1 ? '上月' : '2026年' + (12 - d.period) + '月' : '上周';
          return (
            tabs(
              [
                ['周报', id],
                ['月报', id + 'Month'],
              ],
              current,
            ) +
            '<div class="j-period">' +
            btn('‹', 'earlier') +
            btn(label + ' ▾', monthly ? 'months' : 'weeks') +
            btn('›', 'later') +
            '</div>' +
            '<div class="j-empty">' +
            art('reportEmpty', '') +
            (id === 'report' ? '暂无行车数据' : '暂无数据') +
            '</div>' +
            (d.period ? '' : '<p>注：统计数据不包含今日，待夜间更新后，明日可查看</p>')
          );
        },
      );
    }
  }
  add(
    'months',
    '选择时间',
    1521,
    (d) =>
      '<h3>2026年</h3>' +
      tiles(
        Array.from({ length: 12 }, (_, i) => choice(i + 1 + '月', 'period', 11 - i, d.period === 11 - i)),
        6,
      ),
  );
  add(
    'weeks',
    '选择时间',
    1513,
    (d) =>
      '<div class="capture-weekdays"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div><h3>2026年11月</h3>' +
      tiles(
        Array.from({ length: 30 }, (_, i) => '<span>' + (i + 1) + '</span>'),
        7,
      ) +
      '<h3>2026年12月</h3>' +
      tiles(
        [
          '<span></span>',
          '<span></span>',
          ...Array.from({ length: 31 }, (_, i) =>
            choice(i + 1, 'period', i < 13 ? 1 : 0, i === 13 - d.period * 7, i < 6 || i > 13),
          ),
        ],
        7,
      ),
  );
  add('version', '车辆软件版本', 1383, (d) => card(row(d.v.model + '<br><small>V0.0.0</small>') + carPic(d.v)));
  const climateTabs = (id) =>
    tabs(
      [
        ['空调', 'air'],
        ['座椅', 'seat'],
      ],
      id,
    );
  add(
    'air',
    '空调',
    (d) => (d.v.managed ? (d.airMore ? 2258 : 1539) : 1464),
    ({ v, airMore }) =>
      climateTabs('air') +
      pair(
        `<div class="j-cabin"><strong>${v.managed ? '0' : '23.3'}°</strong>当前车内温度${art(v.managed ? 'cabin6' : 'cabin', '座舱')}</div>`,
        card(
          row('智能空调', svg('power'), 'offline') +
            tiles(
              [-1, -0.5, 0, 0.5, 1].map((t) => btn((v.temp + t).toFixed(1), 'offline', t ? '' : 'on')),
              5,
            ) +
            '<div class="hs-scale"></div><p>空调温度</p>' +
            tiles(
              ['空气循环', '除霜', '速冷', '速热'].map((n, i) =>
                btn(svg(['recirculate', 'defog', 'rapidCool', 'rapidHeat'][i]) + n, 'offline', 'capture-air-mode'),
              ),
              4,
            ) +
            (airMore ? btn(svg('recirculate') + '空气净化', 'offline', 'hs-clean capture-air-mode') : '') +
            btn(airMore ? '收起 ⌃' : '更多 ﹀', 'moreAir', 'hs-expand'),
        ) + card(row('车内高温保护', '<i class="hs-switch"></i>', 'offline')),
      ),
  );
  add(
    'seat',
    '空调',
    (d) => (d.v.managed ? 1540 : 1466),
    ({ v }) =>
      climateTabs('seat') +
      `<div class="j-seats">${art(v.managed ? 'seats6' : 'seats', '座椅布局')}${Array.from(
        { length: v.managed ? 4 : 6 },
        (_, i) =>
          `<div style="--x:${(i < 4 ? [30,70] : [37.5,62.5])[i%2]}%;top:${(v.managed ? [32.5,32.5,68,68] : [33.5,33.5,64,64,91,91])[i]}%">${['加热', '通风']
            .slice(0, i < 4 ? 2 : 1)
            .map((n) => `<button aria-label="${i + 1}号座椅${n}" data-go="offline"></button>`)
            .join('')}</div>`,
      ).join(
        '',
      )}</div><div class="j-seat-off">${btn('关闭座椅设置', 'offline')}</div><p>车内温度过高时，开启通风将同步打开空调</p>`,
  );
  add(
    'battery',
    '充电管理',
    (d) => (d.v.managed ? 1533 : 1469),
    ({ v }) =>
      pair(
        `<div class="j-power"><strong>${v.charge ?? '--'}<small>%</small></strong><span class="battery-phase">未充电<br>请插入充电枪</span>${art(v.managed ? 'power6' : 'power', '电池位置')}${btn('开始充电', 'offline')}</div>`,
        card('<div class="capture-limit">' + svg('batteryLimit') + '充电上限' + (v.managed ? 0 : 100) + '%</div>' +
          '<div class="capture-scale">50%' + meter(100) + '100%</div><div class="capture-ticks"><span>日常</span><span>长途</span></div>') +
          card(
            row(svg('clockDial') + '预约充电<br><small>' + (v.managed ? '到达充电上限或停止时间结束' : '到达充电上限结束') + '<br>仅慢充和部分快充桩支持预约充电</small>', '<i class="hs-switch"></i>', 'offline') +
              row('时段', v.managed ? '23:00 – 次日08:00' : '00:00 – 06:00') +
              row('智能电池健康管理', '', 'offline'),
          ),
      ),
  );
  add(
    'sentry',
    '哨兵模式',
    2272,
    () =>
      art('sentry', '哨兵模式') +
      '<p>离车后，车辆将通过传感器和摄像头监控周围活动，并录制视频。如有风险，将触发车辆报警，并及时向您发送 App 通知。</p>' +
      btn('立即开启', 'offline', 'hs-start') +
      card(row('预约开启<br><small>选择预约开启时间</small>', '<i class="hs-switch"></i>', 'offline')),
  );
  const keyTabs = (id) =>
    tabs(
      [
        ['手机钥匙', 'key'],
        ['穿戴钥匙', 'wear'],
      ],
      id,
    ) + art(id === 'key' ? 'key2263' : id, '未开通') +
    '<section class="key-cover"><div><b>未开通</b><small>' +
      (id==='key'?'本机支持蓝牙和NFC':'支持添加华为穿戴智能手表为钥匙') +
      '</small></div>'+art('key-emblem.jpg','问界')+'</section>';
  add(
    'key',
    '数字车钥匙',
    2263,
    () =>
      keyTabs('key') +
      card(row(svg('key') + '权限管理<br><small>检测手机钥匙权限设置，便于无感功能正常使用</small>', '', 'permission')) +
      card(row(svg('lock') + '无感功能<br><small>手机靠近可自动感应解锁，远离自动感应闭锁</small>')) +
      card(row(svg('scan') + 'NFC功能<br><small>手机靠近车辆NFC感应区域可解闭锁并启动车辆</small>')) +
      foot('申请手机钥匙', 'stop'),
  );
  add(
    'wear',
    '数字车钥匙',
    1486,
    () =>
      keyTabs('wear') +
      card(
        '<b>开通使用流程</b><div>点击「穿戴与车辆配对」，在华为运动健康的设备钱包中添加车钥匙。</div><h3>运动健康 · 钱包插件下载流程</h3><div>在运动健康中添加设备，选择钱包，按提示下载相关插件。</div>',
        '穿戴钥匙使用方法',
      ) +
      foot('申请穿戴钥匙', 'stop'),
  );
  add('permission', '权限管理', 2265, () =>
    ['蓝牙开关', '附近设备', '无感解闭锁'].map((n) => card(row(n, '请设置为“打开”', 'stop'))).join(''),
  );
  add(
    'vehicles',
    '我的车辆(3)',
    1426,
    () =>
      [...garage]
        .sort((a, b) => Number(!!b.default) - Number(!!a.default))
        .map((v) =>
          card(
            row(v.model, v.default ? '默认' : '') +
              carPic(v) +
              row('绑定状态', '已绑定') +
              row('实名认证状态', '已认证') +
              row('车架号', '•••••••••••••••••') + row('车牌号','无') +
              row(v.managed ? '授权管理' : '被授权详情', '', 'vehicle:' + garage.indexOf(v)),
          ),
        )
        .join('') + foot('添加车辆', 'stop'),
  );
  add(
    'auth',
    '被授权详情',
    (d) => (d.target?.default ? 1427 : 1431),
    (d) =>
      vehicle(d.target || d.v) +
      card(row('授权账号','•••••••••••') + row('授权有效期', '永久')) +
      card(
        rows([
          ['远程控制', '空调、车锁、车窗'],
          ['数字钥匙', '手机及穿戴设备'],
          ['车辆位置', '查看车辆所在位置'],
        ]),
        '授权功能范围',
      ),
  );
  add(
    'manage',
    '授权管理',
    1433,
    (d) =>
      card('<div class="capture-auth">' + (d.target || garage.find(i=>i.managed)).model + '<small>暂无车牌号</small>' + carPic(d.target || garage.find(i=>i.managed)) + btn('添加授权','stop','j-link') + '</div>') + card(rows(['01','02'].map(i=>['授权用户 '+i+'　家庭用户<br><small>授权范围：远程控制、数字钥匙、车辆位置<br>授权有效期：永久</small>'])), '有效授权（2）'),
  );
  function controlLabel(s, vehicle) {
    const label=s==='泊车代驾辅助' ? '泊车<wbr>代驾辅助' : s;
    return svg(railSymbol(s,vehicle)) + '<br><span' + (s.length > 5 ? ' class="long-name"' : '') + '>' + label + '</span>';
  }
  add(
    'controls',
    '自定义控制',
    d=>d.v.managed?'D19-E1000':1477,
    (d) =>
      card(
        tiles(
          d.rail.map((s, i) =>
            btn(
              controlLabel(s,d.v),
              'remove:' + i,
            ).replace('<button ', '<button draggable="true" data-reorder="' + i + '" '),
          ),
          3,
        ),
        '长按拖动可调整顺序，可增减快捷按钮',
      ) +
      card(
        tiles(
          d.all.filter((s) => !d.rail.includes(s)).map((s) => btn(controlLabel(s,d.v), 'append:' + s)),
          3,
        ),
        '更多控制',
      ) +
      foot('保存', 'save', true).replace('上一步', '取消'),
  );
  const shop = 'AITO授权用户中心 · 深圳布龙路';
  add(
    'parts',
    '部件保养明细',
    (d) => (d.v.managed ? 1493 : 1405),
    ({ v }) =>
      row('下次保养里程', v.managed ? '5000 km（剩余5000 km）' : '20000 km（剩余' + (20000 - v.odo) + ' km）') +
      row('下次保养日期', v.managed ? '2026年10月03日（剩余0天）' : '2027年03月09日 · 剩余 ' + v.days + ' 天') +
      `<div class="j-parts">${(v.managed
        ? [
            ['增程系统磨合保养', 5000, 183],
            ['增程系统基础保养', 10000, 365],
            ['空气滤芯', 20000, 731],
            ['火花塞', 30000, 1096],
            ['整车磨合保养', 10000, 183],
          ]
        : [
            ['空调滤芯', 20000, 365],
            ['制动液', 60000, 1096],
            ['冷却液', 100000, 1461],
            ['后减速器润滑油', 100000, 1826],
          ]
      )
        .map(([n, km, days], i) => {
          let warn = v.managed && days === 183;
          return card(
            row(n, v.odo + ' km / ' + km + ' km') +
              `<p>${v.managed ? 256 : 281}天 / ${days}天</p><div class="j-health ${warn ? 'warn' : ''}">${warn ? '过期' : '健康'}${meter(Math.min(100, (100 * (v.managed ? 256 : 281)) / days), warn)}</div>`,
            v.managed ? (i === 0 ? '增程系统' : i === 4 ? '常规' : '') : '',
          );
        })
        .join('')}</div>`,
  );
  const kinds = ['保养', '机电', '钣喷', '美容'];
  add(
    'booking',
    '预约服务',
    (d) => (d.v.managed ? (d.kind === 1 ? 1498 : 1497) : [1409, 1410, 1411, 1412][d.kind]),
    (d) =>
      '<h3>当前车辆</h3>' +
      card(`<div class="j-vehicle">${carPic(d.v)}<div>${d.v.model}<p>暂无车牌号<br>车架号后6位：••••••</p></div></div>`) +
      card(
        tiles(
          kinds.map((n, i) => choice(n, 'kind', i, i === d.kind)),
          3,
        ),
        '选择预约类型',
      ) +
      '<h3>选择服务地点</h3>' +
      row(d.store, '', 'stores') +
      foot('下一步', 'date'),
  );
  add(
    'date',
    '选择日期',
    (d) => (d.day === 15 ? 1418 : d.slot ? 1502 : 1419),
    (d) => {
      const slots = [];
      for (let i = 17; i <= 41; i++) {
        if (d.day === 15 && i < 29) continue;
        const time = (j) => String(Math.floor(j / 2)).padStart(2,'0') + ':' + (j % 2 ? '30' : '00');
        const available = d.day === 15 ? [33, 34].includes(i) : i >= 29 && i <= 32;
        slots.push(
          choice(time(i) + '-' + time(i + 1) + (available ? '' : '(已满)'), 'slot', i, d.slot === i, !available),
        );
      }
      return (
        pair(
          '<h3>2026年12月</h3>' +
            tiles(
              ['周二', '周三', '周四', '周五', '周六'].map((s, i) =>
                choice(s + '<br>' + (15 + i) + '日', 'day', 15 + i, d.day === 15 + i, i > 1),
              ),
              5,
            ),
          '<h3>选择预约时间</h3>' + tiles(slots),
        ) + foot('下一步', 'continue', true)
      );
    },
  );
  const input = (name, placeholder, type = 'text') =>
    `<input aria-label="${name}" name="${type}" type="${type}" placeholder="${placeholder}" autocomplete="off">`;
  add(
    'contact',
    '预约服务',
    1504,
    (d) =>
      card(
        row('联系人', input('联系人', '请输入姓名')) +
          row('手机', input('手机', '请输入手机号', 'tel')) +
          '<h3>描述</h3><textarea maxlength="100" aria-label="描述" placeholder="请输入服务说明"></textarea><p data-count>0/100</p>',
      ) + foot('下一步', 'check', true),
  );
  add(
    'rescue',
    '道路救援热线',
    1819,
    () =>
      card(
        rows([
          ['尊界', '4008916888', 'stop'],
          ['智界 / 享界 / 尚界', '4000082888', 'stop'],
          ['问界', '4000089999', 'stop'],
        ]),
      ) + foot('取消', 'back'),
  );
  // E1806 and E1807 show the two indicators and the same actions. The
  // swipe interaction and simultaneous two-page presentation are web choices.
  const chargerSlides=[
    ['home','charger','华为家充桩','安全可靠、预约充电、上门安装、先锋设计'],
    ['install','install','查看安装流程','下单购买、安装电表、带桩上门安装'],
  ];
  function chargerView(page) {
    const panels=chargerSlides.map(([id,src,label,alt]) =>
      '<button class="cc-page" aria-pressed="'+(page===id)+'" aria-label="'+label+'" data-go="chargerPage:'+id+'">' +
      art(src,alt).replace('<img ','<img draggable="false" width="1176" height="1640" ')+
      '</button>').join('');
    const markers=chargerSlides.map(([id,src,label]) =>
      '<button data-go="chargerPage:'+id+'" aria-label="'+label+'" aria-pressed="'+(page===id)+'"></button>').join('');
    return '<div class="cc-viewport"><div class="cc-strip">'+panels+'</div></div>'+
      '<footer class="j-foot"><div class="cc-switch" role="group" aria-label="家充桩海报">'+markers+'</div>'+
      btn('<span>是否满足安装家充桩条件？</span>免费勘测','notSampled','cc-consult')+
      btn('立即定购','stop','j-primary')+btn('扫码添加','notSampled','cc-scan')+'</footer>';
  }
  add('home','华为家充桩',1806,()=>chargerView('home'));
  add('install','家充桩安装流程',1807,()=>chargerView('install'));
  // Let an upward pan belong to the reading area, and use the actual scaled
  // width for horizontal movement. Do not create a new history entry per swipe.
  function chargerPan(viewport) {
    let from;
    const strip=viewport.firstElementChild;
    viewport.onpointerdown=e=>{
      if(e.button || !e.isPrimary || getComputedStyle(strip).display==='grid')return;
      from={id:e.pointerId,x:e.clientX,y:e.clientY,width:viewport.getBoundingClientRect().width};
    };
    viewport.onpointermove=e=>{
      if(!from || e.pointerId!==from.id)return;
      const dx=e.clientX-from.x,dy=e.clientY-from.y;
      if(!from.drag) {
        if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;
        if(Math.abs(dx)<=Math.abs(dy)){from=null;return;}
        from.drag=true;
        viewport.setPointerCapture(from.id);
      }
      const next=strip.querySelector('[aria-pressed=false]');
      const forward=next===strip.lastElementChild?dx<0:dx>0;
      from.target=forward && Math.abs(dx)>Math.min(64,from.width*.17)?next:null;
      if(document.body.dataset.motion==='reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      strip.classList.add('tracking');
      strip.style.setProperty('--pan',Math.max(-100,Math.min(100,dx/from.width*100))*(forward?1:.08)+'%');
    };
    viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=e=>{
      if(!from || e.pointerId!==from.id)return;
      const {drag,target}=from;from=null;
      if(!drag)return;
      if(target && e.type==='pointerup')target.click();
      strip.classList.remove('tracking');
      strip.style.removeProperty('--pan');
    };
  }
  const models = himaTrialModels;
  const posters = { 0:['drive','D19-E17'], 1:['drive-r7','D19-E21'], 3:['drive-new-m7','D19-E870'], 6:['drive-m6','D19-E875'] };
  const poster = name => {
    const i = models.indexOf(name);
    if (!posters[i]) return card('<h3>' + name + '</h3>' +
      ([2,7].includes(i) ? art('trial' + i, name) : '') + '<p>当前车型海报待采集</p>');
    const switcher = [0,1,6].includes(i) ? '<div class="hs-poster-offer">' +
      btn('一键预约', 'trialForm') + btn('获取最新购车优惠', 'notSampled') + '</div>' : '';
    return '<div class="trial-copy"><strong>' + name + '</strong>' +
      btn('填写试驾信息' + svg('chevron'), 'trialForm') + '</div>' +
      '<div class="trial-art" data-model="' + i + '">' + art(posters[i][0], name) + switcher + '</div>';
  };
  add(
    'drive',
    '预约试驾',
    (d) => posters[models.indexOf(d.model)]?.[1] || 'D19-E17（仅表单，当前车型海报待采集）',
    (d) =>
      pair(
        poster(d.model),
        '<h2 class="trial-title">预约试驾</h2>' + card(
          row('车型', d.model, 'models') +
            row('门店', d.driveStore, 'nearby') +
            row('电话', input('手机', '请输入手机号', 'tel')),
        ),
      ) + '<footer class="j-foot"><small>' + (d.model.startsWith('问界') ?
        '提交申请后，将有专人联系确认试驾时间' : '完成预约登记，抢先获取新车资讯') +
        '</small>' + btn('一键预约', 'check', 'j-primary') + '</footer>',
  );
  add('orders', '我的订单', 1437, () =>
    rows([
      ['精选订单', '', 'mall'],
      ['软件订单', '', 'software'],
      ['购车订单', '', 'purchase'],
      ['服务订单', '', 'serviceOrders'],
      ['维保订单', '', 'repairOrders'],
      ['充电订单', '', 'chargeOrders'],
      ['占位订单', '', 'occupancy'],
    ]),
  );
  for (const [id, t, ref] of [
    ['serviceOrders', '服务订单', 1443],
    ['repairOrders', '维保订单', 1440],
  ])
    add(
      id,
      t,
      ref,
      () => empty(id === 'serviceOrders' ? '没有订单' : '没有记录') + btn('去预约', 'booking', 'j-link'),
    );
  add('brands', '车辆管理', 1652, () =>
    ['智界', '享界', '尊界', '尚界', '问界'].map((n,i) => card(row(`<img src="./assets/journeys/marque${i}.webp" alt="">` + n, '已启用'))).join(''),
  );
  add(
    'settings',
    '设置',
    1627,
    () =>
      card(
        rows([
          ['手机认证'],
          ['安全管理', '', 'security'],
          ['隐私管理', '', 'privacy'],
          ['通知设置', '', 'notifications'],
          ['收货地址'],
          ['语音设置', '', 'audioSettings'],
          ['视频设置', '', 'videoSettings'],
        ]),
      ) +
      card(
        rows([['车辆管理', '', 'brands'], ['检查更新'], ['服务管理', '', 'services']]),
      ) +
      card(row('资质与规则', '', 'licenses')) +
      foot('退出登录', 'stop'),
  );
  add('security', '安全管理', 1646, () =>
    card(
      row('重置安全码', '', 'stop') + row('校验遥控安全码<br><small>行驶及远程操作时校验安全码</small>', '<i class="hs-switch enabled">开启</i>', 'stop') + row('开启指纹验证<br><small>通过指纹验证代替输入安全码</small>', '<i class="hs-switch">关闭</i>', 'stop'),
    ),
  );
  add(
    'privacy',
    '隐私管理',
    1649,
    (d) =>
      card(
        rows(['所有人', '我关注的人', '仅自己'].map((n, i) => [n, i === d.privacy ? '◉' : '○', 'privacy:' + i])),
        '谁可以看我的个人主页',
      ) +
      card(
        row('关注与粉丝列表', '', 'followers') +
          row('黑名单', '', 'blocked') +
          row('内容推荐服务', '', 'recommendations'),
      ),
  );
  add(
    'services',
    '服务管理',
    1655,
    () => '<div class="capture-consent">撤销服务授权，已签署的用户协议将失效，同时撤销处理个人信息的授权，停止读取设备上个人信息，并退出本应用，下次打开时需重新签署用户协议。<br>注销服务，将在撤销服务授权基础上，清除您在使用本应用过程中产生的个人数据（除法律法规另有要求），且无法恢复。</div>' +
      btn('撤销服务授权','stop') + btn('注销服务','stop') + foot('取消', 'back'),
  );
  add(
    'help',
    '帮助中心',
    1636,
    () =>
      card(
        tiles(
          ['购车指南', '交付指南', '车主权益', '华为家充桩', 'App玩转指引'].map((n, i) =>
            btn(n, ['guide', 'deliveryHelp', 'rightsHelp', 'chargerHelp', 'appHelp'][i]),
          ),
        ),
        '常见问题',
      ) + '<div class="j-row help-email"><span>客服邮箱</span>' + svg('chevron') + '</div>',
  );
  // E1675. Only complete merchandise rows, with one thumbnail per product.
  add('points', '我的积分', 1675, () =>
    '<div class="cp-credit"><div><b>0</b> 当前积分</div>' + art('points','玩转积分 · 积分获取及使用攻略') + '</div>' +
    '<section class="cp-redemptions">' + row('积分精选好物', '更多', 'pointsGoods') +
    card([
      ['points-guard', '底盘护板套件 适配M6', '3298', ['满额赢好礼','官方正品','原车孔位']],
      ['reward-0', '华为家充桩 7kW', '3800', ['满额赢好礼','3C认证','原厂正品']],
      ['points-etc', '隐藏式内置ETC M9/M8/M7/M6…', '499', ['内置美观','无需安装','长期有效']],
    ].map(([key,title,price,tags])=>'<div class="cp-perk">'+art(key+'.jpg','')+'<div><span>'+title+
      '</span><div>'+tags.map(t=>'<small>'+t+'</small>').join('')+'</div><b>¥'+price+'</b></div></div>').join('')) + '</section>',
  );
  add('rules', '积分规则', 1680, () => card(row('积分有效期提示', '请在应用内查看有效期') + row('违约行为')));
  const eventTabs = (id) =>
    tabs(
      [
        ['报名活动', 'events'],
        ['邀请活动', 'invites'],
        ['城市活动', 'city'],
      ],
      id,
    );
  add('invites', '我的活动', 1665, () => eventTabs('invites') + card(row('鸿蒙智行推荐官计划')));
  add('city', '我的活动', 1666, () => eventTabs('city') + empty('没有城市活动'));
  add(
    'events',
    '我的活动',
    1660,
    () =>
      eventTabs('events') +
      card(row('【获奖名单公示】这个双节假期，你准备怎么过？', '', 'joined')) +
      card(row('晒鸿蒙智行提车日记')) +
      card(row('分享鸿蒙智行用车体验（6月）')) +
      card(row('HIMA双城嘉年华')),
  );
  add(
    'joined',
    '我的活动',
    1662,
    () =>
      card('<h3>【获奖名单公示】这个双节假期，你准备怎么过？</h3>' + row('已报名', '2026/09/25')) +
      card(row('活动场次', '2026/09/25 – 2026/10/11') + row('报名人数', '1'), '订单信息') +
      foot('取消报名', 'stop'),
  );
  add('event', '双12年终回馈', 1750, () =>
    art('event', '双12年终回馈') +
    '<section class="cp-feature cp-signup"><h3>双12年终回馈</h3>' +
    '<dl><dt>活动时间</dt><dd>2026/12/03 10:00–2026/12/31 23:59</dd>' +
    '<dt>报名时间</dt><dd>2026/12/03 10:00–2026/12/31 23:59</dd></dl>' +
    '<h4>已有4640人报名参加</h4><h4>活动发起人</h4><p>官方好物推荐官 <em>官方</em></p>' +
    '<h4>活动介绍</h4>双 12 活动【满额赢好礼】【分享赢好礼】需报名方可参与。' +
    row('活动商品', '', 'offers') + '</section>' + foot('立即报名', 'stop'),
  );
  add(
    'offers',
    '双12年终回馈',
    1751,
    () =>
      art('deals-prizes.jpg','双12活动 · 限时直降、分享赢好礼、满额赢好礼') +
      '<section class="cp-promotion"><h3>活动商品</h3><h4>双12　限时直降专区</h4><div class="cp-specials">' +
      [['mirror','流媒体后视镜 适配R7 2026款','600','2,580','1,980'],
        ['charger','充放电一体枪','181','1,580','1,399']].map(([key,name,discount,old,price])=>
        '<section><small>限时直降 ¥'+discount+'</small>'+art('deals-'+key+'.jpg',name)+
        '<div>'+name+'</div><div><s>¥'+old+'</s> <b>¥'+price+'</b></div></section>').join('')+
      '</div></section>' +
      foot('立即报名', 'stop'),
  );
  add(
    'ads',
    '华为 ADS',
    (d) => (d.plan ? 1784 : 1785),
    (d) =>
      art('ads', 'HUAWEI ADS') +
      card(
        '<button type="button" class="ads-close" aria-label="关闭订购面板" data-go="back"><span>×</span></button>' +
        '<div class="capture-ads"><img class="j-banner" src="'+asset('product-ads')+'" alt=""><div><strong>' + (d.plan ? '¥720' : '¥4999') +
          '</strong><br>ADS高阶功能包（适用搭载 HUAWEI ADS 的问界车型）</div></div><p>已选：' + (d.plan ? '包月' : '包年') + '</p><h3>规格</h3>' +
          tiles(['包年', '包月'].map((t, i) => choice(t, 'plan', i, d.plan === i))) +
          row((d.target?.model || d.v.model) + '<br>•••••••••••••••••', '切换', 'choose') + '<p>* 温馨提示：默认显示爱车当前车辆，请确认车辆信息正确</p>',
      ) +
      foot('立即购买', 'stop'),
  );
  // E1788 has a tentative selection. Only confirmation changes the subscription target.
  add('choose', '请选择车辆', 1788, (d) => {
    const rank = v => v.managed ? 0 : v.default ? 1 : 2;
    return [...garage].sort((a,b) => rank(a)-rank(b)).map(v =>
      card(choice(carPic(v) + '<span>' + v.model + (v.default ? '<em>默认</em>' : '') +
        '<small>暂无车牌号<br>车架号后6位 ••••••</small></span>', 'candidate', garage.indexOf(v), d.candidate === v))
    ).join('') + '<footer class="j-foot">' + btn('取消','back') + btn('确定','confirmCar') + '</footer>';
  });
  add(
    'about',
    '关于我们',
    1630,
    () =>
      '<div class="j-power">鸿蒙智行<p>版本 3.0.4.260</p></div>' +
      card(rows([['官网', 'hima.auto'], ['新浪微博', '鸿蒙智行'], ['分享App']])) +
      card(
        rows([
          ['应用协议', '', 'agreements'],
          ['第三方信息共享清单', '', 'sharing'],
          ['第三方SDK列表', '', 'sdkList'],
          ['收集个人信息清单', '', 'dataList'],
        ]),
      ),
  );
  add('topic', '话题', 1757, () =>
    art('topic', '智界三周年') +
    '<section class="cp-feature cp-topic"><h3>#我和智界三周年的故事</h3>' +
    '<p>回忆不停，征集继续！我和智界三周年的故事征集活动第二期如约而至。第一期里，我们收获了许多初见时的怦然心动、相伴中的默契日常，以及数不清的难忘瞬间。还有哪些珍藏片段，在脑海中掀起波澜？</p>' +
    '<small>670次参与</small><div class="cp-rank"><b>最新</b> 最热</div>' +
    btn('<div>杰妮 <em>R7</em></div><h4>四季行路，记录我和智界R7这一年</h4>每天80公里的通勤路，从家车位到公司车位，全程交给乾崑智驾，早高峰的疲惫、下雨天的慌乱，都被稳稳…'+
       '<p>#我和智界三周年的故事</p>', 'post', 'cp-topic-post') + '</section>' +
    foot('参与话题', 'stop'),
  );
  add('guide', '购车攻略', 2057, () =>
    card(
      '<details><summary>如何预约试驾？</summary>' +
        row('预约试驾', '', 'drive') +
        '</details><details><summary>如何查看我的订单？</summary>' +
        row('我的订单', '', 'orders') +
        '</details>',
    ),
  );
  add(
    'estimate',
    '计算结果',
    1834,
    () =>
      '<div class="capture-finance-model">享界 V8 | 增程 Max</div><h3>计算结果</h3>' + card(
        rows([
          ['首付金额', '¥111,930'],
          ['贷款金额', '¥207,870'],
          ['利息费用', '¥5,176'],
          ['年费率', '2.49%<br>（近似年化利率 4.57%）'],
          ['预计月供', '¥17,754'],
        ]),
      ),
  );
  add(
    'insurance',
    '保险服务',
    1802,
    (d) =>
      vehicle(d.v) +
      card(row('＋ 补充保单信息', '', 'stop'), '当前保险') +
      card(row('大白话讲车险')) +
      foot('续保', 'stop'),
  );
  add(
    'adsInfo',
    'ADS高阶功能包',
    1536,
    () => card('包含城区智驾领航、高速智驾领航、智能泊车辅助等功能。') + foot('开启', 'stop'),
  );
  const recordsTabs = (id) =>
    tabs(
      [
        ['我的预约', 'appointments'],
        ['试驾报告', 'reports'],
      ],
      id,
    );
  add(
    'appointments',
    '预约试驾',
    1547,
    () =>
      recordsTabs('appointments') +
      ['问界 M9 2026款', '问界 M9 2026款', '问界 M8 2025款', '问界 M5 2025款']
        .map((n, i) =>
          card(
            row(n, '已取消') +
              '<div class="capture-visit">' + svg('pin') + '华为旗舰店 · 深圳华为坂田G区</div>' +
              '<div class="capture-visit">' + svg('clockDial') + ['2026/08/13 19:56', '2026/08/13 14:43', '2026/05/12 15:42', '2026/05/12 10:54'][i] + '</div>',
          ),
        )
        .join(''),
  );
  add(
    'reports',
    '预约试驾',
    1549,
    () => recordsTabs('reports') + card(row('享界 S9T', '', 's9t') + '<div class="capture-visit">' + svg('pin') + '华为智能生活馆 · 重庆光环花园城</div><div class="capture-visit">' + svg('clockDial') + '2026/02/18 17:07</div>') + '<p>没有更多内容了</p>',
  );
  add(
    's9t',
    '试驾报告',
    '1551 / E1552 / E1553 / E1554',
    () =>
      '<section class="report-panel rp-welcome"><div class="rp-summary">' +
      '<h2>您好</h2><p>请查收您的专属试驾报告<br>有任何疑问，请联系您的专属顾问</p>' +
      btn('<span class="rp-avatar"></span><span>专属顾问<small>华为智能生活馆 · 重庆光环花园城</small></span>'+svg('phone'),'stop','rp-agent') +
      '</div>'+art('s9t','鸿蒙智行 · 开启智慧出行新时代')+'</section>' +
      '<section class="report-panel rp-drive"><div class="rp-summary">' +
      '<time>2026年02月18日</time><p>您在<br>华为智能生活馆 · 重庆光环花园城</p>' +
      '<p>体验了</p><h2>享界S9T 浩宇蓝</h2></div>' +
      art('report-s9t.jpg','享界 S9T 浩宇蓝 · 横纵 9 系，巅峰享境')+'</section>' +
      '<section class="report-panel rp-stats"><div class="rp-summary">' +
      '<p>本次试驾</p><h2>行驶了 -- 公里，耗时 -- 分钟</h2><p>百公里平均电耗 -- kWh</p>' +
      '<div class="rp-savings">相较燃油车，一年<br>可节省的费用约为 <b>16,000<small>元</small></b></div></div>' +
      art('driveStats','人生如旅 随心所驭 · 平均时速 -- km/h')+'</section>' +
      '<section class="report-panel rp-more"><div class="rp-summary"><p>感谢您试驾 享界S9T</p><h2>了解更多配置</h2></div>' +
      '<div class="rp-config"><div class="rp-features">' +
      ['华为辅助驾驶系统','寰宇美学','百变轿旅大空间','全新鸿蒙座舱','全新华为途灵平台','更多创新配置'].map((text,i)=>
        btn(art('report-feature-'+i+'.jpg',text),'notSampled')).join('')+
      '</div>'+btn('立即定制我的享界 '+svg('chevron'),'notSampled','rp-build')+'</div>' +
      btn('立即解锁隐藏福利','notSampled','rp-benefits')+
      '<div class="rp-end">'+btn('邀请好友试驾','notSampled')+btn('分享试驾报告','stop')+'</div></section>',
  );
  // Text and diagrams stay together in reading order. Each figure belongs
  // to a separate observed section, including markers within the diagram.
  const lessonSection = (heading, image, alt, text) =>
    '<section class="lesson-section"><div class="lesson-lead">' + heading + '</div>' +
    '<figure>' + art(image, alt) + '<figcaption>*画面仅供参考，请以产品实物为准</figcaption></figure>' +
    '<div class="lesson-detail">' + text + '</div></section>';
  const manualEnd = '<small>截图节选 · 未采集段落略去，内容以当前车辆手册为准</small>';
  add('trunk', '打开或关闭后备箱', 1612, () =>
    '<article class="lesson-text">' +
    lessonSection('<h3>打开或关闭后备箱</h3><p>您可以通过遥控钥匙、手机车钥匙、中控屏、后备箱按键打开或关闭后备箱。</p>' +
      '<h4>后备箱按键打开或关闭后备箱</h4><b>打开后备箱</b>', 'boot-key.jpg', '后备箱开启按键与位置',
      '<b class="lesson-method">方法</b><p>当车辆解锁后，按下后备箱开启按键打开后备箱；当车辆闭锁后，按下后备箱开启按键，若车辆尾门区域检测到遥控钥匙，可打开后备箱；打开过程中再次按压后备箱开启按键可暂停打开后备箱。</p>') +
    '<div class="lesson-excerpt"><h4>后备箱防夹功能</h4><p>如果后备箱打开或关闭时碰到阻碍物，将停止当前动作并反转一段距离，移除阻碍物后请尝试打开或关闭后备箱。</p>' +
    '<b class="lesson-warning">警告</b><ul><li>打开或关闭后备箱时，应确保后备箱开闭路径内无阻碍物（人员或物品），以防止在打开或关闭过程中造成人员受伤或损坏车辆。</li>' +
    '<li>切勿使用身体任何部位或其他物品测试后备箱防夹功能。</li><li>后备箱吸合过程中，防夹功能不可用，切勿使用身体任何部位或其他物品阻碍后备箱关闭。</li></ul></div>' +
    lessonSection('<h4>后备箱储物空间</h4>', 'boot-storage.jpg', '后备箱储物空间与挂钩位置',
      '<ol><li>挂钩 ×2</li><li>后备箱储物盒</li></ol>') + manualEnd + '</article>',
  );
  add('window', '打开或关闭车窗', 1620, () =>
    '<article class="lesson-text">' +
    lessonSection('<h3>打开或关闭车窗</h3><p>您可以通过车门上的车窗按键、手机车钥匙、中控屏打开或关闭车窗。</p>' +
      '<h4>车窗按键</h4><p>您可以使用驾驶员车门上的车窗按键操作所有车窗，乘客可以使用自己所在侧车门上的车窗按键，操作对应车窗。</p>',
      'window-keys.jpg', '驾驶员车门车窗按键 1 至 4',
      '<ol><li>车窗按键-左前</li><li>车窗按键-右前</li><li>车窗按键-右后</li><li>车窗按键-左后</li></ol>') +
    lessonSection('<h4>通过中控屏打开或关闭车窗</h4>', 'window-panel.jpg', '中控屏车窗调节选项',
      '<b class="lesson-method">方法</b><p>在中控屏进入<b>设置 &gt; 车辆控制</b>，点击车窗，展开车窗调节选项（全开、通风或全关）。</p>') +
    lessonSection('<h4>开启或关闭离车上锁自动关闭车窗</h4>', 'window-lock.jpg', '离车上锁自动关闭车窗设置',
      '<b class="lesson-method">方法</b><p>在中控屏进入<b>设置 &gt; 车辆控制 &gt; 车锁</b>，点击<b>离车上锁自动关闭车窗</b>开启或关闭离车上锁自动关闭车窗功能。</p>' +
      '<b class="lesson-tip">提示</b><p>为确保您的车辆及个人物品安全，请确认车窗关闭之后再离开。</p>') +
    manualEnd + '</article>',
  );
  add('scan', '详情', 2477, () =>
    card(
      '<h3>使用华为方案，App扫码充电</h3>' +
        row('扫码充电', '', 'stop') +
        '<h3>开通即插即充，停车充电更便捷</h3>' +
        row('开通即插即充', '', 'stop'),
    ),
  );
  // E81 and D19-E102–103 use the same 394 × 294 editorial slot.
  // The partially observed thumbnail has no substitute photograph.
  const storyList = (title,intro,count,items) =>
    '<section class="cp-feature"><h3>'+title+'</h3><p>'+intro+'</p><small>共'+count+'篇内容</small>' +
    '<div class="cp-stories">' + items.map(([asset,headline,by,stat,go])=>{
      const body = (asset ? art(asset+'.jpg','') : '') + '<span><span class="story-title">'+headline+'</span>'+
        (by?'<span class="cp-byline"><span>'+by+'</span><span>'+stat+'浏览</span></span>':'')+'</span>';
      return go ? btn(body,go,'cp-story') : '<div class="cp-story">'+body+'</div>';
    }).join('') + '</div>' + (items.length===count?'<p class="cp-finish">— 没有更多内容了 —</p>':'') + '</section>';
  const paths = installOwnerPaths({ add, storyList, btn, row, rows, card, tiles, foot, tabs, choice, art, empty, pair });
  const scenes = installOwnerScenes({ add, storyList, btn, card, tiles, row, rows, foot, choice, art, pair, shop, models });
  HimaOriginal.register(add);
  add('shopCatalog','全部分类',HimaShopCatalog.evidence,HimaShopCatalog.render);
  paths.addOrderDetails();
  scenes.addProfileViews();
  Object.defineProperty(catalog, 'excerpt', { enumerable: false });
  const extraControls = {
    充电口: 'bolt',
    远程启动: 'power',
    近车启动: 'key',
    遮阳帘: 'solarShade',
    立即备车: 'car',
    空调: 'fanWheel',
    闪灯: 'markerLights',
    泊车代驾辅助: 'park',
  };
  // D19-E1000..1004 and E1477 show different sets. Store edits per vehicle
  // for this page session. A saved layout must never issue a vehicle command.
  const railEdits = new WeakMap();
  const railSymbol = (label,v) => ({
    ...extraControls,车锁:v.managed?'lockClosed':'lock',后备箱:'trunk',车窗:'window',
    闪灯鸣笛:'sound',前备箱:'trunk',远程启动:v.managed?'carStart':'power',近车启动:v.managed?'carStart':'key',
  }[label] || 'car');
  const railItems = () => {
    const rail = screen.querySelector('.control-rail');
    if (rail && !rail.dataset.extra) {
      rail.dataset.extra = 'true';
      for (const [label, ico] of Object.entries(extraControls))
        rail.insertAdjacentHTML(
          'beforeend',
          '<button class="control" ' +
            (['空调', '闪灯', '泊车代驾辅助'].includes(label) ? 'hidden' : '') +
            ' aria-label="' +
            label +
            '"><b>' +
            svg(ico) +
            '</b><span>' +
            label +
            '</span></button>',
        );
    }
    return rail ? [...rail.querySelectorAll('.control:not([data-edit-controls])')] : [];
  };
  function controlsFor(v) {
    const all=['车锁','后备箱','车窗','闪灯鸣笛',...(v.managed?[]:['前备箱']),...Object.keys(extraControls)]
      .filter(label=>!v.managed||label!=='充电口');
    const rail=railEdits.get(v) || all.filter(label=>!['空调','闪灯','泊车代驾辅助'].includes(label));
    return {all,rail:rail.slice()};
  }
  function paintRail(v) {
    const items=railItems(),root=items[0]?.parentElement;
    if (!root || !v) return;
    const {rail}=controlsFor(v);
    const key=rail.join('/');
    if (root.dataset.vehicle===OwnerRoutes.carId(v) && root.dataset.order===key) return;
    root.dataset.order=key;
    const arranged=items.map(btn=>[btn,rail.indexOf(btn.ariaLabel)])
      .sort((a,b)=>(a[1]<0?Infinity:a[1])-(b[1]<0?Infinity:b[1]));
    // Keep the DOM in visual order for keyboard and switch access.
    for (const [el,index] of arranged) {
      el.hidden=index<0;
      el.style.order='';
      const icon=railSymbol(el.ariaLabel,v);
      if(el.dataset.symbol!==icon) {
        el.querySelector('b').innerHTML=svg(icon);
        el.dataset.symbol=icon;
      }
      root.append(el);
    }
    const edit=root.querySelector('[data-edit-controls]');
    if(!v.managed) edit?.remove();
    else if (edit) root.append(edit);
    else root.insertAdjacentHTML('beforeend','<button class="control" data-edit-controls aria-label="更多" aria-haspopup="dialog"><b>'+svg('optionsGrid')+'</b><span>更多</span></button>');
    if(root.dataset.vehicle!==OwnerRoutes.carId(v)) root.scrollLeft=0;
    root.dataset.vehicle=OwnerRoutes.carId(v);
  }
  // The standalone replica can mount its vehicle tab lazily. Populate its rail when it appears.
  new MutationObserver(railItems).observe(host, { childList: true, subtree: true });
  paintRail(garage[0]);
  function defaults(initial) {
    return {
      v: [
        'report',
        'stats',
        'reportMonth',
        'statsMonth',
        'version',
        'sentry',
        'alerts',
        'insurance',
        'adsInfo',
      ].includes(initial)
        ? garage.find((v) => v.managed)
        : garage[0],
      ...(initial === 'stationDC' ? { stationIndex: 0 } : {}),
      ...(initial === 'feedbackSave' ? { category: '购车咨询' } : {}),
      show: initial === 'legacy' ? 3 : initial === 'edition' || initial === 'config' ? 2 : 0,
      down: 0,
      color: 0,
      wheel: 0,
      configTab: 0,
      afterTab: 1,
      day: 15,
      slot: 0,
      kind: 0,
      period: 0,
      store: shop,
      driveStore: '华为深圳天安云谷店',
      model: models[0],
      filter: '全部类型',
      plan: 1,
      privacy: 0,
      ...controlsFor(garage[0]),
    };
  }
  // E755. Use pre-projection coordinates for the live page and both
  // painted panels. The second panel may be edge-on, with no screen width.
  function positionGuide(menu) {
    const manual = menu.previousElementSibling;
    const anchor = manual?.querySelector('.hs-manual [data-go=manualVersion]');
    if (!anchor?.offsetWidth) return;
    let x = 0, y = anchor.offsetHeight;
    for (let el = anchor; el && el !== manual; el = el.offsetParent) {
      x += el.offsetLeft - el.scrollLeft;
      y += el.offsetTop - el.scrollTop;
    }
    // On a taller cover the V8 page ends on the brown photo surface. On
    // shorter covers the light chapter card may still be behind the handle.
    const chapters = manual.querySelector('.j-body > .j-card');
    const flow = manual.querySelector('.j-flow');
    if (chapters && flow) {
      const edge = flow.clientHeight + flow.scrollTop - 10;
      let top = 0;
      for (let el = chapters; el && el !== flow; el = el.offsetParent) top += el.offsetTop;
      const onCard = edge >= top && edge < top + chapters.offsetHeight;
      if (menu.hasAttribute('data-edge-card') !== onCard) menu.toggleAttribute('data-edge-card', onCard);
    }
    menu.style.setProperty('--guide-x', x + 'px');
    menu.style.setProperty('--guide-y', y + 'px');
  }
  function open(initial, context) {
    if (initial === 'excerpt' && !context?.excerpt) return;
    const d = context || defaults(initial);
    let id = initial;
    if (initial === 'choose') d.candidate = d.target || d.v;
    if (initial === 'controls') Object.assign(d,controlsFor(d.v));
    const sheet = [
      ...paths.sheets,
      ...scenes.sheets,
      'months',
      'weeks',
      'rescue',
      'models',
      'nearby',
      'choose',
      'controls',
      'services',
      'adsInfo',
      'estimate',
      'price',
    ].includes(initial);
    // A route can also be opened from the tree. Prepare the same source row
    // as a tap, even if a different number of columns will be visible on return.
    const returningTo={
      purchaseDetail:'[data-go=purchaseDetail]',
      purchaseHistory:'[data-go=purchaseHistory]',
      purchaseMap:'[data-go=purchaseMap]',
      oldHistory:'[data-go=oldHistory]',
      noHistory:'[data-go=noHistory]',
      timeline:'[data-go=timeline]',
    }[id];
    if (returningTo) {
      const parent=screen.querySelector('.journey:not([hidden])');
      const target=parent?.querySelector(returningTo);
      if (target) {
        const flow=parent.querySelector('.j-flow');
        const inset=parent.querySelector('.j-foot');
        const reveal=()=>{
          const wrap=flow.getBoundingClientRect(), item=target.getBoundingClientRect();
          const bottom=inset?.getBoundingClientRect().top ?? wrap.bottom;
          const zoom=wrap.width/flow.clientWidth;
          if (zoom>0 && (item.bottom>bottom || item.top<wrap.top))
            flow.scrollTop+=((item.top+item.bottom-wrap.top-bottom)/2)/zoom;
        };
        reveal();
        const tail=flow.scrollHeight-flow.clientHeight-flow.scrollTop<=2 && flow.scrollTop>0;
        parent.restoreOrder=()=>{
          if(tail) flow.scrollTop=flow.scrollHeight;
          else reveal();
          delete parent.restoreOrder;
        };
      }
    }
    const node = HimaRoutes.preview(catalog[id].title, '');
    node.classList.add('journey');
    node.journeyState = d;
    if (id==='controls') node.dataset.vehicle=OwnerRoutes.carId(d.v);
    if (sheet) {
      node.classList.add('j-sheet');
      node.addEventListener('click', (e) => {
        if (e.target === node) history.back();
      });
    }
    function draw() {
      const item = catalog[id],
        sc = node.querySelector('.j-flow'),
        y = sc?.scrollTop || 0;
      const saved = [...node.querySelectorAll('input')].map((e) => [e.value, e.checked]);
      const switched = node.dataset.journey && node.dataset.journey !== id;
      node.dataset.journey = id;
      const composition = window.HimaLayout?.surfaces[id];
      if (composition) node.dataset.composition = composition;
      else delete node.dataset.composition;
      const ref = typeof item.ref === 'function' ? item.ref(d) : item.ref;
      node.dataset.evidence = (typeof ref === 'string' && ref.startsWith('D19-')
        ? ref + '　' + item.title + ' · 12 月 19 日截图'
        : 'r07 · E' + ref + '　' + item.title + (ref < 1365 ? ' · r02/r03 历史截图' : ' · r06 操作记录')) +
        ([
          'noHistory',
          'mallDetail',
          'rateOnly',
          'location',
          'swap',
          'travel',
          'parkingSteps',
          'sceneConsent',
          'valet',
          'parkingRemote',
          'prepare',
          'planCar',
          'cooler',
          'discount',
          'guideArticle',
          'chargeGuide',
          'event',
          'topic',
          'popular',
          'offers',
          'pointsGoods',
          'paymentSetup',
          'paymentDates',
          'messages',
          'announcements',
          'noticeDetail',
          'stationMap',
          'stationDC',
          'controls',
          'rules',
          'post',
          'guide',
          'compare',
          'stores',
          'config',
          'events',
          'purchase',
          'adsInfo',
          'models',
          'mall',
          'nearby',
          'points',
          'plugs',
          's9t',
          'ota',
          'scan',
          'trunk',
          'window',
        ].includes(id)
          ? '（局部复现）'
          : '');
      node
        .querySelectorAll('.j-flow,.j-foot,.o-docked,.o-old-nav,.o-footer,.o-cost,.o-buy')
        .forEach((e) => e.remove());
      if (id === 'stationDC' && d.stationIndex === 1) node.dataset.evidence = 'E1869 万科城站概况 · 直流空态无对应截图';
      if (id === 'date' && d.day === 15 && d.slot) node.dataset.evidence = 'E1418 仅有未选时段 · 选中效果为本地模拟';
      const [body, footer] = item.render(d).split('<footer');
      const bar=node.querySelector('.replica-route-bar');
      bar?.querySelector('.cp-bar-action')?.remove();
      if (id==='home' || id==='install') {
        bar.querySelector('strong').textContent=item.title;
        bar.insertAdjacentHTML('beforeend','<button class="cp-bar-action cc-more" data-go="notSampled" aria-label="更多"><i></i></button>');
      }
      if (id==='s9t') {
        const share='<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.65">' +
          '<circle cx="14" cy="4" r="2.8"/><circle cx="4" cy="20" r="2.8"/><circle cx="22" cy="20" r="2.8"/>' +
          '<path d="M12 6 5 18M7 20H19"/></svg>';
        bar.insertAdjacentHTML('beforeend',btn(share,'stop','cp-bar-action').replace('<button ','<button aria-label="分享试驾报告" '));
      }
      if (id==='points' || id==='mall')
        bar.insertAdjacentHTML('beforeend',id==='points'?btn('积分规则','rules','cp-bar-action'):btn('退货/退款','after','cp-bar-action'));
      const heading = id === 'storeCity'
        ? '<div class="j-heading hs-store-head">' +
          btn(svg('chevron'), 'back', 'hs-return').replace('<button ', '<button aria-label="返回" ') +
          '<h3>选择城市</h3></div>'
        : id === 'nearby'
        ? '<div class="j-heading hs-store-head">' +
          btn(svg('chevron'), 'back', 'hs-return').replace('<button ', '<button aria-label="返回" ') +
          '<h3>' + (d.provinces ? '所有门店' : '附近门店') + '</h3>' +
          (d.provinces ? '' : btn('所有门店' + svg('chevron'), 'allStores')) + '</div>'
        : id === 'manualModels'
        ? '<div class="j-heading">' + btn(svg('guideMenu'), 'back').replace('<button ', '<button aria-label="收起车型选择" ') + '</div>'
        : id === 'models'
        ? '<div class="j-heading hs-head"><button type="button" class="hs-grip"></button>' +
          btn(svg('chevron'), 'back', 'hs-return').replace('<button ', '<button aria-label="返回" ') +
          '<h3>' + item.title + '</h3></div>'
        : ['purchaseMap','editSignature','avatarView'].includes(id) ? ''
        : ['storeBrand','storeType'].includes(id)
        ? '<div class="j-heading"><h3>' + item.title + '</h3></div>'
        : sheet
        ? '<div class="j-heading"><h3>' + item.title + '</h3>' + (['rescue','sorting','parking','feedbackSave','services','choose'].includes(id) ? '' : btn('关闭', 'back')) + '</div>'
        : '';
      node.insertAdjacentHTML(
        'beforeend',
        '<div class="replica-route-scroll j-flow"><div class="j-body">' +
          heading +
          body +
          '</div></div>' +
          (footer ? '<footer' + footer : ''),
      );
      const flow = node.querySelector('.j-flow');
      if(id==='home' || id==='install')chargerPan(flow.querySelector('.cc-viewport'));
      if(id==='s9t') {
        // The second slide shares the first row in both wider layouts.
        // Retain its identity even when the scroll position there is zero.
        const panels=[...flow.querySelectorAll('.report-panel')];
        const top=el=>Math.round((el.getBoundingClientRect().top-flow.getBoundingClientRect().top) *
          flow.offsetWidth/flow.getBoundingClientRect().width);
        let mark,restored;
        // WebKit can snap to the next chapter after a temporary fold layout.
        // The reader owns snapping, never the preview or the returning clone.
        const reading=()=>{flow.dataset.reading='';};
        for(const type of ['wheel','touchstart','pointerdown','keydown'])
          flow.addEventListener(type,reading,{passive:true});
        node.saveReaderPosition=()=>{
          delete flow.dataset.reading;
          if(!flow.clientWidth || Math.abs(flow.scrollTop-restored)<2) return;
          const tail=flow.scrollHeight>flow.clientHeight && flow.scrollHeight-flow.scrollTop-flow.clientHeight<=2;
          const i=panels.findIndex(el=>top(el)+el.offsetHeight>Math.min(flow.clientHeight*.36,112));
          const at=tail?3:Math.max(0,i);
          mark={at,tail,fraction:Math.max(0,-top(panels[at]))/panels[at].offsetHeight};
        };
        node.restoreReport=()=>{
          if(!mark || !flow.clientWidth) return;
          const part=panels[mark.at];
          const target=flow.scrollTop+top(part)+mark.fraction*part.offsetHeight;
          flow.scrollTop=mark.tail?flow.scrollHeight:Math.round(target<24?0:target);
          restored=flow.scrollTop;
        };
      }
      if (id==='storeCity') {
        const list = flow.querySelector('.cp-places');
        list.querySelector('aside').innerHTML = [...list.querySelectorAll('section')].map(section =>
          '<button aria-label="定位到 '+section.dataset.letter+'">'+section.dataset.letter+'</button>').join('');
        list.querySelectorAll('aside button').forEach((button,i)=>button.onclick=()=>{
          const text = list.querySelectorAll('section')[i];
          flow.scrollTop = (text.getBoundingClientRect().top-list.getBoundingClientRect().top) /
            (flow.getBoundingClientRect().height/flow.offsetHeight);
        });
      }
      flow.scrollTop = switched ? 0 : y;
      if (id === 'date' && d.slot && !sc) {
        const chosen = node.querySelector('[data-go="slot:' + d.slot + '"]');
        if (chosen) flow.scrollTop = Math.max(0, chosen.offsetTop + chosen.offsetHeight + 148 - flow.clientHeight);
      }
      if (switched) node.querySelector('.j-flow').classList.add('cp-switch');
      if (id === 'weeks' && !sc) flow.scrollTop = 66;
      if (id === 'chargeAlerts' && !sc) {
        const first = flow.querySelector('[data-go="toggle:3-0"]');
        flow.scrollTop = Math.max(0,first.offsetTop - 174);
      }
      if (sheet && ['weeks','months','controls'].includes(id)) {
        const grip = node.querySelector('.j-heading button');
        grip.setAttribute('aria-label','关闭');
        let start;
        grip.onpointerdown = (e) => {
          if (e.button || !e.isPrimary) return;
          start = e.clientY;
          grip.setPointerCapture(e.pointerId);
        };
        grip.onpointermove = (e) => {
          if (start == null) return;
          const scale = node.getBoundingClientRect().height / node.offsetHeight || 1;
          node.style.setProperty('--sheet-drag', Math.max(0,(e.clientY-start)/scale) + 'px');
        };
        const release = (e) => {
          if (start == null) return;
          const distance = parseFloat(node.style.getPropertyValue('--sheet-drag')) || 0;
          const tap = Math.abs(e.clientY - start) < 5;
          start = null;
          node.style.removeProperty('--sheet-drag');
          if (e.type === 'pointerup' && (tap || distance > 56)) history.back();
        };
        grip.onpointerup = grip.onpointercancel = release;
        grip.onclick = (e) => { if (e.detail) e.stopPropagation(); };
      }
      if (id==='shopCatalog') HimaShopCatalog.mount(node, d, draw);
      paths.mount(node, d, id);
      scenes.mount(node, d, id);
      HimaOriginal.mount(node, d, id);
      window.HimaIntegration?.mount(node, d, id);
      node.querySelectorAll('input').forEach((e, i) => {
        if (saved[i] && !switched) {
          [e.value, e.checked] = saved[i];
          if (id === 'destination' && e.matches('.cp-input')) e.oninput?.();
        }
      });
      if (id === 'controls') {
        const move = (from, to) => {
          if (![from, to].every((x) => Number.isInteger(x) && x >= 0 && x < d.rail.length) || from === to) return;
          d.rail.splice(to, 0, ...d.rail.splice(from, 1));
          draw();
        };
        let dragging;
        for (const item of node.querySelectorAll('[data-reorder]')) {
          const pos = +item.dataset.reorder;
          item.ondragstart = (e) => {
            dragging = pos;
            e.dataTransfer.setData('text/plain', String(pos));
          };
          item.ondragover = (e) => e.preventDefault();
          item.ondrop = (e) => {
            e.preventDefault();
            move(dragging, pos);
          };
          item.onkeydown = (e) => {
            if (e.altKey && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault();
              const next = pos + (e.key === 'ArrowLeft' ? -1 : 1);
              move(pos, next);
              node.querySelector('[data-reorder="' + next + '"]')?.focus();
            }
          };
          let timer, start;
          item.ontouchstart = (e) => {
            start = e.touches[0];
            timer = setTimeout(() => {
              dragging = pos;
              item.classList.add('on');
            }, 420);
          };
          item.ontouchmove = (e) => {
            if (dragging === pos) e.preventDefault();
            else if (Math.hypot(start.clientX - e.touches[0].clientX, start.clientY - e.touches[0].clientY) > 8)
              clearTimeout(timer);
          };
          item.ontouchcancel = () => {
            clearTimeout(timer);
            dragging = undefined;
            item.classList.remove('on');
          };
          item.ontouchend = (e) => {
            if (dragging === pos) {
              e.preventDefault();
              const t = e.changedTouches[0];
              move(
                pos,
                Number(document.elementFromPoint(t.clientX, t.clientY)?.closest('[data-reorder]')?.dataset.reorder),
              );
            }
            item.ontouchcancel();
          };
        }
      }
      if (id === 'contact' && d.form) {
        const fields = node.querySelectorAll('input,textarea');
        fields.forEach((el, i) => (el.value = d.form[i]));
        node.querySelector('[data-count]').textContent = d.form[2].length + '/100';
      }
    }
    draw();
    if (id === 'manualVersion') {
      node.positionBackdrop = () => positionGuide(node);
      node.positionBackdrop();
    }
    if(id==='purchaseMap'){
      // One logical scroll position for the exposed centre card and the
      // return action. Measure the settled sheet, ignoring animated transforms.
      const detail=node.previousElementSibling;
      const link=detail?.querySelector('[data-go=purchaseMap]');
      if (link) {
        const flow=detail.querySelector('.j-flow');
        const sheet=node.querySelector('.j-flow');
        // Only this open sheet owns the offsets. Capture before resizing,
        // otherwise a taller pane has already clamped the old scroll position.
        const positions=new Map();
        const key=()=>[flow.clientWidth,flow.clientHeight,sheet.offsetTop,link.offsetHeight].join('/');
        node.rememberBackdrop=()=>{
          if(!flow.clientWidth)return;
          positions.set(key(),flow.scrollTop);
          if(positions.size>16) positions.delete(positions.keys().next().value);
        };
        node.positionBackdrop=()=>{
          const space=sheet.offsetTop-flow.offsetTop;
          if(space<link.offsetHeight)return;
          let y=0;
          for(let el=link;el && el!==flow;el=el.offsetParent)y+=el.offsetTop;
          const saved=positions.get(key());
          if(saved!=null && y>=saved && y+link.offsetHeight<=saved+space) {
            flow.scrollTop=saved;
            return;
          }
          const top=y-flow.scrollTop;
          if(top<0 || top+link.offsetHeight>space)
            flow.scrollTop=y-Math.round((space-link.offsetHeight)*.64);
          else if(flow.scrollTop && flow.scrollHeight-flow.clientHeight<=Math.max(6,flow.clientHeight*.04))
            flow.scrollTop=0;
        };
      }
      node.positionBackdrop?.();
    }
    // Use one travel distance for the scrolling content and the separate fixed footer.
    if (sheet) node.style.setProperty('--sheet-travel', node.querySelector('.j-flow').offsetHeight + (node.querySelector('.j-foot')?.offsetHeight || 0) + 'px');
    if (id === 'paymentSetup')
      node.addEventListener(
        'click',
        (e) => {
          if (e.target.closest('[data-route-back]')) {
            e.stopImmediatePropagation();
            open('paymentExit', d);
          }
        },
        true,
      );
    node.addEventListener('pointerdown', (e) => {
      if (
        e.pointerType !== 'mouse' ||
        e.button !== 0 ||
        e.target.closest('.cp-map,.cp-grab,.j-heading,input,textarea,select,[data-reorder]') ||
        (id === 'models' && !e.target.closest('.hs-series'))
      )
        return;
      const sc = e.target.closest('.cp-results,.cp-chips,.o-tabs,.hs-series,.j-flow');
      if (!sc) return;
      const axis = sc.matches('.cp-chips,.o-tabs,.hs-series') ? 'X' : 'Y',
        offset = axis === 'X' ? 'scrollLeft' : 'scrollTop';
      const scale = sc.getBoundingClientRect().width / sc.offsetWidth;
      const start = e['client' + axis],
        base = sc[offset];
      let moved = false;
      const move = (ev) => {
        const delta = (start - ev['client' + axis]) / scale;
        if (!moved && Math.abs(delta) < 6) return;
        moved = true;
        sc[offset] = base + delta;
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', stop);
        window.removeEventListener('pointercancel', stop);
        if (!moved) return;
        const cancel = (ev) => ev.stopImmediatePropagation();
        node.addEventListener('click', cancel, true);
        setTimeout(() => node.removeEventListener('click', cancel, true), 0);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    });
    node.addEventListener('input', (e) => {
      if (id === 'contact') d.form = [...node.querySelectorAll('input,textarea')].map((el) => el.value);
      if (id === 'contact' && e.target.matches('textarea'))
        node.querySelector('[data-count]').textContent = e.target.value.length + '/100';
    });
    node.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      const [action, val] = b.dataset.go.split(':'),
        i = Number(val);
      const notify = (t) => {
        node.querySelector('.j-message')?.remove();
        const msg = document.createElement('div');
        msg.className = 'j-message';
        msg.setAttribute('role', 'status');
        msg.textContent = t;
        node.append(msg);
        setTimeout(() => msg.remove(), 2200);
      };
      if (window.HimaIntegration?.handle({node,id,d,b,action,draw,open,notify})) return;
      if (scenes.handle({ node, id, d, action, val, draw, open, notify })) return;
      if (paths.handle({ node, action, val, d, draw, notify })) return;
      if (action === 'drive' && ['showroom', 'legacy', 'm8Detail'].includes(id))
        d.model = ['享界 V8', '问界 新M7', '问界 新M8', '问界 M9'][id === 'm8Detail' ? 2 : d.show];
      if (action === 'config' && !d.color) d.wheel = 0;
      if (action === 'color' && i === 0 && d.wheel) return notify('请先恢复 21 英寸轮毂，其他组合未采集');
      if (action === 'wheel' && i === 1 && !d.color) return notify('仅采集了星际蓝的 20 英寸组合');
      if (val === undefined && catalog[action]) {
        if (['stats', 'report'].includes(action)) d.period = 0;
        return open(action, d);
      }
      switch (action) {
        case 'chargerPage': {
          if(!['home','install'].includes(id) || id===val)return;
          const old=node.querySelector('.cc-strip');
          const single=getComputedStyle(old).display!=='grid';
          const offset=old.getBoundingClientRect().left - old.parentElement.getBoundingClientRect().left;
          const delta=offset/old.getBoundingClientRect().width+(val==='home'?0:1);
          const focus=b.closest('.cc-switch') && b.matches(':focus-visible');
          id=val;
          draw();
          const strip=node.querySelector('.cc-strip');
          if(single && document.body.dataset.motion!=='reduce' && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
            strip.classList.add('tracking');
            const to=val==='home'?0:-100;
            const move=strip.animate([{transform:'translateX('+(to+delta*100)+'%)'},{transform:'translateX('+to+'%)'}],
              {duration:Math.max(96,Math.abs(delta)*235),easing:'cubic-bezier(.22,.76,.25,1)'});
            move.onfinish=move.oncancel=()=>strip.classList.remove('tracking');
          }
          if(focus)node.querySelector('.cc-switch [aria-pressed=true]').focus({preventScroll:true});
          return;
        }
        case 'tab':
          id = val;
          d.period = 0;
          if (id === 'after') d.afterTab = 1;
          break;
        case 'back':
          return history.back();
        case 'stay':
          return;
        case 'trialForm': {
          const flow = node.querySelector('.j-flow');
          const input = flow.querySelector('[type=tel]');
          input?.focus({preventScroll:true});
          if (input && node.querySelector('.trial-title').offsetHeight === 0)
            flow.scrollTo({top:flow.scrollHeight,behavior:document.body.dataset.motion === 'reduce' ||
              matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
          return;
        }

        case 'show':
          if (id === 'legacy' && i !== 3) return open('showroom', { ...d, show: i });
          d.show = i;
          node.querySelector('.j-flow').scrollTop = 0;
          break;
        case 'down':
        case 'configTab':
        case 'wheel':
        case 'color':
        case 'kind':
        case 'privacy':
        case 'plan':
          d[action] = i;
          break;
        case 'day':
          if (i !== d.day) d.slot = 0;
          d.day = i;
          break;
        case 'slot':
          d.slot = i;
          break;
        case 'continue':
          return d.slot ? open('contact', d) : notify('请选择预约时间');
        case 'filter':
          d.filters = !d.filters;
          if (val) d.filter = ['全部类型', '用户中心', '体验中心'][i];
          break;
        case 'candidate':
          d.candidate = garage[i];
          break;
        case 'pick':
        case 'confirmCar':
        case 'model': {
          const parent = [...screen.querySelectorAll('[data-journey]')].at(-2);
          if (!parent) return notify('仅展示门店信息');
          if (action === 'model') d.model = models[i];
          else if (action === 'confirmCar') d.target = d.candidate;
          else if (['drive', 'nearby'].includes(parent.dataset.journey))
            d.driveStore = id === 'nearby' || aitoStores(d) ? trialStores[i] : b.querySelector('span').textContent;
          else if (i === 0) d.store = shop;
          else return notify('该体验中心没有维保排期样本');
          if (parent.dataset.journey === 'nearby' && screen.querySelector('[data-journey=drive]')) {
            screen.querySelector('[data-journey=drive]')?.dispatchEvent(new Event('refreshJourney'));
            return history.go(-2);
          }
          parent.dispatchEvent(new Event('refreshJourney'));
          return history.back();
        }
        case 'vehicle':
          d.target = garage[i];
          return open(d.target.managed ? 'manage' : 'auth', d);
        case 'period':
          d.period = i;
          [...screen.querySelectorAll('[data-journey]')].at(-2)?.dispatchEvent(new Event('refreshJourney'));
          return history.back();
        case 'earlier':
          d.period = Math.min(id.endsWith('Month') ? 11 : 1, d.period + 1);
          break;
        case 'later':
          d.period = Math.max(0, d.period - 1);
          break;
        case 'remove':
          if (d.rail.length <= 1) return notify('至少保留一项');
          d.rail.splice(i, 1);
          break;
        case 'append':
          d.rail.push(val);
          break;
        case 'save':
          railEdits.set(d.v,d.rail.slice());
          paintRail(d.v);
          return history.back();
        case 'check': {
          const name = node.querySelector('input[type=text]'),
            phone = node.querySelector('input[type=tel]');
          if (name && !name.value.trim()) {
            name.focus();
            return notify('请填写姓名');
          }
          if (!/^1\d{10}$/.test(phone.value)) {
            phone.focus();
            return notify('请输入正确的手机号');
          }
          node.querySelector('.j-message')?.remove();
          if (window.HimaIntegration) return HimaReplica.actions.reserve(d, id, kinds[d.kind]);
          return notify('本地校验通过，未提交预约');
        }
        case 'offline':
          return notify('车辆不在线，未执行控车');
        default:
          return notify('仅供预览，未执行操作');
      }
      draw();
      node.querySelector('[data-go="' + b.dataset.go + '"]')?.focus({ preventScroll: true });
    });
    node.addEventListener('refreshJourney', draw);
    return node;
  }
  const labels = {
    车主指南: 'manual',
    官方公告: 'announcements',
    升级尝鲜: 'ota',
    扫码充电: 'scan',
    金融试算器: 'finance',
    车险: 'insurance',
    智选购车: 'showroom',
    立即购车: 'showroom',
    立即定购: 'showroom',
    购车攻略: 'guide',
    车辆状态: 'status',
    行车报告: 'report',
    充电统计: 'stats',
    车辆软件版本: 'version',
    哨兵模式: 'sentry',
    数字车钥匙: 'key',
    预约服务: 'booking',
    最优站点: 'stationMap',
    我的充电: 'charging',
    遥控泊车: 'parkingRemote',
    遥控泊车辅助: 'parkingRemote',
    泊车代驾辅助: 'valet',
    智慧场景: 'sceneConsent',
    冷暖箱: 'cooler',
    一键备车: 'prepare',
    ETC服务: 'etc',
    置换服务: 'swap',
    尊出行: 'travel',
    我的订单: 'orders',
    我的车辆: 'vehicles',
    我的家充桩: 'home',
    体验中心: 'stores',
    预约试驾: 'drive',
    道路救援: 'rescue',
    设置: 'settings',
    我的积分: 'points',
    我的活动: 'events',
    意见反馈: 'feedback',
    帮助中心: 'help',
    关于我们: 'about',
    软件: 'ads',
    热门活动: 'popular',
    智能助手: 'assistant',
    浏览记录: 'browsing',
    邀请好友: 'invite',
    新手考试: 'exam',
    车屏互联: 'connect',
    车主权益: 'rights',
  };
  const routes = {
    '.profile-top': 'profile',
    '.mine-page .stats button:first-child': 'myPosts',
    '.mine-page .stats button:nth-child(2)': 'favorites',
    '.plaza-image,.section-title:has(+ .plaza-image) .more': 'gallery',
    '.car-page [aria-label="消息"],.service-page [aria-label="消息"]': 'messages',
    'body:not(.os7-preview) .header-tools [aria-label="扫一扫"]': 'scan',
    '.service-page .charging-card>img': 'guideArticle',
    '.service-page .section-title:has(+ .charging-card) .more': 'charging',
    '.door-pill,.compact-alert': 'status',
    '.product[data-product-id=ads]': 'ads',
    '.range,.info-stack section:last-child': 'battery',
    '.info-stack section:first-child': 'location',
    '.climate': 'air',
    '.book-service': 'booking',
    '.maintenance,.section-title:has(+ .maintenance) .more': 'parts',
    '.store,.section-title:has(+ .store) .more': 'stores',
    '.charge-pill': 'stationMap',
    '.car-caption': 'adsInfo',
    '.car-more > img:first-child': 'showroom',
    '.car-more .invite-card': 'invite',
    '.car-more > img:last-child': 'stationMap',
    '.collection-actions button:first-child': 'drive',
    '.collection-actions button:last-child': 'showroom',
    '.activity:nth-child(2) button': 'event',
    '.topic-list button:first-child': 'topic',
  };
  const statics =
    '.profile-top,.plaza-image,.charging-card>img,.car-more>img,.door-pill,.range,.info-stack section,.climate header span,.maintenance>div:first-child,.car-caption,.store strong';
  function bind() {
    host.querySelectorAll(statics).forEach((el) => {
      if (el.getAttribute('role') !== 'link') {
        el.tabIndex = 0;
        el.setAttribute('role', 'link');
      }
    });
  }
  new MutationObserver(bind).observe(host, { childList: true, subtree: true });
  bind();
  host.addEventListener('keydown', (e) => {
    if (e.target.matches(statics) && e.key === 'Enter') e.target.click();
  });
  let pullCar;
  host.addEventListener('pointerdown', (e) => {
    const sc = e.target.closest('.car-page .plain-scroll');
    pullCar =
      sc && sc.scrollTop <= 0 && !e.target.closest('button,.control-rail,.garage-trigger')
        ? { y: e.clientY, x: e.clientX, id: e.pointerId }
        : null;
  });
  host.addEventListener('pointercancel', () => {
    pullCar = null;
  });
  host.addEventListener('pointerup', (e) => {
    if (
      pullCar?.id === e.pointerId &&
      e.clientY - pullCar.y > 70 &&
      Math.abs(e.clientX - pullCar.x) < 40 &&
      !HimaRoutes.active() &&
      !layer
    )
      open('refreshCar');
    pullCar = null;
  });
  let timer, startX, startY;
  host.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
    const target = e.target.closest('.control-rail .control:not([data-edit-controls])');
    if (target)
      timer = setTimeout(() => {
        // The sheet takes over pointerup. End both scroll gestures before making the page inert.
        target.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId, bubbles: true }));
        if (!HimaRoutes.active() && state.main === 'car') open('controls');
      }, 550);
  });
  for (const evt of ['pointerup', 'pointercancel', 'pointermove'])
    window.addEventListener(evt, (e) => {
      if (evt !== 'pointermove' || Math.hypot(e.clientX - startX, e.clientY - startY) > 8) clearTimeout(timer);
    });
  screen.addEventListener(
    'click',
    (e) => {
      if (HimaRoutes.active() || window.HimaBusiness?.route() || window.HimaBench?.snapshot().locked) return;
      if (e.target.closest('.product[data-product-id=ads]')) {
        e.stopImmediatePropagation();
        open('ads');
        return;
      }
      if (!host.contains(e.target) || layer) return;
      const el = e.target,
        button = el.closest(
          '.settings-item,.service-grid button,.charging-actions button,.shortcuts button,.quick-action,.brand-cards button',
        );
      const name = button?.querySelector('strong,span')?.firstChild?.textContent || button?.textContent.trim();
      if (el.closest('[data-edit-controls]')) {
        e.stopImmediatePropagation();
        open('controls');
        return;
      }
      const offline = el.closest('.climate button,.control-rail .control');
      const id =
        el.closest('.mine-page') && name === '预约试驾'
          ? 'appointments'
          : el.closest('.service-page') && name === '软件'
            ? 'serviceSoftware'
            : el.closest('.service-page') && name === '尊出行'
              ? 'travelConsent'
              : labels[name] || Object.entries(routes).find(([selector]) => el.closest(selector))?.[1];
      if (window.HimaIntegration?.homeClick(e,id,offline)) return;
      if (!id && !offline) {
        if (button && !button.closest('.brand-cards')) showToast('该入口尚未复现');
        return;
      }
      e.stopImmediatePropagation();
      if (offline) return showToast('车辆不在线，未执行控车');
      open(id);
    },
    true,
  );
  const labelsById = {
    events: '报名活动',
    invites: '邀请活动',
    city: '城市活动',
    version: 'M6 软件版本',
    sentry: 'M6 哨兵模式',
    report: 'M6 行车周报',
    reportMonth: 'M6 行车月报',
    stats: 'M6 充电周报',
    statsMonth: 'M6 充电月报',
    alerts: '状态提醒',
    contact: '预约联系人',
    seat: '座椅',
    tires: '胎压',
    plugs: '交流桩',
    wear: '穿戴钥匙',
    reports: '试驾报告列表',
    appointments: '我的预约',
    nearStation: '金园站详情',
    station: '万科城站详情',
    storage: '记录仪存储空间',
    arrow: '动态箭头寻车',
    noticeDetail: '积分公告与评论',
    post: '话题正文',
    ota: 'OTA 说明',
    scan: '充电方式',
    offers: '活动商品',
    series: '车型列表',
    compare: '参数对比',
    drive: '预约试驾表单',
  };
  window.Journeys = { open, catalog, defaults, labelsById, paintRail, positionGuide };
  if (window.HimaBench) {
    HimaBench.start();
    return;
  }
  if (params.has('vehicle'))
    OwnerRoutes.selectCar(garage.find((v) => OwnerRoutes.carId(v) === params.get('vehicle')));
  const sample = params.get('sample');
  if (sample === 'comments' || Object.prototype.propertyIsEnumerable.call(catalog, sample)) {
    requestAnimationFrame(() => {
      state.carReady = true;
      const preset = defaults(sample);
      const variant = params.get('stateId');
      const sequence = OwnerRoutes.prepare(sample, variant, preset, params);
      if (sample === 'booking' && !variant?.startsWith('m6'))
        preset.kind = Math.max(0, ['default', 'electrical', 'body', 'beauty'].indexOf(variant));
      if (['date', 'contact'].includes(sample)) {
        preset.day = variant?.startsWith('16') || params.get('day') === '16' ? 16 : 15;
        preset.slot =
          Number(params.get('slot')) ||
          (sample === 'contact' || variant?.endsWith('-slot') ? (preset.day === 15 ? 33 : 29) : 0);
        if (sample === 'contact' && variant === 'draft') preset.form = ['示例车主', '13000000000', '检查充电接口'];
      }
      if (state.main === 'car' || ['parts', 'booking', 'date', 'contact'].includes(sample))
        OwnerRoutes.selectCar(preset.v);
      for (const page of sequence) open(page, preset);
      if (sample === 'showroom') preset.show = { v8: 0, m7: 1, m8: 2, m9: 3 }[params.get('stateId')] ?? 0;
      const node = open(sample === 'comments' ? 'noticeDetail' : sample, preset);
      if (sample === 'stationMap') {
        const match = /^pin([01])/.exec(params.get('stateId'));
        if (match) node.querySelector('[data-go="locate:' + match[1] + '"]').click();
        if (params.get('stateId')?.endsWith('list')) node.querySelector('.cp-grab').click();
      }
      if (sample === 'comments' || (sample==='storage' && variant==='discussion')) {
        Promise.all([...node.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))).then(() => {
          if (!node.isConnected || node.hidden) return;
          if (sample==='storage') node.openCapturedDiscussion?.();
          else node.openComments(true);
        });
      }
    });
  }
})();
