// Interactive layout examples, isolated from account, order and vehicle state.
(() => {
  if (window.HimaBusiness) return;
  const examples = {
    records: ['服务记录', '列表进入详情，返回保留选中项。', '列表和详情并列，切窄后保留当前记录。'],
    stations: ['充电地图', '地图下方选择站点，保留选中标记。', '左侧站点与右侧地图联动。'],
    report: ['试驾报告', '总分与分项在同一阅读流。', '总评和指标并列，车辆图完整展示。'],
    form: ['预约试驾', '单列表单，变更窗口时保留输入。', '单列居中，上限 440，避免跨屏输入。'],
  };
  const records = [
    ['常规保养', '12 月 08 日', '空调滤芯更换、轮胎检查', '已完成'],
    ['冬季检测', '11 月 29 日', '电池与制动系统检测', '已完成'],
    ['车机升级', '10 月 15 日', '软件版本与功能确认', '已完成'],
  ];
  const stations = [
    ['坂田超充站', '0.8 km', '4 / 12 枪空闲'],
    ['龙城智慧站', '3.2 km', '2 / 8 枪空闲'],
    ['中心公园站', '4.6 km', '6 / 10 枪空闲'],
  ];
  const drafts = new Map();
  function open(key) {
    if (!Object.hasOwn(examples, key)) return;
    const [title, compact, expanded] = examples[key];
    const existing = screen.querySelector('.replica-route:not([hidden])');
    if (existing && !existing.dataset.scene) return;
    const view = existing || HimaRoutes.preview(title, '<div class="replica-route-scroll scene-scroll"></div>');
    if (view.dataset.scene === key) return;
    const area = view.querySelector('.scene-scroll');
    if (view.dataset.scene) drafts.set(view.dataset.scene, area.firstElementChild);
    Object.assign(view.dataset, { scene: key, compact, expanded });
    view.setAttribute('aria-label', title);
    view.querySelector('.replica-route-bar strong').textContent = title;
    const u = new URL(location.href);
    u.searchParams.set('scene', key);
    history.replaceState(history.state, '', u);
    const body = drafts.get(key) || document.createElement('div');
    area.replaceChildren(body);
    area.scrollTop = 0;
    if (drafts.has(key)) return;
    body.className = 'scene-container';
    if (key === 'records' || key === 'stations') {
      const map = key === 'stations',
        rows = map ? stations : records;
      body.innerHTML =
        '<div class="scene-list">' +
        rows
          .map(
            ([name, sub], i) =>
              '<button data-item="' +
              i +
              '"><span>' +
              name +
              '</span><small>' +
              sub +
              '</small>' +
              svg('chevron') +
              '</button>',
          )
          .join('') +
        '</div><div class="scene-panel"></div>';
      const panel = body.lastElementChild;
      function select(i, detail) {
        const [name, time, text, status] = rows[i];
        body.dataset.detail = detail;
        body.querySelectorAll('.scene-list button').forEach((btn, j) => btn.setAttribute('aria-pressed', i === j));
        panel.innerHTML =
          (map
            ? '<div class="scene-map">' +
              rows
                .map(
                  (r, j) =>
                    '<button aria-pressed="' +
                    (j === i) +
                    '" aria-label="' +
                    r[0] +
                    '" data-item="' +
                    j +
                    '">' +
                    (j + 1) +
                    '</button>',
                )
                .join('') +
              '<small>示意地图</small></div>'
            : '<button class="scene-return">‹ 服务列表</button>') +
          '<h2>' +
          name +
          '</h2><p>' +
          time +
          ' · ' +
          (status || '公共快充') +
          '</p><strong>' +
          text +
          '</strong><p>模拟数据 · 仅用于布局验证</p>';
      }
      body.onclick = (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.matches('.scene-return')) body.dataset.detail = 'false';
        else select(Number(btn.dataset.item), true);
      };
      select(0, false);
    } else if (key === 'report') {
      body.innerHTML =
        '<div class="scene-score">' +
        img('car-model', '试驾车型') +
        '<h2>问界 M8 · 试驾评分</h2><b>92</b> / 100<p>模拟报告 · 分项等权平均</p></div><div class="scene-panel"><h2>分项表现</h2>' +
        ['驾乘舒适', '座舱交互', '空间表现', '动力体验']
          .map(
            (name, i) =>
              '<p>' +
              name +
              ' · ' +
              [96, 88, 94, 90][i] +
              '</p><progress max="100" value="' +
              [96, 88, 94, 90][i] +
              '"></progress>',
          )
          .join('') +
        '</div>';
    } else {
      body.innerHTML =
        '<form class="scene-form"><h2>选择试驾安排</h2><p>只在当前页面校验，不会提交预约。</p><label>车型<select><option>问界 M8</option><option>智界 R7</option><option>享界 V8</option></select></label><label>门店<select><option>坂田体验中心</option><option>龙城体验中心</option></select></label><label>试驾日期<input type="date" required></label><label>备注<input placeholder="可选，请勿填写个人信息" maxlength="60"></label><button>检查填写</button><p role="status"></p></form>';
      body.onsubmit = (e) => {
        e.preventDefault();
        body.querySelector('[role=status]').textContent = '必填项已填，未提交预约';
      };
      body.oninput = () => (body.querySelector('[role=status]').textContent = '');
    }
  }
  document.querySelectorAll('#examples button').forEach((b) => (b.onclick = () => open(b.dataset.scene)));
  const u = new URL(location.href);
  const scene = u.searchParams.get('scene');
  u.searchParams.delete('scene');
  history.replaceState(history.state, '', u);
  open(scene);
})();
