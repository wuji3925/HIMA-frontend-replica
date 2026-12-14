// Device profiles supply sample windows only. Model-specific insets are mock inputs. Business breakpoints use available space.
(() => {
  // Each row is [name, engineering width, height, pixel width, height, optional design size].
  // Apple pixels are App Store capture dimensions, not the physical panel.
  const hw = 'https://developer.huawei.com/consumer/cn/doc/';
  const apple = 'https://developer.apple.com/design/human-interface-guidelines/';
  const iosLibrary = 'https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=';
  const sources = {
    duoGuide: iosLibrary + 'Layout%2520Guide',
    bezels: iosLibrary + 'Bezels',
    iosStatus: iosLibrary + 'Status%2520Bars',
    iosTabKit: iosLibrary + 'Tab%2520Bars',
    iosTools: iosLibrary + 'Toolbars',
    layout: hw + 'design-guides/design-layout-basics-0000001795579413/',
    fold: hw + 'best-practices/bpta-foldable-guide/',
    triple: hw + 'best-practices/bpta-multi-device-responsive-layout/',
    wide: hw + 'best-practices/bpta-purax-guide/',
    xt: hw + 'best-practices/bpta-matext-guide/',
    hds: hw + 'doccenter-references/api/ui-design-hdstabs#hdsbarwidthrangeoptions',
    tabs: hw + 'design-guides/bottomtab-0000001956787789/',
    practice: hw + 'design-guides/practices-overview-0000001746498066/',
    harmonyKit: 'https://developer.huawei.com/consumer/cn/design/resource/',
    iosKit: 'https://developer.apple.com/design/resources/#ios-apps',
    capture:
      'https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/',
    duo: apple + 'designing-for-iphone-duo',
    iosTabs: apple + 'tab-bars',
    iosSidebar: apple + 'sidebars',
  };
  const devices = {
    harmony: {
      pura70: ['Pura 70', ['直板', 372, 818, 1256, 2760]],
      view: ['Pura X View', ['阔直板', 440, 744, 1320, 2232]],
      purax: ['Pura X', ['内屏', 440, 707, 1320, 2120, [440, 706]], ['外屏', 326, 326, 980, 980]],
      x5: ['Mate X5', ['内屏', 711, 798, 2224, 2496, [712, 798]], ['外屏', 345, 801, 1080, 2504, [346, 802]]],
      xt: [
        'Mate XT',
        ['三屏', 1107, 776, 3184, 2232, [1108, 776]],
        ['双屏', 712, 776, 2048, 2232],
        ['单屏', 350, 776, 1008, 2232],
      ],
      xmax: [
        'Pura X Max',
        ['内屏横向', 939, 664, 2584, 1828, [940, 665]],
        ['内屏竖向', 664, 939, 1828, 2584, [665, 940]],
        ['外屏', 459, 672, 1264, 1848, [460, 672]],
      ],
      kit: ['华为组件库 · 基准画布', ['手机', 360, 792], ['折叠屏', 740, 834]],
      base: ['原版参考画布 · 非机型', ['直板', 392, 827]],
    },
    android: {
      phone: ['Android 标准直板', ['普通', 360, 800], ['宽屏', 412, 915]],
      fold7: ['Galaxy Z Fold7', ['内屏', 720, 799], ['外屏', 360, 840]],
      tri: ['Galaxy Z TriFold', ['内屏', 1080, 792], ['外屏', 360, 840]],
    },
    ios: {
      p18: ['iPhone 18 Pro', ['直板', 402, 874, 1206, 2622]],
      m18: ['iPhone 18 Pro Max', ['直板', 440, 956, 1320, 2868]],
      pro: ['iPhone 17 Pro Max', ['直板', 440, 956, 1320, 2868]],
      iphone: ['iPhone 15 Pro', ['直板', 393, 852, 1179, 2556]],
      se: ['iPhone SE (第 3 代)', ['直板', 375, 667, 750, 1334]],
      duo: ['iPhone Duo', ['内屏', 951, 669, 2853, 2007], ['外屏', 466, 678, 1398, 2034]],
    },
  };
  function profile({ os, model, pose = 0, basis, width, height }) {
    const row = devices[os]?.[model]?.[pose + 1];
    if (!row) return null;
    const [label, w, h, px, py, design] = row;
    const [a, b] = basis === 'design' && design ? design : [w, h];
    const rotated = a !== b && width === b && height === a;
    const custom = !!width && !rotated && (width !== a || height !== b);
    const policy = { purax: 'wide', view: 'wide', xmax: 'wide', xt: 'triple', x5: 'fold', pura70: 'layout' }[model];
    const templateSize =
      model === 'duo'
        ? sources.duoGuide
        : ['p18', 'm18'].includes(model)
          ? sources.bezels
          : model === 'kit'
            ? sources.harmonyKit
            : null;
    return {
      label,
      rotated,
      templateSize,
      custom,
      logical: rotated ? [b, a] : [a, b],
      pixels: px ? (rotated ? [py, px] : [px, py]) : null,
      scale: os === 'ios' ? px / w : null,
      engineering: [w, h],
      design: design || null,
      source:
        templateSize ||
        (os === 'ios'
          ? sources.capture
          : policy
            ? sources[design && basis === 'design' ? 'layout' : policy]
            : null),
      sizeKind: templateSize
        ? os === 'ios'
          ? 'Apple UI Kit 27'
          : '华为 Sketch 基准'
        : os === 'ios'
          ? 'App Store 截图 ÷ 倍率'
          : !px
            ? '项目示例'
            : policy === 'layout' || (design && basis === 'design')
              ? '华为设计尺寸'
              : '华为工程窗口',
      template: os === 'ios' ? sources.iosKit : policy || model === 'kit' ? sources.harmonyKit : null,
    };
  }
  const systems = {
    harmony: {
      unit: 'vp',
      type: 'fp',
      hit: 40,
      material: 'HarmonyOS 7 · 沉浸光感',
      note: '顶部连续模糊，搜索与悬浮导航独立承载。前景文字保持实色。用窗口与避让区驱动 GridRow / GridCol。',
      links: {
        响应式布局:
          'https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-multi-device-responsive-layout/',
        布局基础:
          'https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/',
        沉浸光感: 'https://developer.huawei.com/consumer/cn/doc/design-guides/immersivelight-0000002612101053',
        底部与侧边导航: sources.practice,
        悬浮页签: sources.tabs,
        HdsTabs: sources.hds,
        三折叠: sources.xt,
        组件盘点: './capabilities.html',
      },
    },
    android: {
      unit: 'dp',
      type: 'sp',
      hit: 48,
      material: 'Android · Material 3',
      note: '实体导航面和选中指示器，内容按 WindowSizeClass 重排。通过 WindowInsets 与 FoldingFeature 处理系统栏和铰链。',
      links: {
        窗口等级: 'https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes',
        典型布局: 'https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts',
        折叠感知: 'https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware',
      },
    },
    ios: {
      unit: 'pt',
      type: 'pt',
      hit: 44,
      material: 'iOS · Liquid Glass',
      note: '搜索、导航与工具使用浮动玻璃和边缘高光。内容卡保持实体。Size Class 随系统环境变化，开发读取系统 traits 和 safeAreaInsets。',
      links: {
        'HIG 布局': 'https://developer.apple.com/design/human-interface-guidelines/layout',
        'Liquid Glass': 'https://developer.apple.com/videos/play/wwdc2025/219/',
        'Duo 适配': sources.duo,
        'Tab bars': sources.iosTabs,
        Sidebars: sources.iosSidebar,
      },
    },
  };
  const modes = [
    ['极窄窗口', 'W < 320'],
    ['标准单栏', '320 ≤ W < 420'],
    ['阔屏单栏', '420 ≤ W < 600'],
    ['紧凑横屏', 'W ≥ 600 且 H < 480'],
    ['中型大屏', '600 ≤ W < 840 且 H ≥ 480'],
    ['宽屏大屏', 'W ≥ 840 且 H ≥ 480'],
  ];
  function classify(os, w, h) {
    if (os === 'android')
      return [
        w < 600 ? 'Compact' : w < 840 ? 'Medium' : w < 1200 ? 'Expanded' : w < 1600 ? 'Large' : 'Extra Large',
        h < 480 ? 'Compact' : h < 900 ? 'Medium' : 'Expanded',
      ];
    if (os === 'ios') return ['读取系统 traits'];
    return [
      w < 320 ? 'xs' : w < 600 ? 'sm' : w < 840 ? 'md' : w < 1440 ? 'lg' : 'xl',
      h / w < 0.8 ? 'sm' : h / w < 1.2 ? 'md' : 'lg',
    ];
  }
  function resolve(options) {
    const { os, model, width, height, safe, split = 1, fold, detail = false, pose = 0 } = options;
    const device = profile(options);
    const [w, h] = [Math.floor(width / split), height];
    const book = fold === 'book' && w >= 576,
      table = fold === 'table' && h >= 576;
    const paneW = book ? Math.floor((w - 16) / 2) : w,
      paneH = table ? Math.floor((h - 16) / 2) : h;
    const ios = os === 'ios',
      harmony = os === 'harmony',
      duo = ios && model === 'duo',
      outer = duo && pose === 1;
    // HIG vertical controls are a system placement of tab/tool bars. They are not a sidebar.
    const vertical = duo && paneW >= 348 && paneH >= 466 && (outer || width > height || split > 1);
    const axis = vertical ? (split > 1 || book ? 'left' : 'right') : 'none';
    const modern = ios && model !== 'se';
    const landscape = modern && !duo && paneW > paneH && paneW >= 380;
    // Project clearance budget. Never use as constants in a native app.
    const axisWidth = vertical ? Math.min(80, Math.max(0, paneW - 280)) : 0;
    const left = axis === 'left' ? axisWidth : safe && landscape ? 48 : 0;
    const right = axis === 'right' ? axisWidth : safe && landscape ? 48 : 0;
    const top =
      !safe || vertical || landscape
        ? 0
        : duo
          ? 48
          : ['p18', 'm18'].includes(model)
            ? 62
            : modern
              ? 54
              : ios
                ? 20
                : os === 'android'
                  ? 28
                  : 36;
    const bottom = !safe
      ? 0
      : vertical
        ? 12
        : modern
          ? landscape
            ? 20
            : 34
          : ios
            ? 0
            : os === 'android'
              ? 24
              : 32;
    const titleHeight = harmony ? 56 : paneH - top - bottom < 480 ? 48 : 60;
    const smallAxis = vertical && paneH < 624;
    const tabSize = vertical ? [48, 260] : ios ? [Math.min(paneW - left - right - 32, 346), 62] : null;
    const W = paneW - left - right,
      H = paneH - top - bottom;
    const mode = W < 320 ? 0 : W < 420 ? 1 : W < 600 ? 2 : H < 480 ? 3 : W < 840 ? 4 : 5;
    const rail = os === 'android' && mode === 5 && !detail ? 80 : 0,
      content = W - rail;
    const columns = harmony ? (paneW < 600 ? 4 : paneW < 840 ? 8 : 12) : [4, 4, 4, 8, 8, 12][mode];
    const margin = harmony ? (columns === 4 ? 16 : columns === 8 ? 24 : 32) : mode === 0 ? 12 : 16;
    const gap = harmony ? (columns === 4 ? 8 : columns === 8 ? 12 : 16) : 12;
    const navWidth = harmony ? Math.min(328, content - 2 * margin) : null;
    const navigation = vertical ? 'vertical' : rail ? 'rail' : 'bottom';
    const navLabel = vertical
      ? (axis === 'left' ? '左侧' : '右侧') + '竖向控件'
      : rail
        ? '左侧导航栏'
        : harmony
          ? '悬浮底部页签'
          : ios
            ? '底部 Tab Bar'
            : '底部导航';
    const navSource =
      vertical || duo
        ? sources.duo
        : ios
          ? sources.iosTabs
          : harmony
            ? model === 'xt'
              ? sources.xt
              : sources.practice
            : systems.android.links.典型布局;
    const cards = (minimum, max) =>
      Math.min(max, Math.max(1, Math.floor((content - 2 * margin + gap) / (minimum + gap))));
    const column = (content - 2 * margin - (columns - 1) * gap) / columns;
    return {
      os,
      model,
      device,
      titleHeight,
      smallAxis,
      tabSize,
      navWidth,
      navigation,
      navLabel,
      navSource,
      axis,
      axisWidth,
      outer,
      insetSource: harmony
        ? '参照华为 Sketch 模板上下占位 36 / 32 vp，真机读取窗口避让区'
        : 'Web 模拟值，实机读取系统避让区',
      w,
      h,
      paneW,
      paneH,
      book,
      table,
      left,
      right,
      top,
      bottom,
      W,
      H,
      mode,
      rail,
      content,
      margin,
      gap,
      columns,
      column,
      feed: cards(160, 5),
      products: cards(152, 4), // Each catalog section contains four tiles.
      posts: cards(292, 3),
      platform:
        duo && split === 1 && !book && !table && !device?.custom
          ? [outer ? 'Compact 宽度' : 'Regular 宽度']
          : classify(os, paneW, paneH),
      ratio: (paneH / paneW).toFixed(2),
      unit: systems[os].unit,
    };
  }
  const api = { devices, systems, modes, resolve, profile, sources };
  if (typeof module !== 'undefined') module.exports = api;
  else window.HimaLayout = api;
})();
