// D19-E909/918/926 are three observed stops. Unobserved cards never open a substitute SKU.
(() => {
  const categories = ['双12','今日上新','M7专属','V8专属','Z7T专属','新车必备','软件服务','充电补能','车内舒适','数码智能','户外出行','影音娱乐','生活周边'];
  const keys = {0:'default',6:'software',7:'energy'};
  const states = {
    default:{title:'限时直降',source:'D19-E909 / D19-E910',items:[
      ['gun10'],
      ['rearview','流媒体后视镜 适配R7 2024/2025/2026款','1980','2580'],
      ['seat','鸿蒙智行儿童安全座椅','2999','3288'],
      ['tray','移动多功能小桌板 适配全系（除M9/S800/V800…','428','458'],
      ['vacuum','便携车载吸尘器','428','458'],
      ['pillow','麂皮绒头枕 适配V800/V680','898','998'],
    ]},
    software:{title:'软件服务',source:'D19-E911 / D19-E918 / D19-E925',items:[
      ['etc-rx',null,null,null,'隐藏式内置ETC V8/RX/R7/V800/V680/G9/V9/Z…','etc-rx'],
      ['etc-m',null,null,null,null,'etc-m'],
      ['karaoke','无麦K歌 适配V8/RX/R7/V800/V680/G9/V9/Z7/Z…','499'],
      ['karaoke-m','无麦K歌 适配M9/M8/M7/M6','499'],
      ['music-year'],['ktv','雷石KTV会员','199'],
    ]},
    energy:{title:'充电补能',source:'D19-E926 / D19-E930 / D19-E936',items:[
      ['charger'],['charging-gun'],['gun10'],
      ['socket','放电枪（插排款V2L）适配全系','650'],
      ['adapter','V2L转接头 适配M7 2026款/M8/M9系列','168'],
      ['adapter-ring','供电生态转接环套件 适配RX/R7 27款/Z7/Z7T/M9…','198'],
    ]},
  };
  function card([key, title, price, previous, label, photo]) {
    const item=title ? {title,thumb:d19('shop-'+key),price,originalPrice:previous} : HimaMedia.byId(key);
    return '<button type="button" class="product" data-product-id="'+ (title ? 'observed-'+key : key) +'" '+
      (title ? 'data-go="stop"' : 'data-view-product')+'><img src="'+(photo ? d19('shop-'+photo) : item.thumb)+'" alt="">' +
      '<p>'+(label||item.title)+'</p><span>¥'+item.price+
      (item.originalPrice ? '<s>¥'+item.originalPrice+'</s>' : '')+'</span></button>';
  }
  const current = d=>states[d.shelf||'default'];
  function render(d) {
    const spec=current(d);
    // In E911/E918/E925 the indicator is one row ahead of the software heading.
    // Preserve that detail in the 392 original. Target windows align the two.
    const active = d.shelf==='software' ? (screen.hasAttribute('data-adaptive-viewport') ? 6 : 5) :
      d.shelf==='energy' ? 7 : 0;
    return '<div class="category-body"><nav aria-label="商品分类">' +
      categories.map((name,index)=>'<button type="button" '+
        (keys[index] ? 'data-shelf="'+keys[index]+'"' : 'data-go="stop"')+
        (index===active?' aria-current="true" class="active"':'')+'>'+name+'</button>').join('')+
      '</nav><div class="category-results" data-media-mapped="true"><h2>'+spec.title+
      '<button data-go="stop">更多 '+svg('chevron')+'</button></h2><div class="products">'+
      spec.items.map(card).join('')+'</div></div></div>';
  }
  function mount(node,d,draw) {
    node.classList.add('category-page');
    // index.html intentionally has no adaptive engine. Its one fixed 392px stop always has a single column.
    const cards=window.HimaLayout?.limits.cards;
    node.style.setProperty('--shelf-max',cards ? cards.shelfMax : 1);
    node.style.setProperty('--shelf-gap',cards ? cards.shelfGap+'px' : '0px');
    node.style.setProperty('--shelf-min',cards ? cards.shelf+'px' : '100%');
    node.dataset.currentCategories='true';
    const bar=node.querySelector('.replica-route-bar');
    if (!bar.classList.contains('category-title')) {
      bar.classList.add('category-title');
      bar.querySelector('[data-route-back]').dataset.back='';
      bar.insertAdjacentHTML('beforeend',tool('search','搜索'));
      if (!window.HimaBench) bar.lastElementChild.onclick=()=>HimaRoutes.openSearch();
    }
    const menu=node.querySelector('.category-body nav');
    for (const button of menu.querySelectorAll('[data-shelf]')) button.onclick=()=>{
      const y=menu.scrollTop;
      d.shelf=button.dataset.shelf;
      draw();
      const next=node.querySelector('.category-body nav');
      next.scrollTop=y;
      next.querySelector('[data-shelf="'+d.shelf+'"]').focus({preventScroll:true});
    };
    for (const button of node.querySelectorAll('[data-view-product]')) button.onclick=()=>{
      HimaRoutes.product(HimaMedia.byId(button.dataset.productId));
    };
  }
  function indicator(node, raw=true) {
    const menu=node.querySelector('.category-body nav');
    const software=menu?.querySelector('[data-shelf=software]');
    if (!software || ![software,software.previousElementSibling].includes(menu.querySelector('.active'))) return;
    for(const b of [software,software.previousElementSibling]) {
      const active=(b===software)!==raw;
      b.classList.toggle('active',active);
      if (active) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    }
  }
  window.HimaShopCatalog = {render,mount,indicator,evidence:d=>current(d).source};
})();
