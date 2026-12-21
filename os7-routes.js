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
      entry.dispose?.();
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
    parent?.restoreOrder?.();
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
    node.querySelector('h1').textContent=item.detailTitle||item.title;
    if(item.provenance) node.dataset.evidence=item.provenance;
    if(item.terms){
      node.querySelector('.replica-product-nav').textContent=item.detailTitle||item.title;
      if(item.id!=='etc-rx') {
        const quantity=document.createElement('span');
        quantity.className='item-qty';quantity.textContent='数量×1';
        node.querySelector('.replica-fact span').append(quantity);
      }
    }
    if(item.more){
      const more=document.createElement('button');
      more.type='button';more.className='product-more';more.setAttribute('aria-label','更多商品操作');
      more.setAttribute('aria-haspopup','dialog');
      more.onclick=()=>openMore(node,item,more);
      node.querySelector('.replica-route-bar').append(more);
    }
    if(['charger','charging-gun','gun10','music-year'].includes(item.id)){
      const fit=document.createElement('div');
      fit.className='replica-fact product-fit';
      fit.innerHTML='<small>适配车型</small><span>全系车型</span>';
      node.querySelector('details').replaceWith(fit);
      const tag=document.createElement('span');
      tag.className='product-fit-tag';tag.textContent='适配';
      node.querySelector('h1').prepend(tag);
    }
    if (item.originalPrice) {
      const old=document.createElement('s');
      old.textContent='¥'+item.originalPrice;
      node.querySelector('.replica-price small').before(old);
    }
    if (item.id==='gun10') {
      const cable=node.querySelector('.replica-gallery img:last-child');
      const figure=document.createElement('figure');
      figure.className='cable-hero';
      cable.replaceWith(figure);
      figure.append(cable);
    }
    if (item.id==='music-year') {
      const art=node.querySelector('.replica-gallery');
      const figure=document.createElement('figure');
      figure.className='music-hero';
      figure.innerHTML='<ul><li>自定义<br>手机铃声直充</li><li>千万曲库</li><li>多端畅听</li></ul>' +
        '<figcaption>积分最高抵扣90%现金</figcaption>';
      figure.append(art.querySelector('img'));
      art.append(figure);
      node.querySelector('.replica-product-nav').textContent=item.detailTitle;
    }
    if(item.points) node.querySelector('.replica-price small').textContent='最多可使用'+item.points+'积分';
    if(item.sceneTitles) node.querySelectorAll('.replica-gallery img').forEach((img,i)=>{
      const view=document.createElement('figure'), caption=document.createElement('figcaption');
      caption.textContent=item.sceneTitles[i];
      const note=document.createElement('small');
      note.textContent=item.sceneNotes[i];
      caption.append(note);img.replaceWith(view);view.append(caption,img);
    });
    if(!item.fit) node.querySelector('.replica-product-info details')?.remove();
    if(item.id==='mate-x8'){
      const description=node.querySelector('.replica-product-description');
      description.classList.add('product-notices');
      description.dataset.evidence='D19-E194 · 规则摘要';
      description.innerHTML='<article><h2>退换货说明</h2><p>华为折叠屏手机采用柔性屏幕，出厂已贴合保护膜。请勿自行撕除或贴第三方保护膜。如需更换，请前往华为客户服务中心。</p></article>' +
        '<article><h2>限购规则</h2><p>同一产品在不同销售模式下，每位用户仅限购买 1 台。订单识别和判定以活动说明为准。</p></article>';
    }
    if(item.id==='tent') node.querySelector('.replica-product-description p').textContent='当前仅采集到商品卡，详情与规格为本地演示。';
    node.querySelectorAll('[data-spec]').forEach(button=>button.onclick=()=>openSpec(node,item,button));
    node.querySelector('[data-service]').onclick=e=>{if(item.services)return openService(node,item,e.currentTarget);
      node.querySelector('.replica-product-description').scrollIntoView({behavior:bodyMotion()?'smooth':'instant',block:'start'});};
    const gallery=node.querySelector('.replica-gallery');
    setupHorizontal(gallery);
    // Keep the active image across an actual column-width change. Scroll events
    // generated while the previous width is stale must not select the next SKU view.
    let galleryWidth=gallery.clientWidth, current=0;
    gallery.addEventListener('scroll',()=>{
      if(!gallery.clientWidth || gallery.clientWidth!==galleryWidth)return;
      current=Math.max(0,Math.min(images.length-1,Math.round(gallery.scrollLeft/galleryWidth)));
      node.querySelectorAll('.replica-gallery-dots i').forEach((dot,i)=>dot.classList.toggle('active',i===current));
    },{passive:true});
    const resize=new ResizeObserver(()=>{
      if(gallery.clientWidth && gallery.clientWidth!==galleryWidth){
        galleryWidth=gallery.clientWidth;
        gallery.scrollLeft=current*galleryWidth;
      }
    });
    resize.observe(gallery);
    stack.at(-1).dispose=()=>resize.disconnect();
    node.querySelector('.replica-product-body').addEventListener('scroll',event=>node.classList.toggle('route-scrolled',event.target.scrollTop>180),{passive:true});
  }
  const bodyMotion=()=>document.body.dataset.motion!=='reduce';
  function article(card){
    if(card.dataset.articleId===HimaMedia.article.id)return Journeys.open('arrow');
    if(card.dataset.articleId==='notice')return Journeys.open('noticeDetail');
    const excerpt={title:card.querySelector('.feed-body>p').textContent,user:card.querySelector('.feed-author')?.textContent || '',photo:card.querySelector('img').getAttribute('src')};
    return Journeys.open('excerpt',{excerpt});
  }
  function openMore(parent,item,trigger){
    if(spec)return;
    stack.at(-1).focus=trigger;parent.inert=true;
    spec=document.createElement('div');
    spec.className='replica-spec-overlay product-more-overlay';
    spec.dataset.evidence=item.more;
    spec.innerHTML='<div class="replica-spec-scrim"></div><section class="product-menu" role="dialog" aria-modal="true" aria-label="更多商品操作">' +
      '<button><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 11 15 6 M8 13 15 18"/></svg>分享</button>' +
      '<button><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18A10 10 0 1 1 9 21L3 22Z M8 10V14M12 7V17M16 10V14"/></svg>咨询</button></section>';
    screen.append(spec);
    spec.querySelector('.replica-spec-scrim').onclick=clearSpec;
    spec.querySelectorAll('button').forEach(button=>button.onclick=()=>{clearSpec();showToast('本地预览，未发起'+button.textContent);});
    spec.querySelector('button').focus({preventScroll:true});
  }
  function openService(parent,item,trigger){
    if(spec)return;
    stack.at(-1).focus=trigger;parent.inert=true;
    spec=document.createElement('div');spec.className='replica-spec-overlay';
    const merchant=['charger','charging-gun','gun10'].includes(item.id);
    const notes=merchant
      ? ['购买商品即享包邮服务','由中邮智行汽车科技（上海）有限公司提供商品、发货开票及售后服务。']
      : item.id==='mate-x8'
        ? ['由华为终端有限公司提供商品、开票等服务。','自签收次日起 7 日内，可选择无理由退货。商品应完好，配件、包装及赠品应保持齐全。','省份选择可配送地区，单笔订单满 48 元免收运费。','符合条件的退换货申请可享受上门取件服务。']
        : ['激活路径　App → 服务 → ETC 服务 → 立即激活'];
    spec.innerHTML='<div class="replica-spec-scrim"></div><section class="replica-spec product-terms" role="dialog" aria-modal="true" aria-label="服务说明">' +
      '<button class="replica-spec-close" aria-label="关闭服务说明">×</button>' +
      (merchant ? '<div class="product-terms-head"><h2>服务说明</h2><button data-license>资质证照</button></div>' : '<h2>服务说明</h2>') +
      item.services.map((term,i)=>'<p><i aria-hidden="true">✓</i><span>'+term+(notes[i]?'<small>'+notes[i]+'</small>':'')+'</span></p>').join('') +
      '<button class="replica-buy-confirm">确定</button></section>';
    spec.dataset.evidence=item.terms+' · 条目摘要';
    screen.append(spec);
    spec.querySelectorAll('.replica-spec-close,.replica-buy-confirm,.replica-spec-scrim').forEach(b=>b.onclick=clearSpec);
    const license=spec.querySelector('[data-license]');
    if(license)license.onclick=()=>showToast('资质证照页待采集');
    spec.querySelector('button').focus({preventScroll:true});
  }
  function openSpec(parent,item,trigger){
    if(spec)return;stack.at(-1).focus=trigger;parent.inert=true;
    spec=document.createElement('div');spec.className='replica-spec-overlay';spec.innerHTML=`<div class="replica-spec-scrim"></div><section class="replica-spec" role="dialog" aria-modal="true" aria-label="选择商品规格"><button class="replica-spec-close" aria-label="关闭商品规格">×</button><div class="replica-spec-heading"><img src="${item.thumb}" alt="${item.title}"><div><strong>¥${item.price}</strong><p></p></div></div><div class="replica-selected">已选：${item.sku}</div><h2>规格</h2><button class="replica-sku" aria-pressed="true">${item.sku}</button><div class="replica-demo-car">演示车辆 <span>未关联真实车辆</span></div><p class="replica-purchase-note" role="status">交互预览，不会创建订单或扣费</p><button class="replica-buy-confirm">立即购买</button></section>`;
    spec.querySelector('.replica-spec-heading p').textContent=item.title;screen.append(spec);
    spec.querySelector('.replica-spec-close').onclick=clearSpec;spec.querySelector('.replica-spec-scrim').onclick=clearSpec;
    if(item.id==='mate-x8'){
      const sheet=spec.querySelector('.replica-spec');
      spec.dataset.evidence='D19-E198';
      sheet.querySelector('.replica-spec-heading img').src=item.gallery[0];
      sheet.querySelector('.replica-spec-heading p').textContent=item.detailTitle;
      sheet.querySelector('.replica-demo-car').remove();
      sheet.querySelector('h2').remove();
      const variants=document.createElement('div');
      variants.className='sku-variants';
      const options=[['颜色',['紫金锦','雪域白','苍穹黑','丹霞锦','青云锦']],['版本',['12GB+512GB','12GB+256GB','16GB+1TB 典藏版','16GB+512GB 典藏版']]];
      variants.innerHTML=options.map(([name,values])=>'<h2>'+name+'</h2><div>'+values.map(v=>
        '<button type="button" class="replica-sku" aria-pressed="'+item.sku.includes(v)+'">'+v+'</button>').join('')+'</div>').join('');
      sheet.querySelector('.replica-sku').replaceWith(variants);
      variants.onclick=e=>{
        if(e.target.matches('[aria-pressed="false"]'))sheet.querySelector('.replica-purchase-note').textContent='该组合未采集，保留雪域白 12GB+512GB';
      };
    }
    let quantity=1;
    if(window.HimaIntegration || item.id==='mate-x8'){
      const controls=document.createElement('div');
      controls.className='rx-quantity';
      controls.innerHTML='<span>数量</span><div class="rx-stepper"><button aria-label="减少数量">−</button><output>1</output><button aria-label="增加数量">＋</button></div>';
      const [minus,plus]=controls.querySelectorAll('button');
      const limit=['etc-m','etc-rx','ads'].includes(item.id)?1:10;
      const update=()=>{minus.disabled=quantity<=1;plus.disabled=quantity>=limit;controls.querySelector('output').textContent=quantity;};
      minus.onclick=()=>{quantity--;update()};plus.onclick=()=>{quantity++;update()};update();
      spec.querySelector('.replica-purchase-note').before(controls);
      if(window.HimaIntegration) spec.querySelector('.replica-purchase-note').textContent='仅创建本地演示订单，不会扣费';
    }
    spec.querySelector('.replica-buy-confirm').onclick=()=>{
      if(window.HimaIntegration){clearSpec();return HimaReplica.actions.purchase(item,quantity);}
      spec.querySelector('.replica-purchase-note').textContent='已到达购买演示边界，未提交订单';};
    spec.querySelector('.replica-spec-close').focus({preventScroll:true});
    spec.querySelector('.replica-spec').scrollTop=0;
  }
  document.addEventListener('keydown',event=>{if(event.target.closest?.('#mediaGuide,#foldDock')||!stack.length||window.HimaBusiness?.route())return;
    if(document.getElementById('inspect')?.checked)return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();const form=stack.at(-1).node.querySelector('.replica-comment-form:not([hidden])');if(form){form.hidden=true;return;}back();}
    if(event.key==='Tab'){const root=spec||stack.at(-1).node;const elements=[...root.querySelectorAll('button,input,summary,[href]')].filter(e=>!e.disabled&&e.getClientRects().length);if(event.shiftKey&&document.activeElement===elements[0]){event.preventDefault();elements.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===elements.at(-1)){event.preventDefault();elements[0]?.focus();}}
  },true);
  screen.addEventListener('click',event=>{if(stack.length)return;
    if(state.main==='discover' && event.target.closest('.d19-open')) return Journeys.open('storage');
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
