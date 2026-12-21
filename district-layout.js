// Local diagrams for the adaptive preview, not geodata. Labels and junctions
// refer to district.webp (925 × 1090) and roads.webp (410 × 815 scaled).
// A real client should use its map renderer, camera and marker APIs.
window.HimaMapPlans = (() => {
  'use strict';
  const main = [
    'M-44 440 L152 590 Q193 618 226 588 L668 982 Q726 1010 951 1182',
    'M-38 928 L47 825 Q80 809 90 779 L220 606 Q368 444 515 314 L791 44 L861 -29',
    'M487 -36 L632 56 Q694 106 748 60',
    'M488 1145 L611 1021 Q644 986 718 949 L967 483',
    'M-25 256 L165 -11 M202 294 L385 -16',
  ].join(' ');
  const avenues = [
    'M10 890 L92 794 L207 635 L402 418 L553 273 L842 -47',
    'M-25 457 L172 604 L216 625 L650 977 L805 1099',
    'M119 -20 L64 70 L23 84 L-15 52 M-18 102 L43 142',
    'M732 995 L852 1074 L931 1098 M699 960 L808 1018 L930 1108',
    'M702 1008 L618 1022 L598 967 L639 952 L691 979 L730 1024',
    'M162 660 L106 758 L88 828 L60 856 L236 991 L269 1054',
    'M82 794 L206 822 L255 776 L214 740 L164 775 L220 812',
    'M-31 734 L17 744 L5 785 L-12 812 M0 940 L210 1090',
    'M-19 994 L6 979 L150 1088 M-11 1055 L69 979 M118 1074 L165 1032',
    'M202 242 L325 341 L397 412 M255 257 L361 72',
    'M68 141 L224 250 M162 -16 L107 114 Q83 147 127 175 L196 225 L227 214',
    'M179 32 L287 77 M252 5 L227 81 L298 120 M230 81 L183 85 L158 129 L208 165 L215 204',
    'M274 97 L264 147 L213 169 L172 151 L154 108 L171 85 L223 118 L254 139',
    'M266 212 L365 284 L431 187 L501 128 L611 21',
    'M314 263 L498 3 M381 -25 L430 105 L553 5 M396 23 L600 142 L653 88',
    'M194 339 L290 439 L359 371 M351 278 L420 351 L447 328',
    'M534 337 L704 501 L867 655 M653 184 L964 435 M695 184 L838 26 L913 94',
    'M817 293 L892 359 L960 247 M776 83 L899 170 L954 124 M788 57 L885 155',
    'M767 129 L730 178 L809 243 L788 267 M860 355 L823 394 M733 358 L602 235',
    'M610 399 L684 485 L560 605 L640 671 L670 720 L773 771 L794 764 L834 840',
    'M772 505 L768 531 L813 583 L799 605 M862 444 L939 516',
    'M3 680 L-4 537 L76 492 L185 510 L210 525 L196 556 M7 591 L70 624 L58 648 L0 621',
    'M258 570 L247 641 L333 693 L415 733 L484 774 L542 777 L614 752 L657 786 L702 782',
    'M324 535 L369 480 L426 422 L490 487 L514 509 L571 490 L630 525 L682 489 L780 597',
    'M371 481 L399 665 L471 721 L527 771 M480 493 L447 523 L455 646 Q463 709 544 718 L612 689 L662 680',
    'M505 518 L516 555 L614 556 L692 552 L748 612 L778 717 L801 747 L824 751',
    'M463 622 L484 563 L518 554 L573 610 L614 597 L604 684 L569 717 L575 745 L620 763 L673 794',
    'M367 528 L419 487 L436 656 L425 688 M540 571 L592 600 L668 634 L678 704 L708 749 L710 833',
    'M450 770 L513 814 L616 875 L672 868 L727 772 L779 752',
    'M747 771 L819 817 L787 936 M780 789 L805 800 L779 835 L765 876',
    'M828 836 L910 861 L894 1025 L939 1058 M728 950 L898 1040 M789 1018 L834 841',
    'M583 925 L629 923 L659 949 M593 928 L567 936 L541 976 L603 907',
  ].join(' ');
  const palette={'white':'line','#dfe5e9':'edge','#d9e1e8':'edge','#e1e5e9':'edge',
    '#efcc79':'trunk-edge','#ffe59a':'trunk','#eca047':'motorway-edge','#ffc170':'motorway'};
  const road=(d,width,edge)=>'<path d="'+d+'" fill="none" stroke="var(--road-'+palette[edge]+','+edge+')" stroke-width="'+width+'" vector-effect="non-scaling-stroke"/>';
  const places=[
    [282,28,'宝能佳华公寓'],[339,178,'中启国际物流','east'],[56,236,'渔具城','venue'],
    [317,366,'怡程酒店','hotel east'],[559,472,'威特迪办公楼','west'],
    [771,425,'广东实验中学深圳学校','school'],[866,592,'广东实验中学深圳学校教师公寓','west'],
    [463,708,'龙岗区坂田街道亚洲工业区安全管理委员会','west'],
    [664,734,'华为金园公寓','school'],[451,840,'云谷里·天安里','east'],
    [117,1062,'金荣达科'],[604,258,'五和大道','avenue'],
  ];
  const text=(points,width,height)=>points.map(([x,y,t,k])=>'<span class="'+(k||'')+'" style="left:'+
    (100*x/width)+'%;top:'+(100*y/height)+'%">'+t+'</span>').join('');
  const district='<div class="cp-diagram" aria-hidden="true"><svg viewBox="0 0 925 1090" stroke-linecap="round" stroke-linejoin="round">'+
    '<rect x="0" y="0" width="925" height="1090" fill="var(--land-0,#f5f8fa)"/>'+
    '<path d="M0 0H556L659 85 208 591 167 602 0 477Z M411 422L540 321 902 654 703 954 249 606Z" fill="var(--land-1,#eaf2f8)"/>'+
    '<path d="M696 196L934 409 925 543 862 654 530 337Z" fill="var(--land-2,#e6f6f1)"/>'+
    '<path d="M885 685L935 699 933 801 871 802 841 774Z" fill="var(--land-3,#adeda9)"/>'+
    road(avenues,5,'#dfe5e9')+road(avenues,3,'white')+road(main,10,'#d9e1e8')+road(main,8,'white')+
    '<path d="M-8 915L180 673 507 317 745 82 831 -2" stroke-dasharray="6 7" stroke="#c3cad2" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none"/>'+
    road('M-25 962 L44 883 Q83 785 -24 820',10,'#ffe59a')+'</svg>'+
    text(places,925,1090)+
    '</div>';
  const expressway = [
    'M224 -20 Q305 36 302 139 L322 314 Q336 373 288 442 Q110 657 125 837',
    'M271 460 Q353 345 299 389 Q252 398 310 429 Q383 472 348 510 Q335 531 277 556',
    'M281 443 Q322 400 322 381 M306 433 Q330 440 362 488 Q382 512 417 472',
    'M-14 596 Q40 586 114 592 C174 600 210 570 306 550 Q374 529 435 459',
    'M68 597 L174 595 Q236 580 331 551 Q399 558 429 637',
    'M303 549 Q375 524 430 600 M343 550 Q385 551 403 488',
  ].join(' ');
  const trunk = [
    'M-14 161 Q218 187 444 47 M285 30 Q296 114 249 134 M242 134 Q308 98 298 152',
    'M-18 421 Q112 331 194 319 Q294 323 358 306 L422 279',
  ].join(' ');
  const streets = [
    'M-7 41 Q47 74 54 89 L110 135 55 213 56 266 66 359 88 512 186 491 244 481',
    'M-12 251 Q130 286 413 193 M-9 259 Q169 304 398 208 M115 -12L310 170 L436 168',
    'M245 -18 Q280 80 213 111 Q142 132 198 214 L220 326 215 470 239 493',
    'M195 200 L356 175 367 300 M419 95 L372 71 L349 5 M415 234 L350 250',
    'M3 502 L79 507 34 621 Q45 693 1 711 M-12 653 L116 640 198 637 271 656 389 597',
    'M0 697 L412 704 M-12 788 L143 769 302 806 406 787',
    'M85 480 L145 481 189 490 200 608 M414 389 L331 349 381 491 426 501',
    'M116 489 L122 343 M328 296 L362 309 L374 391 L404 404 368 446 M299 555 L338 468 L376 439',
    'M250 719 L241 798 327 820 M38 594 L116 634 L99 733 M127 778 L166 803 L265 814',
  ].join(' ');
  const landmarks=[
    [95,28,'四楞'],[172,52,'凤凰山','green east'],[321,51,'张家沟'],[52,115,'寨子堡'],
    [124,161,'凤凰山隧道','highway'],[252,174,'凤山村'],[370,165,'沙石岗'],[65,297,'高峰场村'],
    [216,260,'楚商公寓','hotel west'],[310,238,'重庆绕城高速','vertical'],[258,386,'石盘村'],
    [143,396,'高家湾'],[236,317,'G210','shield'],[310,484,'玉家桥'],
    [231,507,'G5001','shield motorway'],[87,591,'沪渝高速','highway'],[65,642,'雁坪','green east'],
    [138,676,'白羊湾村'],[268,746,'果园钢材市场','venue'],
  ];
  const parking='<div class="cp-diagram roads" aria-hidden="true"><svg viewBox="0 0 410 815" stroke-linecap="round" stroke-linejoin="round">'+
    '<rect width="410" height="815" fill="var(--land-4,#f4f7f9)"/>'+
    '<path d="M0 418L57 390 34 443 0 456Z M-6 446L81 470 96 520 58 487 0 512Z" fill="var(--land-5,#bdeebd)"/>'+
    '<path d="M328 0L331 24 354 42 352 -4ZM404 341L389 407 418 397Z" fill="var(--land-6,#90d4f8)"/>'+
    '<path d="M150 718L326 706 405 741 275 770 138 757Z" fill="var(--land-7,#eeebff)"/>'+
    road(streets,5,'#e1e5e9')+road(streets,3,'white')+
    road(trunk,9,'#efcc79')+road(trunk,7,'#ffe59a')+
    road(expressway,10,'#eca047')+road(expressway,8,'#ffc170')+'</svg>'+
    text(landmarks,410,815)+'<i class="cp-parked"></i></div>';
  // Work in rendered coordinates so the same calculation applies to a scaled
  // workbench and a full-size window. A road name is optional, a pin is not.
  // Visibility leaves the glyph boxes measurable for the next camera move.
  function watch(map) {
    const plan=map.querySelector('.cp-diagram');
    const stage=map.closest('.cp-stage');
    const header=stage.closest('.journey')?.querySelector('.replica-route-header');
    const controls=[header,...stage.querySelectorAll('.cp-place,.cp-drawer,.cp-tools,.cp-pin,.cp-map>small,.cp-parked')].filter(Boolean);
    const labels=[...plan.querySelectorAll('span')];
    function place() {
      if (!plan.isConnected || !plan.offsetWidth) return;
      const box=map.getBoundingClientRect(), scale=box.width/map.offsetWidth;
      const margin=4*scale;
      const taken=controls.map(item=>item.getBoundingClientRect()).filter(r=>r.width && r.height);
      const hide=labels.map(label=>{
        const r=label.getBoundingClientRect();
        // The teardrop icon sits outside the label's own ink box.
        const left=r.left-margin-(label.classList.contains('east')?22*scale:0);
        const right=r.right+margin+(label.classList.contains('west')?22*scale:0);
        const top=r.top-margin,bottom=r.bottom+margin;
        if (left<box.left || right>box.right || top<box.top || bottom>box.bottom ||
            taken.some(a=>right>a.left && left<a.right && bottom>a.top && top<a.bottom)) return true;
        taken.push({left,right,top,bottom});
        return false;
      });
      labels.forEach((label,i)=>label.style.visibility=hide[i]?'hidden':'');
    }
    // Own this observer with the map subtree. No global resize listener.
    const observer=new ResizeObserver(place);
    [map,plan,...controls].forEach(item=>observer.observe(item));
    let pending=0;
    return ()=>{
      if (!pending) pending=requestAnimationFrame(()=>{ pending=0; place(); });
    };
  }
  return Object.freeze({parking,district,watch});
})();
