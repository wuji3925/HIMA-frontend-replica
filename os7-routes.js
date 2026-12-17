// Device evidence: SEA-02_02–05, DET-02_01–03. Demo data, no commerce backend.
(() => {
  const stack=[];
  const historyWords=[];
  const hot=['Mate 90','G9车顶帐篷','ETC','手机','充电桩','香氛','手表','头枕','耳机','车衣','小桌板','麦克风','充电','MagLink','ADS智驾包'];
  const catalog=window.HimaMedia.products;
  const initialURL=new URL(location.href);initialURL.searchParams.delete('view');
  if(adaptiveViewport)for(const k of ['sample','stateId','draft','filters','sort','slot','day','kind','compare'])initialURL.searchParams.delete(k);
  history.replaceState({...history.state,himaDepth:0},'',initialURL);
  let spec;
  function clearSpec(){if(!spec)return;spec.remove();spec=null;const top=stack.at(-1);if(top){top.node.inert=false;top.focus?.focus({preventScroll:true});}}
  function refresh(){
    stack.forEach((entry,index)=>{entry.node.hidden=index!==stack.length-1;entry.node.inert=index!==stack.length-1;});
    host.inert=nav.inert=stack.length>0||Boolean(layer);screen.classList.toggle('has-route',stack.length>0);
    stack.at(-1)?.onResume?.();
    if(!stack.length)stack.trigger?.focus({preventScroll:true});
  }
  // Screenshots establish hierarchy, not timings. Keep only one inert layer during a return.
  const motionOK = () => document.body.dataset.motion !== 'reduce' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let exiting;
  function finishExit(){
    exiting?.remove();
    exiting=null;
  }
  function popTo(depth){
    finishExit();
    clearSpec();
    let focus;
    const from=stack.at(-1)?.node;
    while(stack.length>depth){
      const entry=stack.pop();
      focus=entry.trigger;
      if(entry.node===from && from.dataset.journey && motionOK()){
        exiting=from;
        if (from.classList.contains('j-sheet')) {
          const panel = from.querySelector('.j-flow'), foot = from.querySelector('.j-foot');
          from.style.setProperty('--sheet-travel', (panel.offsetHeight + (foot?.offsetHeight || 0)) + 'px');
        }
        from.inert=true;
        from.hidden=true;
        from.classList.add('j-leaving');
        const done=()=>{if(exiting===from)finishExit()};
        from.addEventListener('animationend',e=>{if(e.target===from)done()});
        setTimeout(done,260);
      }else entry.node.remove();
    }
    const parent=stack.at(-1)?.node;
    if(parent?.dataset.journey)parent.classList.add('j-resumed')
    refresh();
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  window.addEventListener('popstate',event=>{const depth=event.state?.himaDepth||0;if(depth!==stack.length)popTo(depth);});
  function back(){if(spec){clearSpec();return;}if(stack.length)history.back();}
  function route(label,content,preview=false){
    finishExit();
    if(!stack.length)stack.trigger=document.activeElement;
    const node=document.createElement('section');node.className='replica-route';node.setAttribute('role','region');node.setAttribute('aria-label',label);
    node.innerHTML=content;const trigger=document.activeElement;screen.append(node);stack.push({node,trigger});refresh();
    const url=new URL(location.href);if(preview)url.searchParams.delete('view');else url.searchParams.set('view',label.includes('详情')?'product':label.includes('结果')?'results':'search');
    history.pushState({himaDepth:stack.length},'',url);
    node.querySelectorAll('[data-route-back]').forEach(button=>button.addEventListener('click',back));
    return node;
  }
  const header=(title='')=>`<header class="replica-route-header">${status()}<div class="replica-route-bar"><button data-route-back aria-label="返回">${svg('back')}</button>${title}</div></header>`;
  function searchHeader(){return header(`<form class="replica-query">${svg('search')}<input type="search" aria-label="搜索精选商品" autocomplete="off"><button type="submit">搜索</button></form>`);}
  function bindQuery(node,initial=''){
    const input=node.querySelector('input');input.value=initial;
    node.querySelector('form').addEventListener('submit',event=>{event.preventDefault();if(input.value.trim())results(input.value.trim());});
    return input;
  }
  function results(query){
    if(!historyWords.includes(query))historyWords.unshift(query);
    const matches=catalog.filter(item=>item.title.toLowerCase().includes(query.toLowerCase())||(query==='充电桩'&&item.image==='product-charger'));
    const node=route('精选搜索结果',`${searchHeader()}<div class="replica-route-scroll replica-search-results"></div>`);
    bindQuery(node,query);
    const list=node.querySelector('.replica-search-results');
    matches.forEach(item=>{const button=document.createElement('button');button.className='replica-product-result';
      button.innerHTML=`<img src="${item.thumb}" alt="${item.title}"><span><strong></strong><small>¥${item.price}</small></span>`;
      button.querySelector('strong').textContent=item.title;button.addEventListener('click',()=>product(item));list.append(button);
    });
    const end=document.createElement('p');end.className='replica-end';end.textContent=matches.length?'— 没有更多精选了 —':'暂无相关精选';list.append(end);
    node.querySelector('input').blur();
  }
  function openSearch(){
    const node=route('精选搜索',`${searchHeader()}<div class="replica-route-scroll replica-hot"></div>`);
    const input=bindQuery(node),area=node.querySelector('.replica-hot');
    const render=()=>{
      area.replaceChildren();
      if(historyWords.length){const row=document.createElement('div');row.className='replica-history';
        const words=document.createElement('div');historyWords.forEach(word=>{const b=document.createElement('button');b.textContent=word;b.onclick=()=>results(word);words.append(b);});
        const clear=document.createElement('button');clear.textContent='清空';clear.onclick=()=>{historyWords.length=0;render();};row.append(words,clear);area.append(row);
      }
      const title=document.createElement('h2');title.textContent='大家正在搜';const tags=document.createElement('div');tags.className='replica-hot-tags';
      hot.forEach(word=>{const button=document.createElement('button');button.textContent=word;button.onclick=()=>{input.blur();results(word);};tags.append(button);});area.append(title,tags);
    };
    stack.at(-1).onResume=render;render();input.focus({preventScroll:true});
  }
  function product(item){
    const images=[...new Set(item.gallery||[item.thumb])];
    const node=route('精选商品详情',`${header('<span class="replica-product-nav" hidden>商品详情</span>')}<div class="replica-route-scroll replica-product-body"><div class="gallery-frame"><div class="replica-gallery" aria-label="商品图集">${images.map((src,index)=>`<img src="${src}" alt="${item.title} 展示 ${index+1}" data-product-owner="${item.id}" draggable="false">`).join('')}</div><div class="replica-gallery-dots" ${images.length===1?'hidden':''}>${images.map((_,index)=>`<i class="${index===0?'active':''}"></i>`).join('')}</div></div><section class="replica-product-info"><h1></h1><div class="replica-price">¥${item.price}<small>最多可使用积分抵扣</small></div><div class="replica-benefits">${(item.benefits||[]).map(label=>`<span>${label}</span>`).join('')}</div><button class="replica-fact" data-spec><small>已选</small><span>${item.sku}</span>${svg('chevron')}</button><button class="replica-fact" data-service><small>服务</small><span>${item.service||'购买前请确认商品服务范围'}</span>${svg('chevron')}</button><details><summary>适配车型</summary><p>${item.fit}</p></details></section><section class="replica-product-description"><h2>商品介绍</h2><p>购买前请确认车型、规格与服务适用范围。</p></section></div><footer class="replica-purchase"><button data-spec>立即购买</button></footer>`);
    node.querySelector('.replica-product-info').append(node.querySelector('.replica-product-description'));
    node.dataset.item=item.id;
    node.querySelector('h1').textContent=item.title;
    node.querySelectorAll('[data-spec]').forEach(button=>button.onclick=()=>openSpec(node,item,button));
    node.querySelector('[data-service]').onclick=()=>{node.querySelector('.replica-product-description').scrollIntoView({behavior:bodyMotion()?'smooth':'instant',block:'start'});};
    const gallery=node.querySelector('.replica-gallery');
    setupHorizontal(gallery);
    gallery.addEventListener('scroll',()=>{const index=Math.round(gallery.scrollLeft/gallery.clientWidth);node.querySelectorAll('.replica-gallery-dots i').forEach((dot,i)=>dot.classList.toggle('active',i===index));},{passive:true});
    node.querySelector('.replica-product-body').addEventListener('scroll',event=>node.classList.toggle('route-scrolled',event.target.scrollTop>180),{passive:true});
  }
  const bodyMotion=()=>document.body.dataset.motion!=='reduce';
  function article(card){
    if(card.dataset.articleId===HimaMedia.article.id)return Journeys.open('arrow');
    if(card.dataset.articleId==='notice')return Journeys.open('noticeDetail');
    const excerpt={title:card.querySelector('.feed-body>p').textContent,user:card.querySelector('.feed-meta>span')?.childNodes[1]?.textContent || '',photo:card.querySelector('img').getAttribute('src')};
    return Journeys.open('excerpt',{excerpt});
  }
  function openSpec(parent,item,trigger){
    if(spec)return;stack.at(-1).focus=trigger;parent.inert=true;
    spec=document.createElement('div');spec.className='replica-spec-overlay';spec.innerHTML=`<div class="replica-spec-scrim"></div><section class="replica-spec" role="dialog" aria-modal="true" aria-label="选择商品规格"><button class="replica-spec-close" aria-label="关闭商品规格">×</button><div class="replica-spec-heading"><img src="${item.thumb}" alt="${item.title}"><div><strong>¥${item.price}</strong><p></p></div></div><div class="replica-selected">已选：${item.sku}</div><h2>规格</h2><button class="replica-sku" aria-pressed="true">${item.sku}</button><div class="replica-demo-car">演示车辆 <span>未关联真实车辆</span></div><p class="replica-purchase-note" role="status">交互预览，不会创建订单或扣费</p><button class="replica-buy-confirm">立即购买</button></section>`;
    spec.querySelector('.replica-spec-heading p').textContent=item.title;screen.append(spec);
    spec.querySelector('.replica-spec-close').onclick=clearSpec;spec.querySelector('.replica-spec-scrim').onclick=clearSpec;
    let quantity=1;
    if(window.HimaIntegration){
      const controls=document.createElement('div');
      controls.className='rx-quantity';
      controls.innerHTML='<span>数量</span><div class="rx-stepper"><button aria-label="减少数量">−</button><output>1</output><button aria-label="增加数量">＋</button></div>';
      const [minus,plus]=controls.querySelectorAll('button');
      const limit=['etc-m','etc-rx','ads'].includes(item.id)?1:10;
      const update=()=>{minus.disabled=quantity<=1;plus.disabled=quantity>=limit;controls.querySelector('output').textContent=quantity;};
      minus.onclick=()=>{quantity--;update()};plus.onclick=()=>{quantity++;update()};update();
      spec.querySelector('.replica-purchase-note').before(controls);
      spec.querySelector('.replica-purchase-note').textContent='仅创建本地演示订单，不会扣费';
    }
    spec.querySelector('.replica-buy-confirm').onclick=()=>{
      if(window.HimaIntegration){clearSpec();return HimaReplica.actions.purchase(item,quantity);}
      spec.querySelector('.replica-purchase-note').textContent='已到达购买演示边界，未提交订单';};
    spec.querySelector('.replica-spec-close').focus({preventScroll:true});
    spec.querySelector('.replica-spec').scrollTop=0;
  }
  document.addEventListener('keydown',event=>{if(!stack.length||window.HimaBusiness?.route())return;
    if(document.getElementById('inspect')?.checked)return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();const form=stack.at(-1).node.querySelector('.replica-comment-form:not([hidden])');if(form){form.hidden=true;return;}back();}
    if(event.key==='Tab'){const root=spec||stack.at(-1).node;const elements=[...root.querySelectorAll('button,input,summary,[href]')].filter(e=>!e.disabled&&e.getClientRects().length);if(event.shiftKey&&document.activeElement===elements[0]){event.preventDefault();elements.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===elements.at(-1)){event.preventDefault();elements[0]?.focus();}}
  },true);
  screen.addEventListener('click',event=>{if(stack.length)return;
    if(state.main==='discover'&&!event.target.closest('button')){const card=event.target.closest('.feed-card');if(card){article(card);return;}}
    if(state.main!=='select')return;const card=event.target.closest('.product');if(!card)return;
    const item=window.HimaMedia.byId(card.dataset.productId);if(item)product(item);
  });
  function bindCards(){screen.querySelectorAll('.product,.feed-card').forEach(card=>{
    if(card.dataset.routeCard)return;card.dataset.routeCard='true';card.tabIndex=0;card.setAttribute('role','link');
    card.addEventListener('keydown',event=>{if(event.target===card&&event.key==='Enter'){event.preventDefault();card.click();}});
  });}
  new MutationObserver(bindCards).observe(host,{childList:true,subtree:true});bindCards();
  window.HimaRoutes={openSearch,product,back,reset(after){
    clearSpec();
    if(!stack.length){after();return;}
    window.addEventListener('popstate',()=>{finishExit();after();},{once:true});
    history.go(-stack.length);
  },preview(title,html){
    const node=route(title,header('<strong>'+title+'</strong>')+html,true);
    return node;
  },active:()=>stack.length>0};
})();
