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
  function hint() {
    $('foldHelp').hidden = !cfg.inspect || !hinges[cfg.model] || instant();
  }
  document.addEventListener('hima:preferences',()=>{
    if (instant() && (gesture || playing)) cancel();
    hint();
  });
  function sync() {
    if (painting) return;
    if (playing || gesture) stop();
    hint();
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
      !hinge ? '同页查看大屏布局' : hinge.panels===3 && stops.length===2 ? (at?'先收左侧':'先展右侧') : '拖动或点选';
    for (const [i,id] of ['slim','broad'].entries())
      $(id).setAttribute('aria-pressed', String(!raw() && (BenchHost.layout().mode >= 4) === !!i));
    if (!hinge) return;
    const bar=$('foldStops');
    const key=os+'-'+model+'-'+stops.join('-');
    if(bar.dataset.key!==key) {
      bar.dataset.key=key;
      bar.replaceChildren(...stops.map((id,index)=>{
        const b=document.createElement('button');
        b.type='button';
        b.dataset.pose=id;
        b.style.left=index*100/(stops.length-1)+'%';
        b.textContent=poseLabel(model,id);
        b.addEventListener('click',()=>go(model,id));
        return b;
      }));
    }
    for(const [index,b] of [...bar.children].entries()) b.setAttribute('aria-pressed',String(index===at));
    $('foldMotion').classList.toggle('three', stops.length === 3);
    $('foldMotion').classList.toggle('named', hinge.portrait!=null);
    knob.max = (stops.length - 1) * 100;
    progress(at * 100, poseLabel(model, pose));
  }
  function progress(n, text) {
    knob.value = Math.round(n);
    if(!$('foldReadout').hidden){
      const value='行程 '+Math.round(100*n/+knob.max)+'%';
      if($('foldPercent').textContent!==value)$('foldPercent').textContent=value;
    }
    knob.style.setProperty('--percent', 100 * n / +knob.max + '%');
    const index=Math.round(n / 100), labels=$('foldStops').children;
    for (let i=0;i<labels.length;i++) {
      if (labels[i].hasAttribute('data-target')!==(i===index))
        labels[i].toggleAttribute('data-target',i===index);
    }
    const label=labels[index]?.textContent || '';
    knob.setAttribute('aria-valuetext',text || (Math.abs(index*100-n)<1 ? label :
      '展开进度 ' + Math.round(100 * n / +knob.max) + '%' + (gesture ? '，松手到' : '，接近') + label));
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
      '*,*::after,*::before{transition:none!important;animation:none!important;scroll-behavior:auto!important;caret-color:transparent!important}' +
      // A late image decode must not move a saved reply or snap a slide on
      // a non-interactive copy. The live page still owns its normal gestures.
      '*{overflow-anchor:none!important;scroll-snap-type:none!important}'+
      '.mine-content .settings-list:last-child button::after{opacity:var(--fold-divider,1)}'+
      '.o-links .o-tools button::after{opacity:var(--fold-arrow,1)}';
    root.append(fix);
  }
  // Measure both *resting* grids once. Re-running the ordinary 2/3-column
  // rule at every intermediate width made the hero grow beyond either stop
  // and then shrink abruptly. All interpolation below is on inert copies.
  const serviceParts = {
    '.primary-pane > :first-child':'anchor', '.charging-card':'anchor',
    '.secondary-pane > :first-child':'anchor', '.store':'anchor',
    '.primary-pane > :nth-child(3)':'extend', '.maintenance':'extend',
    '.secondary-pane > :nth-child(3)':'shift', '.service-grid':'shift',
  };
  const vehicleParts = {
    '.primary-pane':'anchor', '.car-more':'anchor','.control-rail':'rail',
    '.climate':'widen', '.info-stack':'lower', '.settings-list':'shift',
  };
  function restingGrid(){
    if(cfg.model!=='xt'||$('frame').dataset.wide!=='true'||
        box.querySelector('.journey:not([hidden]),.rx-route:not([hidden]),.replica-route:not([hidden])'))return;
    const grid=box.querySelector('.main-page:not([hidden]) :is(.car-content,.service-content)');
    if(!grid?.offsetWidth)return;
    const service=grid.matches('.service-content'),f=$('frame');
    const r=grid.getBoundingClientRect(),scale=r.width/grid.offsetWidth;
    if(!scale)return;
    const parts=service?serviceParts:vehicleParts,boxes={};
    const measure=(item,origin=r)=>{
      const b=item.getBoundingClientRect();
      return [(b.left-origin.left)/scale,(b.top-origin.top)/scale,b.width/scale,b.height/scale];
    };
    for(const key in parts){
      const item=grid.querySelector(key);
      if(!item?.offsetWidth)return;
      boxes[key]=measure(item);
    }
    const details=grid.querySelector(service?'.maintenance':'.info-stack');
    const parent=details.getBoundingClientRect();
    const children=Array.from(details.children,el=>measure(el,parent));
    const indicator=grid.querySelector('.control-indicator');
    const group=grid.querySelector(service?'.service-grid':'.settings-list');
    const button=group.querySelector('button:not([hidden])');
    if(!button)return;
    const itemCSS=getComputedStyle(button),groupCSS=getComputedStyle(group);
    const inset=parseFloat(groupCSS.paddingInlineStart),pad=parseFloat(itemCSS.paddingInlineStart);
    const gap=parseFloat(itemCSS.columnGap)||0;
    // With an overdue note, the CTA's free space exceeds the card padding.
    // Only the padding is reserved while it is still below the progress bar.
    const detailInset=parseFloat(getComputedStyle(details).paddingBottom)||0;
    return {service,boxes,parts,children,inset,pad,gap,detailInset,selector:service?'.service-content':'.car-content',height:r.height/scale,
      indicator:indicator?.offsetWidth && measure(indicator),
      hero:service?0:measure(grid.querySelector('.car-model'))[3],
      third:service?f.dataset.serviceColumns==='3':f.dataset.spread==='true'};
  }

  const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const px=n=>Math.round(n*100)/100+'px';
  const boxAt=(item,a,b,x,y=x,w=x,h=y)=>{
    item.style.left=px(mix(a[0],b[0],x));
    item.style.top=px(mix(a[1],b[1],y));
    item.style.width=px(mix(a[2],b[2],w));
    item.style.height=px(mix(a[3],b[3],h));
  };

  function joinGrids(first,last,leaves) {
    if (!first||!last||first.third||!last.third||first.parts!==last.parts||
        first.children.length!==last.children.length) return;
    const rail=first.boxes['.control-rail'],primary=first.boxes['.primary-pane'];
    const carEdge=rail && rail[0]+rail[2]+(rail[0]-primary[0]-primary[2]);
    const copies=leaves.map(({frame})=>{
      const grid=frame.querySelector('.main-page:not([hidden]) '+first.selector);
      const cards=Object.keys(first.parts).map(key=>[grid.querySelector(key),first.parts[key],first.boxes[key],last.boxes[key]]);
      const hero=grid.querySelector('.car-model');
      const indicator=grid.querySelector('.control-indicator');
      const children=[...grid.querySelector(first.service?'.maintenance':'.info-stack').children];
      const groups=first.service?[]:Array.from(grid.querySelectorAll('.secondary-pane,.info-grid'));
      const tools=grid.querySelector(first.service?'.service-grid':'.settings-list');
      const entries=[...tools.querySelectorAll('button:not([hidden])')];
      const items=[...cards.map(([el])=>el),...children];
      if(indicator)items.push(indicator);
      const originals=new Map();
      for(const node of [grid,...items,...entries,hero,...groups].filter(Boolean))originals.set(node,node.getAttribute('style'));
      let changed=false;
      return t=>{
        if(t<=0||t>=1){
          // Retain the exact normal layout at either stop. No painted
          // overrides leak into the interactive DOM or a subsequent drag.
          if(changed)for(const [el,v] of originals) {
            if(v==null)el.removeAttribute('style');else el.setAttribute('style',v);
          }
          changed=false;
          return;
        }
        if(!changed){
          changed=true;
          Object.assign(grid.style,{position:'relative',display:'block',overflow:'clip'});
          // The live two-column poster is flexible. In flight both end
          // heights are known, so its parent must not allocate it spare room.
          if(hero)hero.style.flex='none';
          for(const group of groups)group.style.display='contents';
          for(const item of items)Object.assign(item.style,{
            position:'absolute',gridArea:'auto',margin:'0',maxWidth:'none',minHeight:'0',minWidth:'0',boxSizing:'border-box'
          });
          // Blink and WebKit position absolutely placed grid children
          // relative to their CSS track. Use only the card's local origin.
          const block=grid.querySelector(first.service?'.maintenance':'.info-stack');
          block.style.display='block';
          Object.assign(tools.style,{overflow:'hidden',display:'grid',gridAutoRows:'1fr'});
          for(const el of entries)el.style.minWidth='0';
        }
        if(hero)hero.style.height=px(mix(first.hero,last.hero,t));
        // Keep the outer edge of the moving tool panel on the device.
        // The right leaf is foreshortened while still partly folded.
        // First clear the store, then rise. Keep the motion reversible.
        const large=frame.dataset.large==='true';
        // The store spans more horizontal space than a control rail.
        // Let it clear at a later point, and reserve room for large labels.
        const clear=first.service ? .70 : large ? .66 : .59;
        const begin=first.service ? .30 : .23;
        const extend=mix(t,1,ease((t-begin)/(clear-begin)));
        const rise=ease((t-clear+.022)/(.985-clear));
        const shape=ease((t-.42)/.46);
        grid.style.height=px(mix(first.height,last.height,first.service?Math.min(shape,rise):t));
        const compact=ease((t-begin-.012)/.18),tall=compact>.5;
        if(first.service)frame.dataset.serviceColumns=tall?'3':'2';
        else {
          frame.dataset.spread=String(tall);
          frame.dataset.carSettings=tall?'1':'2';
        }
        const lower=ease((t-clear+.017)/.145),grow=ease((t-clear-.116)/(.86-clear));
        if(indicator && first.indicator){
          const a=first.indicator,b=last.boxes['.control-rail'];
          boxAt(indicator,a,[b[0]+(b[2]-a[2])/2,a[1],a[2],a[3]],t);
          indicator.style.opacity=1-extend;
        }
        for(const [card,kind,a,b] of cards){
          if(kind==='shift') {
            boxAt(card,a,b,extend,rise,t,rise);
            const x=mix(a[0],first.service?b[0]:mix(carEdge,b[0],t),extend);
            card.style.left=px(x);
            const free=mix(a[0]+a[2],b[0]+b[2],t)-x;
            card.style.width=px(Math.min(free,mix(a[2],b[2],t)));
            if(first.service) {
              // While the store grows, keep both halves of the second row
              // aligned. Lift the title and its grid only after clearing it.
              const peer=last.boxes[card===tools?'.maintenance':'.primary-pane > :nth-child(3)'];
              card.style.top=px(mix(mix(a[1],peer[1],t),b[1],rise));
              card.style.height=px(mix(mix(a[3],peer[3],t),b[3],rise));
            }
          }else if(kind==='extend'){
            // Both edges follow the neighbouring rows. Waiting for the CTA
            // to clear the progress bar here would push the lower edge
            // behind the dock as the top row gets taller.
            boxAt(card,a,b,t,t,extend,t);
          }else if(kind==='lower'){
            // Move the position and energy stack down before growing it
            // to the left. Its right edge follows the control rail.
            boxAt(card,a,b,grow,lower,grow,lower);
            card.style.left=px(mix(a[0]+a[2],b[0]+b[2],t)-mix(a[2],b[2],grow));
          }else if(kind==='rail'||kind==='widen'){
            // At large type the compact M6 rail and climate are shorter.
            // Restore their height only as the settings column clears them.
            boxAt(card,a,b,t,lower,kind==='widen'?grow:t);
          }else boxAt(card,a,b,t);
        }
        // Let the grid reflow inside the actual free area. In particular,
        // leave text and circular icons at their own proportions. Rows are
        // revealed from the bottom as the third pane rises into position.
        const opacity=.6+.4*ease(Math.abs(compact-.5)/.46);
        const pressure=compact*(1-rise);
        for(const el of entries){
          el.style.opacity=opacity;
          if(!first.service){
            el.style.paddingInline=px(mix(mix(first.pad,last.pad,rise),4,pressure));
            el.style.gap=px(mix(mix(first.gap,last.gap,rise),3,pressure));
          }
        }
        tools.style.maskImage=tall?'linear-gradient(to top, rgba(0,0,0,'+rise+'), #000 32px)':'';
        if(first.service){
          tools.style.columnGap=px(mix(4,2,compact)+4*rise);
          tools.style.rowGap=px(4+8*rise);
          tools.style.paddingBlock=px(6+8*rise);
        }
        tools.style.paddingInline=px(mix(mix(first.inset,last.inset,rise),first.service?2:4,pressure));
        // Move the CTA, mileage and status within their own card, keeping
        // actual glyph sizes and the rendered endpoint padding.
        // Open horizontal space for the booking button *before* raising
        // it alongside the mileage. Never move the progress bar through it.
        children.forEach((el,i)=>{
          const booking=el.matches('.book-service');
          const width=booking?extend:ease((t-.34)/.46);
          const a=first.children[i],b=last.children[i];
          boxAt(el,a,b,first.service?width:grow,first.service?shape:lower);
          if(booking){
            // Follow the measured bottom inset until the button can
            // move horizontally past the mileage and then rise freely.
            const h0=first.boxes['.maintenance'][3],h1=last.boxes['.maintenance'][3];
            const inset=Math.min(first.detailInset,last.detailInset,h0-a[1]-a[3],h1-b[1]-b[3]);
            const floor=mix(h0,h1,t)-mix(a[3],b[3],shape)-inset;
            el.style.top=px(Math.min(mix(a[1],b[1],shape),floor));
          }
        });
      };
    });
    return t=>{for(const place of copies)place(t)};
  }
  // One profile, two shortcuts and three groups. The list order never changes.
  // Only the five support icons turn from a horizontal row into a column.
  function accountStop(){
    if(cfg.model!=='xt'||$('frame').dataset.wide!=='true'||
       box.querySelector('.journey:not([hidden]),.rx-route:not([hidden]),.replica-route:not([hidden])'))return;
    const page=box.querySelector('.main-page:not([hidden]) .mine-content');
    if(!page?.offsetWidth)return;
    const origin=page.getBoundingClientRect(),scale=origin.width/page.offsetWidth;
    const rect=(node,base=origin)=>{
      const r=node.getBoundingClientRect();
      return [(r.left-base.left)/scale,(r.top-base.top)/scale,r.width/scale,r.height/scale];
    };
    const parts=Array.from(page.querySelectorAll('.profile,.shortcuts button,.settings-list'),el=>rect(el));
    const tools=page.querySelector('.settings-list:last-child');
    if(!scale||parts.length!==6||!tools?.offsetWidth)return;
    const icons=Array.from(tools.querySelectorAll('button>svg:first-child'),i=>rect(i,tools.getBoundingClientRect()));
    return {parts,icons,height:origin.height/scale,columns:+$('frame').dataset.accountGroups};
  }
  function joinAccount(a,b,leaves){
    if(a?.columns!==2||b?.columns!==3||!a.icons.length||a.icons.length!==b.icons.length)return;
    const [p,v,o,x,y,z]=a.parts, [P,V,O,X,Y,Z]=b.parts;
    const copies=leaves.map(({frame})=>{
      const page=frame.querySelector('.main-page:not([hidden]) .mine-content');
      const groups=page.querySelectorAll('.pane,.shortcuts');
      const cards=page.querySelectorAll('.profile,.shortcuts button,.settings-list');
      const [profile,vehicle,order,personal,owner,tools]=cards;
      const rows=Array.from(tools.children,button=>({
        button,icon:button.firstElementChild,label:button.querySelector('span'),chevron:button.lastElementChild
      }));
      const styles=new Map([page,...page.querySelectorAll('*')].map(el=>[el,el.getAttribute('style')]));
      let moving=false;
      return t=>{
        if(t<=0||t>=1) {
          if(moving)for(const [el,s] of styles) s==null ? el.removeAttribute('style') : el.setAttribute('style',s);
          moving=false;
          return;
        }
        if(!moving){
          moving=true;
          Object.assign(page.style,{display:'block',position:'relative',overflow:'clip'});
          for(const group of groups)group.style.display='contents';
          for(const card of cards)Object.assign(card.style,{position:'absolute',margin:'0',minHeight:'0',gridArea:'auto'});
          for(const row of rows)row.label.style.whiteSpace='nowrap';
        }
        // Clear the second column before lifting the right panel. The exact
        // positions are reversible functions of slider progress, not timers.
        const clear=.54, move=ease((t-.05)/(clear-.05)),rise=ease((t-clear)/(.96-clear));
        const expand=ease((t-clear)/(.94-clear));
        const right=mix(o[0]+o[2],O[0]+O[2],t);
        const left=mix(v[0],V[0],t),top=mix(p[1],P[1],expand);
        const gap=mix(o[1]-v[1]-v[3],O[0]-V[0]-V[2],t);
        const height=mix(p[3],P[3],expand);
        page.style.height=px(mix(a.height,b.height,t));
        page.style.setProperty('--account-open',expand);
        boxAt(profile,p,P,t,expand,t,expand);
        const w=mix(v[2],(right-left-gap)/2,move), h=mix((height-gap)/2,height,expand);
        for(const [card,x0,y0] of [[vehicle,left,top],[order,right-w,top+height-h]]){
          Object.assign(card.style,{left:px(x0),top:px(y0),width:px(w),height:px(h)});
        }
        const gapY=mix(x[1]-p[1]-p[3],X[1]-P[1]-P[3],expand);
        const start=top+height+gapY, end=mix(z[1]+z[3],Z[1]+Z[3],t);
        const lastX=mix(z[0],mix(y[0]+y[2]+gap,Z[0],t),move);
        const lastW=right-lastX;
        const lastY=mix(end-z[3],start,rise);
        const listH=mix(end-z[3]-gapY,end,rise)-start;
        for(const [el,first,last] of [[personal,x,X],[owner,y,Y]]){
          boxAt(el,first,last,t);
          el.style.top=px(start);el.style.height=px(listH);
          el.style.setProperty('--account-row',px(listH/el.childElementCount));
        }
        Object.assign(tools.style,{left:px(lastX),top:px(lastY),width:px(lastW),height:px(end-lastY)});
        frame.dataset.accountGroups=rise>0?'3':'2';
        const cell=(lastW-12)/rows.length;
        const text=rise ? ease((rise-.62)/.37) : ease((cell-69)/26);
        tools.style.setProperty('--fold-divider',text);
        rows.forEach(({button,icon,label,chevron},i)=>{
          label.style.opacity=text;
          chevron.style.opacity=ease((rise-.87)/.13);
          if(!rise){
            button.style.removeProperty('position');button.style.removeProperty('top');
            button.style.removeProperty('min-height');button.style.removeProperty('height');
            icon.style.removeProperty('transform');label.style.removeProperty('transform');
            return;
          }
          const iconX=6+cell*(i+.5)-a.icons[i][2]/2;
          const centerY=mix(a.icons[i][1]+a.icons[i][3]/2,b.icons[i][1]+b.icons[i][3]/2,rise);
          const height=mix(a.icons[i][3],Z[3]/rows.length,rise);
          Object.assign(button.style,{position:'relative',minHeight:'0',height:px(height),top:px(centerY-(i+.5)*height)});
          // A label travels with its own icon until both reach the
          // vertical alignment. Showing all labels at the final x early
          // would put the last two icons directly on top of the glyphs.
          icon.style.transform=label.style.transform='translateX('+px((iconX-b.icons[i][0])*(1-rise))+')';
        });
      };
    });
    return t=>{for(const place of copies)place(t)};
  }

  // Measure the same model at its two real stops. Until a third pane opens
  // the offer image would otherwise take the entire free width, then snap
  // back when the store and tools move alongside it.
  const showroomSelector='.journey:not([hidden]) .o-show';
  function showroomStop(){
    if(cfg.model!=='xt'||$('frame').dataset.wide!=='true')return;
    const show=box.querySelector(showroomSelector);
    if(!show?.offsetWidth)return;
    const hero=show.querySelector('.o-hero'),detail=show.querySelector('.o-details');
    const links=detail.querySelector('.o-links'),image=detail.querySelector(':scope>img');
    const parent=show.getBoundingClientRect(),scale=parent.width/show.offsetWidth;
    const flow=show.closest('.j-flow');
    const area=detail.getBoundingClientRect(),photo=image?.getBoundingClientRect();
    const linkBox=links?.firstElementChild?.getBoundingClientRect();
    const tools=links?.querySelector('.o-tools');
    const measure=(el,origin)=>{
      const r=el.getBoundingClientRect();
      return [(r.x-origin.x)/scale,(r.y-origin.y)/scale,r.width/scale,r.height/scale];
    };
    if(!scale||!area.width)return;
    return {
      width:show.offsetWidth,poster:hero.getBoundingClientRect().width/scale,
      detail:area.width/scale,top:(area.top-parent.top)/scale,
      benefit:photo && photo.width/scale,pad:parseFloat(getComputedStyle(detail).paddingLeft),
      aside:links && links.getBoundingClientRect().width/scale,
      x:linkBox && (linkBox.left-parent.left)/scale,y:linkBox && (linkBox.top-parent.top)/scale,
      rowGap:parseFloat(getComputedStyle(detail).rowGap)||0,
      offers:Array.from(detail.querySelectorAll(':scope>img'),el=>measure(el,parent)),
      blocks:links && Array.from(links.children,el=>measure(el,linkBox)),
      buttons:tools && Array.from(tools.children,el=>{
        const r=el.getBoundingClientRect();
        return [...measure(el,tools.getBoundingClientRect()),measure(el.querySelector('i'),r)[0]];
      }),
      links:!!links,scroll:flow.scrollTop,height:flow.scrollHeight,viewport:flow.clientHeight,
    };
  }
  function joinShowroom(a,b,leaves){
    if(!a||!b||a.links!==b.links||a.offers.length!==b.offers.length||(a.links&&(a.aside||!b.aside)))return;
    const visible=a.links?clamp((a.viewport+a.scroll-a.y)/240):0;
    const copies=leaves.map(({frame})=>{
      const show=frame.querySelector(showroomSelector),detail=show.querySelector('.o-details');
      const links=detail.querySelector('.o-links'),flow=show.closest('.j-flow');
      // Contain the unexposed part of the new pane. A changing scrollHeight
      // must never clamp the user's reading position in just one frame.
      const crop=document.createElement('div');
      flow.setAttribute('data-slide-scroll','');
      crop.style.cssText='width:100%;overflow:clip;display:contents';
      show.before(crop);crop.append(show);
      const blocks=links?[...links.children]:[];
      const buttons=links?[...links.querySelectorAll('.o-tools button')]:[];
      const tools=links?.querySelector('.o-tools');
      const iTools=blocks.indexOf(tools);
      const offers=[...detail.querySelectorAll(':scope>img')];
      const guides=links?[...links.querySelectorAll('.o-guides button')]:[];
      const saved=[show,detail,links,...offers,...blocks,...buttons,...buttons.map(el=>el.firstElementChild),
        ...guides].filter(Boolean).map(el=>[el,el.getAttribute('style')]);
      return t=>{
        // Pay back the lost scroll distance as the centre strip opens.
        // Otherwise a reader at the store sees a black column for half a turn.
        const reading=mix(t,ease(t/.44),visible);
        const scroll=mix(a.scroll,b.scroll,reading);
        if(t===0||t===1){
          crop.style.display='contents';
          for(const [el,value] of saved){
            if(value===null)el.removeAttribute('style');else el.setAttribute('style',value);
          }
        }else{
          crop.style.display='block';
          crop.style.height=px(mix(a.height,b.height,reading));
          show.style.height='100%';
          show.style.setProperty('--hero-w',px(mix(a.poster,b.poster,t)));
          if(!links){
            // No long offer (M7). Keep the tools centred, without an empty
            // third pane or a vertical jump at the normal wide breakpoint.
            detail.style.alignSelf='start';
            detail.style.width=px(mix(a.detail,b.detail,t));
            detail.style.marginTop=px(mix(a.top,b.top,t));
          }else{
            // The inert third pane is laid out at its final reading width
            // and revealed by the moving screen edge. Never squeeze its
            // two-line labels into a strip or stretch a baked-in price.
            const pad=mix(a.pad,b.pad,t),w=mix(a.benefit,b.benefit,t);
            show.style.containerType='inline-size';
            show.style.position='relative';
            show.style.width=px(b.width);
            show.style.marginLeft='0';
            detail.style.marginInline='0';
            detail.style.paddingInline=px(pad);
            detail.style.gridTemplateColumns=px(w)+' '+px(b.aside);
            detail.style.rowGap=px(b.rowGap*t);
            // Move the visible tool group with the outer edge. Every newly
            // visible strip of the centre pane reveals the same price image.
            const travel=visible?t/visible:1;
            const shift=clamp(travel);
            const row=ease(travel/.40),shape=ease((travel-.4)/.57);
            const x=mix(a.x,b.x,shift);
            const y=scroll+mix(a.y-a.scroll,b.y-b.scroll,shift);
            Object.assign(links.style,{
              position:'absolute',gridArea:'auto',left:px(x),top:px(y),
              width:px(mix(a.benefit,b.aside,shape)),
            });
            // Only the moving copy is clipped. Keep the original image
            // ratio and mask the part behind the guides and actions. Use
            // captured local coordinates, never read a projected DOM rect.
            // A tools group already at the toolbar gets its own clean
            // backdrop. Leave the area above a lower group readable.
            const nearTop=clamp((182-a.y+a.scroll)/90)*ease(t/.20);
            if (visible) offers.forEach((img,i)=>{
              const frame=a.offers[i].map((n,k)=>mix(n,b.offers[i][k],t));
              const [ox,oy,ow,oh]=frame;
              const left=Math.max(0,x-ox-12),top=Math.max(0,y-oy-10-(y-scroll)*nearTop);
              const l=px(left),h=px(top);
              img.style.clipPath=left>=ow||top>=oh ? 'none' :
                'polygon(0 0,100% 0,100% '+h+','+l+' '+h+','+l+' 100%,0 100%)';
            });
            const extra=(row-shape)*(b.blocks[iTools][3]-a.blocks[iTools][3]);
            blocks.forEach((block,i)=>{
              Object.assign(block.style,{position:'absolute',margin:'0',overflow:'clip'});
              boxAt(block,a.blocks[i],b.blocks[i],shape,shape,shape,i===iTools?row:shape);
              if(i>iTools)block.style.top=px(mix(a.blocks[i][1],b.blocks[i][1],shape)+extra);
            });
            // Stagger the second column vertically BEFORE widening into
            // rows. Thus each button retains its own content and hit box.
            const stretch=shape;
            tools.style.background='rgb(30 30 32 / '+stretch+')';
            tools.style.borderRadius=px(16*stretch);
            tools.style.setProperty('--fold-arrow',stretch);
            buttons.forEach((el,i)=>{
              const from=a.buttons[i],to=b.buttons[i],icon=el.firstElementChild;
              Object.assign(el.style,{
                position:'absolute',minHeight:'0',minWidth:'0',overflow:'hidden',padding:'0',
                paddingLeft:px(mix(from[4],to[4],stretch)),gap:px(mix(7,12,stretch)),
                background:'rgb(41 41 41 / '+(1-stretch)+')',borderRadius:px(10*(1-stretch)),
                borderColor:'rgb(255 255 255 / '+(.055*stretch)+')',fontSize:px(14+stretch),
              });
              boxAt(el,from,to,stretch,row);
              icon.style.width=icon.style.height=px(mix(42,34,shape));
              icon.style.fontSize=px(mix(20,17,shape));
              icon.style.background='rgb(245 245 245 / '+mix(.97,.09,shape)+')';
              icon.style.color=shape<.56?'#222':'#fff';
            });
            for(const guide of guides){
              guide.style.paddingInline=px(10*shape);
              guide.style.background='rgb(30 30 32 / '+shape+')';
              guide.style.setProperty('--guide-pad',px(10*shape));
              guide.style.setProperty('--guide-after',px(10-shape));
              guide.style.setProperty('--guide-radius',px(10*(1-shape)));
            }
          }
        }
        if(a.scroll||b.scroll)flow.scrollTop=scroll;
      };
    });
    return t=>{for(const apply of copies)apply(t)};
  }
  function snapshot() {
    const { width, height } = box.getBoundingClientRect();
    const scrolled = [];
    const copy = box.cloneNode(true);
    copy.querySelector('#frame').classList.remove('reflowing');
    const nodes = copy.querySelectorAll('*');
    const mark=BenchHost.foldSelection();
    const flow=cfg.model==='xt' ? BenchHost.readingSurface() : null;
    const reply=flow?.closest('.journey')?.foldReplyPosition?.();
    const read=flow && {flow,reply,offset:flow.scrollTop,
      tail:flow.scrollTop>0 && flow.scrollHeight-flow.clientHeight-flow.scrollTop<=2};
    // Detached images and inputs are local copies only. Keep native scroll offsets.
    box.querySelectorAll('*').forEach((el, i) => {
      // A no-store server can make cloneNode fetch a *second* copy even
      // when the source is already painted. Never hold for an image that
      // was itself still loading (e.g. the next feed row).
      if(el.tagName==='IMG' && el.naturalWidth && el.complete && el.offsetWidth && el.offsetHeight){
        nodes[i].setAttribute('data-fold-loaded','');
        nodes[i].loading='eager';
        nodes[i].decoding='sync';
      }
      if(el===flow)nodes[i].setAttribute('data-fold-flow','');
      if(el===reply?.item)nodes[i].setAttribute('data-fold-reply','');
      if(el===mark?.element)nodes[i].setAttribute('data-fold-pin','');
      if (el.scrollTop || el.scrollLeft) {
        nodes[i].dataset.foldOffset = scrolled.length;
        const end=el.scrollTop>0 && el.scrollHeight-el.clientHeight-el.scrollTop<=2;
        scrolled.push([el.scrollLeft,el.scrollTop,end]);
      }
    });
    // Inert backgrounds remain visible under sheets, including product galleries.
    // Removing a non-active carousel panel would also shift the translated track.
    copy.querySelectorAll('.main-page[hidden],.j-leaving,.rx-leaving,.replica-route[hidden]:not(:has(+ .j-sheet:not([hidden]))),.rx-route[hidden]')
      .forEach(el => el.remove());
    // Inspection lines belong to the selected logical window. They are
    // redrawn once committed instead of showing stale dimensions in motion.
    copy.querySelector('#guides').hidden=true;
    copy.querySelectorAll('img[loading=lazy]').forEach(el => {
      if (el.complete) el.loading = 'eager';
    });
    const {w,h,unit,device,book,table}=BenchHost.layout();
    const label=device.custom||book||table||cfg.split!==1?'自定义':device.label;
    return {width,height,copy,scrolled,read,grid:restingGrid(),account:accountStop(),showroom:showroomStop(),w,h,unit,label,mark};
  }
  function showEndpoints(a,b){
    const el=a.mark?.element || b.mark?.element;
    const same=el && a.mark?.element===b.mark?.element;
    const format=s=>{
      const item=same?s.mark:s;
      const tracks=same && item.columns ? item.columns+'列 ' : '';
      return s.label+' '+tracks+item.w+'×'+item.h;
    };
    $('foldReadout').toggleAttribute('data-pinned',!!same);
    $('foldMetric').textContent=same?a.mark.name:'应用窗口';
    $('foldFrom').textContent=format(a);
    $('foldTo').textContent=format(b)+' '+b.unit;
    $('foldPercent').textContent='行程 '+Math.round(+knob.value/+knob.max*100)+'%';
    $('foldReadout').hidden=false;
  }

  // A rigid, opaque cover turns over a common hinge. The inward side of the
  // cover is the left page of the next window. On XT's second stop the two
  // visible panels stay together and only the right extension unfolds.
  function build({ small, large, axis, count, extension }) {
    const host = document.createElement('div');
    host.id = 'foldGhost';
    host.inert = true;
    host.setAttribute('aria-hidden','true');
    // WebKit can defer adopted styles on a detached shadow root. Connect it
    // before measuring scroll containers or laying out the first frame.
    space.append(host);
    const root = host.attachShadow({mode:'closed'});
    mountStyles(root);
    const body = document.body.cloneNode(false);
    const stage = document.createElement('div');
    stage.style.cssText = 'position:absolute;inset:0;';
    body.append(stage);
    root.append(body);
    // Two inward folds and no middle app window. Closing folds the
    // left side first, then the right. Reversing the same path opens
    // the right first. The timing is illustrative, not a hinge reading.
    const inward = count===3 && !extension;
    const across = axis === 'y';
    const along = across ? 'width' : 'height';
    const cross = across ? 'height' : 'width';
    const span = large[along]/count;
    const parts = [];
    const panel = (image, start, end, gradient) => {
      const face = document.createElement('div');
      const cover = image === small;
      const w = across ? end-start : image.width;
      const h = across ? image.height : end-start;
      const inner = image.copy.querySelector('#frame');
      const radii = getCorners(inner.style.borderRadius);
      const corners = cover ? radii : across ?
        [start ? 0:radii[0],end < image.width ? 0:radii[1],end < image.width ? 0:radii[2],start ? 0:radii[3]] :
        [start ? 0:radii[0],start ? 0:radii[1],end < image.height ? 0:radii[2],end < image.height ? 0:radii[3]];
      face.style.cssText = 'position:absolute;top:50%;left:50%;overflow:hidden;background:#242d3b;will-change:transform;' +
        'width:' + w + 'px;height:' + h + 'px;transform-origin:' + (across?'left center':'center top') +
        ';margin:' + (across ? -h/2+'px 0 0 0' : '0 0 0 '+(-w/2)+'px') +
        ';border-radius:' + corners.map(x=>x+'px').join(' ') + ';';
      const rim = '0 0 0 2px #171c22,0 0 0 4px #404653,0 15px 40px #1e324825';
      const edgeA = start ? '0' : '-80px', edgeB = end < image[along] ? '0' : '-80px';
      face.style.boxShadow=rim;
      face.style.clipPath='inset('+(across ? '-80px '+edgeB+' -80px '+edgeA : edgeA+' -80px '+edgeB+' -80px')+')';
      const copy = image.copy.cloneNode(true);
      const frame = copy.querySelector('#frame');
      // A fixed overlay would lag behind a card that changes rows. Let the
      // same inspected element on each leaf paint its own non-sizing ring.
      if(gesture && small.mark && small.mark.element===large.mark?.element){
        const pin=copy.querySelector('[data-fold-pin]');
        pin?.style.setProperty('outline','2px solid #733fe3','important');
        pin?.style.setProperty('outline-offset','-2px','important');
      }
      // Clip once, on the outside. Two different corner radii leave a dark
      // triangle when the new panel is only a few pixels wide.
      frame.style.borderRadius = '0';
      copy.style[across?'left':'top'] = -start + 'px';
      const shade = document.createElement('div');
      shade.style.cssText = 'position:absolute;inset:0;z-index:2147480000;pointer-events:none;background:linear-gradient(to ' +
        (across?'right':'bottom') + ',' + gradient + ')';
      face.append(copy,shade);
      stage.append(face);
      const part={face,shade,copy,frame,image,size:end-start,phone:copy.querySelector('.phone')};
      if (extension) {
        part.guide=frame.querySelector('.journey[data-journey=manualVersion]:not([hidden])');
        part.track=copy.querySelector('.main-page:not([hidden]) .tab-track');
        if (part.track) part.channel=[...part.track.children].findIndex(el=>!el.hasAttribute('inert'));
      }
      parts.push(part);
      return part;
    };
    function getCorners(radius) {
      const [a=18,b=a,c=a,d=b]=radius.split(' ').map(parseFloat);
      return [a,b,c,d];
    }
    const len = large[along];
    const room = (across ? space.clientWidth : space.clientHeight)-12;
    const stem = panel(large,extension ? 0:span,count===3 ? 2*span:len,
      extension ? '#10172000 73%,#0a142143' : '#08132375,#17243624 18%,#e5f1ff0c 85%,#15243616');
    const outside = extension ? null : panel(small,0,small[along],'#0b152857,#d9e7f522 43%,#f5fbff56 90%,#10203442');
    const inside = extension ? null : panel(large,0,span,'#e2f1ff24,#dcefff09 57%,#08172754');
    const wing = count===3 ? panel(large,2*span,len,'#0b132584,#14264135 26%,#6586ab16 84%,#f7fbff33') : null;
    const positions=parts.flatMap(({copy,image})=>
      Array.from(copy.querySelectorAll('[data-fold-offset]'),el=>[el,...image.scrolled[el.dataset.foldOffset]]));
    // A two-column list can be much taller than the three-column version.
    // Retain the final row on the live leaves as widths cross each threshold.
    const tails=positions.filter(([, , ,end])=>end).map(([el])=>el);
    function restoreOffsets() {
      if (!host.isConnected) return;
      for (const [el,x,y,end] of positions) {
        if(el.hasAttribute('data-slide-scroll'))continue;
        if (el.scrollLeft!==x) el.scrollLeft=x;
        if (end) el.scrollTop=el.scrollHeight;
        else if (el.scrollTop!==y) el.scrollTop=y;
      }
    }
    restoreOffsets();

    // Orthographic projection. Both edges of each shared hinge have identical
    // coordinates and never exceed the fitted stage. A 2D matrix also avoids a
    // WebKit compositing discrepancy between perspective bounds and paint.
    // Opacity keeps both sides laid out even when a panel is edge-on.
    // display:none resets the inner scrolling layer in WebKit.
    function project(part, x0, x1, h, depth, shade, size=part.size) {
      if (x1-x0<.45 || size<.05) {part.face.style.opacity='0'; return;}
      const k=h/part.image[cross], a=(x1-x0)/size, v=depth/size;
      const m=across ? [a,v,0,k,x0,0] : [k,0,v,a,0,x0];
      part.face.style.opacity='1';
      part.face.style.transform='matrix('+m.join(',')+')';
      part.shade.style.opacity=clamp(shade);
    }
    const mix = (a,b,t) => a+(b-a)*t;
    const swing=t=>.5-.5*Math.cos(t*Math.PI);
    // Both XT inner stops have the same logical height, nav and safe areas.
    // Reflow a single continuous page, clipped into the two visible surfaces.
    // Intermediate sizes exist only in the isolated preview, never in the URL.
    const startFrame=small.copy.querySelector('#frame');
    const endFrame=large.copy.querySelector('#frame');
    const number=(f,k)=>parseFloat(f.style.getPropertyValue('--'+k));
    const minW=number(startFrame,'width'), maxW=number(endFrame,'width');
    const canGrow=extension && minW<maxW && number(startFrame,'height')===number(endFrame,'height') &&
      !small.copy.querySelector('#hinge:not([hidden])') && !large.copy.querySelector('#hinge:not([hidden])');
    const radius=getCorners(startFrame.style.borderRadius)[0];
    const edgeClip=stem.face.style.clipPath;
    const settleCards=canGrow && (joinGrids(small.grid,large.grid,[stem,wing]) ||
      joinAccount(small.account,large.account,[stem,wing]) ||
      joinShowroom(small.showroom,large.showroom,[stem,wing]));
    // Both leaves use the expanded clone. Its saved offset may differ
    // from the first stop (for instance after text rewraps under the
    // reader header). Start with the actual offset at the small stop.
    const scrollPair=canGrow && !small.showroom && small.read?.flow===large.read?.flow &&
      (small.read?.offset || large.read?.offset);
    const flows=scrollPair ? [stem,wing].map(p=>p.frame.querySelector('[data-fold-flow]')).filter(Boolean) : [];
    for(const el of flows)el.setAttribute('data-slide-scroll','');
    // On XT the same parent reply can wrap to one or two lines as the
    // second and third panels trade width. Follow the selected line rather
    // than interpolating raw scroll offsets between these different layouts.
    const replyFrom=small.read?.reply, replyTo=large.read?.reply;
    const replies=canGrow && replyFrom && replyFrom.item===replyTo?.item ?
      [stem,wing].map(p=>p.frame.querySelector('[data-fold-reply]')).filter(Boolean)
        .map(item=>({item,view:item.closest('.o-comments')})) : [];
    for(const {view} of replies)view.setAttribute('data-slide-scroll','');
    function extend(t,fraction,joined) {
      // A newly exposed sliver cannot have two independent outer corners.
      // Until the returning edge clears the radius use one continuous rim.
      const r=joined ? radius+'px' : '0';
      stem.face.style.borderTopRightRadius=stem.face.style.borderBottomRightRadius=r;
      stem.face.style.clipPath=joined ? 'none' : edgeClip;
      const width = Math.round(mix(minW,maxW,t));
      const ratio = width/maxW;
      const logical = HimaLayout.resolve({...cfg,model:'xt',pose:0,width:Math.round(width),
        height:number(endFrame,'height'),split:1,fold:'none'});
      const cut = fraction*len*ratio;
      for (const leaf of [stem,wing]) {
        const {frame,phone,copy,face}=leaf;
        BenchHost.applyGeometry(frame,logical,cfg);
        // A channel at index 2 must move by twice the current projected
        // window width. The destination's fixed transform shows a sibling.
        if (leaf.track) leaf.track.style.transform='translate3d('+(-leaf.channel*logical.content)+'px,0,0)';
        frame.style.width=phone.style.width=copy.style.width=len*ratio+'px';
        face.style.width=(leaf===stem ? cut+.3 : len*ratio-cut)+'px';
        copy.style.left=leaf===stem ? '0' : -cut+'px';
      }
      if(settleCards)settleCards(t);
      if (stem.frame.querySelector('.discover-page:not([hidden])')) {
        BenchHost.packFeed(stem.frame);
        const a=stem.frame.querySelectorAll('.feed-card,.topics-card,.d19-lead');
        wing.frame.querySelectorAll('.feed-card,.topics-card,.d19-lead').forEach((el,i)=>{
          el.style.setProperty('--rows',a[i].style.getPropertyValue('--rows'));
        });
      }
      if(flows.length) {
        const a=small.read,b=large.read;
        for(const el of flows){
          if((a.tail && b.tail) || (!t && a.tail) || (t===1 && b.tail)) el.scrollTop=el.scrollHeight;
          else el.scrollTop=mix(a.offset,b.offset,t);
        }
      }
      for(const {item,view} of replies){
        // offsetTop is in the unprojected page; viewport rectangles on
        // the returning edge include the current hinge transform.
        let y=0;
        for(let el=item;el && el!==view;el=el.offsetParent)y+=el.offsetTop;
        view.scrollTop=Math.round(y-mix(replyFrom.offset,replyTo.offset,t));
      }
      for(const el of tails)if(!el.hasAttribute('data-slide-scroll'))el.scrollTop=el.scrollHeight;
      // A local menu belongs to the current cover, not the final width.
      if(stem.guide)for(const leaf of [stem,wing])Journeys.positionGuide(leaf.guide);
      return [cut,len*ratio-cut];
    }
    function paint(u) {
      u=clamp(u);
      const arch = Math.sin(Math.PI*u);
      const flatH = mix(small[cross],large[cross],u);
      const baseW = mix(small[along],stem.size,u);
      // A three-window device has its own extension film. For two
      // inward hinges keep a continuous travel and stagger the two sides.
      const pivot=inward ? .52 : .42;
      const front=clamp(u/pivot), back=clamp((u-pivot)/(1-pivot));
      // Leave the middle detent at zero speed. A small wobble near the
      // second hinge should not reveal an entire extra column of cards.
      const opening=extension ? u*u*(3-2*u) : clamp((u-.32)/.68);
      const reach = inward ? swing(front) : Math.sin(opening*Math.PI/2);
      const reveal = inward ? swing(back) : Math.sin(back*Math.PI/2);
      const leftW = extension ? 0 : reveal*baseW;
      if(inward){
        host.dataset.right=String(Math.round(reach*1000));
        host.dataset.left=String(Math.round(reveal*1000));
      }
      const rightW = wing ? reach*mix(small[along]/(extension?2:1),span,u) : 0;
      const fit = Math.min(1,room/(baseW+leftW+rightW));
      const base=baseW*fit, left=leftW*fit, right=rightW*fit;
      const topH = flatH*fit*(1-(extension ? .070 : .104)*arch);
      const joined=canGrow && right<=radius+1;
      const depth = (flatH*fit-topH)*.46*(canGrow?clamp((right-radius-1)/radius):1);
      const x0=(left-base-right)/2, x1=x0+base;
      const sizes = canGrow ? extend(reach,joined ? 1:base/(base+right),joined) : [stem.size,span];
      if(joined) {
        project(stem,x0,x1+right,topH,0,0,sizes[0]);
        wing.face.style.opacity='0';
        host.dataset.progress=Math.round(u*100);
        host.dataset.leaves=count;
        host.dataset.turn='extension';
        return;
      }
      if (!extension) stem.face.style.visibility = u===0 ? 'hidden':'visible';
      // Keep the inactive hinge flat. Shadows follow the moving side.
      const tiltEnd=inward ? Math.sin(front*Math.PI) : arch;
      const tiltStart=inward ? Math.sin(back*Math.PI) : arch;
      const leftDepth=inward ? depth*tiltStart : depth;
      const rightDepth=inward ? depth*tiltEnd : depth;
      if(inward){
        // A thin spine closes the exposed outside edge while both
        // sides of the left panel are edge-on.
        stem.face.style.clipPath=left<1?'inset(-80px 0 -80px -4px)':edgeClip;
      }
      // Avoid a fractional-pixel bright line exactly at a flat hinge.
      project(stem,x0,x1,topH,0,arch*.72,sizes[0]);
      if (!extension) {
        const coverWidth=(inward ? 1-reach : Math.cos(front*Math.PI/2))*base;
        project(outside,x0,x0+coverWidth,topH,-rightDepth,Math.sin(front*Math.PI/2));
        project(inside,x0-left,x0+.24,topH,leftDepth,tiltStart);
        inside.face.style.marginTop=across ? (-large.height/2-leftDepth)+'px' : '0';
        if (!across) inside.face.style.marginLeft=(-large.width/2-leftDepth)+'px';
        if (left<.5) inside.face.style.opacity='0';
      }
      if (wing) {
        project(wing,x1-.24,x1+right,topH,rightDepth,tiltEnd*.85,sizes[1]);
        if (right<.5) wing.face.style.opacity='0';
      }
      host.dataset.progress=Math.round(u*100);
      host.dataset.leaves=count;
      host.dataset.turn=extension?'extension':u<pivot?'cover':'inside';
    }
    // Local file links and WebKit may apply the grid one style pass later.
    // Replay the current progress, including heights and exact reading offsets,
    // before presentation. Never replay a previous segment after a reversal.
    let last=0;
    const redraw=()=>{
      if (!host.isConnected) return;
      paint(last);
      restoreOffsets();
    };
    requestAnimationFrame(redraw);
    // The cloned masonry is not watched by the live page's ResizeObserver.
    // Late images can change a row even at a stationary hinge, especially
    // when the second segment is first mounted at exactly 50%.
    const feeds=parts.filter(part=>part.frame.querySelector('.discover-page:not([hidden]) .feed-grid'));
    const reading=extension && (small.showroom?.scroll||large.showroom?.scroll||flows.length||replies.length);
    if(positions.length || feeds.length || reading){
      let pending=false,repack=false;
      root.addEventListener('load',e=>{
        if(e.target.tagName!=='IMG')return;
        if(feeds.length && e.target.closest('.feed-grid'))repack=true;
        if(pending)return;
        pending=true;
        requestAnimationFrame(()=>{
          pending=false;
          if(!host.isConnected)return;
          if(repack)for(const part of feeds)BenchHost.packFeed(part.frame);
          repack=false;
          if(reading)paint(last);
          restoreOffsets();
        });
      },true);
    }
    for(const link of root.querySelectorAll('link[rel=stylesheet]'))
      if(!link.sheet)link.addEventListener('load',redraw,{once:true});
    // Switch the visible surface in one paint. A slow duplicate download
    // must not erase the car, offers or article for a frame. Keep the live
    // window (or last completed hinge) until the new side can be drawn.
    const pending=Array.from(root.querySelectorAll('img[data-fold-loaded]'))
      .filter(img=>!img.complete || !img.naturalWidth);
    const reveal=()=>{
      if(!host.isConnected || host.id!=='foldGhost')return;
      if(host.hasAttribute('data-loading'))redraw();
      $('foldHold')?.remove();
      space.classList.add('folding');
      host.removeAttribute('data-loading');
      host.style.removeProperty('opacity');
    };
    let ready=null;
    if(pending.length){
      host.dataset.loading='';
      host.style.opacity='0';
      // If a copy fails, keep the existing content until the actual page
      // takes over on release. Never let an old load event revive a leaf.
      const decode=async img=>{
        try{await img.decode()}catch(e){
          if(!img.complete || !img.naturalWidth)throw e;
        }
      };
      ready=Promise.all(pending.map(decode)).then(reveal,()=>{});
    }else reveal();
    return {host,ready,paint(t){last=t;paint(t);}};
  }
  function keepLast(part){
    if(!part)return;
    const host=part.host;
    if(host.hasAttribute('data-loading')){host.remove();return;}
    $('foldHold')?.remove();
    host.id='foldHold';
  }
  function notifyRest() {
    $('screen').dispatchEvent(new Event('foldsettled'));
  }
  function stop() {
    const moving=!!(playing || gesture);
    cancelAnimationFrame(raf);
    playing?.host.remove();
    $('foldHold')?.remove();
    playing = gesture = null;
    space.classList.remove('folding');
    $('foldReadout').hidden=true;
    if(moving)notifyRest();
  }
  function set(model, pose) {
    painting = true;
    try {
      cfg.model = model;
      cfg.pose = pose;
      BenchHost.selectProfile();
    } finally { painting = false; }
  }
  function tween(from, to, done, offset=playing.a || 0, auto=false) {
    const film = playing;
    const paired=film.count===3 && getPoses(cfg.model).length===2;
    const duration = Math.max(100,(paired ? 690 : film.count===3 ? 565:525)*Math.abs(to-from));
    function update(v) {
      film.position=v;
      film.paint(v);
      if (!knob.closest('[hidden]')) progress((offset+v)*100);
    }
    let lastTime,elapsed=0,waitingSince;
    function tick(t) {
      if (playing !== film) return;
      const delta=t-(lastTime??t);
      lastTime=t;
      // A preset animation may wait briefly for a replacement leaf. Its
      // progress clock starts on a presentable frame, not on a network event.
      // Scrubbing and release always follow the user's pointer instead.
      if(auto && (film.segment||film).host.hasAttribute('data-loading')){
        waitingSince??=t;
        if(t-waitingSince<Math.min(240,duration/2) && !instant())raf=requestAnimationFrame(tick);
        else{stop();done();sync()}
        return;
      }
      elapsed+=waitingSince==null?delta:0;
      waitingSince=null;
      const p = clamp(elapsed/duration);
      const eased = p*p*(3-2*p);
      update(from+(to-from)*eased);
      if (p < 1 && !instant()) raf = requestAnimationFrame(tick);
      else { stop(); done(); sync(); }
    }
    update(from);
    raf = requestAnimationFrame(tick);
  }
  function film(small, large, hinge, pose) {
    const count = hinge.panels === 3 && pose === 0 ? 3 : 2;
    const extension = count===3 && hinge.poses.length===3;
    return { ...build({small,large,axis:hinge.axis,count,extension}), count };
  }
  // Keep the surfaces for an unfinished turn. A second press can reverse
  // the current leaf or continue on to the next one without a jump.
  function series(model,stops,shots) {
    const hinge=hinges[model];
    const chain={
      model,stops,shots,count:hinge.panels,
      host:{remove:()=>chain.segment?.host.remove()},
      paint(n){
        const a=Math.min(stops.length-2,Math.floor(n));
        const pair=shots[a+1] ? a : a-1;
        if (pair!==chain.a) {
          keepLast(chain.segment);
          chain.segment=film(shots[pair],shots[pair+1],hinge,stops[pair+1]);
          chain.a=pair;
        }
        chain.segment.paint(n-pair);
      },
    };
    return chain;
  }
  function saveProfile(){
    const {pose,model,width,height,split,fold}=cfg;
    return {pose,model,width,height,split,fold};
  }
  function restoreProfile(saved){
    painting=preparing=true;
    try{
      for(const key of ['width','height','split','fold'])$(key).value=saved[key];
      cfg.model=saved.model;cfg.pose=saved.pose;
      BenchHost.selectProfile(false,saved);
    }finally{painting=preparing=false}
  }
  // A button press measures the target before playback, whereas scrubbing
  // leaves the current page in place. Keep that initial page presentable
  // for both paths without changing the committed URL during preparation.
  function startPlayback(saved,from,to){
    const target=saveProfile(), film=playing;
    let waiting=false;
    const commit=()=>{
      if(!waiting)return;
      waiting=false;
      set(target.model,target.pose);
    };
    tween(from,to,commit,0,true);
    const part=film.segment||film;
    if(!part.ready || $('foldHold')){
      // The measured target is already on screen. Publish once, without
      // running layout or disturbing the reader's position a second time.
      BenchHost.explain();
      return;
    }
    waiting=true;
    restoreProfile(saved);
    part.ready.then(()=>{
      if(playing===film && (film.segment||film)===part && !part.host.hasAttribute('data-loading'))commit();
    });
  }
  function playTo(chain,start,end) {
    const saved=saveProfile();
    cancelAnimationFrame(raf);
    playing=null;
    const {model,stops,shots}=chain;
    // Do not write an intermediate posture to the deep link.
    preparing=true;
    try {
      for (let i=Math.floor(Math.min(start,end));i<=Math.ceil(Math.max(start,end));i++) {
        if(i===end || shots[i]) continue;
        set(model,stops[i]);
        shots[i]=snapshot();
      }
      set(model,stops[end]);
    } finally {preparing=false;}
    sync();
    if (!shots[end]) shots[end]=snapshot();
    chain.dest=end;
    playing=chain;
    startPlayback(saved,start,end);
  }
  function go(model,pose) {
    BenchHost.wholeView();
    const old = cfg.model;
    const hinge = hinges[model] || hinges[old];
    const stops = getPoses(model);
    const from = getPoses(old).indexOf(cfg.pose), to = stops.indexOf(pose);
    if (!instant() && !gesture && playing?.model===model && to>=0 &&
        playing.stops.join()===stops.join()) {
      if(playing.dest!==to) playTo(playing,playing.position,to);
      return;
    }
    stop();
    if (!hinge || from === to || from < 0 || to < 0 || instant()) {
      set(model,pose); sync(); notifyRest();
      return;
    }
    const grow = to > from;
    const prev=snapshot(), before=cfg.pose, saved=saveProfile();
    if (old===model) {
      const shots=[];
      shots[from]=prev;
      playTo(series(model,stops,shots),from,to);
      return;
    }
    // "Narrow / expanded" can also switch to a different model entirely.
    preparing=true;
    try{set(model,pose)}finally{preparing=false}
    sync();
    const next=snapshot();
    playing=grow ? film(prev,next,hinges[model],pose) : film(next,prev,hinges[old],before);
    startPlayback(saved,grow?0:1,grow?1:0);
  }

  // A slider is a presentation control, not a live hinge angle sensor. Only
  // commit the selected logical window on release. Cancel restores custom sizes.
  function scrub(n) {
    if (!gesture || instant()) return;
    const { model, stops } = gesture;
    const a = Math.min(stops.length-2,Math.floor(n/100));
    if (playing?.a !== a) {
      keepLast(playing);
      const saved = saveProfile();
      // Reuse the exact two-panel composition on both sides of the XT
      // detent. Jitter at the midpoint must not re-layout the real page.
      const shots=gesture.shots;
      if(!shots[a] || !shots[a+1]) {
        preparing = true;
        try {
          for (const i of [a,a+1]) {
            if(shots[i]) continue;
            set(model,stops[i]);
            shots[i]=snapshot();
          }
        } finally {
          restoreProfile(saved);
        }
      }
      playing = {...film(shots[a],shots[a+1],hinges[model],stops[a+1]), a};
      showEndpoints(shots[a],shots[a+1]);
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
      const skipped=!playing;
      stop(); done(); sync();
      if(skipped)notifyRest();
    } else tween(n/100-playing.a, dest-playing.a, done);
  }
  function track(e) {
    if (e.pointerId !== gesture?.id) return;
    const rect = knob.getBoundingClientRect();
    const v = Math.round(clamp((e.clientX - rect.left - 9) / Math.max(1, rect.width - 18)) * +knob.max);
    const detent = Math.round(v/100)*100;
    const value = Math.abs(v-detent) <= 1 ? detent : v;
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
    BenchHost.wholeView();
    const stops = getPoses(cfg.model);
    gesture = {id:e.pointerId,model:cfg.model,stops,index:stops.indexOf(cfg.pose),shots:[]};
    // Reuse the exact on-screen state. Re-selecting the current preset
    // can otherwise move an anchor before the first degree of rotation.
    gesture.shots[gesture.index]=snapshot();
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
