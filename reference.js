// Geometry: original screenshots 1176 × 2480, rendered at one-third scale.
let W = 392, H = 2480 / 3; // The responsive preview updates these without recreating the page.
const screen = document.querySelector('#screen');
const phone = document.querySelector('#phone');
const adaptiveViewport = screen.hasAttribute('data-adaptive-viewport');
const screenScale = () => adaptiveViewport
  ? Number(phone.style.getPropertyValue('--duo-scale')) || 1
  : phone.clientWidth / W;
const pages = new Map();
const names = { discover:'发现', select:'精选', car:'爱车', service:'服务', mine:'我的' };
const channels = { discover:['推荐','动态','广场','尊界典藏'], select:['推荐','双12','今日上新','M7专属'] };
// Current D19 discovery has three visible tabs. Preserve the older campaign
// on direct links and in the ledger without adding it to the observed tab row.
const lastChannel = id => id === 'discover' && state.channel.discover !== 3 ? 2 : 3;
const params = new URLSearchParams(location.search);
const state = { main: names[params.get('page')] ? params.get('page') : 'discover', channel:{discover:0,select:0}, carReady:adaptiveViewport, downloading:false };
if (channels[state.main]) state.channel[state.main] = Math.max(0,Math.min(3,Number(params.get('channel')) || 0));
let blockedClick = 0, layer, modalTrigger, toastTimer;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// D19 sources are exact, subject-matched crops. Legacy names still map to
// the same business objects; there is no cross-model fallback artwork.
const d19 = name => './assets/d19/'+name+'.webp';
const newFrames = {'discover-banner':'storage','discover-banner-2':'anniversary',
  'brand-0':'wenjie','brand-1':'zhijie','brand-2':'xiangjie','brand-3':'zunjie','brand-4':'shangjie','brand-5':'guide',
  store:'store'};
// E1778 shows the matching ADS SKU. The similarly named legacy file shows a karaoke pack.
const asset = name => name==='product-ads' ? './assets/journeys/product-ads.jpg' : newFrames[name] ? d19(newFrames[name]) : './assets/reference/'+name+'.jpg';
function svg(name) {
  const p = {
    guideMenu:'<path d="M2 5h19M2 12h13M2 19h19"/><path fill="currentColor" d="m19 9 3 3-3 3z"/>',
    guideTouch:'<path d="M6.5 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 4-3 7-7 7-3 0-5-1.5-6-3L2 13a1.65 1.65 0 0 1 2.4-2.2L7 14"/>',
    guideConnect:'<path d="M9 3a8 8 0 0 0-6 6m0 6a8 8 0 0 0 6 6m6 0a8 8 0 0 0 6-6m0-6a8 8 0 0 0-6-6"/><circle cx="10" cy="7" r="2"/><circle cx="17" cy="14" r="2"/><circle cx="8" cy="16" r="2"/><path d="m12 8 4 4M9 9l-1 5m2 2 5-1"/>',
    guideMic:'<rect x="8" y="2" width="8" height="12" rx="4"/><path d="M4 10a8 8 0 0 0 16 0m-8 8v4"/>',
    guideUpgrade:'<path d="m12 2 9 10h-5v5H8v-5H3zM8 21h8"/>',
    phone:'<path d="M7 2H4Q1 3 3 10q3 8 11 11 7 2 8-1v-3l-6-3-2 2q-4-2-6-6l2-2Z"/>',
    navigation:'<path d="M12 2 3 21l9-5 9 5Z"/>',
    lockClosed:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    optionsGrid:'<rect x="3" y="3" width="7" height="7" rx="2.5"/><rect x="14" y="3" width="7" height="7" rx="2.5"/><rect x="3" y="14" width="7" height="7" rx="2.5"/><rect x="14" y="14" width="7" height="7" rx="2.5"/>',
    solarShade:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M5.5 7v10m3-10v10m3.5-10v10m3.5-10v10m3-10v10"/>',
    fanWheel:'<path d="M12 10q-3-8 2-8t0 8m0 2q8-3 8 2t-8 0m-2 0q3 8-2 8t0-8m0-2q-8 3-8-2t8 0"/><circle cx="12" cy="12" r="2"/>',
    markerLights:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    carStart:'<path d="M3 15V7a4 4 0 0 1 4-4h8m3 2 3 4v4m-4-2-1-3H8l-2 5-2 2v5h2v-1h12v1h2v-5l-2-2-1-2M7 16h2m6 0h2m-10-3h10M9 20h6"/>',
    recirculate:'<path d="M6 17H4a2 2 0 0 1-2-2v-4l2-2 2-4h12l2 4 2 2v4a2 2 0 0 1-2 2h-1M8 13c4-5 11-1 8 2H9m2-2-2 2 2 2"/>',
    defog:'<path d="M7 18 2 8Q12 2 22 8l-5 10zM9 15v-4m3 4V8m3 7v-4M11 9l1-1 1 1"/>',
    rapidCool:'<path d="M5 13V5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0M7 9v8m10-5V3m-4 2 8 5m0-5-8 5"/><circle cx="7" cy="17" r="1.2"/>',
    rapidHeat:'<path d="M5 13V5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0M7 7v10M17 1v2m0 8v2m-6-6h2m8 0h2m-2-4-8 8m0-8 8 8"/><circle cx="17" cy="7" r="3" fill="currentColor"/>',
    batteryLimit:'<rect x="1" y="6" width="19" height="12" rx="2"/><path d="M23 10v4"/>',
    clockDial:'<circle cx="12" cy="12" r="10"/><path d="M12 5v7l4 4"/>',
    filter:'<path d="M3 4h18l-7 9v6l-4 2v-8Z"/>',
    car:'<path d="M3 18V9l2-5h14l2 5v9H3ZM3 9h18M6 13h3m6 0h3M5 18v2m14-2v2"/>',
    plus:'<path d="M12 2v20M2 12h20"/>', bell:'<path d="M5 17h14c-2-2-2-5-2-8a5 5 0 0 0-10 0c0 3 0 6-2 8Z"/><path d="M10 21h4M12 2v2"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>', scan:'<path d="M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3M3 12h18"/>',
    menu:'<path d="M5 5h17M5 12h17M5 19h17"/><path d="M1 5h.1M1 12h.1M1 19h.1"/>', sort:'<path d="M3 5h18M3 12h18M3 19h12"/>', grid:'<rect x="3" y="3" width="7" height="14" rx="1.5"/><rect x="14" y="3" width="7" height="14" rx="1.5"/><path d="M3 21h7m4 0h7"/>', single:'<rect x="6" y="3" width="12" height="14" rx="2"/><path d="M6 21h12"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>', back:'<path d="m14 4-8 8 8 8M6 12h16"/>', qr:'<rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/><rect x="2" y="14" width="8" height="8" rx="2"/><path d="M5 5h2v2H5zm12 0h2v2h-2zM5 17h2v2H5zm10-3v4h7m-8 4h3m5 0h.1m0-8h.1"/>',
    lock:'<rect x="8" y="10" width="13" height="11" rx="2"/><path d="M4 10V6a4 4 0 0 1 8 0v2M14.5 14v3"/>', trunk:'<path d="M3 6h9l6 4 3 7h-7m-8 0H2m10-12 6-3M12 10l-2 3"/><circle cx="10" cy="17" r="3"/>', window:'<path d="m3 9 8-6h10v18H3V9Z"/><path d="M3 11h18M15 7l3-2"/>', sound:'<path d="M3 9h4l5-4v14l-5-4H3V9Zm12-2q5 5 0 10m3-13q8 8 0 16"/>',
    power:'<path d="M12 2v10M7 5a9 9 0 1 0 10 0"/>', pin:'<path d="M12 22s8-9 8-14a8 8 0 1 0-16 0c0 5 8 14 8 14Z"/><circle cx="12" cy="8" r="2" fill="white" stroke="none"/>', bolt:'<path d="m14 1-10 13h7l-1 9 10-14h-7l1-8Z"/>',
    key:'<circle cx="12" cy="7" r="4"/><path d="M12 11v11m0-6h4m-4 3h3"/>', park:'<path d="M4 8v12m16-12v12M5 4q7-5 14 0M7 7q5-3 10 0"/><rect x="8" y="10" width="8" height="12" rx="2"/>', shield:'<path d="m12 2 9 4v7q-1 6-9 9-8-3-9-9V6l9-4Z"/><path d="m8 12 3 3 5-6"/>', cube:'<path d="m12 2 10 5v10l-10 5-10-5V7l10-5Zm0 10v10M2 7l10 5 10-5M7 5l10 5"/>',
    book:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h6"/>', bookmark:'<path d="M4 22V4q0-2 2-2h12q2 0 2 2v18l-8-5-8 5ZM8 6h8"/>', clock:'<rect x="3" y="2" width="15" height="20" rx="3"/><path d="M7 6h7"/><circle cx="18" cy="18" r="5" fill="white"/><path d="M18 15v3l2 1"/>',
    people:'<circle cx="10" cy="7" r="5"/><path d="M1 23a9 9 0 0 1 18 0M17 3q7 5 0 10m2 2q4 2 4 8"/>', coins:'<ellipse cx="12" cy="5" rx="10" ry="4"/><path d="M2 5v5c0 5 20 5 20 0V5M2 10v5c0 5 20 5 20 0v-5M2 15v4c0 5 20 5 20 0v-4"/>',
    charger:'<rect x="2" y="2" width="11" height="17" rx="5"/><path d="m9 5-4 6h5l-3 5M7 19v4m10-1v-6m0 0a4 4 0 1 1 4 0v7"/>', wheel:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="m3 7 6 4m6 0 6-4m-9 8v7"/>', edit:'<path d="m3 17 14-14 4 4L7 21H3v-4ZM3 23h18"/>', screens:'<rect x="2" y="3" width="14" height="12" rx="2"/><rect x="16" y="9" width="6" height="13" rx="1"/><path d="M7 19h6m-3-4v4"/>', diamond:'<path d="m2 8 5-6h10l5 6-10 14L2 8Zm0 0h20M8 6h8"/>',
    gear:'<path d="m9 2-1 3-3 1-3 4 2 3-1 3 4 4h3l2 2 4-2 3-1 2-4-1-3 1-3-4-4h-3l-2-3H9Z"/><circle cx="12" cy="12" r="4"/>', phone:'<path d="m3 2 5 1 2 5-3 2q2 5 7 7l2-3 5 2 1 5c-9 4-24-11-19-19Z"/>', help:'<circle cx="12" cy="12" r="10"/><path d="M8 8a4 4 0 1 1 6 4l-2 2m0 4h.1"/>', info:'<circle cx="12" cy="12" r="10"/><path d="M12 10v8m0-12h.1"/>', location:'<path d="m12 2 9 19-9-5-9 5 9-19Z"/>',
    thumb:'<path d="m8 10 4-8q4-1 2 7h7l-2 13H8V10ZM2 10h6v12H2V10Z"/>', star:'<path d="m12 2 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1 3-7Z"/>', comment:'<path d="M3 18a10 8 0 1 1 9 2l-6 3v-4M7 10h.1m5 0h.1m5 0h.1"/>', eye:'<path d="M1 12q11-14 22 0Q12 26 1 12Z"/><circle cx="12" cy="12" r="4"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[name] || p.book}</svg>`;
}
function navIcon(id) {
  // Exact 24vp two-tone shapes from the provided APK (3.0.2.320).
  const shapes = {
    discover:'<path fill="var(--nav-primary)" fill-rule="evenodd" d="M3.953 3.953C8.13-.225 14.83-.34 19.147 3.606L14.83 7.924C12.902 6.351 10.058 6.463 8.26 8.26 6.463 10.058 6.351 12.902 7.924 14.83L3.606 19.147C-.34 14.83-.225 8.13 3.953 3.953Z"/><path fill="var(--nav-secondary)" fill-rule="evenodd" d="M19.509 19.509C15.332 23.686 8.631 23.801 4.314 19.855L8.632 15.537C10.559 17.11 13.404 16.998 15.201 15.201 16.998 13.404 17.11 10.559 15.537 8.632L19.855 4.314C23.801 8.631 23.686 15.332 19.509 19.509Z"/>',
    select:'<path fill="var(--nav-primary)" d="M5.985 1.936H18.764C19.869 1.936 20.764 2.831 20.764 3.936V19.596H3.985V3.936C3.985 2.831 4.881 1.936 5.985 1.936Z"/><path fill="var(--nav-secondary)" fill-rule="evenodd" d="M12.164 19.358C12.167 19.355 12.272 19.352 12.469 19.349L12.471 19.362 12.565 19.36V19.362H12.83L14.156 19.362C15.212 19.36 16.686 19.356 18.577 19.349 18.699 19.349 18.752 19.326 19.104 19.036 19.147 18.99 19.147 18.884 19.147 18.873V7.725H22.032C22.117 11.49 22.117 15.245 22.032 18.99 22.027 19.223 21.937 19.447 21.762 19.66L19.534 21.938C19.258 22.115 18.98 22.206 18.699 22.21 16.347 22.246 14.631 22.265 13.552 22.269H10.212C9.097 22.266 8.454 22.247 6.05 22.21 5.769 22.206 5.491 22.115 5.216 21.938L2.988 19.66C2.813 19.447 2.723 19.223 2.718 18.99 2.633 15.245 2.633 11.49 2.718 7.725H5.602V18.873C5.602 18.884 5.602 18.99 5.646 19.036 5.689 19.081 5.944 19.303 5.997 19.326 6.05 19.349 6.156 19.349 6.172 19.349 8.105 19.356 10.701 19.362 12.164 19.358Z"/><path fill="var(--nav-cutout)" d="M16.341 3.71C16.341 4.782 15.928 5.791 15.179 6.549 14.43 7.307 13.434 7.725 12.375 7.725 11.315 7.725 10.319 7.307 9.57 6.549 8.822 5.791 8.409 4.782 8.409 3.71L8.409 3.699 9.384 3.7V3.713C9.386 5.381 10.726 6.738 12.375 6.738 14.023 6.738 15.364 5.381 15.365 3.713L15.365 3.701 16.341 3.697V3.71Z"/>',
    car:'<path fill="var(--nav-primary)" d="M11.998 3.095 12.382 3.096C14.463 3.108 16.074 3.223 17.225 3.444 17.838 3.562 18.385 3.901 18.763 4.397 19.394 5.225 19.853 5.994 20.139 6.708 20.422 7.415 20.669 8.125 20.881 8.836L20.952 8.879C21.087 8.952 21.216 9.031 21.34 9.117L21.436 8.345C21.483 8.103 21.697 7.935 21.935 7.937L23.252 8.182C23.685 8.265 23.998 8.644 23.998 9.085 23.998 9.47 23.712 9.788 23.341 9.838L22.108 9.845C22.812 11.043 22.998 11.69 22.998 13.473V18.932C22.998 19.642 22.905 19.996 22.731 20.322 22.556 20.648 22.301 20.903 21.975 21.078 21.649 21.252 21.295 21.345 20.585 21.345H19.91C19.201 21.345 18.847 21.252 18.521 21.078 18.195 20.903 17.939 20.648 17.765 20.322 17.598 20.01 17.506 19.673 17.498 19.023V18.845H6.498V18.932C6.498 19.642 6.405 19.996 6.231 20.322 6.056 20.648 5.801 20.903 5.475 21.078 5.149 21.252 4.795 21.345 4.085 21.345H3.41C2.701 21.345 2.347 21.252 2.021 21.078 1.695 20.903 1.439 20.648 1.265 20.322 1.091 19.996.998 19.642.998 18.932V13.473C.998 11.825 1.157 11.147 1.532 10.391 1.637 10.196 1.756 10.013 1.889 9.844L.758 9.845C.338 9.845-.002 9.505-.002 9.085-.002 8.644.311 8.265.744 8.182L1.97 7.946C2.213 7.9 2.448 8.036 2.534 8.258L2.656 9.118C2.779 9.031 2.909 8.952 3.108 8.845 3.295 8.201 3.543 7.492 3.856 6.711 4.171 5.923 4.631 5.145 5.234 4.374 5.61 3.894 6.147 3.565 6.745 3.449 7.968 3.211 9.714 3.095 11.998 3.095Z"/><path fill="var(--nav-secondary)" d="M11.998 4.595 11.637 4.596C9.619 4.608 8.08 4.717 7.032 4.921 6.787 4.969 6.569 5.103 6.415 5.299 5.897 5.961 5.508 6.618 5.248 7.268 4.928 8.07 4.681 8.783 4.509 9.405L4.408 9.778 4.858 9.729C7.246 9.487 9.635 9.367 12.023 9.367 14.56 9.367 17.082 9.503 19.591 9.776L19.526 9.549C19.31 8.787 19.05 8.025 18.746 7.265 18.516 6.689 18.124 6.034 17.57 5.306 17.416 5.104 17.192 4.965 16.942 4.917 15.832 4.704 14.179 4.595 11.998 4.595Z"/><path fill="var(--nav-cutout)" d="M4.427 12.391C5.107 12.552 5.765 12.733 6.399 12.932 7.219 13.19 8.052 13.482 8.887 13.81A.182.182 0 0 1 8.957 14.098C8.814 14.263 8.641 14.417 8.44 14.563 8.231 14.715 7.994 14.826 7.73 14.897A1.2 1.2 0 0 1 7.249 14.932L4.765 14.633C4.548 14.606 4.471 14.581 4.391 14.537 4.247 14.459 4.166 14.313 4.067 13.997L3.843 12.963A.483.483 0 0 1 4.427 12.391ZM19.573 12.391C18.893 12.552 18.235 12.733 17.601 12.932 16.781 13.19 15.948 13.482 15.113 13.81A.182.182 0 0 0 15.043 14.098C15.186 14.263 15.359 14.417 15.56 14.563 15.769 14.715 16.006 14.826 16.27 14.897 16.427 14.939 16.59 14.951 16.751 14.932L19.235 14.633C19.452 14.606 19.529 14.581 19.609 14.537 19.753 14.459 19.834 14.313 19.933 13.997L20.157 12.963A.483.483 0 0 0 19.573 12.391Z"/>',
    service:'<path fill="var(--nav-primary)" fill-rule="evenodd" d="M2.758 5.164A5.93 5.93 0 0 1 11.145 5.164L16.193 10.212A5.93 5.93 0 0 1 16.193 18.599 5.93 5.93 0 0 1 7.807 18.599L2.758 13.551A5.93 5.93 0 0 1 2.758 5.164Z"/><path fill="var(--nav-secondary)" fill-rule="evenodd" d="M21.242 5.401A5.93 5.93 0 0 1 21.242 13.788L16.193 18.836A5.93 5.93 0 0 1 7.807 18.836 5.93 5.93 0 0 1 7.807 10.449L12.855 5.401A5.93 5.93 0 0 1 21.242 5.401Z"/>',
    mine:'<path fill="var(--nav-primary)" d="M12 1.811A9 9 0 1 1 12 19.811 9 9 0 0 1 12 1.811Z"/><path fill="var(--nav-secondary)" d="M15.826 11.626A5.2 5.2 0 1 1 15.826 22.026 5.2 5.2 0 0 1 15.826 11.626Z"/>',
  };
  return `<svg class="nav-glyph" viewBox="0 0 24 24" aria-hidden="true">${shapes[id]}</svg>`;
}
function tool(name,label,extra='') { return `<button class="icon-button" aria-label="${label}" ${extra}>${svg(name)}</button>`; }
function status() { return `<div class="status-bar"><span class="status-time">08:28</span><img class="system-apps" src="${asset('status-apps')}" alt=""><img class="system-network" src="${asset('status-network')}" alt="网络与电量"></div>`; }
const img = (name,alt='',cls='') => `<img class="${cls}" src="${asset(name)}" alt="${alt}" draggable="false">`;
function search() { return `<button class="search-field" aria-label="搜索">${svg('search')}</button>`; }
function sectionTitle(title) { return `<div class="section-title"><span>${title}</span><button class="more" data-category>${'更多'} ${svg('chevron')}</button></div>`; }
function brands(first='全部') { return `<div class="brand-filter"><div class="brand-options" data-horizontal>${[first,'V800','G9','RX','S800','H5','M6','M8','M9'].map((name,i)=>`<button class="brand${i===0?' active':''}" aria-pressed="${i===0}">${name}</button>`).join('')}</div><div class="filter-tools">${tool('sort','内容排序')}${tool('grid','切换列表布局','data-layout')}</div></div>`; }
function carousel() { return `<div class="banner-carousel" data-horizontal><div class="banner-track">${['discover-banner','discover-banner-2'].map((n,i)=>img(n,i?'智同道合，一路同行':'存储空间现在可以自己分配了')).join('')}</div></div>`; }
function quickActions() {
  const labels=['立即购车','官方公告','热门活动','智能助手','体验中心','升级尝鲜'];
  return `<div class="quick-rail" data-horizontal>${labels.map((label,i)=>{
    const icon=i<4?`<img src="./assets/original/quick${i}.webp" alt="${label}">`:img(i===4?'quick-order':'quick-ota',label);
    return `<button class="quick-action">${icon}<span>${label}</span></button>`;
  }).join('')}</div>`;
}
const feedData = [
  ['feed-launch','App功能介绍第23期：动态箭头寻车','官方产品经理','21'],
  ['feed-charge','出门在外充电，遇到大太阳暴晒或者下雨天…','一路清宁','10'],
  ['feed-autumn','今年车险续保不纠结！寻界旅途线上…','花椒大熊','6'],
  ['feed-m8','开问界M8接娃一个月，被同事夸了好几次…','一颗小透明','5'],
  ['feed-black','M6纯电上高速，续航打七折，我实测出来的…','咸鱼不想卷','7'],
];
// Intrinsic pixel sizes come from the actual feed assets. CSS owns the
// final width. Reserve the same rows before a newly cloned cover decodes.
const feedPixels = {
  'feed-launch':[552,734], 'feed-autumn':[552,288], 'feed-black':[552,734],
  'feed-m8':[546,414], 'feed-charge':[546,416], notice:[393,294],
};
function feedCard([photo,title,user,count],index) {
  const [w,h]=feedPixels[photo];
  const notice=photo==='notice', official=photo==='feed-launch'||notice;
  const src=notice?'./assets/original/thumb.webp':asset(photo);
  return `<article class="feed-card" data-brand="${index%3}" ${notice?'data-article-id="notice"':''}>
    <img src="${src}" width="${w}" height="${h}" alt="${title}" draggable="false">
    <div class="feed-body"><p>${title}</p><div class="feed-meta">
      <span><i class="mini-avatar"></i><span class="feed-author">${user}</span><b>${official?'官方':'M6'}</b></span>
      <button class="like" aria-label="点赞" aria-pressed="false">${svg('thumb')}<span>${count}</span></button>
    </div></div></article>`;
}
function topicsCard() { return `<article class="topics-card"><strong>推荐话题 <small>更多 ›</small></strong>${['我与鸿蒙智行…','暑期出行日记','爱车的七夕仪式感','我的爱车最懂我','灵感智旅还能这么…'].map((t,i)=>`<p># ${t}<small>${i+1}.2w次参与</small></p>`).join('')}<button data-topics>↻ 我也发一条</button></article>`; }
function feed(lead=false) { return `<div class="feed-grid">${lead?featuredStory():''}<div class="feed-column">${feedCard(feedData[0],0)}${feedCard(feedData[2],2)}${feedCard(feedData[4],1)}${feedCard(['notice','2026年积分到期提醒','官方资讯','251'],0)}</div><div class="feed-column">${feedCard(feedData[1],1)}${feedCard(feedData[3],0)}${topicsCard()}${feedCard(feedData[2],2)}</div></div>`; }
function featuredStory() {
  if (!screen.hasAttribute('data-knowledge-feed')) return '';
  return '<article class="d19-lead" data-brand="0" data-evidence="D19-E213">' +
    '<div class="d19-by"><img src="'+d19('storage-author')+'" alt="官方产品经理"><span>官方产品经理</span>'+
      '<i>官方</i><button class="follow" aria-pressed="true">已关注</button></div>'+
    '<button class="d19-open" data-article-id="storage">'+
      '<span>行车记录仪录像总被覆盖？存储空间现在可以自己分配了</span>'+
      '<small>国庆OTA上线的这个功能，可能你还没用上</small>'+
      '<em>#我的存储空间我做主</em><img width="1074" height="604" src="'+d19('storage')+'" alt="存储空间现在可以自己分配了"></button></article>';
}
function recommend() { return `<div class="recommend-content"><div class="discover-promo">${search()}${carousel()}${quickActions()}</div>${brands()}${feed(true)}</div>`; }
function post(name,copy,index) { return `<article class="post"><div class="post-author"><span class="avatar-placeholder">${svg('people')}</span><strong>${name}</strong><button class="follow" aria-pressed="false">关注</button></div><p class="post-copy">${copy}</p><span class="post-topic">#${index?'智界R7':'爱车随手拍'}</span><div class="post-gallery${index?' single':''}">${Array.from({length:index?1:3},()=>'<span class="media-placeholder"></span>').join('')}</div><div class="post-footer"><span>刚刚</span><div><span>${svg('eye')}浏览</span><button class="like" aria-pressed="false">${svg('thumb')}赞</button><button class="save" aria-pressed="false">${svg('star')}收藏</button><button>${svg('comment')}评论</button></div></div></article>`; }
function moments() { return `${brands('最新')}<div class="posts">${post('Vivi','偶然在路上遇见温柔落日，停下脚步，拍下问界M7的侧影。漫天霞光倾泻而下，给车身镀上一层暖金色光晕，柔和的光影勾勒出舒展流畅的车身线条，沉稳大气的…',0)}${post('雾中期盼','【求助】27 款智界 R7 到底上不上 L3？准车主纠结到失眠<br>最近准备冲 27 款 R7，续航升级、HUD 补齐、座椅…',1)}${post('官方资讯','敢这？？<br>预订智界RX → 链接',1)}</div>`; }
function plaza() { return `<div class="plaza-content">${search()}<div class="brand-cards">${['智界','享界','尊界','尚界','问界','购车攻略'].map((n,i)=>`<button>${img(`brand-${[1,2,3,4,0,5][i]}`,n)}<span>${n}</span></button>`).join('')}</div>${sectionTitle('热门活动')}<div class="activities">${['尚界 Z7｜永远对下一公里充满好奇','双12年终回馈','金秋焕新'].map((t,i)=>`<article class="activity">${i < 2 ? '<img src="' + d19(i ? "activity-dec" : "activity-z7") + '" alt="' + t + '">' : img("activity-2", t)}<div><p>${t}</p><small>${['11月30日','12月03日','08月27日'][i]}</small><footer><span>◉◉ ${[833,5481,1268][i]}人报名</span><button>立即报名</button></footer></div></article>`).join('')}</div>${sectionTitle('热门话题')}<div class="topic-list">${['我和智界三周年的故事','小艺真香时刻','爱车随手拍','华为Mate XT2','华为家充桩','我的V8提车日记'].map((t,i)=>`<button># ${t}<small>${i+1}.0w次参与</small></button>`).join('')}</div>${sectionTitle('视频图集')}${img('feed-m8','车主图集','plaza-image')}</div>`; }
function collection() { return `<div class="collection-content"><div class="collection-intro"><p>尊界 S800 <em>Grand Design</em></p><h2>典 藏 大 观</h2><p>立即定购 享多重购车权益</p><button>立即定购 ›</button></div>${img('collection-car','尊界S800','collection-car')}<section class="collection-spec"><h2>参数配置</h2><div><strong>尊界 S800 Grand Design 典藏大观</strong><p>¥ 138.8万起</p><p>· 臻奢设计主题<br>· 全新一代超级途灵平台<br>· 全新一代全车身融合感知系统</p></div></section><section class="collection-story"><h2>见证不凡之旅</h2>${img('collection-car','尊界典藏')}<h2>以匠心，敬不凡</h2><p>每一处细节，皆为典藏。</p></section></div><div class="collection-actions"><button>预约试驾</button><button>立即定购</button></div>`; }
function productRail() { return `<div class="product-rail" data-horizontal>${['product-m7','product-m8','product-m9','product-m7'].map((n,i)=>`<button aria-label="M${i+7}专属">${img(n,'车型专属')}</button>`).join('')}</div>`; }
// The four D19-E192 cards share their identity with search, gallery and local checkout.
const featuredProducts = [
  {id:'charger', title:'华为家充桩 7kW', price:'3800', thumb:d19('wallbox')},
  {id:'tent', title:'电动车顶帐篷 适配G9', price:'19800', originalPrice:'29800', thumb:d19('tent'),
    gallery:[d19('tent')], category:'户外出行', sku:'G9 适配款', fit:'G9', provenance:'D19-E192，只有商品卡，详情为项目模拟'},
  {id:'mate-x8', title:'HUAWEI Mate X8', price:'13999', thumb:d19('mate-x8'),
    detailTitle:'【鸿蒙智行专享】HUAWEI Mate X8 12GB+512GB 雪域白',
    gallery:[d19('mate-x8-open'),d19('mate-x8-side')], category:'数码智能', sku:'雪域白 12GB+512GB',
    service:'官方正品', points:'125,991', benefits:['每日10:08限时购买', '车主专享', '12/03–12/31 满额赢好礼', '麒麟9050 Pro'],
    services:['官方正品','7天无理由退货','满48元包邮','退换货上门取件'], terms:'D19-E196', provenance:'D19-E192–D19-E199'},
  {id:'charging-gun', title:'充放电一体枪', price:'1280', thumb:d19('power'),
    gallery:[d19('gun-product'),d19('gun-charge'),d19('gun-camp')], category:'充电补能',
    sceneTitles:['户外用电 应急补能','便携充电 随时补能','户外取电 用电无忧'],
    sceneNotes:['充电取电自由切换，解锁便携出行用电体验','支持 10/16A 电流，三脚插头插入插座，自动开启充电模式','插头连接取电插排，切换取电模式，支持 3500W 功率'],
    benefits:['12/03–12/31 满额赢好礼'], more:'D19-E202', terms:'D19-E204',
    sku:'标准版',service:'下单享包邮',fit:'全系车型',points:'11,520',services:['下单享包邮','第三方商家提供商品、发货开票及售后服务'],provenance:'D19-E201–E206'},
];
// Different catalogue variants can share a display name. Keep separate product IDs across preview, detail and order.
const shelfProducts = [
  {id:'gun10',title:'充放电一体枪 适配全系',detailTitle:'充放电一体枪 10米套装 适配全系',
    price:'1399',originalPrice:'1580',thumb:d19('shop-gun10'),gallery:[d19('shop-gun10-detail'),d19('shop-gun10-cable')],
    category:'充电补能',sku:'10米套装',fit:'全系车型',points:'12,591',
    benefits:['12/03–12/31 限时直降181元','新国标3C认证'],service:'下单享包邮',
    services:['下单享包邮','由第三方商家提供商品、发货开票及售后服务'],provenance:'D19-E931–D19-E935',terms:'D19-E934'},
  {id:'music-year',title:'网易云音乐会员',detailTitle:'网易云音乐黑胶VIP会员 年卡',price:'216',points:'1,944',
    category:'软件服务',digital:true,thumb:d19('shop-music'),gallery:[d19('shop-music-detail')],
    service:'由华为终端有限公司提供商品、开票等服务',sku:'黑胶VIP会员 年卡',fit:'全系车型',
    benefits:['12/03–12/31 满额赢好礼','海量曲库','无损音质','车机手机畅听'],provenance:'D19-E919–D19-E924'},
];
function products(promo=false) {
  if (promo) return '<div class="products" data-evidence="D19-E192">' + featuredProducts.map(item =>
    '<article class="product" data-product-id="' + item.id + '"><img alt="' + item.title +
    '" src="' + item.thumb + '"><p>' + item.title + '</p><span>¥' + item.price +
    (item.originalPrice ? '<s>¥' + item.originalPrice + '</s>' : '') + '</span></article>').join('') + '</div>';
  const list=[['product-etc1','隐藏式内置ETC V9/Z7…','499'],['product-etc2','隐藏式内置ETC M9/M…','499'],['product-charger','华为家充桩 7kW','3800'],['product-ads','ADS 高阶功能包', '720']]; return `<div class="products">${list.map(([photo,title,price])=>`<article class="product">${img(photo,title)}<p>${title}</p><span>¥${price}</span></article>`).join('')}</div>`; }
function shop(index=0) { return index===0 ? `<div class="shop-content"><div class="shop-banner">${img('select-banner','开新日，多款新品上架')}</div>${productRail()}<div class="shop-section">${sectionTitle('双12')}${products(true)}${sectionTitle('今日上新')}${products()}</div></div>` : `<div class="shop-section">${sectionTitle(channels.select[index])}${products()}${products()}</div>`; }
function settings(items) { return `<div class="settings-list">${items.map(([label,ico,sub='',end=''])=>`<button class="settings-item">${svg(ico)}<span>${label}${sub?`<small>${sub}</small>`:''}</span>${end?`<em>${end}</em>`:''}${svg('chevron')}</button>`).join('')}</div>`; }
function car() { return `<div class="car-content"><div class="car-top"><span class="door-pill"><i></i>车门未关</span><button class="charge-pill">${svg('bolt')}充电服务 ${svg('chevron')}</button></div><div class="range"><strong>303</strong><span><small>SUM</small>km</span><p>电量 57%</p><i><b></b></i></div><div class="car-model">${img('car-model','问界M8纯电Max+')}<div class="car-placeholder"><svg viewBox="0 0 360 160"><path d="m35 90 47-13 47-49h111l48 48 37 22-6 28H36Z"/><path d="m90 76 46-41h98l34 40Z"/><circle cx="91" cy="119" r="25"/><circle cx="271" cy="119" r="25"/></svg><button data-download>下载车辆资源</button></div></div><div class="rail-indicator"><i></i></div><div class="car-caption">车辆不在线 更新于 03/24 18:53 <small>♧ NFC</small><br>ADS 高阶功能包（未生效） ${svg('info')}</div><div class="control-rail" data-horizontal>${[['车锁','lock'],['后备箱','trunk'],['车窗','window'],['闪灯鸣笛','sound'],['前备箱','trunk']].map(([label,ico],i)=>`<button class="control${i===0?' selected':''}" aria-label="${label}"><b>${svg(ico)}</b><span>${label}</span></button>`).join('')}</div><div class="rail-indicator control-indicator"><i></i></div><div class="info-grid"><section class="climate"><header><b class="fan">✤</b><span>空调</span><button aria-label="空调开关">${svg('power')}</button></header><div class="temperature"><button aria-label="降低温度">−</button><strong>20.5</strong><button aria-label="升高温度">＋</button></div><small>车内温度: 23.3°C</small></section><div class="info-stack"><section><header><b class="pin">${svg('pin')}</b>位置</header><small>1064km · 停泊中</small></section><section><header><b class="bolt">${svg('bolt')}</b>电量</header><small>57% · 未充电</small></section></div></div>${settings([['数字车钥匙','key','未开通'],['遥控泊车','park'],['泊车代驾辅助','park'],['哨兵模式','shield','未开启'],['智慧场景','cube'],['一键备车','car'],['冷暖箱','book'],['车辆状态','wheel']])}<div class="car-more"><img src="./assets/d19/new-car.webp" alt="了解新车"><button type="button" class="invite-card" aria-label="邀请好友"><img src="./assets/d19/invite.webp" alt=""><span hidden>邀请好友</span></button><img src="./assets/d19/charge.webp" alt="立即充电"></div></div>`; }
function service() { return `<div class="service-content">${sectionTitle('充电服务')}<div class="charging-card">${img('service-banner','App所有充电站均可积分充电')}<div class="charging-actions">${[['scan','扫码充电'],['location','最优站点'],['people','我的充电']].map(([ico,n])=>`<button>${svg(ico)}<span>${n}</span></button>`).join('')}</div></div>${sectionTitle('维保服务')}<section class="maintenance"><div><strong>已行驶里程</strong><small class="odo">1,200 km</small></div><div><strong>距离下次保养</strong><small class="due">剩余 18,800 km / 240 天</small></div><div class="progress-track"><i></i></div><span class="maintenance-note" hidden>2个零配件待检查或保养</span><button class="book-service">去预约</button></section>${sectionTitle('服务门店')}<article class="store">${img('store','华为深圳天安云谷店')}<div><strong>华为深圳天安云谷店</strong><p>深圳市龙岗区坂田街道雪岗路天安云谷产业园2期4栋119-1、120</p><button aria-label="门店导航">${svg('location')}<small>1.01km</small></button></div></article>${sectionTitle('更多服务')}<div class="service-grid">${[['book','ETC服务'],['clock','预约服务'],['pin','道路救援'],['shield','车险'],['wheel','预约试驾'],['cube','体验中心'],['car','智选购车'],['grid','金融试算器'],['charger','我的家充桩'],['car','置换服务'],['car','尊出行'],['grid','软件'],['book','车主指南']].map(([ico,n],i)=>`<button style="--service-color:${[1,5].includes(i)?'#ffad1b':i>5?'#51c7b6':'#43b6dd'}">${svg(ico)}<span>${n}</span></button>`).join('')}</div></div>`; }
function mine() { return `<div class="mine-content"><section class="profile"><div class="profile-top">${img('profile-avatar','头像')}<div><strong>耄耋寻欢</strong><p><b>M6</b> <b>M7</b> <span>🏅</span></p></div>${svg('chevron')}</div><div class="stats">${[['7','发布'],['31','收藏'],['46','关注'],['21','粉丝']].map(([n,t])=>`<button><strong>${n}</strong><span>${t}</span></button>`).join('')}</div></section><div class="shortcuts"><button><strong>我的车辆</strong><small>问界M8纯电Ultra</small><i>${navIcon('car')}</i></button><button><strong>我的订单</strong><small>精选/充电/购车等</small><i>${svg('book')}</i></button></div>${settings([['浏览记录','clock'],['邀请好友','people'],['我的积分','coins','','0'],['我的家充桩','charger'],['我的活动','bookmark']])}${settings([['预约试驾','wheel'],['新手考试','edit'],['车屏互联','screens'],['车主权益','diamond'],['车主指南','book']])}${settings([['设置','gear'],['服务热线','phone'],['意见反馈','edit'],['帮助中心','help'],['关于我们','info']])}</div>`; }

const host = document.createElement('div'); host.className='page-host';
const nav = document.createElement('nav'); nav.className='bottom-nav'; nav.setAttribute('aria-label','一级导航');
nav.innerHTML=Object.entries(names).map(([id,name])=>`<button data-main="${id}" aria-label="切换到${name}">${navIcon(id)}<span>${name}</span></button>`).join('');
screen.append(host,nav);
// Private r06 references E1386/E1396 show current-first ordering independent of default.
// All vehicle values here are fictional. Never send a command or persist a selection.
const garage=[
  {model:'问界M8纯电Max+',range:303,charge:57,temp:20.5,odo:1060,days:84,image:'./assets/journeys/max.webp'},
  {model:'问界M8纯电Ultra',range:null,charge:null,temp:25,odo:124,days:90,image:'./assets/journeys/ultra.webp',default:true},
  {model:'问界M6增程Ultra',managed:true,image:'./assets/journeys/m6.webp',range:null,charge:null,temp:25,odo:0,days:0}
];
function paintVehicle(){
  const v=garage[0],car=pages.get('car'),service=pages.get('service');
  // The independent demo owns vehicle paint once it replaces the gallery trigger.
  if(car?.querySelector('.garage-trigger')){
    const list=car.querySelector('.settings-list');
    if(!list.querySelector('[data-managed]')){
      const holder=document.createElement('div');
      holder.innerHTML=settings([['行车报告','book'],['充电统计','bolt'],['车辆软件版本','gear']]);
      for(const el of holder.querySelectorAll('button')){el.dataset.managed='';list.append(el)}
    }
    list.querySelectorAll('[data-managed]').forEach(el=>el.hidden=!v.managed);
    car.querySelector('.garage-trigger').textContent=v.model+' ▾';
    car.querySelector('.range strong').textContent=v.range??'--';
    car.dataset.powertrain=v.managed?'erev':'ev';
    const range=car.querySelector('.range');
    if(!range.querySelector('.range-fuel')) range.insertAdjacentHTML('beforeend','<div class="range-fuel">燃油 --<i></i></div>');
    range.querySelector('.range-fuel').hidden=!v.managed;
    range.querySelector('small').textContent=v.managed?'--':v.default?'CLTC':'SUM';
    range.querySelector('p').textContent=v.charge==null?'电量 --':'电量 '+(v.charge??'--')+'%';
    car.querySelector('.range i b').style.width=(v.charge||0)+'%';
    car.querySelector('.info-stack section:last-child small').textContent=(v.charge??'--')+'% · '+(v.managed?'未知':'未充电');
    car.querySelector('.temperature strong').textContent=v.temp.toFixed(1);
    const photo=car.querySelector('.car-model>img');
    photo.dataset.legacyMedia='garage';photo.src=d19(v.managed ? 'm6' : v.default ? 'm8-ultra-offline' : 'm8-max');
    photo.alt=v.default ? v.model+' · 离线画面未显示车辆' : v.model;
    car.dataset.scenery='horizon';
    car.dataset.vehicle=v.managed?'m6':v.default?'ultra':'max';
    car.querySelector('.compact-alert').innerHTML='<i></i>'+(v.default?'3项':'1项');
    car.querySelector('.climate>small').textContent=v.managed?'车内温度: 0°C':v.default?'车内温度: 20.0°C':'车内温度: 23.3°C';
    car.querySelector('.info-stack section:first-child small').textContent=v.managed?'-- · 停泊中':v.default?'1076km · 停泊中':'1064km · 停泊中';
    for(const item of car.querySelectorAll('.settings-item:not([data-managed])')) item.hidden=v.managed&&item.textContent.includes('智慧场景');
    car.querySelector('.car-caption').firstChild.textContent='车辆不在线 · 示例 '+(v.managed?'02/04 10:32':v.default?'09/23 16:52':'03/24 18:53')+' ';
    car.querySelector('.door-pill').innerHTML='<i></i>'+(v.managed?'胎压异常':v.default?'车门未锁等3项提醒':'车门未关');
    car.querySelector('.control[aria-label=车窗]')?.classList.toggle('selected',!!v.default);
    car.querySelector('.control[aria-label=车锁]')?.classList.toggle('selected',!v.managed);
    window.Journeys?.paintRail?.(v);
  }
  window.HimaIntegration?.syncHome();
  if(service){
    service.querySelector('.maintenance').classList.toggle('overdue',!!v.managed);
    service.querySelector('.maintenance strong').textContent=v.managed?'已行驶里程（增程器）':'已行驶里程';
    service.querySelector('.odo').textContent=v.managed?'0 km（0 km）':v.odo+' km';
    service.querySelector('.due').textContent=v.managed?'剩余5000 km / 0 天':'剩余'+(20000-v.odo)+' km / '+v.days+' 天';
    service.querySelector('.maintenance-note').hidden=!v.managed;
    service.querySelector('.progress-track i').style.width=(v.managed?100:Math.min(100,100*(365-v.days)/365))+'%';
  }
}
function setupVehiclePage(page){
  paintVehicle();
  const trigger=page.querySelector('.garage-trigger');
  const scrim=document.createElement('div');
  scrim.className='owner-panel';scrim.hidden=true;page.append(scrim);
  function close(){
    scrim.hidden=true;trigger.setAttribute('aria-expanded','false');
    page.querySelector('.plain-scroll').inert=false;
  }
  page.closeOwnerPanel=close;
  trigger.onclick=()=>{
    if(!scrim.hidden){close();return;}

      scrim.innerHTML='<div class="owner-list">'+garage.map((v,i)=>`<button class="vehicle-option" aria-pressed="${!i}">${v.image?`<img data-legacy-media="garage" src="${v.image}" alt="">`:'<b class="model-code">M6</b>'}<span>${v.model} ${v.default?'<em>默认</em>':''}<small>${v.managed?'我管理的车辆':'授权我的车辆'}</small></span></button>`).join('')+'</div>';
      scrim.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
        garage.unshift(...garage.splice(i,1));paintVehicle();close();
        page.querySelector('.plain-scroll').scrollTop=0;trigger.focus({preventScroll:true});
      });
    scrim.hidden=false;trigger.setAttribute('aria-expanded','true');
    page.querySelector('.plain-scroll').inert=true;
    scrim.scrollTop=0;
  };
  scrim.onclick=e=>{if(e.target===scrim)close()};
  document.addEventListener('keydown',e=>{if(!scrim.hidden&&e.key==='Escape'){close();trigger.focus({preventScroll:true})}});
}
function createPage(id) {
  const page=document.createElement('section'); page.className=`main-page ${id}-page`; page.dataset.page=id;
  const isChannel=!!channels[id];
  page.innerHTML=`<header class="app-header">${status()}<div class="title-bar">${isChannel?`<div class="channel-tabs" role="tablist">${channels[id].map((title,i)=>`<button class="channel-tab" data-channel="${i}" role="tab">${title}</button>`).join('')}</div>`:`<h1>${id==='car'?'<button class="garage-trigger" aria-expanded="false">问界M8纯电Max+ ▾</button>':names[id]}</h1>${id==='car'?'<span class="compact-alert"><i></i>1项</span>':''}`}<div class="header-tools">${id==='mine'?tool('qr','个人二维码'):''}${tool(id==='discover'?'plus':id==='select'?'menu':'scan',id==='select'?'全部分类':id==='discover'?'发布':'扫一扫',id==='select'?'data-category':'')}${tool(id==='select'?'search':'bell',id==='select'?'搜索':'消息')}</div></div></header>${isChannel?`<div class="tab-viewport"><div class="tab-track">${(id==='discover'?[recommend,moments,plaza,collection]:[()=>shop(0),()=>shop(1),()=>shop(2),()=>shop(3)]).map((render,i)=>`<section class="tab-panel" role="tabpanel" data-panel="${i}"><div class="scroll-content">${render()}</div><div class="panel-loader" hidden><span class="loading-ring"></span><span>正在加载…</span></div></section>`).join('')}</div></div>`:`<div class="plain-scroll"><div class="scroll-content">${({car,service,mine})[id]()}</div></div>`}`;
  host.append(page); pages.set(id,page);
  if(id==='car')setupVehiclePage(page);
  if(id==='service')paintVehicle();
  const collectionToolbar=page.querySelector('.collection-actions');
  if(collectionToolbar) {page.append(collectionToolbar);collectionToolbar.hidden=state.channel.discover!==3;}
  if(id==='car') page.querySelector('.car-placeholder>svg').outerHTML=img('car-placeholder','车辆资源未下载');
  if(isChannel) setupChannels(page,id);
  page.querySelectorAll('.tab-panel,.plain-scroll').forEach(scroller=>setupScroller(scroller,page,id));
  page.querySelectorAll('[data-horizontal]').forEach(setupHorizontal);
  page.querySelectorAll('.banner-carousel').forEach(setupBanner);
  page.querySelectorAll('.like,.save,.follow').forEach(button=>button.addEventListener('click',()=>{
    const selected=button.getAttribute('aria-pressed')!=='true'; button.setAttribute('aria-pressed',String(selected));
    if(button.classList.contains('follow')) button.textContent=selected?'已关注':'关注';
    if(button.classList.contains('like')) {const count=button.querySelector('span'); if(count) count.textContent=Number(count.textContent)+(selected?1:-1);}
  }));
  page.querySelectorAll('.brand').forEach(button=>button.addEventListener('click',()=>{
    const row=button.closest('.brand-filter'); row.querySelectorAll('.brand').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
    button.scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'nearest',inline:'nearest'});
    const panel=row.os7Panel||button.closest('.tab-panel'); const index=[...button.parentElement.children].indexOf(button);
    panel.querySelectorAll('.feed-card,.d19-lead').forEach(card=>card.hidden=index!==0&&Number(card.dataset.brand)!==(index-1)%3);
  }));
  page.querySelectorAll('[data-layout]').forEach(button=>button.addEventListener('click',()=>{
    const panel=button.closest('.brand-filter').os7Panel||button.closest('.tab-panel'); const single=panel.classList.toggle('single-layout'); button.innerHTML=svg(single?'single':'grid'); button.setAttribute('aria-pressed',String(single));
  }));
  page.querySelectorAll('[data-category]').forEach(button=>{if(id==='select') button.addEventListener('click',openCategory);});
  page.querySelectorAll('[data-download]').forEach(button=>button.addEventListener('click',showDownload));
  page.querySelectorAll('.control,.climate button').forEach(button=>button.addEventListener('click',()=>showToast('车辆不在线')));
  return page;
}
function activeScroller(page=pages.get(state.main)) {return page.querySelector(channels[state.main]?`[data-panel="${state.channel[state.main]}"]`:'.plain-scroll');}
function updateChrome(page,id) {
  const scroller=page.querySelector(channels[id]?`[data-panel="${state.channel[id]}"]`:'.plain-scroll');
  const y=scroller.scrollTop;
  if(id==='select') {
    page.style.setProperty('--header-fill',1);
  }
  if(id==='car') page.classList.toggle('car-scrolled',y>26);
}
function switchMain(id) {
  if(!names[id]) return;
  if(id===state.main&&pages.has(id)&&!pages.get(id).hidden) return;
  pages.get(state.main)?.closeOwnerPanel?.();
  closeLayer(); state.main=id;
  const page=pages.get(id)||createPage(id);
  for(const [key,value] of pages) {value.hidden=key!==id;value.inert=key!==id;}
  nav.querySelectorAll('button').forEach(button=>{const active=button.dataset.main===id;button.classList.toggle('active',active);button.setAttribute('aria-current',active?'page':'false');});
  page.classList.toggle('car-ready',state.carReady);
  updateChrome(page,id);updateGuide();
  // Bottom-tab navigation in the recording does not translate pages sideways.
  if(id==='car'&&!state.carReady&&!state.downloading) setTimeout(()=>{if(state.main==='car')showDownload();},420);
}
function updateGuide() {
  const c=channels[state.main], i=state.channel[state.main]||0;
  document.querySelector('#pageTitle').textContent=names[state.main]+(c?` · ${c[i]}`:'');
  document.querySelector('#pageStep').textContent=c?`频道 ${i+1} / ${lastChannel(state.main)+1}`:'上下滑动浏览';
  document.querySelector('#previousButton').disabled=!c||i===0;
  document.querySelector('#nextButton').disabled=!c||i===lastChannel(state.main);
  if(window.HimaBench?.ready)return;
  const url=new URL(location.href);url.searchParams.set('page',state.main);url.searchParams.delete('step');
  if(c)url.searchParams.set('channel',i);else url.searchParams.delete('channel');
  if (url.href !== location.href) history.replaceState(history.state,'',url);
}
function setupChannels(page,id) {
  const viewport=page.querySelector('.tab-viewport'),track=page.querySelector('.tab-track');
  const channelWidth=()=>adaptiveViewport ? viewport.clientWidth || W : W;
  const offsetFor=(index,offset=0)=>adaptiveViewport
    ? `calc(${-index*100}% + ${offset}px)`
    : `${-index*W+offset}px`;
  const visited=new Set([state.channel[id]]);
  const setIndex=(next,load=true,interaction='tap',releaseSpeed=0)=>{
    const max=interaction==='archive'||interaction==='instant'?3:lastChannel(id);
    const index=Math.max(0,Math.min(max,next)); const changed=index!==state.channel[id]; state.channel[id]=index;
    const swipeDuration=Math.max(150,Math.min(260,240-Math.abs(releaseSpeed)*70));
    if(page.os7Motion) page.os7Motion.to(-index*W, interaction, releaseSpeed);
    else {
      track.style.transitionDuration=reducedMotion||interaction!=='swipe'?'0ms':`${swipeDuration}ms`;
      track.style.transitionTimingFunction='cubic-bezier(.2,.78,.2,1)';
      track.style.transform=`translate3d(${offsetFor(index)},0,0)`;
    }
    page.querySelectorAll('.channel-tab').forEach((tab,i)=>{tab.hidden=i>lastChannel(id);tab.classList.toggle('active',i===index);tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
    page.querySelectorAll('.tab-panel').forEach((panel,i)=>panel.inert=i!==index);
    const toolbar=page.querySelector('.collection-actions');if(toolbar)toolbar.hidden=index!==3;
    if(changed&&load&&!visited.has(index)&&!page.os7Motion) {
      visited.add(index);
      const panel=page.querySelector(`[data-panel="${index}"]`),loader=panel.querySelector('.panel-loader');
      loader.hidden=false;loader.classList.remove('chrome-ready');panel.setAttribute('aria-busy','true');
      // The recording switches tapped channels immediately. Dynamic restores
      // its filter chrome first, while the feed remains in the loading state.
      if(id==='discover'&&index===1)setTimeout(()=>loader.classList.add('chrome-ready'),230);
      const duration=id==='discover'?(index===3?980:1080):720;
      setTimeout(()=>{loader.hidden=true;loader.classList.remove('chrome-ready');panel.removeAttribute('aria-busy');},duration);
    }
    updateChrome(page,id);if(state.main===id)updateGuide();
    page.dispatchEvent(new Event('channelchange'));
  };
  page.setChannel=setIndex;
  page.querySelectorAll('[data-channel]').forEach(button=>button.addEventListener('click',()=>setIndex(Number(button.dataset.channel),true,'tap')));
  let drag;
  viewport.addEventListener('pointerdown',event=>{
    if(event.button>0||event.target.closest('[data-horizontal],.collection-actions'))return;
    const scale=screenScale();
    drag={id:event.pointerId,x:event.clientX/scale,y:event.clientY/scale,last:event.clientX/scale,time:performance.now(),speed:0,axis:null,dx:0,start:page.os7Motion?.position()};
  });
  viewport.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const scale=screenScale(),x=event.clientX/scale,y=event.clientY/scale,dx=x-drag.x,dy=y-drag.y,now=performance.now();
    if(!drag.axis&&Math.hypot(dx,dy)>7) {
      drag.axis=Math.abs(dx)>Math.abs(dy)*1.15?'x':'y';
      if(drag.axis==='x'&&page.os7Motion)drag.start=page.os7Motion.grab();
    }
    if(drag.axis!=='x')return;
    event.preventDefault();viewport.setPointerCapture(event.pointerId);blockedClick=now+350;
    drag.speed=(x-drag.last)/Math.max(8,now-drag.time);drag.last=x;drag.time=now;drag.dx=dx;
    const index=state.channel[id],edge=index===0&&dx>0||index===lastChannel(id)&&dx<0;
    const width=channelWidth();
    const offset=edge?Math.sign(dx)*width*.16*(1-Math.exp(-Math.abs(dx)/width)):Math.max(-width,Math.min(width,dx));
    if(page.os7Motion) page.os7Motion.drag(drag.start+offset);
    else {track.style.transitionDuration='0ms';track.style.transform=`translate3d(${offsetFor(index,offset)},0,0)`;}
  });
  function end(event) {
    if(!drag||event.pointerId!==drag.id)return;
    const last=drag;drag=null;if(last.axis!=='x')return;
    const recent=performance.now()-last.time<90?last.speed:0;
    if(page.os7Motion) {
      const target=event.type==='pointercancel'?last.start:page.os7Motion.position()+recent*140;
      const origin=Math.round(-last.start/W);
      const next=Math.max(origin-1,Math.min(origin+1,Math.round(-target/W)));
      setIndex(next,true,'swipe',event.type==='pointercancel'?0:recent);
      return;
    }
    const advance=event.type!=='pointercancel'&&(Math.abs(last.dx)>channelWidth()*.25||Math.abs(recent)>.45&&Math.abs(last.dx)>14);
    setIndex(state.channel[id]+(advance?(last.dx<0?1:-1):0),true,'swipe',recent);
  }
  viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
  setIndex(state.channel[id],false,'instant');
}
function setupScroller(scroller,page,id) {
  let drag,momentum,refreshTimer;
  const content=scroller.querySelector('.scroll-content');
  const canRefresh=id==='discover'&&Number(scroller.dataset.panel)<3;
  const refresh=document.createElement('div');refresh.className='pull-refresh';refresh.innerHTML='<span class="loading-ring"></span><span>下拉刷新</span>';
  if(canRefresh)scroller.prepend(refresh);
  scroller.addEventListener('scroll',()=>updateChrome(page,id),{passive:true});
  function pull(y){const offset=Math.max(0,Math.min(96,y*.42));content.style.transform=`translateY(${offset}px)`;refresh.style.height=`${offset}px`;refresh.lastElementChild.textContent=offset>57?'松开刷新':'下拉刷新';return offset;}
  scroller.addEventListener('pointerdown',event=>{
    if(event.button>0)return;cancelAnimationFrame(momentum);
    const scale=screenScale();
    drag={id:event.pointerId,x:event.clientX/scale,y:event.clientY/scale,last:event.clientY/scale,time:performance.now(),speed:0,axis:null,mouse:event.pointerType==='mouse',pull:0};
  });
  scroller.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const scale=screenScale(),x=event.clientX/scale,y=event.clientY/scale,dy=y-drag.y,dx=x-drag.x;
    if(!drag.axis&&Math.hypot(dx,dy)>7)drag.axis=Math.abs(dy)>Math.abs(dx)?'y':'x';
    if(drag.axis!=='y'||!drag.mouse)return;
    event.preventDefault();scroller.setPointerCapture(event.pointerId);blockedClick=performance.now()+350;
    if(canRefresh&&scroller.scrollTop===0&&dy>0&&!refreshTimer){drag.pull=pull(dy);return;}
    const now=performance.now();drag.speed=(drag.last-y)/Math.max(8,now-drag.time);scroller.scrollTop+=drag.last-y;drag.last=y;drag.time=now;
  });
  function finishPull(offset,cancelled){
    content.style.transition='transform 240ms ease-out';refresh.style.transition='height 240ms ease-out';
    if(offset>57&&!cancelled){content.style.transform='translateY(58px)';refresh.style.height='58px';refresh.classList.add('refreshing');refresh.lastElementChild.textContent='正在刷新…';refreshTimer=setTimeout(()=>{refresh.classList.remove('refreshing');refresh.lastElementChild.textContent='✓ 刷新完成';setTimeout(()=>{content.style.transform='';refresh.style.height='0px';refreshTimer=null;},350);},650);}
    else{content.style.transform='';refresh.style.height='0px';}
    setTimeout(()=>{content.style.transition='';refresh.style.transition='';},250);
  }
  function end(event){
    if(!drag||event.pointerId!==drag.id)return;const last=drag;drag=null;
    if(last.pull){finishPull(last.pull,event.type==='pointercancel');return;}
    if(!last.mouse||last.axis!=='y'||event.type==='pointercancel')return;
    let speed=performance.now()-last.time<90?Math.max(-3,Math.min(3,last.speed)):0,previous=performance.now();
    const tick=now=>{const dt=Math.min(32,now-previous);previous=now;const before=scroller.scrollTop;scroller.scrollTop+=speed*dt;speed*=Math.exp(-dt/240);if(Math.abs(speed)>.02&&before!==scroller.scrollTop&&!page.hidden)momentum=requestAnimationFrame(tick);};
    momentum=requestAnimationFrame(tick);
  }
  scroller.addEventListener('pointerup',end);scroller.addEventListener('pointercancel',end);
  scroller.addEventListener('wheel',()=>cancelAnimationFrame(momentum),{passive:true});
  // Touch gets browser-native inertia; intercept only an outward pull at top.
  let touch;
  scroller.addEventListener('touchstart',event=>{if(canRefresh&&scroller.scrollTop===0&&!refreshTimer&&event.touches.length===1){touch={x:event.touches[0].clientX,y:event.touches[0].clientY,offset:0};}else touch=null;},{passive:true});
  scroller.addEventListener('touchmove',event=>{if(!touch)return;const dx=event.touches[0].clientX-touch.x,dy=event.touches[0].clientY-touch.y;if(dy>7&&dy>Math.abs(dx)*1.2&&scroller.scrollTop===0){if(event.cancelable)event.preventDefault();touch.offset=pull(dy/(screenScale()));blockedClick=performance.now()+350;}},{passive:false});
  scroller.addEventListener('touchend',()=>{if(touch?.offset)finishPull(touch.offset,false);touch=null;},{passive:true});
  scroller.addEventListener('touchcancel',()=>{if(touch?.offset)finishPull(touch.offset,true);touch=null;},{passive:true});
}
function setupHorizontal(element) {
  if(element.classList.contains('banner-carousel'))return;
  if(element.classList.contains('control-rail') && !document.querySelector('.demo-shell .rx-journeys')) {
    const indicator=element.parentElement.querySelector('.control-indicator');
    if (indicator) {
      const update=()=>{
        if(!element.clientWidth) return;
        const extra=element.scrollWidth-element.clientWidth;
        const count=extra<=1?1:Math.ceil((element.scrollWidth-1)/element.clientWidth);
        const progress=extra>0?Math.max(0,Math.min(1,element.scrollLeft/extra)):0;
        indicator.dataset.pages=String(count);
        indicator.setAttribute('aria-hidden','true');
        indicator.style.setProperty('--segments',count);
        indicator.style.setProperty('--rail-progress',progress);
      };
      element.addEventListener('scroll',update,{passive:true});
      new ResizeObserver(update).observe(element);
      new MutationObserver(update).observe(element,{childList:true});
      update();
    }
    // D19-E997..1004 establish direction and end points. Project tuning only:
    // native touch scrolling plus mouse flick and bounded settling.
    let press;
    element.addEventListener('pointerdown',event=>{
      if(event.pointerType!=='mouse'||event.button!==0)return;
      const x=event.clientX;
      press={id:event.pointerId,x,y:event.clientY,left:element.scrollLeft,last:x,time:event.timeStamp,velocity:0};
    });
    element.addEventListener('pointermove',event=>{
      if(!press || press.id!==event.pointerId)return;
      const dx=event.clientX-press.x, dy=event.clientY-press.y;
      if(!press.active) {
        if(Math.abs(dx)<7)return;
        if(Math.abs(dy)>Math.abs(dx)){press=null;return;}
        if(element.scrollWidth<=element.clientWidth+1)return;
        press.active=true;
        element.setPointerCapture(event.pointerId);
      }
      event.preventDefault();
      blockedClick=performance.now()+350;
      const scale=screenScale()||1;
      const dt=event.timeStamp-press.time;
      if(dt>0)press.velocity=(press.last-event.clientX)/scale/dt;
      press.last=event.clientX;press.time=event.timeStamp;
      element.scrollLeft=press.left-dx/scale;
    });
    element.addEventListener('pointerup',event=>{
      if(press?.id!==event.pointerId)return;
      if(press.active) {
        const delta=element.scrollLeft-press.left;
        const direction=Math.sign(delta);
        const max=element.scrollWidth-element.clientWidth;
        const fling=event.timeStamp-press.time<105 && Math.abs(press.velocity)>.42;
        const distance=fling||Math.abs(delta)>element.clientWidth*.32 ?
          Math.max(Math.abs(delta),element.clientWidth*.94):Math.abs(delta);
        let next=Math.max(0,Math.min(max,press.left+direction*distance));
        if(max-next<element.clientWidth*.25) next=max;
        else if(next<element.clientWidth*.25) next=0;
        const reduce=document.body.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion:reduce)').matches;
        element.scrollTo({left:next,behavior:reduce?'instant':'smooth'});
        blockedClick=performance.now()+260;
      }
      press=null;
    });
    const cancel=()=>{press=null;};
    element.addEventListener('lostpointercapture',cancel);
    element.addEventListener('pointercancel',cancel);
    return;
  }
  let drag;
  element.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'&&event.button===0)drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:element.scrollLeft};});
  element.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;const dx=event.clientX-drag.x;if(Math.abs(dx)<7||Math.abs(event.clientY-drag.y)>Math.abs(dx))return;element.setPointerCapture(event.pointerId);event.preventDefault();blockedClick=performance.now()+350;element.scrollLeft=drag.left-dx/(screenScale());});
  element.addEventListener('pointerup',()=>drag=null);element.addEventListener('pointercancel',()=>drag=null);
}
function setupBanner(banner) {
  const track=banner.firstElementChild;let index=0,drag,lastInteraction=0;
  const offsetFor=(offset=0)=>adaptiveViewport
    ? `calc(${-index*100}% + ${offset}px)`
    : `${-index*359+offset}px`;
  function settle(next){index=Math.max(0,Math.min(1,next));banner.dataset.slide=index;track.style.transitionDuration=reducedMotion?'0ms':'280ms';track.style.transform=`translateX(${offsetFor()})`;}
  banner.addEventListener('pointerdown',event=>{if(event.button>0)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0};lastInteraction=performance.now();});
  banner.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const dx=(event.clientX-drag.x)/(screenScale());if(Math.abs(dx)<7||Math.abs(event.clientY-drag.y)>Math.abs(dx))return;event.preventDefault();banner.setPointerCapture(event.pointerId);blockedClick=performance.now()+350;drag.dx=dx;track.style.transitionDuration='0ms';track.style.transform=`translateX(${offsetFor(dx*.8)})`;});
  function end(event){if(!drag)return;const dx=drag.dx;drag=null;settle(event.type==='pointercancel'?index:index+(Math.abs(dx)>50?(dx<0?1:-1):0));}
  banner.addEventListener('pointerup',end);banner.addEventListener('pointercancel',end);
  if(reducedMotion)return;
  // The same activity needs a full dwell after *either* hinge comes to rest.
  // Skipping a tick while a leaf is open still lets one fire just after release.
  const period=6500;
  let cycle;
  function advance(){
    if(drag || performance.now()-lastInteraction<period || document.hidden ||
       document.body.dataset.motion==='reduce' || state.main!=='discover' || state.channel.discover!==0 ||
       window.HimaBench?.snapshot().locked || window.BenchHost?.cfg.inspect ||
       document.querySelector('#foldGhost, #mediaGuide[open]'))return;
    settle(1-index);
  }
  function restart(){
    clearInterval(cycle);
    cycle=setInterval(advance,period);
  }
  if(adaptiveViewport)screen.addEventListener('foldsettled',restart);
  restart();
}
function showToast(text){clearTimeout(toastTimer);const toast=document.querySelector('#toast');toast.textContent=text;toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),1600);}
function closeLayer(){if(!layer)return;layer.remove();layer=null;host.inert=false;nav.inert=false;modalTrigger?.focus({preventScroll:true});modalTrigger=null;}
function showDownload(){
  if(state.carReady||state.downloading||state.main!=='car')return;closeLayer();modalTrigger=document.activeElement;
  layer=document.createElement('div');layer.className='modal-layer';layer.innerHTML=`<div class="scrim"></div><section class="resource-sheet" role="dialog" aria-modal="true" aria-label="下载车辆资源包"><p>请下载车辆资源包</p><div><button data-later>下次再说</button><button data-now>现在下载</button></div></section>`;
  screen.append(layer);host.inert=true;nav.inert=true;
  layer.querySelector('[data-later]').addEventListener('click',closeLayer);layer.querySelector('.scrim').addEventListener('click',closeLayer);
  layer.querySelector('[data-now]').addEventListener('click',()=>{state.downloading=true;closeLayer();const page=pages.get('car');const button=page.querySelector('[data-download]');let percent=0;const timer=setInterval(()=>{percent+=10;button.textContent=`下载中 ${percent}%`;if(percent>=100){clearInterval(timer);state.downloading=false;state.carReady=true;page.classList.add('car-ready');}},110);});
  layer.querySelector('[data-later]').focus({preventScroll:true});
}
function openCategory(){
  if (window.Journeys && window.HimaShopCatalog) return Journeys.open('shopCatalog');
  closeLayer();modalTrigger=document.activeElement;layer=document.createElement('section');layer.className='category-page';layer.setAttribute('aria-label','全部分类');
  const categories=['新车必备','今日上新','软件服务','充电补能','车内舒适','数码智能','户外出行','影音娱乐','生活周边','儿童呵护','M7专属','M8专属'];
  layer.innerHTML=`<header>${status()}<div class="category-title">${tool('back','返回','data-back')}<strong>全部分类</strong>${tool('search','搜索')}</div></header><div class="category-body"><nav>${categories.map((name,i)=>`<button class="${i===0?'active':''}">${name}</button>`).join('')}</nav><div class="category-results"><h2>新车必备 <small>软件服务</small></h2>${products()}${products()}</div></div>`;
  screen.append(layer);host.inert=true;nav.inert=true;layer.querySelector('[data-back]').addEventListener('click',closeLayer);layer.querySelector('[data-back]').focus({preventScroll:true});
  layer.querySelectorAll('.category-body nav button').forEach(button=>button.addEventListener('click',()=>{layer.querySelectorAll('.category-body nav button').forEach(b=>b.classList.toggle('active',b===button));layer.querySelector('.category-results h2').textContent=button.textContent;layer.querySelector('.category-results').scrollTop=0;}));
}
screen.addEventListener('pointerdown',()=>{blockedClick=0},true);
screen.addEventListener('click',event=>{if(performance.now()<blockedClick){event.preventDefault();event.stopImmediatePropagation();}},true);
screen.addEventListener('dragstart',event=>event.preventDefault());
nav.addEventListener('click',event=>{const button=event.target.closest('[data-main]');if(button)switchMain(button.dataset.main);});
document.querySelector('#previousButton').addEventListener('click',()=>pages.get(state.main).setChannel?.(state.channel[state.main]-1));
document.querySelector('#nextButton').addEventListener('click',()=>pages.get(state.main).setChannel?.(state.channel[state.main]+1));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){closeLayer();return;}
  if(window.HimaRoutes?.active()||layer||/INPUT|TEXTAREA/.test(event.target.tagName))return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();pages.get(state.main).setChannel?.(state.channel[state.main]+(event.key==='ArrowRight'?1:-1));}
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();activeScroller()?.scrollBy({top:event.key==='ArrowDown'?260:-260,behavior:reducedMotion?'instant':'smooth'});}
});
if (!adaptiveViewport) {
  const resize=()=>{screen.style.transform=`scale(${screenScale()})`;};
  new ResizeObserver(resize).observe(phone);
  resize();
}
switchMain(state.main);
