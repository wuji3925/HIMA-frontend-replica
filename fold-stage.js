// Workbench-only posture study. Snapshot the *same* screen into inert leaves while
// changing the live window once. No app navigation, pixel capture or network service.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { hinges, devices, quickSizes } = HimaLayout;
  const { cfg } = BenchHost;
  const box = $('windowBox'), space = $('space'), knob = $('foldSlider');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const raw = () => $('frame').classList.contains('live-reference') || box.classList.contains('underlay');
  const instant = () => raw() || reduced.matches || document.body.dataset.motion === 'reduce' ||
    !('attachShadow' in Element.prototype) || !CSS.supports('transform', 'rotateY(40deg)');
  const poseLabel = (model, pose) => devices[cfg.os][model][pose + 1][0];
  let portrait = false, playing, gesture, painting = false, raf = 0, preparing = false;
  const getPoses = (model) => {
    const hinge = hinges[model];
    if (!hinge) return [0];
    if (hinge.portrait != null && portrait) return [hinge.poses[0], hinge.portrait];
    return hinge.poses;
  };
  function sync() {
    if (painting) return;
    if (playing || gesture) stop();
    const { model, pose, os } = cfg;
    const hinge = hinges[model];
    if (hinge?.portrait != null && pose !== hinge.poses[0]) portrait = pose === hinge.portrait;
    const stops = getPoses(model);
    const at = Math.max(0, stops.indexOf(pose));
    const action = !hinge ? '展开至 ' + devices[os][quickSizes[os][1]][0] : at === stops.length - 1 ? '折叠' : '展开';
    $('foldToggle').querySelector('span').textContent = action;
    $('foldToggle').title = action + ' · 保留当前页面与选择';
    $('foldMotion').hidden = !hinge || raw();
    $('foldToggle').hidden = raw();
    $('foldStatus').textContent = raw() ? '原版固定为 392 × 827 · 目标适配可展开' :
      !hinge ? '同页查看大屏布局' : stops.length === 3 ? poseLabel(model, pose) + ' · 可拖动' : '拖动预览';
    for (const [i,id] of ['slim','broad'].entries())
      $(id).setAttribute('aria-pressed', String(!raw() && (BenchHost.layout().mode >= 4) === !!i));
    if (!hinge) return;
    $('foldMotion').firstElementChild.textContent = poseLabel(model, stops[0]);
    $('foldMotion').lastElementChild.textContent = poseLabel(model, stops.at(-1));
    $('foldMotion').classList.toggle('three', stops.length === 3);
    knob.max = (stops.length - 1) * 100;
    progress(at * 100, poseLabel(model, pose));
  }
  function progress(n, text) {
    knob.value = Math.round(n);
    knob.style.setProperty('--percent', 100 * n / +knob.max + '%');
    knob.setAttribute('aria-valuetext', text || '展开进度 ' + Math.round(100 * n / +knob.max) + '%');
  }

  // Shadow scope keeps the snapshot IDs out of page routing, tests, inspection
  // and exports. Reuse same-origin rules, including in file:// via cached links.
  const cached = new WeakMap();
  function mountStyles(root) {
    const sheets = [];
    for (const sheet of Array.from(document.styleSheets)) {
      if (sheet.disabled || sheet.ownerNode?.disabled) continue;
      try {
        if (!('adoptedStyleSheets' in root) || !sheet.href || Array.from(sheet.cssRules).some(r => r.type === 3))
          throw new Error('use local link');
        if (!cached.has(sheet)) {
          const css = new CSSStyleSheet();
          css.replaceSync(Array.from(sheet.cssRules, r => r.cssText).join('\n'));
          cached.set(sheet, css);
        }
        sheets.push(cached.get(sheet));
      } catch {
        if (sheet.ownerNode) root.append(sheet.ownerNode.cloneNode(true));
      }
    }
    if (sheets.length) root.adoptedStyleSheets = sheets;
    const fix = document.createElement('style');
    fix.textContent = 'body{display:block!important;position:absolute!important;inset:0!important;background:transparent!important;' +
      'overflow:visible!important;min-height:0!important;} #windowBox{max-width:none!important} #frame{box-shadow:none!important}' +
      '*,*::after,*::before{transition:none!important;animation:none!important;scroll-behavior:auto!important;caret-color:transparent!important}';
    root.append(fix);
  }
  function snapshot() {
    const { width, height } = box.getBoundingClientRect();
    const scrolled = [];
    const copy = box.cloneNode(true);
    copy.querySelector('#frame').classList.remove('reflowing');
    const nodes = copy.querySelectorAll('*');
    // Detached images and inputs are local copies only. Keep native scroll offsets.
    box.querySelectorAll('*').forEach((el, i) => {
      if (el.scrollTop || el.scrollLeft) {
        nodes[i].dataset.foldOffset = scrolled.length;
        scrolled.push([el.scrollLeft,el.scrollTop]);
      }
    });
    // Inert backgrounds remain visible under sheets, including product galleries.
    // Removing a non-active carousel panel would also shift the translated track.
    copy.querySelectorAll('.main-page[hidden],.j-leaving,.rx-leaving,.replica-route[hidden],.rx-route[hidden]')
      .forEach(el => el.remove());
    copy.querySelectorAll('img[loading=lazy]').forEach(el => {
      if (el.complete) el.loading = 'eager';
    });
    return {width,height,copy,scrolled};
  }

  function build({ small, large, axis, count }) {
    const host = document.createElement('div');
    host.id = 'foldGhost';
    host.inert = true;
    host.setAttribute('aria-hidden','true');
    const root = host.attachShadow({mode:'closed'});
    mountStyles(root);
    const body = document.body.cloneNode(false);
    const stage = document.createElement('div');
    stage.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d;';
    body.append(stage);
    root.append(body);
    const across = axis === 'y';
    const span = (across ? large.width : large.height) / count;
    const parts = [];
    function leaf(image, i, split) {
      const face = document.createElement('div');
      const w = split && across ? span : image.width;
      const h = split && !across ? span : image.height;
      const r = parseFloat(image.copy.querySelector('#frame').style.borderRadius) || 18;
      const corners = !split ? [r] : across ?
        [i ? 0:r,i < count-1 ? 0:r,i < count-1 ? 0:r,i ? 0:r] :
        [i ? 0:r,i ? 0:r,i < count-1 ? 0:r,i < count-1 ? 0:r];
      face.style.cssText = 'position:absolute;top:50%;left:50%;overflow:hidden;background:#1b212d;will-change:transform;' +
        'width:' + (w+.35) + 'px;height:' + (h+.35) + 'px;margin:' + (-h/2) + 'px 0 0 ' + (-w/2) + 'px;' +
        'border-radius:' + corners.map(x=>x+'px').join(' ') + ';box-shadow:0 0 0 1.4px #354255,0 10px 20px #12284226;';
      const copy = image.copy.cloneNode(true);
      copy.style.left = (across ? -i*span : 0) + 'px';
      copy.style.top = (!across ? -i*span : 0) + 'px';
      const shade = document.createElement('div');
      const dir = across ? 'right' : 'bottom';
      shade.style.cssText = 'position:absolute;inset:0;z-index:2147480000;pointer-events:none;background:linear-gradient(to ' +
        dir + ',' + (i % 2 ? '#0d182658,#1d30420f 24%,#fafcff26 84%,#a5c0e337' :
          '#eff8ff16,#d5eafa0a 45%,#15264014 81%,#0a16246b') + ')';
      face.append(copy,shade);
      stage.append(face);
      parts.push({face,shade,copy,image});
      return face;
    }
    for (let i=0; i<count; i++) leaf(large,i,true);
    const cover = leaf(small,0,false);
    space.append(host);
    parts.forEach(({copy,image}) => {
      for (const el of copy.querySelectorAll('[data-fold-offset]')) {
        const [x,y] = image.scrolled[el.dataset.foldOffset];
        el.scrollLeft = x;
        el.scrollTop = y;
      }
    });
    space.classList.add('folding');
    // Edges of adjacent leaves share the same (x,y,z) point throughout the gesture.
    function paint(u) {
      u = clamp(u);
      const length = across ? large.width : large.height;
      const natural = (across ? small.height/large.height : small.width/large.width);
      const s = 1 + (Math.min(1.25, natural)-1) * (1-u) - Math.sin(u*Math.PI)*.075;
      const initial = Math.min(.84, Math.max(.18,(across ? small.width : small.height) / (length*s)));
      const start = Math.acos(initial);
      const leaves = [];
      let q = 0, depth = 0;
      for (let i=0; i<count; i++) {
        const stagger = count === 3 ? Math.sin(u*Math.PI)*.115*(i-1) : 0;
        const angle = start * clamp(1-u+stagger) * (i%2===0 ? 1 : -1);
        const w = Math.cos(angle)*span, dz = -Math.sin(angle)*span;
        leaves.push([q + w/2, depth + dz/2, angle]);
        q += w;
        depth += dz;
      }
      leaves.forEach(([p,z,angle],i)=>{
        const offset = (p-q/2)*s;
        const depthPos = (z - depth/2 - span*Math.sin(start*(1-u))*.13)*s;
        const {face,shade} = parts[i];
        face.style.transform = 'perspective(1650px) translate3d(' + (across?offset:0) + 'px,' + (across?0:offset) + 'px,' + depthPos +
          'px) rotate' + (across?'Y':'X') + '(' + (across?angle:-angle) + 'rad) scale('+s+')';
        face.style.opacity = clamp(u*9);
        shade.style.opacity = Math.sin(Math.abs(angle));
      });
      cover.style.opacity = clamp(1-u*5);
      cover.style.transform = 'perspective(1650px) translateZ(1px) scale(' + (1-Math.min(.08,u*.4)) + ')';
      parts[count].shade.style.opacity = 0;
      host.dataset.progress = Math.round(u*100);
      host.dataset.leaves = count;
    }
    return {host,paint};
  }
  function stop() {
    cancelAnimationFrame(raf);
    playing?.host.remove();
    playing = gesture = null;
    space.classList.remove('folding');
  }
  function set(model, pose) {
    painting = true;
    try {
      cfg.model = model;
      cfg.pose = pose;
      BenchHost.selectProfile();
    } finally { painting = false; }
  }
  function tween(from, to, done) {
    const film = playing;
    const duration = Math.max(110,(film.count === 3 ? 670 : 555)*Math.abs(to-from));
    let start;
    function tick(t) {
      if (playing !== film) return;
      start ??= t;
      const p = clamp((t-start)/duration);
      const eased = p*p*(3-2*p);
      film.paint(from+(to-from)*eased);
      if (p < 1 && !instant()) raf = requestAnimationFrame(tick);
      else { stop(); done(); sync(); }
    }
    film.paint(from);
    raf = requestAnimationFrame(tick);
  }
  function film(small, large, hinge, pose) {
    const count = hinge.panels === 3 && pose === 0 ? 3 : 2;
    return { ...build({small,large,axis:hinge.axis,count}), count };
  }
  function go(model,pose) {
    stop();
    const old = cfg.model;
    const hinge = hinges[model] || hinges[old];
    const from = getPoses(old).indexOf(cfg.pose), to = getPoses(model).indexOf(pose);
    if (!hinge || from === to || from < 0 || to < 0 || instant()) {
      set(model,pose); sync();
      return;
    }
    const grow = to > from;
    const prev = snapshot(), before = cfg.pose;
    set(model, pose);
    sync();
    const next = snapshot();
    playing = grow ? film(prev,next,hinges[model],pose) : film(next,prev,hinges[old],before);
    tween(grow?0:1,grow?1:0,() => {});
  }

  // A slider is a presentation control, not a live hinge angle sensor. Only
  // commit the selected logical window on release. Cancel restores custom sizes.
  function scrub(n) {
    if (!gesture || instant()) return;
    const { model, stops } = gesture;
    const a = Math.min(stops.length-2,Math.floor(n/100));
    if (playing?.a !== a) {
      playing?.host.remove();
      const saved = {pose:cfg.pose, width:cfg.width,height:cfg.height,split:cfg.split,fold:cfg.fold};
      let small,large;
      preparing = true;
      try {
        set(model, stops[a]); small=snapshot();
        set(model, stops[a+1]); large=snapshot();
      } finally {
        for (const name of ['width','height','split','fold']) $(name).value = saved[name];
        cfg.pose = saved.pose;
        painting = true;
        try { BenchHost.selectProfile(false,saved); } finally { painting = preparing = false; }
      }
      playing = {...film(small,large,hinges[model],stops[a+1]), a};
    }
    playing.paint((n-a*100)/100);
  }
  function endGesture(cancel) {
    if (!gesture) return;
    const {model, stops, index} = gesture;
    const n = +knob.value;
    const dest = cancel ? index : Math.round(n/100);
    gesture = null;
    const done = () => { if (dest !== index && cfg.model === model) set(model, stops[dest]); };
    if (!playing || instant() || dest < playing.a || dest > playing.a+1) {
      stop(); done(); sync();
    } else tween(n/100-playing.a, dest-playing.a, done);
  }
  function track(e) {
    if (e.pointerId !== gesture?.id) return;
    const rect = knob.getBoundingClientRect();
    const value = Math.round(clamp((e.clientX - rect.left - 9) / Math.max(1, rect.width - 18)) * +knob.max);
    if (gesture.last === value) return;
    gesture.last = value;
    progress(value);
    scrub(value);
  }
  // Own the drag, since native range dragging and pointer capture disagree in WebKit.
  knob.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    e.preventDefault();
    stop();
    const stops = getPoses(cfg.model);
    gesture = {id:e.pointerId,model:cfg.model,stops,index:stops.indexOf(cfg.pose)};
    knob.focus({preventScroll:true});
    knob.setPointerCapture(e.pointerId);
    track(e);
  });
  knob.onpointermove = track;
  knob.onpointerup = e => {
    if (gesture?.id !== e.pointerId) return;
    track(e);
    endGesture(false);
  };
  knob.onpointercancel = knob.onlostpointercapture = () => endGesture(true);
  knob.onchange = () => {
    if (!gesture && !playing) go(cfg.model,getPoses(cfg.model)[Math.round(+knob.value / 100)]);
  };
  knob.onkeydown = e => {
    e.stopPropagation();
    const stops = getPoses(cfg.model), index = stops.indexOf(cfg.pose);
    const dest = {Home:0,End:stops.length-1,ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1}[e.key];
    if (dest === undefined) return;
    e.preventDefault();
    go(cfg.model,stops[Math.max(0,Math.min(dest,stops.length-1))]);
  };
  $('foldToggle').onclick = () => {
    if (!hinges[cfg.model]) { go(quickSizes[cfg.os][1],0); return; }
    const stops = getPoses(cfg.model), index = stops.indexOf(cfg.pose);
    go(cfg.model, stops[index === stops.length-1 ? 0 : index+1]);
  };
  function cancel() {
    if (!gesture && !playing) return false;
    const id = gesture?.id;
    stop();
    if (id != null && knob.hasPointerCapture(id)) knob.releasePointerCapture(id);
    sync();
    return true;
  }
  window.addEventListener('blur',() => {if (gesture) endGesture(true);});
  window.addEventListener('resize',() => {if (gesture || playing) {stop();sync();}});
  window.HimaFold = {go, sync, cancel, get preparing() {return preparing;}};
  sync();
})();
