(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const frame = get('phone');
  const stage = get('duo-stage');
  const modes = {
    outer: {group:'outer', width:466, height:678, name:'外屏竖向', bars:'side', compact:true, rotate:'outerWide', tip:'外屏按紧凑宽度排列，一级页签和页面工具移到状态区下方。'},
    outerWide: {group:'outer', width:678, height:466, name:'外屏横向', bars:'side', compact:true, rotate:'outer', tip:'外屏高度缩短后保留五个页签，页面工具收在侧边的「更多操作」内。'},
    inner: {group:'inner', width:951, height:669, name:'内屏横向', bars:'side', rotate:'portrait', tip:'内屏按常规宽度排布。站点和地图、车况和操作等关联内容可并列。'},
    portrait: {group:'inner', width:669, height:951, name:'内屏竖向', bars:'horizontal', rotate:'inner', tip:'系统状态区在顶部，一级页签回到底部。正文按可用宽度选择分栏或限宽。'},
    fold: {group:'fold', width:951, height:669, name:'半折 · 书本', bars:'side', fold:'book', rotate:'table', tip:'折缝处出现保留区域。爱车和站点双栏避开折缝，弹层移到右侧可用区。'},
    table: {group:'fold', width:669, height:951, name:'半折 · 桌面', bars:'horizontal', fold:'table', rotate:'fold', tip:'车况放上半屏，操作与确认弹层移到下方。连续滚动内容仍可浏览。'},
    split: {group:'split', width:951, height:669, name:'内屏横向 · 双 App 分屏', bars:'side', compact:true, tip:'App 只占内屏的一半。移动到另一个窗格，侧栏随窗口换到对应外边缘。'},
  };
  const recommendations = {
    discover: ['发现', '保留频道和浏览位置。内屏把活动图与快捷功能并排，半折时将交互卡片排在两侧。'],
    select: ['精选', '大图保持比例，商品按宽度增加列数。打开规格并切屏，检查当前规格、数量与弹层位置。'],
    car: ['爱车', '外屏把告警和续航放在前面。内屏让车况和车控并排。切屏时保留当前车辆、空调档位和车锁状态。'],
    service: ['服务', '充电入口保持可达。进入站点页，内屏将列表和地图并置；选枪后切屏可继续充电流程。'],
    mine: ['我的', '内屏将车辆、订单和账户权益分组并列。订单、搜索与个人资料继续复用原有交互。'],
  };
  const routeTips = {
    'booking-form': ['预约试驾', '先选择车型、门店和时段，再展开或旋转。当前表单、输入与导航位置都应连续。'],
    stations: ['充电站点', '内屏左侧筛选和站点列表，右侧地图。窄屏回到单列，站点筛选保留。'],
    station: ['电站详情', '选中电枪后再展开、旋转或分屏。当前枪号保留，继续操作同一个站点。'],
    charging: ['正在充电', '切屏保持同一个充电会话和计时，结束后可从订单回看。'],
    product: ['商品详情', '打开规格并修改数量后再切屏。展开时弹层居中，半折时移到可用区域。'],
    orders: ['我的订单', '在切屏前选择订单类型和状态。筛选条件和打开的详情页保留。'],
    article: ['内容详情', '内屏限制文章行宽。切屏保持当前阅读位置和评论草稿。'],
    climate: ['车辆空调', '温度、模式和启停继续由原来的车控页面处理，切屏保留当前操作结果。'],
    models: ['购车', '内屏提供更多可浏览空间。进入预约后保持表单和导航连续。'],
  };
  const incoming = new URLSearchParams(location.search);
  let active = Object.hasOwn(modes, incoming.get('pose')) ? incoming.get('pose') : 'inner';
  let splitSide = incoming.get('side') === 'left' ? 'left' : 'right';
  let transition;
  let autoplay;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function fit() {
    const {width, height} = modes[active];
    const margin = stage.clientWidth < 500 ? 24 : 52;
    const scale = Math.max(.05, Math.min(1.08,
      (stage.clientWidth - margin) / width, (stage.clientHeight - margin) / height));
    const props = {scale, 'screen-w':width+'px', 'screen-h':height+'px',
      'preview-w':width*scale+'px', 'preview-h':height*scale+'px'};
    for (const [key, value] of Object.entries(props)) frame.style.setProperty('--duo-'+key, value);
  }

  function advice() {
    const route = window.HimaReplica.route();
    const [heading, detail] = routeTips[route] || recommendations[state.main];
    get('duo-advice').innerHTML = '<h2>'+heading+'适配</h2><p>'+detail+'</p><p>'+modes[active].tip+'</p>';
  }

  function closeOverflow(except) {
    frame.querySelectorAll('.header-tools[data-open]').forEach(tools => {
      if (tools === except) return;
      tools.removeAttribute('data-open');
      tools.querySelector('.duo-overflow-toggle').setAttribute('aria-expanded','false');
    });
  }

  function addOverflowButtons() {
    frame.querySelectorAll('.header-tools:not(:has(.duo-overflow-toggle))').forEach(tools => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'icon-button duo-overflow-toggle';
      button.setAttribute('aria-label','更多操作');
      button.setAttribute('aria-expanded','false');
      button.textContent = '•••';
      button.addEventListener('click', () => {
        closeOverflow(tools);
        button.setAttribute('aria-expanded', String(tools.toggleAttribute('data-open')));
      });
      tools.prepend(button);
    });
  }

  function currentScroll() {
    return frame.querySelector('.rx-route:not([hidden]) .rx-scroll') || activeScroller();
  }

  function anchor() {
    const container = currentScroll();
    if (!container?.scrollTop) return null;
    const ratio = screenScale();
    const top = container.getBoundingClientRect().top;
    const candidates = [...container.querySelectorAll('.feed-card,.post,.product,.rx-card,.section-title,.car-model,.profile,.rx-article-body > *')]
      .filter(element => element.getBoundingClientRect().bottom > top);
    if (!candidates.length) return null;
    const element = candidates.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top-top)<Math.abs(b.getBoundingClientRect().top-top)?a:b);
    return {container, element, offset:(element.getBoundingClientRect().top-top)/ratio};
  }

  function render(next) {
    const remembered = anchor();
    const mode = modes[next];
    active = next;
    Object.assign(frame.dataset, {
      bars:mode.bars, display:mode.group==='outer'?'outer':'inner',
      fold:mode.fold||'none', width:mode.compact?'compact':'regular',
      pane:next==='split'?splitSide:'full', short:String(mode.height<500),
    });
    frame.querySelector('.duo-companion').hidden = next!=='split';
    frame.querySelector('.duo-fold-line').hidden = !mode.fold;
    get('duo-rotate').hidden = !mode.rotate;
    get('duo-swap').hidden = next!=='split';
    get('duo-swap').textContent = splitSide==='left'?'移到右侧':'移到左侧';
    document.querySelectorAll('[data-pose]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.pose===mode.group)));
    get('duo-display-label').textContent = mode.name+' · '+mode.width+' × '+mode.height;
    get('duo-resolution').textContent = next==='split'
      ? mode.width*3+' × '+mode.height*3+' px 整屏 · 50/50 · App 在'+(splitSide==='left'?'左':'右')+'侧'
      : mode.width*3+' × '+mode.height*3+' px · Apple 截屏规格';
    closeOverflow();
    fit();
    advice();
    if (remembered?.element.isConnected) {
      const {container, element, offset} = remembered;
      container.scrollTop += (element.getBoundingClientRect().top-container.getBoundingClientRect().top)/screenScale()-offset;
    }
    const url = new URL(location.href);
    url.searchParams.set('pose', next);
    if (next==='split') url.searchParams.set('side', splitSide);
    else url.searchParams.delete('side');
    history.replaceState(history.state, '', url);
  }

  function setMode(next) {
    transition?.cancel();
    render(next);
    if (motion.matches) return;
    transition = frame.animate([
      {opacity:.72, clipPath:'inset(1% 2% round 24px)', translate:'0 4px'},
      {opacity:1, clipPath:'inset(0 round 24px)', translate:'0 0'},
    ], {duration:230, easing:'cubic-bezier(.2,.8,.25,1)'});
  }

  function stopDemo() {
    clearTimeout(autoplay);
    autoplay = null;
    get('duo-play').textContent = '▶ 演示切屏';
  }

  document.querySelector('.duo-poses').addEventListener('click', event => {
    const button = event.target.closest('[data-pose]');
    if (!button) return;
    stopDemo();
    setMode(button.dataset.pose);
  });
  get('duo-rotate').addEventListener('click', () => {
    stopDemo();
    if (modes[active].rotate) setMode(modes[active].rotate);
  });
  get('duo-swap').addEventListener('click', () => {
    stopDemo();
    splitSide = splitSide==='left'?'right':'left';
    setMode('split');
  });
  get('duo-play').addEventListener('click', () => {
    if (autoplay) { stopDemo(); return; }
    const sequence = ['outer','inner','fold','table','split','portrait'];
    let index = 0;
    get('duo-play').textContent = '■ 停止演示';
    function step() {
      if (index===sequence.length) { stopDemo(); return; }
      setMode(sequence[index++]);
      autoplay=setTimeout(step, 1450);
    }
    step();
  });
  get('duo-overlay').addEventListener('change', event => {
    frame.dataset.guides = event.target.checked?'on':'off';
  });
  frame.addEventListener('click', event => {
    if (!event.target.closest('.duo-overflow-toggle')) closeOverflow();
  });
  frame.addEventListener('keydown', event => {
    if (event.key==='Escape') closeOverflow();
  });
  new ResizeObserver(fit).observe(stage);
  new MutationObserver(addOverflowButtons).observe(host,{childList:true});
  new MutationObserver(advice).observe(get('pageTitle'),{childList:true});
  addOverflowButtons();
  render(active);
})();
