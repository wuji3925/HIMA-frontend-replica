// Shared by the standalone replica and the three browser previews. Bare E IDs refer to r07. D19 uses the December 19 collection.
// A menu records the choices seen in a frame. It never authorizes a service or invents a quote.
const himaFeedbackCategories = [
  ['购车咨询','权益/置换/二手车',507], ['交付服务','交付/服务/门店活动',531],
  ['车辆控制','异响/钥匙/车机',533], ['辅助驾驶','领航辅助/泊车辅助',535],
  ['软件升级','OTA推送/OTA活动',537], ['App使用','绑车/控车',539],
  ['充电服务','充电网络/家充桩',541], ['精选咨询','商品/积分/优惠活动',543],
  ['车机应用','地图/音乐/ETC',545], ['维修保养','维修/保养',547], ['其他','以上问题都不是',549],
];
const feedbackRef = d => himaFeedbackCategories.find(([name]) => name === d.category)?.[2] || 547;
// Keep legacy trial indices stable. D19 IDs belong to the 2026-12-19 batch.
const himaTrialModels = ['享界 V8', '智界 R7 2027款', '智界 R7 2026款', '问界 新M7', '问界 新M8', '问界 M9', '问界 M6', '问界 M7'];
const trialStores = [
  '华为深圳天安云谷店', '鸿蒙智行超级用户中心 · 深圳科盛路', '华为旗舰店 · 深圳华为坂田G区',
  'AITO授权用户中心 · 深圳布龙路', '鸿蒙智行用户中心 · 深圳龙岗万国城', '华为智能生活馆 · 深圳龙华后浪新天地',
];
const trialSeries = ['default', null, 'r7', 'new-m7', null, null, 'trial-m6'];
const seriesFor = name => ({ 1:2, 2:2, 3:3, 6:6, 7:3 })[himaTrialModels.indexOf(name)] || 0;
const modelProof = d => d.seriesR === 3 ? (d.modelsFull ? 'D19-E873' : 'D19-E872') :
  d.seriesR === 6 ? 'D19-E874' : d.seriesR === 2 ? 'D19-E20' : d.modelsFull ? 'D19-E19' : 'D19-E18';
const aitoStores = d => d.storeBrand === 5 && d.storeType === 2;
const storeList = d => aitoStores(d) ? 'aito' :
  d.storeType === 1 && d.storeBrand === 5 ? 'aito-users' : d.storeType === 1 && !d.storeBrand ? 'users' : 'default';
const storeProof = d => ({'aito':'D19-E868', 'aito-users':'D19-E866', users:'D19-E862'})[storeList(d)] ||
  (d.storeType || d.storeBrand || d.picking ? 1882 : 'D19-E859');
window.installOwnerScenes = ({ add, btn, card, tiles, row, rows, foot, choice, art, pair, shop, models }) => {
  const sheets = [
    'oldBrand',
    'intention',
    'promise',
    'refreshCar',
    'connect',
    'feedbackSave',
    'loanTerm',
    'loanType',
    'bank',
    'repayment',
    'storeType',
    'storeBrand',
    'paymentExit',
    'travelConsent',
    'manualVersion',
    'manualModels',
  ];
  const options = {
    loanTerm: ['贷款期数', 457, ['12期', '24期', '36期', '48期', '60期']],
    loanType: ['方案类型', 459, ['优惠费率(0首付)', '5免2']],
    bank: ['金融机构', 461, ['中国银行', '平安银行', '微众银行', '广发银行', '招商银行', '交通银行', '浦发银行']],
    repayment: ['贷款方式', 1827, ['自定义贷款金额', '调整首付比例']],
    storeBrand: ['选择车型', 'D19-E865', ['所有品牌', '智界', '享界', '尊界', '尚界', '问界']],
    storeType: ['选择类型', 'D19-E861 / D19-E867', ['全部类型', '用户中心', '体验中心']],
    manualVersion: ['版本选择', 755, ['V8 增程版', 'V8 纯电版']],
  };
  const pick = (d, k) => options[k][2][d[k] || 0];
  for (const [id, [label, ref, items]] of Object.entries(options))
    add(
      id,
      label,
      ref,
      (d) =>
        '<div class="hs-options">' +
        items.map((name, i) => ['storeBrand','storeType'].includes(id)
          ? btn(name, 'option:' + i, 'j-row').replace('<button ', '<button aria-pressed="' + (name === pick(d, id)) + '" ')
          : row(name, pick(d, id) === name ? '✓' : '', 'option:' + i)).join('') +
        '</div>' + (['storeBrand','storeType'].includes(id) ? btn('取消','back','hs-cancel') : ''),
    );
  add(
    'finance',
    '金融试算器',
    (d) => (d.repayment ? 1831 : 1814),
    (d) => {
      const known = !d.loanTerm && !d.loanType && !d.bank;
      return (
        '<div class="hs-loan"><h3>选择方案</h3>' +
        ['loanType', 'bank', 'repayment', 'loanTerm']
          .map(
            (k) =>
              row(options[k][0], pick(d, k), k) +
              (k === 'repayment' && !d.repayment ? row('贷款金额(元)', '319800') : ''),
          )
          .join('') +
        (d.repayment ? row('调整首付比例', '35%') + '<meter min="0" max="99" value="35"></meter>' : '') +
        '<p>历史页面样本，仅展示已采集的组合。</p></div><footer class="j-foot hs-total">' +
        btn(
          '计算结果　' +
            (known ? (d.repayment ? '预计月供 ¥17,754　查看详情' : '预计月供 ¥27,314') : '此组合未采集'),
          known && d.repayment ? 'estimate' : 'stop',
        ) +
        '</footer>'
      );
    },
  );
  const stores = [
    [
      '华为旗舰店 · 深圳华为坂田G区',
      '深圳市龙岗区华为坂田基地G区9栋',
      '0.43',
      '体验中心',
      'G9　V8　S800　Z7　R7　V9　RX　M6',
    ],
    ['华为深圳天安云谷店', '深圳市龙岗区坂田街道天安云谷产业园2期4栋', '1.52', '体验中心', 'G9　V8　R7'],
    [shop, '深圳市龙岗区布龙路', '', '用户中心', '问界'],
  ];
  const aitoShops = [
    [4, '09:30–21:00', '广东省深圳市龙岗区南湾街道上李朗社区平吉大道平朗路9号万国城A座1FA13-1',
      'M6 M9 M8 新M7 新M8', 'M6 M9 新M7 M7 新M8', '6.96'],
    [5, '10:00–22:00', '广东省深圳市龙华区大浪街道同胜社区同富裕工业园第7栋L1层7101-7104、7111-7113号华为店铺',
      '新M7 新M8', 'M6 M9 新M7', '7.40'],
  ];
  // Rows explicitly visible in each frame. Unobserved filters do not manufacture a city-wide result.
  const userCenters = [
    [1, '09:00–21:00（星夜服务）', '广东省深圳市龙华区观湖街道鹭湖社区观盛五路9号A栋1F', '', '', '1.14'],
    [3, '08:30–21:00（星夜服务）', '深圳市龙岗区布龙路663号坂田生态科技园鸿蒙智行超级体验中心', '', '', '4.74'],
    ['鸿蒙智行超级用户中心 · 深圳龙华龙观大道', '09:00–18:00', '广东省深圳市龙华区龙华街道华联社区郭吓联和商业楼1–5楼', '', '', '4.76'],
  ];
  const storeRows = {
    aito: aitoShops,
    users: userCenters,
    'aito-users': [
      ['AITO授权用户中心 · 深圳光明汽车城', '09:00–21:00', '深圳市光明区马田街道石围社区石围油麻岗工业区19号A2栋101', '', '', '19.56'],
      ['鸿蒙智行超级用户中心 · 深圳湾体育中心', '09:00–21:00（星夜服务）', '广东省深圳市南山区粤海街道海珠社区滨海大道3001号深圳湾体育中心L176', '', '', '20.54'],
      ['AITO授权用户中心 · 深圳宝安鸿友汽车园', '08:30–21:00（星夜服务）', '广东省深圳市宝安区西乡街道107国道西乡段371号', '', '', '21.68'],
    ],
    default: [
      [0, '10:00–22:00','深圳市龙岗区坂田街道雪岗路天安云谷产业园2期4栋119-1、120','G9 V8 R7','G9 V8 H5 Z7 Z7T R7','1.01'],
      userCenters[0],
      [1, '09:00–18:00', '广东省深圳市龙华区观盛五路9号','S9 S9T G9 V8 V800 S800 H5 Z7 Z7T R7 新S7 V9 RX M6','S9 S9T G9 V8 V800 S800 H5 Z7 Z7T R7 新S7 V9 RX M6','1.14'],
    ],
  };
  const carLabels = names => names.split(' ').map(n => '<i>' + n + '</i>').join('');
  const direction = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path stroke-linejoin="round" d="M12 3 21 21 12 16 3 21Z"/></svg>';
  const telephone = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path stroke-linejoin="round" d="M3 5q-1 6 6 12t11 4l1-1q1-2-4-5l-3 .9q-4-2-6-6l1-3-4-4Z"/></svg>';
  function shopCards(d) {
    return storeRows[storeList(d)].map(([i, hours, address, show, drive, km]) => card(
      '<section class="hs-shop hs-aito"><b>' + (trialStores[i] || i) + '</b>' +
      (show ? '<em>体验中心</em>' : '<em class="hs-center">用户中心</em>') +
      '<div>营业时间：' + hours + '</div><div>地址：' + address + '</div>' +
      (show ? '<div>在展车型：' + carLabels(show) + '</div><div>试驾车型：' + carLabels(drive) + '</div>' : '') +
      '<div class="hs-store-actions"><span>' + direction + km + 'km</span>' + btn(telephone + '打电话', 'stop') +
      (show ? btn(d.picking ? '选择门店' : '预约试驾', d.picking ? 'pick:' + i :
        i === 4 ? 'trial:4' : i === 0 ? 'trial:1' : 'notSampled', 'hs-trial-link') : '') +
      '</div></section>')).join('');
  }
  add('stores', '服务门店', storeProof, (d) => {
    const entries = String(storeProof(d)).startsWith('D19-') ? shopCards(d) : stores
      .map(([name, address, dist, type, cars], i) => {
        if (d.storeType && type !== pick(d, 'storeType')) return '';
        if (d.storeBrand && !(d.storeBrand === 5 && i === 2)) return '';
        const action = d.picking ? 'pick:' + (i === 2 ? 0 : i + 1) : 'trial:' + i;
        return card(
          '<section class="hs-shop"><b>' +
            name +
            '</b><div><em>' +
            type +
            '</em>　' +
            (i === 2 ? '08:30–21:00' : '10:00–22:00') +
            '</div><div>地址　' +
            address +
            '</div><div>在展车型　' +
            cars +
            '</div>' +
            row(d.picking ? name : '预约试驾', dist ? dist + ' km' : '', action) +
            '</section>',
        );
      })
      .join('');
    return (
      '<div class="hs-filter">' +
      btn(pick(d, 'storeBrand'), 'storeBrand') +
      btn('深圳市', 'storeCity') +
      btn(pick(d, 'storeType'), 'storeType') +
      '</div><div class="j-parts">' +
      (entries || '<p>当前条件的门店样本未采集</p>') +
      '</div>'
    );
  });
  add(
    'storeCity',
    '选择城市',
    493,
    () =>
      '<div class="hs-options">' +
      ['安徽省', '北京市', '重庆市', '福建省', '甘肃省', '广东省']
        .map(
          (x) =>
            '<details><summary>' +
            x +
            '</summary>' +
            (x === '广东省' ? row('深圳市', '✓', 'back') : '<p>城市列表待采集</p>') +
            '</details>',
        )
        .join('') +
      '</div>',
  );
  const nearby = [
    '深圳市龙岗区坂田街道雪岗路天安云谷产业园2期4栋1楼119-1、120',
    '广东省深圳市龙华区观盛五路9号',
    '深圳市龙岗区隆平路与冲之大道交汇处华为坂田基地G区',
    '深圳市龙岗区布龙路663号坂田生态科技园鸿蒙智行',
  ];
  add('nearby', '附近门店', d =>
    d.model.startsWith('智界 R7') ? (d.provinces ? 'D19-E24' : 'D19-E22 / D19-E23') :
    d.provinces ? 'D19-E877 / D19-E878' : 'D19-E876', d => d.provinces
    ? '<div class="hs-provinces">选择省份' +
      [['A', '安徽省'], ['B', '北京市'], ['C', '重庆市']].map(([key, name]) =>
        '<small>' + key + '</small>' + btn(name, 'notSampled')).join('') + '</div>'
    : nearby.map((addr, i) =>
        btn('<span>' + trialStores[i] + '</span><small>' + addr + '</small>', 'pick:' + i, 'hs-near'),
      ).join(''));
  const families = [['V8', 0], ['Z7T'], ['R7', 2], ['RX'], ['G9'], ['MPV'], ['V9'], ['Z7'],
    ['S800'], ['H5'], ['S7'], ['M7', 3], ['M8'], ['M9'], ['M6', 6], ['M5']];
  const modelBlurb = { 0:'家庭智慧旗舰MPV', 1:'全面焕新', 2:'凭天赋 去颠覆', 3:'幸福旗舰', 6:'新锐智慧SUV', 7:'幸福旗舰' };
  add('models', '请选择车型', modelProof, d =>
    '<div class="hs-series">' + families.map(([x, key]) =>
      btn(x, key != null ? 'seriesR:' + key : 'notSampled', key === (d.seriesR || 0) ? 'on' : '')).join('') + '</div>' +
    [0, 1, 2, 3, 7, 6].map(i => {
      const name = models[i];
      return btn(art('trial' + i, name) + '<span>' + name + '<small>' + modelBlurb[i] + '</small></span>',
        'model:' + i, 'hs-trial ' + (name === d.model ? 'selected' : ''),
      ).replace('<button ', '<button ' + (seriesFor(name) !== (d.seriesR || 0) ? 'hidden ' : ''));
    }).join(''));
  add(
    'support',
    '支持机型',
    1488,
    () =>
      '<h3>同时支持蓝牙和NFC车钥匙手机机型</h3>' +
      card(
        [
          ['Mate 90', 'Pro', 'Pro Max', 'Pro Max 典藏版', 'RS | ULTIMATE DESIGN'],
          ['Pura X', '典藏版', 'Max', 'Max 典藏版', 'View'],
          ['Mate 80', 'Pro', 'Pro Max', 'RS | ULTIMATE DESIGN'],
          ['Mate 70'],
        ]
          .map(
            ([s, ...versions]) =>
              '<b>' +
              s +
              ' 系列</b>' +
              [s, ...versions.map((v) => s + ' ' + v)].map((x) => '<div>' + x + '</div>').join(''),
          )
          .join(''),
      ) +
      '<p>历史截图可见部分，实际兼容性待真机核验</p>',
  );
  add('reviews', '用户评价', 442, (d) => {
    const tags = [
      '全部 38',
      '干净整洁 22',
      '空间性好 17',
      '找桩容易 8',
      '功率高 7',
      '服务优质 6',
      '价格实惠 5',
      '配套全面 5',
      '免费停车 5',
    ];
    return (
      tiles(
        tags.map((n, i) => choice(n, 'review', i, i === (d.review || 0))),
        3,
      ) +
      [[1, 2, 3, 4, 5, 6], [1], [1, 2, 3, 4, 5, 7]]
        .map((t, i) =>
          d.review && !t.includes(d.review)
            ? ''
            : card(
                '<b>车友 ' +
                  (i + 1) +
                  '</b><p>★★★★★　非常满意</p><small>' +
                  t.map((x) => tags[x].split(' ')[0]).join('　') +
                  '</small>',
              ),
        )
        .join('') +
      '<p>仅展示截图可见的评价标签</p>'
    );
  });
  add(
    'paymentExit',
    '提示',
    234,
    () =>
      '<div>您没有任何有效信用支付方式，无法使用先充后付服务，请确认是否开通？</div>' +
      foot('是', 'back', true).replace('上一步', '否').replace('data-go="back"', 'data-go="exitSetup"'),
  );
  add(
    'travelConsent',
    '信息授权',
    203,
    () =>
      card('即将跳转到第三方提供的页面。涉及手机号与车主身份标识。本次仅预览授权界面，未传输信息。') +
      foot('同意', 'previewTravel', true).replace('上一步', '取消'),
  );
  add(
    'serviceSoftware',
    '软件',
    2205,
    () =>
      '<h3>待开通</h3>' +
      [
        ['隐藏式内置ETC', '无需安装设备，快速通行。'],
        ['无麦K歌', '无需麦克风，支持多人同唱。'],
        ['ADS高阶功能包', '智驾领航辅助、智能泊车辅助。'],
      ]
        .map(([name, desc]) => card('<b>' + name + '</b><div>' + desc + '</div>' + btn('去开通', 'stop', 'j-link')))
        .join('') +
      foot('更多好物', 'moreGoods'),
  );
  add(
    'moreGoods',
    '更多好物',
    2208,
    () =>
      '<div class="j-parts">' +
      ['隐藏式内置ETC', '华为音乐 超级音乐VIP卡', '全民K歌车载会员', '雷石KTV会员', 'QQ音乐会员', '华为影视会员卡']
        .map((name, i) => card(art('good' + i, name) + name + '<p>¥' + [99, 108, 240, 199, 348, 186][i] + '</p>'))
        .join('') +
      '</div>',
  );
  add(
    'manual',
    '车主指南',
    (d) => (d.manualBook ? 1618 : d.v8Guide ? 755 : 1600),
    (d) =>
      '<div class="hs-manual"><div>' +
      btn('☰', 'manualModels') +
      btn(
        (d.v8Guide ? pick(d, 'manualVersion') : 'M6 增程版') + ' ▾',
        d.v8Guide ? 'manualVersion' : 'manualModels',
      ) +
      btn(svg('search'), 'manualSearch') +
      '</div>' +
      art(d.v8Guide ? 'manual8' : 'manual6', '指南车型') +
      btn('亮点功能', 'book:0', !d.manualBook ? 'on' : '') +
      btn('用户手册', 'book:1', d.manualBook ? 'on' : '') +
      '</div>' +
      (d.manualBook
        ? card(
            '<details open><summary>后备箱</summary>' +
              row('打开或关闭后备箱', '', 'trunk') +
              '</details><details open><summary>车窗</summary>' +
              row('打开或关闭车窗', '', 'window') +
              row('车窗防夹功能') +
              row('打开或关闭天幕遮阳帘') +
              '</details>' +
              row('座椅') +
              row('方向盘') +
              row('后视镜'),
          )
        : card(
            '<details open><summary>新手入门</summary>' +
              tiles([
                btn(art('firstDrive', '首次用车') + '首次用车，快速上手', 'intro'),
                btn(art('center', '中控屏') + '中控屏基础操作', 'center'),
              ]) +
              '</details>' +
              row('智慧互联') +
              row('辅助驾驶') +
              row('精彩应用') +
              row('智慧感知') +
              row('OTA 升级', '', 'manualOTA'),
          )),
  );
  add('manualModels', '车型选择', 758, () =>
    [
      ['享界', 'V8', 'G9', 'S9', 'S9T'],
      ['智界', 'RX', 'R7', 'V9', 'S7'],
      ['尊界', 'V800 | V80', 'S800 典藏大观', 'S800'],
      ['尚界', 'H5', 'Z7', 'Z7T'],
      ['问界', 'M6'],
    ]
      .map(
        ([brand, ...list]) =>
          '<h3>' +
          brand +
          '</h3>' +
          tiles(list.map((t) => btn(t, ['M6', 'V8'].includes(t) ? 'bookModel:' + t : 'stop'))),
      )
      .join(''),
  );
  const chapters = [
    ['intro', 570, '首次用车，快速上手', 'firstDrive', '启动车辆', '进入车辆后，车辆自动解锁并上电。'],
    ['center', 573, '中控屏基础操作', 'center', '自定义工具栏', '长按工具栏可编辑卡片与文件夹，拖动图标调整顺序。'],
    [
      'manualOTA',
      1247,
      'OTA 升级最新系统',
      'upgrade',
      '系统更新',
      '新版本推送后，中控屏顶部状态栏会显示升级提醒。',
    ],
  ];
  for (const [key, ref, title, image, heading, text] of chapters)
    add(
      key,
      title,
      ref,
      () =>
        art(image, title) +
        card('<h3>' + title + '</h3><b>' + heading + '</b><div>' + text + '</div>') +
        '<p>指南节选 · 内容以当前车辆手册为准</p>',
    );
  add('manualSearch', '车主指南', 762, () =>
    card(
      '<input type="search" aria-label="搜索手册" placeholder="搜索…" class="hs-query"><div hidden>' +
        [...chapters, ['trunk', 1612, '打开或关闭后备箱'], ['window', 1620, '打开或关闭车窗']]
          .map(([key, , title]) => row(title, '', key))
          .join('') +
        '<p hidden>当前样本无匹配内容</p></div>',
    ),
  );
  // Additional r07 branches. Text chapters are excerpts, identifiers and form values stay local.
  const toggle = (name, k, d, initial = true) =>
    btn(
      '<span>' +
        name +
        '</span><small><i class="hs-switch ' +
        ((d.switches?.[k] ?? initial) ? 'enabled' : '') +
        '"></i></small>',
      'toggle:' + k,
      'j-row',
    ).replace('<button ', '<button role="switch" aria-checked="' + (d.switches?.[k] ?? initial) + '" ');
  add(
    'refreshCar',
    '刷新车辆',
    2288,
    () =>
      card('频繁刷新将导致车辆反复唤醒，增加耗电量，是否继续？') +
      foot('继续', 'offline', true).replace('上一步', '暂不'),
  );
  add('oldBrand', '请选择品牌车型', 708, () =>
    card(
      '<input type="search" aria-label="搜索品牌" class="hs-query" placeholder="输入品牌、车系"><div>' +
        ['AC Schnitzer', 'ALPINA', '阿尔法·罗密欧', '奥迪', '安凯客车', '安驰']
          .map((t) => row(t, '', 'stop'))
          .join('') +
        '<p hidden>没有匹配样本</p></div>',
    ),
  );
  add(
    'intention',
    '意向车型',
    715,
    (d) =>
      rows(['智界 S7', '智界 R7', '智界 V9'].map((t, i) => [t, (d.intent ?? 0) === i ? '✓' : '', 'intent:' + i])) +
      foot('确认', 'confirmIntent', true).replace('上一步', '取消'),
  );
  add(
    'used',
    '认证二手车查询',
    712,
    () =>
      art('usedHero', '认证二手车品质与服务承诺') +
      card(row('认证二手车证书查询', '查询', 'stop') + '<input aria-label="证书编号" placeholder="请输入车架号">') +
      row('认证二手车品质与服务承诺', '', 'promise') +
      card(row('鸿蒙智行授权用户中心', '营业中') + row('鸿蒙智行用户中心 · 重庆江北嘴', '营业中')) +
      foot('置换服务', 'back'),
  );
  add('promise', '认证二手车品质与服务承诺', 793, () =>
    card(
      rows(
        [
          '通过 305 项检测与整备认证',
          '双重权威认证保障',
          '承诺无结构性损伤、无火烧、无泡水事故',
          '专项保障及延保服务',
        ].map((t) => [t]),
      ),
    ),
  );
  add('messageSearch', '消息搜索', 279, () =>
    card(
      '<input aria-label="消息搜索" placeholder="搜索好友/群聊/会话" class="hs-query"><div hidden>' +
        row('官方运营经理', '', 'conversation') +
        '<p hidden>当前样本无匹配会话</p></div>',
    ),
  );
  add(
    'conversation',
    '官方运营经理',
    283,
    () => card('鸿蒙智行全系购车大礼包' + art('promoChat', '车展福利')) + card('鸿蒙智行全系必选'),
  );
  add('vehicleMessages', '车辆消息', 1702, () =>
    ['离车泊入完成', '一键备车结束提醒', '一键备车结束提醒', '离车泊入完成']
      .map((x, i) => '<p>11/2' + (9 - i) + ' 14:55</p>' + card(row(x)))
      .join(''),
  );
  add(
    'assistant',
    '智能助手',
    2453,
    () =>
      '<div class="j-empty"><h3>你好，我是HIMA智能助手</h3>' +
      row('问界 2026 款旗舰升级了哪些特性？', '', 'stop') +
      row('鸿蒙智行各品牌有哪些车型？', '', 'stop') +
      '</div>' +
      card('<input aria-label="输入问题" placeholder="输入文字或长按说话">'),
  );
  add(
    'gallery',
    '视频图集',
    2021,
    () =>
      '<h3>享界 V8</h3>' + btn(art('videoGrid', '视频缩略图'), 'film', 'hs-media') + art('photoGrid', '外观图集'),
  );
  add('film', '享界 V8 视频', 2024, () => art('film', '视频首帧') + '<p>仅采到画面，暂无视频文件</p>');
  add(
    'popular',
    '本周热门活动',
    81,
    () =>
      art('popular', '本周热门活动') +
      card(row('智界三周年｜分享你与智界的故事') + row('双12年终回馈', '', 'event') + row('金秋焕新')),
  );
  add(
    'profile',
    '个人主页',
    1686,
    () =>
      '<div class="hs-profile">鸿蒙智行车友<p>关注　 粉丝　 获赞</p></div>' +
      card(
        row('动态　 相册') + row('五一智驾逍遥游') + art('streetPhoto', '街景') + row('隐私管理', '', 'privacy'),
      ),
  );
  add(
    'favorites',
    '我的收藏 (31)',
    1693,
    () => card(row('车友分享', '关注') + art('cityPhoto', '城市夜景')) + card('鸿蒙智行用车分享'),
  );
  add(
    'myPosts',
    '我的发布 (7)',
    1697,
    () => card(row('五一智驾逍遥游', '已通过') + art('streetPhoto', '街景')) + card('出行记录'),
  );
  add(
    'browsing',
    '浏览记录',
    2218,
    () => '<h3>今天</h3>' + card(row('车友分享', '关注') + row('鸿蒙智行 OTA 官方资讯')),
  );
  add(
    'invite',
    '邀请好友',
    2231,
    () =>
      '<div class="j-empty">邀请海报待加载</div>' +
      tiles(
        ['海报邀请', '二维码邀请', '链接邀请'].map((t) => btn(t, 'stop')),
        3,
      ) +
      card(row('累计获得积分', '0') + row('邀请中', '1人'), '我的邀请') +
      row('进行中（1）', '已结束'),
  );
  add(
    'connect',
    '请选择连接设备',
    1572,
    () => card(row('待连接') + row('扫码连接设备', '', 'stop')) + foot('取消', 'back'),
  );
  add('rights', '车主权益', 1596, () => '<div class="j-empty">您还没有获得任何权益</div>');
  add(
    'exam',
    '新手考试',
    1586,
    () =>
      art('exam', '辅助驾驶系统 · 新手考试') +
      card(
        rows(
          [
            '车道巡航辅助（LCC）',
            '领航辅助（NCA）',
            '泊车辅助（APA）',
            '代客泊车辅助（AVP）',
            '遥控泊车辅助（RPA/EPA）',
            '泊车代驾辅助（VPD）',
          ].map((x, i) => [x, '已通过', i ? 'stop' : 'examVideo']),
        ),
      ),
  );
  add(
    'examVideo',
    '车道巡航辅助（LCC）',
    1589,
    () => art('course', '课程封面') + row('已通过车道巡航辅助（LCC）考试') + '<p>截图示例，未进行实际考试</p>',
  );
  add(
    'pointsGoods',
    '积分精选好物',
    430,
    () =>
      '<div class="j-parts">' +
      ['华为家充桩 7kW', 'HUAWEI Pura X View', 'HUAWEI Mate 90 RS', '充放电一体枪']
        .map((t, i) => btn(art('redeem' + i, t) + t, i === 1 ? 'pointsDetail' : 'stop'))
        .join('') +
      '</div>',
  );
  add(
    'pointsDetail',
    '积分商品详情',
    642,
    () =>
      art('pointPhone', 'HUAWEI Pura X View') +
      card(row('HUAWEI Pura X View', '¥6999') + row('已选', '灵湛蓝 12GB+512GB') + row('服务', '官方正品')) +
      foot('立即购买', 'stop'),
  );
  add(
    'recommendations',
    '内容推荐服务',
    2429,
    () =>
      card('<h3>如何向您推荐内容</h3><p>个性化推荐、推荐内容与兴趣偏好管理</p>') + '<p>仅保留截图中的章节摘要</p>',
  );
  add('followers', '关注与粉丝列表', 2425, (d) => card(toggle('隐藏关注与粉丝列表', 'followers', d)));
  add('blocked', '黑名单', 2432, () => '<div class="j-empty">没有黑名单</div>');
  const notificationGroups = (d) =>
    [
      ['活动消息', '活动通知'],
      ['服务消息', '中奖通知', '用车服务通知', '社区审核通知', '意见反馈进展通知'],
      ['车辆消息', '车辆状态提醒', '车辆告警提醒', '车辆充电提醒', '车辆授权提醒', '车辆OTA提醒', '数字钥匙提醒'],
      ['充电服务', '充电服务提醒', '华为家充桩提醒', '负一屏充电提醒'],
      ['互动消息', '点赞', '评论', '@我', '新增关注'],
      ['聊天', '私信'],
    ]
      .map(([label, ...items], i) => card(items.map((name, j) => toggle(name, i + '-' + j, d)).join(''), label))
      .join('');
  add('notifications', '通知设置', 2410, notificationGroups);
  add('chargeAlerts', '通知设置', 255, notificationGroups);
  add('audioSettings', '语音设置', 2414, (d) =>
    card(rows(['扬声器播放', '听筒播放'].map((n, i) => [n, (d.audio || 0) === i ? '◉' : '○', 'audio:' + i]))),
  );
  add('videoSettings', '视频设置', 2416, (d) => card(toggle('允许非WLAN下播放', 'video', d, false)));
  add(
    'licenses',
    '资质与规则',
    167,
    () => card(row('1. 华为终端有限公司营业执照') + row('2. 华为技术有限公司营业执照')) + '<p>证照原件未收录</p>',
  );
  add('feedback', '意见反馈', 1633, () =>
    row('请选择问题类型', '反馈记录', 'feedbackLog') +
    tiles(himaFeedbackCategories.map(([name, hint], i) =>
      btn('<i style="--offset:' + i * 10 + '%"></i><span>' + name + '<small>' + hint + '</small></span>',
        name === '维修保养' ? 'feedbackForm' : 'feedbackCategory:' + i))));
  add('feedbackLog', '反馈记录', 505, () => '<div class="j-empty">暂无反馈记录</div>');
  add(
    'feedbackForm',
    '意见反馈',
    feedbackRef,
    (d) =>
      card(row(d.category || '维修保养', '', 'stop'), '问题类型 *') +
      card(
        '<textarea aria-label="问题描述" placeholder="请至少用10个字描述问题，并添加截图，这有助于问题快速解决" maxlength="500"></textarea><p data-count>0/500</p>',
        '问题描述 *',
      ) +
      card(btn('＋', 'stop','capture-attach') + '<p>最大数量为4，单张图片不超过10M，单个视频不超过200M</p>', '添加图片或视频') +
      card(row('2026/12/15 01:25'), '问题发生大致时间') +
      '<label class="j-row"><input type="checkbox">共享应用日志，以便更准确诊断问题</label>' +
      foot('提交', 'validateFeedback'),
  );
  add('feedbackSave', '是否保存已填写内容？', d => d.category === '其他' ? 552 : 508, () =>
    foot('是', 'keep', true).replace('上一步', '否').replace('data-go="back"', 'data-go="discard"'),
  );
  const helpChapters = [
    ['deliveryHelp', 1639, '交付指南', ['如何查询用户中心？', '交付准备']],
    ['rightsHelp', 389, '车主权益', ['如何查询我的车主权益？', '鸿蒙智行服务承诺是什么？']],
    [
      'chargerHelp',
      392,
      '华为家充桩',
      [
        '华为家充桩有几个型号？',
        '华为家充桩有哪些优势？',
        '华为家充桩安装流程是怎样的？',
        '华为家充桩安装前需要准备什么？',
      ],
    ],
    [
      'appHelp',
      932,
      'App 玩转指引',
      [
        '鸿蒙智行App在哪可以查看车辆的车控及服务？',
        'App内购买运行套餐绑定？',
        '为什么会显示车辆不在线？',
        '鸿蒙智行App充电服务支持哪些充电桩？',
      ],
    ],
  ];
  for (const [id, ref, title, questions] of helpChapters)
    add(id, title, ref, () =>
      card(
        questions
          .map(
            (t, i) =>
              '<details><summary>' +
              (i + 1) +
              '　' +
              t +
              '</summary><p>当前仅采集到问题目录，完整解答待核对。</p></details>',
          )
          .join(''),
      ),
    );
  const documents = [
    ['terms', 405, '鸿蒙智行应用用户协议', '关于我们、重要提醒、协议的目的'],
    ['dataPolicy', 558, '关于鸿蒙智行应用与隐私的声明', '个人信息的收集与使用'],
    ['autoTerms', 561, '鸿蒙智行自动充电服务用户协议', '关于我们、协议的目的'],
    ['sharing', 2239, '第三方共享信息清单', '合作方、使用目的、使用场景、共享信息'],
    ['sdkList', 2244, '第三方SDK列表', '第三方 SDK、使用目的、使用场景'],
    ['dataList', 2249, '收集个人信息清单', '注册、登录华为账号、收集目的、收集方式'],
  ];
  add('agreements', '应用协议', 2443, () =>
    card(
      rows([
        ...documents.slice(0, 2).map(([id, , title]) => [title, '', id]),
        ['微信支付分委托扣款授权书'],
        [documents[2][2], '', 'autoTerms'],
      ]),
    ),
  );
  for (const [id, ref, title, summary] of documents)
    add(
      id,
      title,
      ref,
      () =>
        card('<h3>' + title + '</h3><div>' + summary + '</div>') +
        '<p>历史截图的目录节选。完整条款请在官方应用内核对。</p>',
    );

  // D19-E18 → E19 → E20. End positions are observed. Gesture thresholds are Web choices.
  function mountModelSheet(node, d) {
    const flow = node.querySelector('.j-flow');
    const grip = flow.querySelector('.hs-grip');
    let drag, lastWheel = -Infinity;
    function settle(full, notify = true) {
      d.modelsFull = full;
      node.dataset.expanded = String(full);
      flow.style.removeProperty('--sheet-height');
      flow.classList.remove('hs-dragging');
      grip.setAttribute('aria-expanded', String(full));
      grip.setAttribute('aria-label', full ? '收起车型面板' : '展开车型面板');
      node.dataset.evidence = modelProof(d) + '　请选择车型 · ' +
        (full ? '展开' : '半屏') + ([2, 6].includes(d.seriesR) && !full ? '（组合预览）' : '');
      if (notify) window.BenchHost?.refresh();
    }
    const list = flow.querySelector('.hs-series');
    const active = list.querySelector('.on');
    if (active) list.scrollLeft = Math.max(0, active.offsetLeft - list.offsetLeft - (list.clientWidth - active.offsetWidth) / 2);
    settle(!!d.modelsFull, false);
    grip.onclick = () => settle(!d.modelsFull);
    grip.onkeydown = (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      settle(e.key === 'ArrowUp');
    };
    flow.onpointerdown = (e) => {
      if (e.button || !e.isPrimary || e.target.closest('.hs-series,.hs-return')) return;
      const h = node.clientHeight;
      drag = { id:e.pointerId, start:e.clientY, height:flow.offsetHeight, h,
        scale:node.getBoundingClientRect().height / h || 1, scroll:flow.scrollTop,
        inHeader:!!e.target.closest('.hs-head'), moved:false };
    };
    flow.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      const delta = (drag.start - e.clientY) / drag.scale;
      if (!drag.moved) {
        if (Math.abs(delta) < 5) return;
        drag.moved = true;
        flow.setPointerCapture(e.pointerId);
        flow.classList.add('hs-dragging');
      }
      const top = drag.h * .942;
      const adjusted = drag.inHeader ? delta : delta + drag.scroll;
      const height = Math.min(top, Math.max(drag.h * .60, drag.height + adjusted));
      flow.style.setProperty('--sheet-height', height + 'px');
      if (!drag.inHeader) flow.scrollTop = Math.max(0, adjusted + drag.height - top);
    };
    const finish = (e) => {
      if (e.pointerId !== drag?.id) return;
      const old = drag;
      drag = null;
      if (!old.moved) return;
      const dy = flow.offsetHeight - old.height;
      const cancel = ev => ev.stopImmediatePropagation();
      flow.addEventListener('click', cancel, {capture:true, once:true});
      setTimeout(() => flow.removeEventListener('click', cancel, true), 0);
      settle(e.type === 'pointerup' && Math.abs(dy) > Math.min(old.h * .085, 52) ? dy > 0 : !!d.modelsFull);
    };
    flow.onpointerup = flow.onpointercancel = flow.onlostpointercapture = finish;
    flow.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const up = e.deltaY > 0;
      if ((d.modelsFull && (up || flow.scrollTop > 0)) || (!d.modelsFull && !up)) return;
      e.preventDefault();
      if (e.timeStamp - lastWheel < 250) return;
      lastWheel = e.timeStamp;
      settle(up);
    }, { passive:false });
  }
  function mount(node, d, id) {
    if (id === 'models') mountModelSheet(node, d);
    if (id === 'bill' || id === 'billSummary') {
      const bar = node.querySelector('.replica-route-bar');
      if (!bar.querySelector('.cp-refund'))
        bar.insertAdjacentHTML('beforeend', btn('退款/反馈', 'stop', 'cp-refund'));
    }
    if (id === 'feedbackSave' && !['购车咨询','其他'].includes(d.category))
      node.dataset.evidence = 'E508 / E552 其他类别的返回弹层参考，本类别缺少保存提示截图';
    if (id === 'feedbackForm') {
      const field = node.querySelector('textarea');
      field.value = d.feedbackDrafts?.[feedbackRef(d)] || '';
      const count = () => (node.querySelector('[data-count]').textContent = field.value.length + '/500');
      field.oninput = count;
      count();
      if (!node.dataset.feedbackBound) {
        node.dataset.feedbackBound = 'true';
        node.addEventListener(
          'click',
          (e) => {
            if (e.target.closest('[data-route-back]') && node.querySelector('textarea').value) {
              e.stopImmediatePropagation();
              d.pendingText = node.querySelector('textarea').value;
              Journeys.open('feedbackSave', d);
            }
          },
          true,
        );
      }
    }

    const field = node.querySelector('.hs-query');
    if (field)
      field.oninput = () => {
        const v = field.value.trim(),
          list = field.nextElementSibling;
        list.hidden = !v;
        for (const el of list.querySelectorAll('button'))
          el.hidden = !el.innerText.includes(v) && !el.textContent.includes(v);
        list.lastElementChild.hidden = !!list.querySelector('button:not([hidden])');
      };
    node.querySelector('.hs-help')?.remove();
    if (['nearStation', 'station', 'stationDC', 'plugs', 'key', 'wear'].includes(id)) {
      const bar = node.querySelector('.replica-route-bar');

      bar.insertAdjacentHTML(
        'beforeend',
        btn('？', id === 'key' || id === 'wear' ? 'support' : 'feedback', 'hs-help'),
      );
    }
  }
  function handle({ node, id, d, action, val, draw, open, notify }) {
    const previous = () => {
      const parent = [...document.querySelectorAll('#screen .journey:not(.j-leaving)')].at(-2);
      parent?.dispatchEvent(new Event('refreshJourney'));
      history.back();
    };
    switch (action) {
      case 'feedbackForm':
      case 'feedbackCategory':
        d.category = action === 'feedbackForm' ? '维修保养' : himaFeedbackCategories[Number(val)][0];
        open('feedbackForm', d);
        return true;
      case 'validateFeedback':
        notify(
          node.querySelector('textarea').value.trim().length < 10 ? '请至少输入10个字' : '本地校验通过，未提交反馈',
        );
        return true;
      case 'keep':
      case 'discard':
        (d.feedbackDrafts ??= {})[feedbackRef(d)] = action === 'keep' ? d.pendingText : '';
        delete d.pendingText;
        history.go(-2);
        return true;
      case 'intent':
        d.intent = Number(val);
        break;
      case 'confirmIntent':
        d.intentName = ['智界 S7', '智界 R7', '智界 V9'][d.intent || 0];
        previous();
        return true;
      case 'audio':
        d.audio = Number(val);
        break;
      case 'toggle':
        d.switches ??= {};
        d.switches[val] = !(d.switches[val] ?? val !== 'video');
        break;
      case 'option':
        d[id] = Number(val);
        if (id === 'storeBrand' || id === 'storeType') {
          const flow = screen.querySelector('[data-journey=stores] .j-flow');
          if (flow) flow.scrollTop = 0;
        }
        previous();
        return true;
      case 'bookModel':
        d.v8Guide = val === 'V8';
        d.manualBook = false;
        previous();
        return true;
      case 'book':
        d.manualBook = !!Number(val);
        break;
      case 'seriesR':
      case 'review':
        d[action] = Number(val);
        break;
      case 'moreAir':
        d.airMore = !d.airMore;
        break;
      case 'notSampled':
        notify('当前分支暂无对应真机截图');
        return true;
      case 'nearby':
        d.provinces = false;
        return false;
      case 'allStores':
        d.provinces = true;
        node.querySelector('.j-flow').scrollTop = 0;
        break;
      case 'trial':
        d.driveStore = +val === 4 ? trialStores[4] : stores[+val][0];
        if (+val === 4) d.model = models[3];
        d.trialFromStore = true;
        open('drive', d);
        return true;
      case 'stores':
        d.picking = ['booking', 'nearby'].includes(id);
        return false;
      case 'models':
        d.modelsFull = false;
        d.seriesR = seriesFor(d.model);
        return false;
      case 'exitSetup':
        history.go(-2);
        return true;
      case 'previewTravel':
        open('travel', d);
        return true;
      default:
        return false;
    }
    draw();
    return true;
  }
  return { sheets, mount, handle };
};

// Canonical parents for direct links. A tab replaces its sibling, a new sheet pushes a level.
window.OwnerRoutes = (() => {
  const parent = {
    oldBrand: 'swap',
    intention: 'swap',
    used: 'swap',
    promise: 'used',
    messageSearch: 'messages',
    conversation: 'messages',
    vehicleMessages: 'messages',
    film: 'gallery',
    pointsGoods: 'points',
    pointsDetail: 'pointsGoods',
    examVideo: 'exam',
    followers: 'privacy',
    blocked: 'privacy',
    recommendations: 'privacy',
    notifications: 'settings',
    audioSettings: 'settings',
    videoSettings: 'settings',
    licenses: 'settings',
    feedbackLog: 'feedback',
    feedbackForm: 'feedback',
    feedbackSave: 'feedbackForm',
    deliveryHelp: 'help',
    rightsHelp: 'help',
    chargerHelp: 'help',
    appHelp: 'help',
    agreements: 'about',
    terms: 'agreements',
    dataPolicy: 'agreements',
    autoTerms: 'agreements',
    sharing: 'about',
    sdkList: 'about',
    dataList: 'about',
    months: 'reportMonth',
    weeks: 'report',
    permission: 'key',
    support: 'wear',
    planCar: 'prepare',
    date: 'booking',
    contact: 'date',
    models: 'drive',
    nearby: 'drive',
    storeType: 'stores',
    storeCity: 'stores',
    storeBrand: 'stores',
    install: 'home',
    loanTerm: 'finance',
    loanType: 'finance',
    repayment: 'finance',
    bank: 'finance',
    estimate: 'finance',
    moreGoods: 'serviceSoftware',
    travelArea: 'travel',
    trunk: 'manual',
    window: 'manual',
    manualModels: 'manual',
    manualVersion: 'manual',
    manualSearch: 'manual',
    intro: 'manual',
    center: 'manual',
    manualOTA: 'manual',
    destination: 'stationMap',
    sorting: 'stationMap',
    filters: 'stationMap',
    nearStation: 'stationMap',
    station: 'stationMap',
    stationDC: 'stationMap',
    plugs: 'stationMap',
    reviews: 'nearStation',
    parking: 'nearStation',
    parkingSteps: 'nearStation',
    sitePhoto: 'nearStation',
    rateOnly: 'nearStation',
    tariff: 'station',
    paymentSetup: 'charging',
    paymentExit: 'paymentSetup',
    discount: 'charging',
    payments: 'charging',
    paymentDates: 'payments',
    invoices: 'charging',
    invoiceHistory: 'invoices',
    chargeAlerts: 'charging',
    chargeGuide: 'charging',
    guideArticle: 'chargeGuide',
    vehicles: null,
    auth: 'vehicles',
    manage: 'vehicles',
    chargeOrders: 'orders',
    bill: 'chargeOrders',
    billSummary: 'chargeOrders',
    software: 'orders',
    purchase: 'orders',
    timeline: 'purchase',
    mall: 'orders',
    mallDetail: 'mall',
    after: 'mall',
    occupancy: 'orders',
    serviceOrders: 'orders',
    repairOrders: 'orders',
    privacy: 'settings',
    security: 'settings',
    brands: 'settings',
    services: 'settings',
    rules: 'points',
    s9t: 'reports',
    choose: 'ads',
    noticeDetail: 'announcements',
    compare: 'series',
    series: 'showroom',
    edition: 'showroom',
    config: 'edition',
    price: 'config',
  };
  const sequence = (id) => (parent[id] ? [...sequence(parent[id]), parent[id]] : []);
  const variants = {
    travel: [
      ['default', '租车出行', 'E2196'],
      ['charter', '包车出行', 'E2199'],
    ],
    config: [
      ['default', '外观', 'E1986'],
      ['rims', '星际蓝 · 轮毂', 'E1993'],
    ],
    price: [
      ['default', '初始配置', 'E1988'],
      ['custom', '20 英寸轮毂', 'E1997'],
    ],
    payments: [
      ['default', '全部', 'E590'],
      ['paid', '支付', 'E591'],
      ['refund', '退款', 'E592'],
    ],
    status: [
      ['default', 'M8 Max+', 'E1400'],
      ['ultra', 'M8 Ultra', 'E1393'],
      ['m6', 'M6', 'E1368'],
    ],
    shopCatalog: [
      ['default','双12 · 限时直降','D19-E909 / D19-E910'],
      ['software','软件服务','D19-E911 / D19-E918 / D19-E925'],
      ['energy','充电补能','D19-E926 / D19-E930 / D19-E936'],
    ],
    controls: [
      ['default', 'M8 · 快捷控制', 'E1477'],
      ['m6', 'M6 · 八项快捷控制', 'D19-E1000 / D19-E1001'],
    ],
    alerts: [
      ['default', 'M6 · 四轮胎压', 'D19-E616 / E1371'],
      ['ultra', 'M8 Ultra · 三条提醒', 'D19-E625'],
      ['max', 'M8 Max+ · 车门', 'D19-E639'],
    ],
    tires: [
      ['default', 'M8 Max+', 'E1401'],
      ['m6', 'M6 · 低胎压', 'E1370'],
    ],
    air: [
      ['default', 'M8 Max+', 'E1464'],
      ['m6', 'M6', 'E1539'],
      ['more', 'M6 · 更多', 'E2258'],
    ],
    seat: [
      ['default', 'M8 Max+', 'E1466'],
      ['m6', 'M6', 'E1540'],
    ],
    battery: [
      ['default', 'M8 Max+', 'E1469'],
      ['m6', 'M6', 'E1533'],
    ],
    parts: [
      ['default', 'M8 Max+', 'E1405'],
      ['m6', 'M6', 'E1493'],
    ],
    reportMonth: [
      ['default', '本月', 'E1376'],
      ['feb', '2月', 'E1524'],
    ],
    statsMonth: [
      ['default', '本月', 'E1380'],
      ['aug', '8月', 'E1530'],
    ],
    manual: [
      ['default', '亮点功能', 'E1600'],
      ['book', '用户手册', 'E1618'],
    ],
    stores: [
      ['default', '服务门店', 'D19-E859 / E1882'],
      ['users', '用户中心', 'D19-E862'],
      ['aito-users', '问界 · 用户中心', 'D19-E866'],
      ['aito', '问界 · 体验中心', 'D19-E868 / D19-E880'],
    ],
    nearby: [
      ['default', '附近门店', 'D19-E876'],
      ['all', '所有门店 · 选择省份', 'D19-E877 / D19-E878'],
    ],
    drive: [
      ['default', '享界 V8', 'D19-E17 / E1841'],
      ['r7', '智界 R7 2027款', 'D19-E21'],
      ['new-m7', '问界 新M7', 'D19-E870'],
      ['trial-m6', '问界 M6 · 保留门店', 'D19-E875 / D19-E879'],
    ],
    models: [
      ['default', '享界 V8', 'D19-E18 / D19-E19'],
      ['r7', '智界 R7', 'D19-E20'],
      ['new-m7', '问界 M7 · 新旧两款', 'D19-E872 / D19-E873'],
      ['trial-m6', '问界 M6 · 选车中', 'D19-E874'],
    ],
    finance: [
      ['default', '自定义贷款金额', 'E1814'],
      ['ratio', '调整首付比例', 'E1831'],
    ],
    ads: [
      ['default', '包月', 'E1784'],
      ['annual', '按年', 'E1785'],
    ],
  };
  function variant(id, d) {
    if (id === 'shopCatalog') return d.shelf || 'default';
    if (id === 'booking' && d.v.managed && d.kind < 2) return d.kind ? 'm6-electric' : 'm6';
    if (!variants[id]) return;
    if (id === 'air' && d.airMore && d.v.managed) return 'more';
    if (id === 'status' && d.v.default) return 'ultra';
    if (id === 'travel' && d.charter) return 'charter';
    if (id === 'config' && d.configTab && d.color && !d.wheel) return 'rims';
    if (id === 'price' && d.wheel) return 'custom';
    if (id === 'payments') return variants.payments[d.payment || 0][0];
    if (id === 'controls') return d.v.managed?'m6':'default';
    if (id === 'alerts') return d.v.default ? 'ultra' : d.v.managed ? 'default' : 'max';
    if (id === 'models') return trialSeries[d.seriesR] || 'default';
    if (id === 'drive') return trialSeries[seriesFor(d.model)] || 'default';
    if (id === 'stores') return storeList(d);
    if (id === 'nearby' && d.provinces) return 'all';
    if (id === 'manual' && d.manualBook) return 'book';
    if (id === 'finance' && d.repayment) return 'ratio';
    if (id === 'reportMonth' && d.period === 10) return 'feb';
    if (id === 'statsMonth' && d.period === 4) return 'aug';
    if (id === 'ads' && !d.plan) return 'annual';
    return d.v.managed && variants[id].some(([key]) => key === 'm6') ? 'm6' : 'default';
  }
  const carId = (v) => (v.managed ? 'm6' : v.default ? 'ultra' : 'max');
  const range = {
    audio: 1,
    intent: 2,
    loanTerm: 4,
    bank: 6,
    loanType: 1,
    repayment: 1,
    storeType: 2,
    storeBrand: 5,
    review: 8,
    period: 11,
    stationIndex: 1,
    payment: 2,
    privacy: 2,
    ride: 1,
    charter: 1,
    configTab: 2,
    color: 1,
    wheel: 1,
  };
  function prepare(id, v, d, s) {
    const chain = sequence(id);
    if (['feedbackForm','feedbackSave'].includes(id) && s?.has('topic'))
      d.category = himaFeedbackCategories.find(([, , ref]) => String(ref) === s.get('topic'))?.[0] || d.category;
    if (['refreshCar','choose','ads'].includes(id)) d.v = garage.find((v) => v.managed);
    if (id === 'shopCatalog') d.shelf = ['software','energy'].includes(v) ? v : 'default';
    if (v === 'm6-electric') d.kind = 1;
    else if (v === 'm6') d.kind = 0;
    const car = v?.startsWith('m6') || v === 'more' ? 'm6' : v === 'ultra' ? 'ultra' : s?.get('vehicle');
    if (car) d.v = garage.find((x) => carId(x) === car) || d.v;
    else if (variants[id]?.some(([k]) => k === 'm6') || id === 'booking')
      d.v = garage.find((x) => carId(x) === 'max');
    if (v === 'more') d.airMore = true;
    if (v === 'ratio' || id === 'estimate') d.repayment = 1;
    if (v === 'book' || ['trunk', 'window'].includes(id)) d.manualBook = true;
    if (id === 'manualVersion' || s?.get('guide') === 'v8') d.v8Guide = true;
    if (id === 'alerts' && v === 'max') d.v = garage.find(x => carId(x) === 'max');
    if (id === 'stores' && ['aito','users','aito-users'].includes(v)) {
      d.storeBrand = v === 'users' ? 0 : 5;
      d.storeType = v === 'aito' ? 2 : 1;
    }
    if (id === 'models' || id === 'drive' || id === 'nearby') {
      const series = id === 'nearby' ? 6 : Math.max(0, trialSeries.indexOf(v));
      d.seriesR = series;
      d.modelsFull = s?.has('sheet') ? s.get('sheet') === 'full' : series === 2 || series === 6;
      d.provinces = id === 'nearby' && v === 'all';
      d.model = himaTrialModels[series === 2 ? 1 : series === 6 && id === 'models' ? 3 : series];
      if (s?.has('trial')) d.model = himaTrialModels[+s.get('trial')] || d.model;
      if (s?.has('shopIndex')) d.driveStore = trialStores[+s.get('shopIndex')] || d.driveStore;
      else if (series >= 3) d.driveStore = trialStores[4];
      if (s?.get('fromStore') === '1') {
        d.trialFromStore = true;
        chain.unshift('stores');
      }
    }
    if (v === 'feb') d.period = 10;
    if (v === 'aug') d.period = 4;
    if (v === 'annual') d.plan = 0;
    if (v === 'charter') d.charter = 1;
    if (v === 'rims' || v === 'custom') {
      d.color = 1;
      d.configTab = 1;
      d.wheel = v === 'custom' ? 1 : 0;
    }
    if (id === 'payments')
      d.payment = Math.max(
        0,
        variants.payments.findIndex(([k]) => k === v),
      );
    if (['本月', '上月', '近三个月'].includes(s?.get('periodLabel'))) d.periodLabel = s.get('periodLabel');
    if (s?.get('airMore') === '1') d.airMore = true;
    if (['config', 'price', 'edition'].includes(id)) d.show = 2;
    if (['date', 'contact'].includes(id) && s?.has('kind') && [0, 1, 2, 3].includes(+s.get('kind')))
      d.kind = +s.get('kind');
    for (const [k, max] of Object.entries(range))
      if (s?.has(k) && /^\d+$/.test(s.get(k)) && +s.get(k) <= max) d[k] = +s.get(k);

    if (s?.has('intent')) d.intentName = ['智界 S7', '智界 R7', '智界 V9'][d.intent || 0];
    return chain;
  }
  function serialize(s, d, id) {
    for (const k of [...Object.keys(range), 'vehicle', 'trial', 'guide', 'shopIndex', 'fromStore']) s.delete(k);
    s.delete('topic');
    if (d?.category && ['feedbackForm','feedbackSave'].includes(id)) s.set('topic', feedbackRef(d));
    s.delete('periodLabel');
    s.delete('airMore');
    s.delete('sheet');
    if (id === 'models' && d) s.set('sheet', d.modelsFull ? 'full' : 'half');
    if (!d) return;
    if (d.periodLabel) s.set('periodLabel', d.periodLabel);
    if (d.airMore) s.set('airMore', '1');
    const chain = [...sequence(id), id];
    if (
      d.v &&
      chain.some((x) =>
        'air seat status tires battery parts booking alerts key wear planCar prepare controls'.split(' ').includes(x),
      )
    )
      s.set('vehicle', carId(d.v));
    if (d.v8Guide) s.set('guide', 'v8');
    if (chain.includes('drive')) {
      const trial = himaTrialModels.indexOf(d.model);
      const shop = trialStores.indexOf(d.driveStore);
      if (trial >= 0) s.set('trial', trial);
      if (shop >= 0) s.set('shopIndex', shop);
      if (d.trialFromStore) s.set('fromStore', '1');
    }
    for (const k of Object.keys(range))
      if (d[k] || (['intent', 'stationIndex'].includes(k) && d[k] === 0)) s.set(k, d[k]);
  }
  function selectCar(v) {
    if (v && garage.includes(v) && v !== garage[0]) {
      garage.unshift(...garage.splice(garage.indexOf(v), 1));
      paintVehicle();
    }
  }
  return { prepare, serialize, sequence, variants, variant, carId, selectCar };
})();
