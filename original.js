// Layout and copy from DET-01 and r07. Only illustrations and media come from image crops.
window.HimaOriginal = (() => {
  const src = (name) => String(name).startsWith('storage-') ? d19(name) : './assets/original/' + name + '.webp';
  const image = (name, alt = '', pixels) => '<img src="' + src(name) + '" alt="' + alt + '"' +
    (pixels?' width="'+pixels[0]+'" height="'+pixels[1]+'"':'')+' draggable="false">';
  // r07 E1745 and E2477. Only the diagrams are bitmap data. Keep captions
  // and headings as real text so they can reflow in a short or dark window.
  const diagram=(key,alt)=>'<img class="o-diagram" src="./assets/journeys/'+key+'.jpg" '+
    'width="1076" height="514" alt="'+alt+'" draggable="false">';
  const otaCaption='<small class="o-caption">*图片仅供参考，具体以实际车辆显示为准<br>*此次支持车型：智界V9全系，R7/S7辅助驾驶高阶版车型</small>';
  const button = (go, content, cls = '') =>
    '<button class="' + cls + '" data-go="' + go + '">' + content + '</button>';
  const share =
    '<button aria-label="分享" data-go="stop"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="17" cy="4" r="2.5"/><circle cx="4" cy="20" r="2.5"/><circle cx="22" cy="20" r="2.5"/><path d="m6 18 9-12M7 20h12"/></svg></button>';
  const escape = (t) => {
    const el = document.createElement('span');
    el.textContent = t;
    return el.innerHTML;
  };
  const badge = (label) => '<i class="o-badge" data-label="' + label + '">' + label + '</i>';
  const author = (name, icon, tag = '官方', on = true) =>
    '<div class="o-author">' +
    image(icon) +
    name +
    badge(tag) +
    '<button data-follow aria-pressed="' +
    on +
    '">' +
    (on ? '已关注' : '关注') +
    '</button></div>';
  const community =
    '四季行路，记录我和智界R7这一年\n每天80公里的通勤路，从家车位到公司车位，全程交给乾崑智驾，早高峰的疲惫、下雨天的慌乱，都被稳稳接住。\n一次路口盲区窜出的闯红灯电瓶车，AEB一脚刹停的瞬间，我真切懂了什么叫“安心”。\n这一年，我们也跑遍了川西的四季：\n春看松坪沟的新绿，夏等理小路的日照金山，秋吸朴雅的负氧离子，冬踩甘海子的皑皑白雪。\n山路、隧道、雨雾雪夜，它都能从容驾驶；K歌、按摩、语音控制，旅途永远有松弛感。\n从ADS 3.3到5.0，它在成长，我们的故事也在继续。\n下一年，还要去更远的地方，看更美的风景✨';
  const sampleComments = [
    ['hid74612532', '', '收点积分购买充电桩', '23:10', '广东', 0],
    ['ccnk', '', '收 etc', '22:22', '广东', 1],
    ['熊熊宝宝巴士', 'Z7T', '买的高阶智驾包为什么没积分', '18:42', '云南', 2],
    ['依韵', 'R7', '收天麦K哥', '15:42', '广东', 0],
    ['小夏', 'M9', '还没付款积分没了', '15:22', '山东', 4],
  ];
  // D19-E216..218 show two threads. Keep the counts from that capture,
  // and expose only the replies present in the reference.
  function storageComments() {
    const nested = (photo,name,tag,text,time) =>
      '<div class="o-thread">' + (photo?image('storage-'+photo):'<i aria-hidden="true"></i>') +
      '<div><div>'+name+' '+badge(tag)+'</div><p>'+text+'</p><small>'+time+'</small></div></div>';
    const top = (photo,name,likes,copy,content,time,replies,total) =>
      '<div class="o-reply">'+image('storage-'+photo)+'<div><div class="o-by">'+name+badge('M7')+
      '<button data-like aria-label="点赞评论" aria-pressed="false">'+svg('thumb')+'<span>'+likes+'</span></button></div>'+
      '<p>'+copy+'</p>'+content+'<small>'+time+'</small>'+replies+
      button('stop','查看全部'+total+'条回复','o-all-replies')+'</div></div>';
    return '<section class="o-comments"><h2>评论（261）</h2>' +
      top('ml','ML',7,'直接买高性能固态u盘 300来块钱','','19分钟前　江苏',
        nested('reply','刘体育','M7','回复 <em>ML</em>：谢谢你了！固态u盘品牌是什么？内存是多少的？','20分钟前　江苏'),19) +
      top('rex','Rex',5,'10多年前电脑拆下来的机械硬盘，嘎嘎好用。',image('storage-drive','U盘数据管理'),'昨天 16:01　云南',
        nested(null,'车友','M8','确定能用U盘吗？','2小时前　广东')+
        nested('rex','Rex','M7','回复 <em>ProundofChina</em>：如何利用闲置的机械硬盘或者固态硬盘（条件允许就固态吧…','8小时前　云南'),27)+
      '</section>';
  }
  function comments(key) {
    if (key === 'storage') return storageComments();
    let rows = '';
    if (key === 'noticeDetail')
      rows = sampleComments
        .map(
          ([name, car, copy, at, region, pic], i) =>
            '<div class="o-reply">' +
            image('user' + pic) +
            '<div><div class="o-by">' +
            name +
            (car ? badge(car) : '') +
            '<button data-like aria-label="点赞评论" aria-pressed="false">' +
            svg('thumb') +
            '<span>' +
            (i > 2 ? '1' : '赞') +
            '</span></button></div><p>' +
            copy +
            '</p><small>昨天 ' +
            at +
            '　' +
            region +
            '</small></div></div>',
        )
        .join('');
    else if (key === 'post') rows = '<div class="o-empty">' + image('empty') + '没有评论</div>';
    else rows = '<div class="o-unavailable">当前样本未收录评论正文</div>';
    return '<section class="o-comments"><h2>评论</h2>' + rows + '</section>';
  }
  const articles = {
    storage: {
      ref:'D19-E214', hero:'storage-cover',
      title:'行车记录仪录像总被覆盖？存储空间现在可以自己分配了',
      summary:'国庆OTA上线的这个功能，可能你还没用上',
      by:['官方产品经理','storage-author'], counts:[102,214,261],
      body:()=>'<div class="o-copy">'+
        '<p>之前不少车友反馈：<strong>行车记录仪视频没几天就被覆盖，想看视频时却找不到了。</strong></p>'+
        '<p>这个问题在国庆OTA中已经有了解决办法。具备哨兵模式功能的问界、享界、尚界、尊界全系车型及智界V9，现在都支持<strong>自定义哨兵存储空间</strong>，可以在总存储容量的4%～42%之间自由滑动分配，<strong>剩下的空间留给行车记录仪。</strong></p>'+
        '<p>💡<strong>设置路径：</strong> 行车记录仪&gt;设置&gt;哨兵录像&gt;哨兵储存空间上限</p>'+
        '<p>按你的用车习惯，可以这样调：</p>'+
        '<p><strong>1️⃣ 通勤多、常跑长途：把滑块往左拉</strong><br>哨兵空间调小，给行车记录仪留出更多容量，长途路上的画面能保存得更完整。</p>'+
        image('storage-setting','哨兵储存空间上限 · 向左调小')+
        '<p><strong>2️⃣ 常停商超地库、路边长停：把滑块往右拉</strong><br>哨兵空间调大，停车期间的录像能保留更久，不容易被新视频覆盖。</p>'+
        '<div class="o-storage-figure">'+image('storage-alternate','哨兵储存空间上限 · 向右调大')+image('storage-controls')+'</div>'+
        '<small>备注：<br>1. 具体可用绝对容量随所插存储卡/U盘规格不同而有所差异。<br>2. 调整存储空间比例时，建议提前备份重要视频，避免因分区重新分配导致旧记录被覆盖。<br>3. 本文配图为车机界面功能示意，具体设置路径及界面显示请以实车版本为准。<br>4. 图中部分内容含AI辅助生成。</small>'+
        '<h3>欢迎在评论区晒出你的“分配比例”！</h3>'+image('storage-feedback','感谢车友们的宝贵反馈')+
        button('stop','【延伸阅读】OTA之后，行车记录仪变清晰了','o-read-more')+
        '<div><span class="o-tag">#我的存储空间我做主</span></div><small class="o-time">12/16 17:01　广东　3.9w 次浏览</small></div>',
    },
    arrow: {
      ref: 0,
      hero: 'arrow',
      title: 'App功能介绍第23期：动态箭头寻车',
      summary: 'App新增动态箭头寻车功能，手机靠近车辆1km自动触发，快来体验>>',
      by: ['官方产品经理', 'author'],
      counts: [21, 10, 28],
      body: () =>
        '<div class="o-copy"><p>在大型停车场或陌生路段，找车最怕方向认不清。鸿蒙智行App新增<strong>动态箭头寻车</strong>功能，用箭头实时指路，帮你更快找到爱车。</p><p><strong>功能说明：</strong>车辆处于P档，手机位置权限开启，距离车辆小于1km时即可自动触发，跟着箭头指引就能快捷找车。</p><img src="./assets/device-20261102/article-body.png" alt="车辆位置入口"></div>',
    },
    noticeDetail: {
      ref: 1723,
      hero: 1723,
      title: '2026年积分到期提醒',
      by: ['官方资讯', 'news'],
      counts: [251, 115, 747],
      body: () =>
        button('points', image('notice', '2026年积分到期提醒，去查看我的积分'), 'o-poster') +
        '<div class="o-shopping">' +
        image('shopping', '积分购物与积分充电步骤') +
        '<button aria-label="去购物" data-shop></button></div>',
    },
    post: {
      ref: 1759,
      by: ['杰妮', 'r7', 'R7', false],
      body: () =>
        '<p class="o-post">' +
        community +
        '</p><div class="o-media-gap" role="img" aria-label="原图中未显示的帖子媒体"></div>' +
        button('topic', '#我和智界三周年的故事', 'o-topic') +
        '<p class="o-time">刚刚　四川　0 次浏览</p>',
    },
    ota: {
      ref: 1744,
      hero: 1744,
      title: '【常用常新】鸿蒙智行OTA 智界全系旗舰功能说明（2026年9月）',
      summary: '涉及车型：智界全系（V9/R7/S7）',
      by: ['OTA资讯特派员', 'ota', '官方', false],
      counts: [151, 147, 2545],
      body: () =>
        '<div class="o-ota-gap"></div><span class="o-topic">#OTA常用常新体验报告</span><p class="o-time">09/25 09:00　广东　12.8w 次浏览</p>' +
        '<p class="o-passage">在全览页面点击已添加的途经点，或在详情页打开途经点编辑页面，均可跳转至沿途搜页面进行二次编辑与修改，途经点调整更灵活，路线规划更高效</p>' +
        diagram('ota-waypoints','导航路线中的途经点与沿途搜入口') + otaCaption +
        '<h3>● 新增同园区导航至充电车位功能</h3><p>在园区内选择充电车位并支持导航</p>' +
        diagram('ota-parking','园区内的充电车位与车道导航') + otaCaption +
        '<h3>● 新增中控转向灯激活影像支持大小设置</h3>' +
        '<p>点击转向灯浮窗左下角按钮即可放大或缩小视图，提供一档、二档、三档尺寸调节，其中二档、三档分别为一档的1.2倍与1.4倍，满足不同…</p>',
    },
    guideArticle: {
      ref: 2476,
      hero: 2476,
      title: '鸿蒙智行智能充电服务（2026年11月28日更新）',
      summary: 'App所有站点均可使用积分充电，积分可全额抵扣充电费。',
      by: ['官方充电小顾问', 'charge'],
      counts: [6175, 6523, 5605],
      body: () =>
        button('stationMap', '查询附近充电站', 'o-query') +
        '<div class="o-charge-gap"></div>' +
        diagram('charging-coverage','充电服务覆盖示意，展示高速充电站、超充站和核心商圈') +
        '<h3>1. 使用华为家充桩，App预约充电</h3><p>在家充电可使用华为家充桩，App预约谷电充电，稳定慢充养护电池。</p>' +
        button('home', '立即使用华为家充桩', 'o-query') +
        '<h3>2. 开通信用支付，充电免预充值</h3><p>App所有充电站均可使用积分充电，将积分信用设置为首位，即可<strong>全额抵扣充电费</strong>。</p>' +
        '<p class="o-inline-tip">在支持“即插即充”的站点插枪即充电，无需掏手机。</p>' +
        button('paymentSetup', '开通信用支付', 'o-query') +
        '<small class="o-caption">*设置方法：App&gt;服务&gt;我的充电&gt;支付设置<br>*部分充电桩需点击桩屏幕上“即插即充”或“VIN充电”按钮启动。</small>' +
        '<h3>3. 提前绑定车牌，停车费自动减免</h3><p>充电结束后，如当前充电站点支持停车费减免，车辆离场自动减免停车费…</p>',
    },
    excerpt: {
      ref: 0,
      body: (d) =>
        '<p class="o-post">' + escape(d.excerpt.title) + '</p><img alt="原卡片配图" src="' + d.excerpt.photo + '">',
    },
  };
  function reader(key, d) {
    const { hero, title, summary, by, body, counts = [] } = articles[key];
    const actions = ['like', 'save', 'comments']
      .map(
        (type, i) =>
          '<button data-' +
          type +
          ' aria-label="' +
          ['点赞', '收藏', '查看评论'][i] +
          '" ' +
          (i === 2 ? '' : 'aria-pressed="false"') +
          '>' +
          svg(['thumb', 'star', 'comment'][i]) +
          '<span>' +
          (counts[i] || ['赞', '收藏', '评论'][i]) +
          '</span></button>',
      )
      .join('');
    const feature=key==='ota'||key==='guideArticle';
    const heading=feature ? title.replace(/（\d{4}年[^）]+）$/, '<span class="o-issue-date">$&</span>') : title;
    return (
      '<div class="o-reader">' + (feature?'<div class="o-intro">':'') +
      (hero ? '<div class="o-cover">' + image(hero, title) + '</div>' : '') +
      '<section class="o-paper">' +
      (heading ? '<h1>' + heading + '</h1>' : '') +
      (summary ? '<div class="o-deck">' + summary + '</div>' : '') +
      (by ? author(...by) : '<div class="o-author">' + escape(d.excerpt.user) + '</div>') +
      (feature?'</section></div><section class="o-paper o-prose">':'') +
      body(d) +
      (['storage','noticeDetail'].includes(key) ? '</section>' + comments(key) : comments(key) + '</section>') +
      '</div><footer class="o-footer"><div class="replica-article-actions"><button class="replica-write">写评论...</button>' +
      actions +
      '</div></footer>'
    );
  }
  // One scrollport for both columns. Stick the shorter column only after
  // its last item has become reachable. Use measured heights, including
  // wrapped captions, so a large font never traps a button below the fold.
  function preserveReading(node,sc,side,prose) {
    const sync=()=>{
      const next=side.offsetHeight+'px';
      if(next!==side.style.getPropertyValue('--reading-height'))
        side.style.setProperty('--reading-height',next);
    };
    if(side){
      const watch=new ResizeObserver(()=>node.isConnected ? sync() : watch.disconnect());
      watch.observe(side);
      sync();
    }
    // A wide viewport can clamp the scroll range to zero. Don't replace
    // the last real reading location until the user scrolls somewhere else.
    let savedTop=0,placedTop,atEnd=false,anchor,origin;
    const extent=()=>[sc.clientWidth,sc.clientHeight,sc.scrollHeight].join(',');
    const fromHeader=el=>{
      const viewport=sc.getBoundingClientRect(), scale=viewport.height/sc.clientHeight;
      return (el.getBoundingClientRect().top-viewport.top)/scale-node.querySelector('header').offsetHeight;
    };
    node.saveReaderPosition=()=>{
      if(!sc.clientWidth || !sc.clientHeight || Math.abs(sc.scrollTop-placedTop)<1)return;
      savedTop=sc.scrollTop;
      origin=extent();
      const room=sc.scrollHeight-sc.clientHeight;
      atEnd=room>4 && savedTop>0 && room-savedTop<=2;
      anchor=null;
      // The intro moves from above the text to its left. Preserve the first
      // visible paragraph, button or diagram relative to the title bar.
      if(prose && !atEnd && savedTop>1 && fromHeader(prose)<16){
        const el=[...prose.children].find(child=>child.offsetHeight && fromHeader(child)+child.offsetHeight>0);
        if(el){
          const dy=fromHeader(el);
          anchor={el,offset:Math.max(0,dy),fraction:Math.min(0,dy)/el.offsetHeight};
        }
      }
    };
    node.restoreReadingPosition=()=>{
      // An inset header adds its own top padding. Resolve it before
      // measuring the new paragraph, not after restoring the old offset.
      node.syncReaderHeader?.();
      if(side)sync();
      const coverOnly=prose && node.hasAttribute('data-reader-inset') && !anchor;
      const desired=anchor?.el.offsetHeight ?
        sc.scrollTop+fromHeader(anchor.el)-anchor.offset-anchor.el.offsetHeight*anchor.fraction :
        (coverOnly?0:savedTop);
      // Undo fractional line-height rounding on a trip to the same window.
      sc.scrollTop=atEnd ? sc.scrollHeight : origin===extent() ? savedTop : desired;
      placedTop=sc.scrollTop;
      sc.onscroll?.();
    };
  }
  function mountReader(node, sc) {
    sc.classList.add('replica-article-scroll');
    const cover = sc.querySelector('.o-cover');
    const update = () =>
      node.classList.toggle(
        'o-overlay',
        !node.hasAttribute('data-reader-inset') && !!cover && sc.scrollTop < cover.offsetHeight - node.querySelector('header').offsetHeight - 12,
      );
    sc.onscroll = update;
    const compactIntro=()=>getComputedStyle(sc).getPropertyValue('--compact-intro').trim()==='1';
    if(node.dataset.composition==='featureReader'||node.dataset.journey==='arrow'){
      if(node.dataset.composition==='featureReader')
        preserveReading(node,sc,sc.querySelector('.o-intro'),sc.querySelector('.o-prose'));
      // A separate toolbar already labels the two-column reading surface.
      // Return to the transparent header for the full-width cover.
      node.syncReaderHeader=()=>{
        node.toggleAttribute('data-reader-inset',compactIntro() || getComputedStyle(cover.closest('.o-reader')).display==='grid');
        update();
      };
      const watch=new ResizeObserver(()=>node.isConnected ? node.syncReaderHeader() : watch.disconnect());
      watch.observe(sc);
      node.syncReaderHeader();
    }
    update();
    node.querySelectorAll('[data-like],[data-save],[data-follow]').forEach(
      (b) =>
        (b.onclick = () => {
          const next = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', String(next));
          const count = b.querySelector('span');
          if (!count) b.textContent = next ? '已关注' : '关注';
          else {
            count.dataset.base ??= count.textContent;
            count.textContent = next ? String((Number(count.dataset.base) || 0) + 1) : count.dataset.base;
          }
        }),
    );
    const tracked = ['storage','noticeDetail'].includes(node.dataset.journey);
    const markComments = on => {
      if (!tracked || node.hidden || !node.isConnected || Boolean(node.dataset.comments)===on) return;
      if (on) node.dataset.comments='true';
      else delete node.dataset.comments;
      if (window.HimaBench?.ready && !window.HimaFold?.preparing && !HimaBench.snapshot()?.locked)
        HimaBench.explain(node,BenchHost.layout(),BenchHost.cfg,BenchHost.registry());
    };
    if (tracked) {
      const comments = sc.querySelector('.o-comments');
      comments.setAttribute('aria-label','文章评论');
      comments.tabIndex = -1;
      const split = () => node.hasAttribute('data-split-reader');
      const header = node.querySelector('header');
      const top = (el,view) => {
        const r = view.getBoundingClientRect();
        return r.width ? (el.getBoundingClientRect().top-r.top)*view.clientWidth/r.width : 0;
      };
      let lastArticle, lastReplies, timer, placedReplies;
      // A tall pane may display every reply and clamp scrollTop to zero.
      // Remember the line the reader chose until they scroll this pane again.
      const replyView=()=>split()?comments:sc;
      const replySelector='.o-comments h2,.o-reply>div>*,.o-comments>[data-local-comment]';
      // Use a visible paragraph or reply, not an old scroll percentage. The
      // two panels have quite different lengths when the phone unfolds.
      function save(view,selector,inset) {
        const item = [...sc.querySelectorAll(selector)].find(el => {
          const y=top(el,view);
          // Half a pixel of a clipped heading must not become the reading
          // anchor. Its bottom margin differs between list and split mode.
          return el.offsetWidth && y+el.offsetHeight>inset+2 && y<view.clientHeight;
        });
        if (item) return {item,offset:top(item,view)-inset};
      }
      node.saveReaderPosition = () => {
        if (!sc.clientWidth) return;
        if (split() || !node.dataset.comments)
          lastArticle = sc.scrollTop < 1 ? null : save(sc,'.o-cover,.o-paper h1,.o-copy > *, .o-paper > p',header.offsetHeight);
        if (split() || node.dataset.comments) {
          const view=replyView();
          if(placedReplies?.view===view && Math.abs(view.scrollTop-placedReplies.top)<1 && lastReplies?.item.isConnected)return;
          lastReplies=save(view,replySelector,split()?0:header.offsetHeight);
        }
      };
      function restore(view,position,inset) {
        if (position?.item.isConnected)
          // WebKit floors fractional scroll writes. Round the target so a
          // sequence of detents cannot walk up the comments one px at a time.
          view.scrollTop = Math.round(view.scrollTop+top(position.item,view)-position.offset-inset);
      }
      node.setReaderSplit = (on,resize=false) => {
        const inset = on || compactIntro() || sc.clientWidth > (cover?.offsetWidth || sc.clientWidth) + 1;
        if (split()===on && !resize && node.hasAttribute('data-reader-inset')===inset) return;
        node.toggleAttribute('data-reader-inset',inset);
        clearTimeout(timer);
        node.toggleAttribute('data-split-reader',on);
        comments.tabIndex = on ? 0 : -1;
        if (on || !node.dataset.comments) {
          if (lastArticle) restore(sc,lastArticle,header.offsetHeight);
          else sc.scrollTop=0;
        }
        if (on) restore(comments,lastReplies,0);
        else if (node.dataset.comments) {
          if (lastReplies) restore(sc,lastReplies,header.offsetHeight);
          else sc.scrollTop += top(comments,sc)-header.offsetHeight;
        }
        const view=replyView();
        placedReplies=(on || node.dataset.comments)?{view,top:view.scrollTop}:null;
        update();
      };
      // E1726 begins on the first reply. Store that logical position,
      // not the fractional pixel left after scrolling the opening width.
      node.openFirstReply = () => {
        const item=comments.querySelector('.o-reply');
        if(!item)return;
        const view=replyView();
        lastReplies={item,offset:0};
        restore(view,lastReplies,split()?0:header.offsetHeight);
        placedReplies={view,top:view.scrollTop};
        update();
      };
      // This saved state is the first nested discussion in D19-E217.
      // Tapping the footer still starts at the comment heading.
      node.openCapturedDiscussion = () => {
        if (!node.isConnected || node.hidden) return;
        markComments(true);
        const reply=comments.querySelector('.o-reply > div > small');
        if (!reply) return;
        const view=split()?comments:sc;
        view.scrollTop+=top(reply,view)-(split()?12:header.offsetHeight+2);
        // In an extra-tall window the panel can fit every reply. Keep
        // the requested line even when the browser clamps the offset.
        lastReplies={item:reply,offset:split()?12:2};
        placedReplies={view,top:view.scrollTop};
        update();
      };
      const choose = e => {
        if (split()) markComments(comments.contains(e.target));
      };
      node.resetReplyAnchor=()=>{placedReplies=null;lastReplies=null;};
      node.foldReplyPosition=()=>{
        if(!split())return;
        if(!lastReplies || placedReplies?.view!==comments || Math.abs(placedReplies.top-comments.scrollTop)>=1)
          node.saveReaderPosition();
        if(lastReplies?.item.isConnected)return {...lastReplies,view:comments};
      };
      for(const event of ['pointerdown','focusin','wheel'])
        sc.addEventListener(event,choose,{passive:true});
      sc.addEventListener('scroll',()=>{
        clearTimeout(timer);
        timer=setTimeout(()=>{
          if(split() || node.hidden || !node.isConnected || !sc.clientHeight || window.HimaFold?.preparing) return;
          const r=sc.getBoundingClientRect(), heading=sc.querySelector('.o-comments').getBoundingClientRect();
          markComments(sc.scrollTop>1 && heading.top<=r.y+r.height*.55);
        },160);
      },{passive:true});
    }
    // Restoring a deep link has no preceding article scroll. User taps
    // retain the normal transition and reduced-motion behavior.
    node.openComments = (instant=false) => {
      node.resetReplyAnchor?.();
      markComments(true);
      if(instant && node.dataset.journey==='noticeDetail')return node.openFirstReply();
      if (node.hasAttribute('data-split-reader')) {
        const replies = sc.querySelector('.o-comments');
        replies.scrollTop=0;
        replies.focus({preventScroll:true});
        return;
      }
      const section = (node.dataset.journey!=='storage' && sc.querySelector('.o-reply')) || sc.querySelector('.o-comments');
      const y = section.getBoundingClientRect().top - sc.getBoundingClientRect().top;
      sc.scrollBy({
        top:
          (y * sc.clientWidth) / sc.getBoundingClientRect().width -
          (cover ? node.querySelector('header').offsetHeight : 0),
        behavior:
          instant || document.body.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches
            ? 'instant'
            : 'smooth',
      });
    };
    node.querySelector('[data-comments]').onclick = () => node.openComments();
    node.querySelector('.replica-write').onclick = () => {
      let form = node.querySelector('.replica-comment-form');
      if (!form) {
        form = document.createElement('form');
        form.className = 'replica-comment-form';
        form.innerHTML =
          '<label>本页评论草稿<textarea aria-label="评论草稿" maxlength="300" placeholder="写下你的想法…"></textarea></label><button type="submit">保留草稿</button><button type="button">取消</button><p>仅本页演示，不会发布</p>';
        node.append(form);
        if(window.HimaIntegration){
          const send=document.createElement("button");send.type="button";send.dataset.send="";send.textContent="发送到本地";send.onclick=()=>HimaReplica.actions.publishComment(node.dataset.journey,form.querySelector("textarea"));form.append(send);
        }
        form.onsubmit = (e) => {
          e.preventDefault();
          form.hidden = true;
          node.querySelector('.replica-write').textContent = form.querySelector('textarea').value.trim()
            ? '草稿已保留'
            : '写评论...';
        };
        form.querySelector('[type=button]').onclick = () => (form.hidden = true);
      }
      form.hidden = false;
      form.querySelector('textarea').focus({ preventScroll: true });
    };
  }
  function announcements() {
    return (
      '<div class="o-reader"><div class="o-cover">' +
      image('1721', '官方公告') +
      '</div><div class="o-paper"><div class="o-topic-lead"><h1>官方公告</h1><p>鸿蒙智行最新公告，随时关注</p><span>共560篇内容</span></div><div class="o-bulletins">' +
      [
        ['2026年积分到期提醒', '官方资讯', '15.5w浏览'],
        ['【防诈骗指南第6期】我的车被“召回”了？', '安全小管家', '9.6w浏览'],
        ['关于警惕冒用智界汽车名义实施“虚假召回”的提醒', '官方资讯', '392浏览'],
      ]
        .map(([title, name, n], i) =>
          button(
            i ? 'stop' : 'noticeDetail',
            image('thumb' + (i ? i + 1 : '')) +
              '<div>' +
              title +
              '<small>' +
              (i === 1 ? '' : image('news')) +
              name +
              '<span>' +
              n +
              '</span></small></div>',
            'o-news',
          ),
        )
        .join('') +
      '</div></div></div>'
    );
  }
  const vehicles = [
    [1900, '享界', 'V8', '享界 V8 家庭智慧旗舰MPV，31.98万起，享至高价值9.3万元权益'],
    [1968, '问界', 'M7', '问界 新M7 幸福旗舰，即刻预订享购车权益'],
    [1970, '问界', 'M8', '问界 新M8 家庭智慧旗舰SUV，即刻下定享多重购车权益'],
    [142, '问界', 'M9', '问界 M9 领世而上，47.98万起，享至高12.5万元权益'],
  ];
  const selection = (list, selected) =>
    list
      .map(
        ([label, index]) =>
          '<button data-go="' +
          (index == null ? 'stop' : 'show:' + index) +
          '" aria-pressed="' +
          (label === selected) +
          '">' +
          label +
          '</button>',
      )
      .join('');
  function showroom(d, legacy) {
    const idx = legacy ? 3 : d.show;
    const [ref, brand, model, alt] = vehicles[idx];
    const brands = legacy
      ? [['问界', 3], ['尊界'], ['享界', 0], ['智界'], ['尚界']]
      : [['享界', 0], ['尚界'], ['智界'], ['尊界'], ['问界', 1]];
    const models = !idx
      ? [['V8', 0], ['G9'], ['S9'], ['S9T']]
      : legacy
        ? [['M9', 3], ['M6'], ['M7', 1], ['M8', 2], ['新M5']]
        : [['M7', 1], ['M8', 2], ['M9', 3], ['M6'], ['M5']];
    const order = idx === 2 ? 'edition' : 'stop';
    const actions = button('drive', '预约试驾') + button(order, idx === 1 ? '立即预订' : '立即定购');
    const hero =
      '<section class="o-hero" style="--sky:url(' +
      src('sky-' + ref) +
      ');--base:url(' +
      src('base-' + ref) +
      ')"><div class="o-sky"><div class="o-brands">' +
      selection(brands, brand) +
      (legacy ? share : '') +
      '</div><div class="o-models">' +
      selection(models, model) +
      '</div></div><div class="o-car">' +
      image('car-' + ref, alt) +
      '<button aria-label="' +
      (idx === 1 ? '新车抢鲜看' : '产品详情') +
      '" data-go="' +
      (idx === 2 ? 'm8Detail' : 'stop') +
      '"></button></div><div class="o-base"><div class="o-ctas">' +
      actions +
      '</div>' +
      (idx === 1
        ? ''
        : '<button class="o-more" aria-label="查看购车权益"><svg viewBox="0 0 28 22" stroke="currentColor" stroke-width="1.5" fill="none"><path d="m4 5 10 6 10-6M4 11l10 6 10-6"/></svg></button>') +
      '</div></section>';
    // Store the real pixel ratio with the asset. The inert pane can be
    // scrolled to the end before this new image has decoded.
    const info =
      idx === 0
        ? image('v8-benefits', '享界 V8 购车权益', [1076,1530]) + image('v8-editions', '享界 V8 车型版本', [1076,1462])
        : idx === 3
          ? image('m9-benefits', '问界 M9 购车权益', [1076,1999])
          : idx === 2
            ? image('m8-benefits', '问界 新M8 车主权益', [1176,1955])
            : '';
    const tools = [
      ['车型配置表', '查看详情', 'series'],
      ['金融试算器', '金融方案随心算', 'finance'],
      ['购车攻略', '一文看懂全流程', 'guide'],
      ['置换服务', '轻松置换无忧购', 'stop'],
    ];
    const detail =
      '<section class="o-details">' +
      info +
      (info ? '<div class="o-links">' : '') +
      (idx === 0
        ? '<h3>享界购车指南</h3><div class="o-guides">' +
          button('guide', image('guide1', '', [520,220]) + '享界购车权益、置换权益、基础通用权益') +
          button('guide', image('guide2', '', [520,220]) + '最新全国新能源汽车补贴政策汇总') +
          '</div>'
        : '') +
      '<div class="o-tools">' +
      tools
        .map(([title, note, go], i) =>
          button(
            go,
            '<i>' + ['▤', '％', '☷', '⇄'][i] + '</i><span>' + title + '<small>' + note + '</small></span>',
          ),
        )
        .join('') +
      '</div><h3>门店</h3>' +
      button('stores', image('store', '华为门店', [1076,507])) +
      (info ? '</div>' : '') +
      '</section>';
    return (
      '<div class="o-show">' +
      hero +
      detail +
      '</div><footer class="o-docked"><span>' +
      brand +
      ' ' +
      model +
      '</span>' +
      actions +
      '</footer>' +
      (legacy
        ? '<nav class="o-old-nav">' +
          Object.entries(names)
            .map(
              ([id, label]) =>
                '<button data-dest="' + id + '">' + navIcon(id) + (id === 'car' ? '购车' : label) + '</button>',
            )
            .join('') +
          '</nav>'
        : '')
    );
  }
  function config(d) {
    const tabs = ['车型', '电池', '外观', '内饰', '轮毂', '舒享选配', '科技选配'];
    const colors = [
      ['鎏金黑', '#393537'],
      ['暖云白', '#eaeaea'],
      ['星际蓝', '#3c4d68'],
      ['瑞红', '#401820'],
      ['天幕青', '#a2b8bc'],
    ];
    const wheels = ['20英寸十辐运动轮毂', '20英寸双十辐星耀轮毂', '21英寸多辐星辉轮毂', '21英寸辉耀轮毂'];
    const tiles = d.configTab
      ? wheels
          .map((title, i) =>
            button(
              i === 0 ? 'wheel:1' : i === 3 ? 'wheel:0' : 'stop',
              image('wheel' + (i + 1)) +
                title +
                '<small>' +
                ['价格已包含', '¥6,000', '¥10,000', '¥10,000'][i] +
                '</small>',
              i === (d.wheel ? 0 : 3) ? 'chosen' : '',
            ),
          )
          .join('')
      : colors
          .map(([label, c], i) =>
            button(
              i === 2 ? 'color:1' : i === 4 ? 'color:0' : 'stop',
              '<i style="background:' +
                c +
                '"></i>' +
                label +
                '<small>' +
                (i === 3 || i === 4 ? '¥8,000' : label ? '价格已包含' : '') +
                '</small>',
              i === (d.color ? 2 : 4) ? 'chosen' : '',
            ),
          )
          .join('');
    return (
      '<div class="o-build"><div class="o-preview">' +
      image(d.color ? 'blue' : 'cyan', d.color ? '星际蓝' : '天幕青') +
      '</div><div class="o-options"><div class="o-tabs">' +
      tabs
        .map((t, i) =>
          button(
            i === 2 ? 'configTab:0' : i === 4 ? 'configTab:1' : 'stop',
            t,
            i === (d.configTab ? 4 : 2) ? 'chosen' : '',
          ),
        )
        .join('') +
      '</div><div class="o-tiles">' +
      tiles +
      '</div></div></div>' +
      cost(d)
    );
  }
  const money = (n) => '¥' + n.toLocaleString('en-US');
  function cost(d, open = false) {
    const total = 430800 - d.color * 8000 - d.wheel * 3000;
    return (
      '<footer class="o-cost">' +
      button(
        open ? 'back' : 'price',
        '预计总价：<strong>' +
          money(total) +
          '</strong> <s>' +
          money(total + (d.wheel ? 8000 : 15000)) +
          '</s> ' +
          (open ? '﹀' : '︿'),
      ) +
      button('stop', '下一步') +
      '</footer>'
    );
  }
  function price(d) {
    const lines = [
      ['车型', '问界 新M8 Max+ 纯电 六座 后驱', '¥419,800'],
      ['电池', '100度电池包'],
      ['外观', d.color ? '星际蓝' : '天幕青', d.color ? null : '¥8,000'],
      ['内饰', '沙砾棕', '¥8,000'],
      ['轮毂', d.wheel ? '20英寸十辐运动轮毂' : '21英寸辉耀轮毂', d.wheel ? null : '¥10,000'],
      ['舒享选配', '有主驾零重力座椅'],
      ['', '有二排右侧零重力座椅'],
      ['待生效优惠', '', d.wheel ? '-¥8,000' : '-¥15,000'],
    ];
    return (
      '<div class="o-breakdown">' +
      lines
        .map(
          ([k, v, n]) =>
            '<div><span>' + (k ? k + '：' : '') + '</span>' + v + '<span>' + (n || '价格已包含') + '</span></div>',
        )
        .join('') +
      '<aside>生效条件<br>选配权益在支付定金后即可享受</aside><div>预计总价 *<span>' +
      money(430800 - d.color * 8000 - d.wheel * 3000) +
      '</span></div><small>* 最终支付价格以购车合同为准</small><aside>即刻下定可享多重购车权益，详情请咨询您的销售顾问。</aside></div>' +
      cost(d, true)
    );
  }
  function register(add) {
    Object.entries(articles).forEach(([key, a]) => add(key, '详情', a.ref, (d) => reader(key, d)));
    add('announcements', '官方公告', 1721, announcements);
    add(
      'showroom',
      '智选购车',
      (d) => vehicles[d.show][0],
      (d) => showroom(d, false),
    );
    add('legacy', '购车', 142, (d) => showroom(d, true));
    add(
      'edition',
      '问界 M8',
      1973,
      () =>
        '<div class="o-editions">' +
        ['问界 新M8', '问界 M8 经典版']
          .map((n, i) =>
            button(
              i ? 'stop' : 'config',
              '<strong>' + n + '</strong><span>立即定购</span>' + image('edition' + (i + 1), n),
            ),
          )
          .join('') +
        '</div>',
    );
    add(
      'm8Detail',
      '问界 新M8 产品详情',
      58,
      () =>
        '<div class="o-product">' +
        image('m8-product', '问界 新M8 家庭智慧旗舰SUV') +
        image('m8-benefits', '购车权益') +
        '</div><footer class="o-buy">' +
        button('drive', '预约试驾') +
        button('edition', '立即定购') +
        '</footer>',
    );
    add(
      'series',
      '鸿蒙智行 | 车型配置表',
      1908,
      () =>
        '<div class="o-series">' +
        ['智界 RX', '智界 R7', '智界 V9', '智界 新S7', '享界 V8', '享界 G9']
          .map((n, i) =>
            button(
              i ? 'stop' : 'compare',
              '<span>' + n + '<small>查看详情 〉</small></span>' + image('type' + i, n),
            ),
          )
          .join('') +
        '</div>',
    );
    add(
      'compare',
      '鸿蒙智行 | 车型配置表',
      1912,
      () =>
        '<div class="o-spec"><p>* ● 表示标配； ○ 表示选配； - 表示无此配置。</p><table><thead><tr><th>配置项<br>/ 配置名称</th><th>智界 RX Max</th><th>智界 RX Max<br>长续航版</th></tr></thead><tbody>' +
        [
          ['建议零售价', '¥259,800', '¥289,800'],
          ['能源类型', '纯电动'],
          ['外观颜色', '● 暖云白、曜石黑、钛空银<br>○ 星夜粉、极光绿、闪耀蓝'],
          ['内饰颜色', '● 暖沙棕、闪金黑、赤茶橙<br>○ 赤影白'],
          ['基本参数'],
          ['长 × 宽 × 高(mm)', '5020 × 2007 × 1600'],
          ['轴距(mm)', '3000'],
          ['整备质量(kg)', '2285', '2250'],
          ['座位数(个)', '5'],
          ['电池容量(kWh)', '● 81 kWh', '● 100 kWh'],
          ['电池类型', '● 磷酸铁锂电池'],
          ['CLTC 纯电续航里程(km)', '672', '822'],
          ['电压平台', '800V'],
          ['电机类型', '永磁同步电机'],
          ['电机最大功率(kW)', '277'],
        ]
          .map(([k, v, n]) =>
            v
              ? '<tr><td>' + k + '</td><td>' + v + '</td><td>' + (n || v) + '</td></tr>'
              : '<tr><th colspan="3">' + k + '</th></tr>',
          )
          .join('') +
        '</tbody></table></div>',
    );
    add('config', '问界新M8', (d) => (d.configTab ? (d.wheel ? 1997 : 1993) : d.color ? 1991 : 1986), config);
    add('price', '价格明细', (d) => (d.wheel ? 1997 : d.color ? 1993 : 1988), price);
  }
  function mount(node, d, id) {
    const sc = node.querySelector('.j-flow');
    const head = node.querySelector('.replica-route-bar');
    const isShow = id === 'showroom' || id === 'legacy';
    if ((sc.querySelector('.lesson-text') || id === 'manual') && !head.querySelector('[aria-label=分享]'))
      head.insertAdjacentHTML('beforeend', share);
    if (
      !articles[id] &&
      !isShow &&
      !['announcements', 'config', 'edition', 'series', 'compare', 'm8Detail', 'price'].includes(id)
    )
      return;
    node.classList.add('o-page');
    const sky = isShow
      ? vehicles[id === 'legacy' ? 3 : d.show][0]
      : id === 'announcements'
        ? 1721
        : articles[id]?.hero;
    if (sky && sky !== 1744 && id!=='storage') node.style.setProperty('--status-art', 'url(' + src('status-' + sky) + ')');
    if (articles[id] || id === 'announcements' || isShow || id === 'm8Detail') {
      if (!head.querySelector('[aria-label=分享]')) head.insertAdjacentHTML('beforeend', share);
    } else if (['edition', 'config'].includes(id) && !head.querySelector('[aria-label=关闭]'))
      head.insertAdjacentHTML('beforeend', '<button aria-label="关闭" data-go="back">×</button>');
    if (id === 'config' || id === 'price')
      node.dataset.evidence = 'r07 · E1986 / 1988 / 1991 / 1993 / 1997 / 2002　M8 部分外观、轮毂和价格明细';
    if (id === 'storage') node.dataset.evidence='D19-E213 → E214–216 正文 → E217–218 评论节选，未收录的回复不展开';
    if (id === 'arrow') node.dataset.evidence = 'DET-01_01_article · 详情首屏及 UI 层级，未采集评论正文';
    if (id === 'excerpt') node.dataset.evidence = '仅有发现页卡片，未采集文章详情';
    if (id === 'noticeDetail') node.dataset.evidence = 'r07 · E1723 / E1724 / E1726　积分公告、图文节选与评论';
    if (id === 'post') node.dataset.evidence = 'r07 · E1759 / E1760　话题帖子与空评论，原图媒体区域遮挡';
    if (id === 'legacy' || (isShow && d.show === 3))
      node.dataset.evidence =
        '项目截图 142 / 143 · 问界 M9' + (id === 'legacy' ? ' 旧版购车' : '，移入新版为项目策略');
    if (id === 'price') {
      const close = sc.querySelector('.j-heading button');
      close.setAttribute('aria-label', '关闭');
      close.textContent = '×';
    }
    if (articles[id]) mountReader(node, sc);
    if (id === 'announcements') {
      sc.onscroll = () =>
        node.classList.toggle(
          'o-overlay',
          getComputedStyle(sc.querySelector('.o-reader')).display !== 'grid' &&
            sc.scrollTop < sc.querySelector('.o-cover').offsetHeight - node.querySelector('header').offsetHeight,
        );
      sc.onscroll();
      node.syncBulletinHeader=sc.onscroll;
      const watch=new ResizeObserver(()=>node.isConnected ? node.syncBulletinHeader() : watch.disconnect());
      watch.observe(sc);
    }
    if (isShow) {
      const hero = sc.querySelector('.o-hero');
      node.dataset.evidence =
        id === 'legacy' || d.show === 3
          ? node.dataset.evidence
          : [
              'r07 · E1900–1903　享界 V8、权益节选、版本、购车工具与门店',
              'r07 · E1968　问界 M7 首屏，工具区沿用项目购车结构',
              'r07 · E1970 / E1973　问界 M8 首屏与定购版本，权益参考历史 E59',
            ][d.show];
      node.classList.add('o-full');
      node.classList.toggle('o-m9', id === 'legacy' || d.show === 3);
      node.classList.add('o-overlay');
      const ctas=hero.querySelector('.o-ctas'),header=node.querySelector('header');
      sc.onscroll=()=>{
        const pinned=window.HimaLayout?.component('showroom',sc.clientWidth,sc.clientHeight).sticky;
        const compact=node.closest('#frame[data-low=true]') && node.closest('[data-adaptive-viewport]');
        // Compare painted edges. The shorter landscape hero no longer has
        // the tall bottom band used to trigger the portrait title handoff.
        const passed=compact ? ctas.getBoundingClientRect().bottom<=header.getBoundingClientRect().bottom :
          sc.scrollTop>hero.offsetHeight-header.offsetHeight-120;
        node.classList.toggle('o-down',!pinned && passed);
      };
      preserveReading(node,sc,sc.querySelector('.o-links'));
      sc.onscroll();
      const more = sc.querySelector('.o-more');
      if (more)
        more.onclick = () =>
          sc.scrollTo({
            top: hero.offsetHeight - node.querySelector('header').offsetHeight,
            behavior:
              document.body.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches
                ? 'instant'
                : 'smooth',
          });
    }
    if (id === 'config' && d.configTab) sc.querySelector('.o-tabs').scrollLeft = 55;
    node.querySelectorAll('[data-shop],[data-dest]').forEach(
      (b) =>
        (b.onclick = () => {
          const page = b.dataset.dest || 'select';
          if (page === 'car') return sc.scrollTo(0, 0);
          window.addEventListener('popstate', () => switchMain(page), { once: true });
          history.go(-history.state.himaDepth);
        }),
    );
  }
  return { register, mount };
})();
