// Device profiles supply sample windows only. Model-specific insets are mock inputs. Business breakpoints use available space.
(() => {
  const devices = {
    harmony: {
      pura70: ['Pura 70', ['直板', 372, 818]],
      view: ['Pura X View', ['阔直板', 440, 744]],
      purax: ['Pura X', ['内屏', 440, 707], ['外屏', 326, 326]],
      x5: ['Mate X5', ['内屏', 711, 798], ['外屏', 345, 801]],
      xt: ['Mate XT', ['三屏', 1107, 776], ['双屏', 712, 776], ['单屏', 350, 776]],
      xmax: ['Pura X Max', ['内屏横向', 939, 664], ['内屏竖向', 664, 939], ['外屏', 459, 672]],
      base: ['原版参考画布', ['直板', 392, 827]],
    },
    android: {
      phone: ['Android 标准直板', ['普通', 360, 800], ['宽屏', 412, 915]],
      fold7: ['Galaxy Z Fold7', ['内屏', 720, 799], ['外屏', 360, 840]],
      tri: ['Galaxy Z TriFold', ['内屏', 1080, 792], ['外屏', 360, 840]],
    },
    ios: {
      pro: ['iPhone 17 Pro Max', ['直板', 440, 956]],
      iphone: ['iPhone 15 Pro', ['直板', 393, 852]],
      se: ['iPhone SE (3rd gen)', ['直板', 375, 667]],
      duo: ['iPhone Duo', ['内屏', 951, 669], ['外屏', 466, 678]],
    },
  };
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
      note: '搜索、导航与工具使用浮动玻璃和边缘高光。内容卡保持实体。Size Class 为预览推断，开发读取系统 traits 和 safeAreaInsets。',
      links: {
        'HIG 布局': 'https://developer.apple.com/design/human-interface-guidelines/layout',
        'Liquid Glass': 'https://developer.apple.com/videos/play/wwdc2025/219/',
        'Duo 适配': 'https://developer.apple.com/iphone-duo/prepare/',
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
    if (os === 'ios') return [w >= 600 && h >= 480 ? 'Regular' : 'Compact', h < 480 ? 'Compact' : 'Regular'];
    return [
      w < 320 ? 'xs' : w < 600 ? 'sm' : w < 840 ? 'md' : w < 1440 ? 'lg' : 'xl',
      h / w < 0.8 ? '横向' : h / w < 1.2 ? '近方形' : '纵向',
    ];
  }
  function resolve({ os, model, width, height, safe, split, fold, detail = false }) {
    const [w, h] = [Math.floor(width / split), height];
    const book = fold === 'book' && w >= 576,
      table = fold === 'table' && h >= 576;
    const paneW = book ? Math.floor((w - 16) / 2) : w,
      paneH = table ? Math.floor((h - 16) / 2) : h;
    const ios = os === 'ios',
      modern = ios && model !== 'se';
    const side = safe && modern && paneW > paneH && paneW >= 380;
    const left = side ? (model === 'duo' ? 42 : 48) : 0,
      right = side ? (model === 'duo' ? 12 : 48) : 0;
    const top = !safe ? 0 : side ? 0 : modern ? 54 : ios ? 20 : os === 'android' ? 28 : 38;
    const bottom = !safe ? 0 : modern ? (side ? 20 : 34) : ios ? 0 : os === 'android' ? 24 : 28;
    const W = paneW - left - right,
      H = paneH - top - bottom;
    const mode = W < 320 ? 0 : W < 420 ? 1 : W < 600 ? 2 : H < 480 ? 3 : W < 840 ? 4 : 5;
    const rail = mode === 5 && !detail ? 80 : 0,
      content = W - rail;
    const margin = mode === 0 ? 12 : 16,
      gap = 12;
    const cards = (minimum, max) =>
      Math.min(max, Math.max(1, Math.floor((content - 2 * margin + gap) / (minimum + gap))));
    const columns = [4, 4, 4, 8, 8, 12][mode],
      column = (content - 2 * margin - (columns - 1) * gap) / columns;
    return {
      os,
      model,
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
      platform: classify(os, w, h),
      ratio: (h / w).toFixed(2),
      unit: systems[os].unit,
    };
  }
  const api = { devices, systems, modes, resolve };
  if (typeof module !== 'undefined') module.exports = api;
  else window.HimaLayout = api;
})();
