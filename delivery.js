// Only measurements from mounted elements are reported. Rules without a match remain conditional.
window.HimaDelivery = (() => {
  const hw = 'https://developer.huawei.com/consumer/cn/doc/';
  const platforms = {
    harmony: {
      navigation: hw + 'doccenter-references/api/ui-design-hdsnavigation',
      tabs: hw + 'doccenter-references/api/ui-design-hdstabs',
      material: hw + 'harmonyos-guides/ui-design-hds-component-material',
      settings: hw + 'design-guides/immersivelight-0000002612101053',
      arkNavigation: hw + 'harmonyos-references/ts-basic-components-navigation',
      arkTabs: hw + 'harmonyos-references/ts-container-tabs',
      sheet: hw + 'harmonyos-references/ts-universal-attributes-sheet-transition',
    },
    ios: {
      navigation: HimaLayout.sources.iosTabs,
      typography: 'https://developer.apple.com/design/human-interface-guidelines/typography',
      safe: 'https://developer.apple.com/documentation/uikit/uiview/safeareainsets',
      transparency: 'https://developer.apple.com/documentation/swiftui/environmentvalues/accessibilityreducetransparency',
      glass: 'https://developer.apple.com/videos/play/wwdc2025/219/',
      motion: 'https://developer.apple.com/documentation/swiftui/environmentvalues/accessibilityreducemotion',
    },
    android: {
      navigation: 'https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture',
      window: 'https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes',
      fold: 'https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware',
      insets: 'https://developer.android.com/develop/ui/compose/system/insets',
    },
  };
  const material =
    'HDS 材质接口另需 API 23+。对标题栏和悬浮页签检查 systemMaterialEffect、hdsMaterial.getSystemMaterialTypes()。优先 ADAPTIVE，强弱由系统映射。无 IMMERSIVE 时考虑 SMOOTH，效果关闭、接口不可用或对比不足时用不透明底色。CSS filter 仅作网页模拟。';
  const contracts = {
    head: [
      'HdsNavigation + HdsNavDestination / NavPathStack（API 18+）',
      'ArkUI Navigation（API 8+）',
      'navigation',
      'arkNavigation',
    ],
    tab: ['HdsTabs（API 20+，Stage）', 'ArkUI Tabs（API 7+）', 'tabs', 'arkTabs'],
    sheet: ['ArkUI bindSheet（API 10+）', '实体面板或独立页面', 'sheet'],
  };
  const checks = {
    harmony: '核对 SDK 版本、系统能力与实际避让区。检查标题返回栈、底部页签切换、面板关闭及材质关闭后的可读性。',
    ios: '读取 safeAreaInsets，切换 Dynamic Type、减少动态效果及键盘。导航和操作层优先系统 Liquid Glass，accessibilityReduceTransparency 开启时自绘表面使用实底。复核返回手势、焦点、选中项和正文换行。',
    android:
      '按实际应用窗口获取 WindowSizeClass，分别检查 WindowInsets.systemBars / ime、FoldingFeature 遮挡与分隔、预测返回取消及完成。',
  };
  const other = {
    WAP: '按可视视口和安全区布局，键盘遮挡时滚动到焦点，地图失败回到站点列表。',
    微信小程序: '读取窗口及安全区，原生地图覆盖冲突时切列表，键盘高度变化时上移操作栏。均为建议，不计三端验收。',
  };
  function contract(role) {
    const c = contracts[role];
    if (!c) return null;
    const [api, fallback, ...ids] = c;
    const sheet = role === 'sheet';
    return {
      api,
      capability: sheet
        ? 'SystemCapability.ArkUI.ArkUI.Full。先核对半模态接口，弹层不依赖 HDS。'
        : 'SystemCapability.UIDesign.HDSComponent.Core。回退检查 SystemCapability.ArkUI.ArkUI.Full。',
      material: sheet ? '无可用材质时使用实体内容和遮罩，检查关闭和焦点恢复。' : material,
      fallback,
      official: ids.concat(sheet ? [] : ['material', 'settings']).map((k) => platforms.harmony[k]),
    };
  }
  function describe(snapshot, registry, modules) {
    const layout = snapshot.component,
      page = snapshot.record?.pageId;
    const rules = registry.rules.map((r) => {
      const matches = modules.filter((m) => m.ruleId === r.id);
      const active = !!matches.length;
      const scoped = active && layout && (r.id.startsWith('journey.') || r.id.startsWith('business.'));
      const support = contract(r.id === 'shell.nav' ? 'tab' : r.role);
      const official = [
        ...new Set([
          ...r.sources.filter((s) => s.kind !== 'HIMA 项目').map((s) => s.url),
          ...(support?.official || []),
        ]),
      ];
      const how =
        matches[0]?.how ||
        (typeof r.how === 'string'
          ? r.how
          : r.id === 'shell.nav'
            ? '仅在一级页面按主导航规则选取组件，详情页隐藏'
            : '依赖实例，进入匹配页面后再测量。' + r.accept);
      return {
        id: r.id,
        title: r.title,
        role: r.role,
        active,
        artwork: [...new Set(matches.map(m => m.artwork?.id).filter(Boolean))],
        basis: '组件映射、业务断点与交互为项目建议，官方链接用于核对平台能力',
        evidence: active ? snapshot.evidence : null,
        trigger: r.selector + (scoped ? ' · ' + layout.condition : ''),
        measurement:
          (scoped
            ? layout.driver +
              ' · ' +
              layout.componentBounds.width +
              ' × ' +
              layout.componentBounds.height +
              ' ' +
              snapshot.unit +
              '。'
            : '') + 'DOM 边界除以舞台缩放。未挂载不填尺寸。',
        bounds: matches.map(({ x, y, width, height }) => ({ x, y, width, height })),
        result: how,
        why: r.why,
        api: { ...r.nativeByPlatform, ...(support ? { harmony: support.api } : {}) },
        support,
        official,
        fallback: [
          scoped && layout.fallback,
          support?.fallback || '空间不足时单列滚动，保留原有返回路径与关键操作，材质不可用时用实体底色',
        ]
          .filter(Boolean)
          .join('。'),
        steps: ['打开对应组件，记录应用窗口、分区和可见范围', r.accept, '切换姿态并返回，核对遮挡和状态保留'],
      };
    });
    return { scope: page || snapshot.page, artwork: HimaArt.handoff(), rules, officialReferences: platforms, nativePending: checks, other };
  }
  function markdown(d) {
    const link = (url) =>
      '[' + new URL(url, location.href).pathname.split('/').filter(Boolean).pop() + '](' + url + ')';
    const L = d.layout;
    const rows = [
      '# HIMA · ' + d.page + ' / ' + (d.record?.stateLabel || d.scope),
      d.preview + '。本文件描述目标适配，原版为对照。',
      d.platform + ' · ' + d.model + ' · ' + d.unit + ' · ' + d.nav,
      '证据 ' + d.evidence + '。' + (d.record?.entry || '入口待核') + '。' + (d.record?.gaps.join(' / ') || ''),
      '材质 ' + d.material + ' · ' + d.light + '。透明度偏好 ' + d.transparency + '，动态效果 ' + d.motion + '。',
      '## 测量输入',
      ...['appWindow', 'systemInsets', 'foldFeatures', 'activePane', 'contentBounds', 'platform', 'paneClass'].map(
        (k) => '- ' + k + '  ' + JSON.stringify(L[k]),
      ),
      '- 键盘  ' + JSON.stringify(d.keyboard),
      ...(d.operation ? ['交互  ' + d.operation.policy + ' · ' + d.operation.scope] : []),
      d.grid,
      d.decision,
      ...(d.comparison
        ? [
            '## 同态对照',
            '原版  ' + d.comparison.baseline,
            '目标  ' + d.comparison.layout,
            '保留  ' + d.comparison.retain,
            '回退  ' + d.comparison.fallback,
            ...(d.changes || []).map((c) => '- ' + c.name + '  ' + c.from.join(' / ') + ' → ' + c.to.join(' / ')),
          ]
        : []),
      ...HimaArt.markdown(d.artwork),
      '## 原生待验与补充路径',
      ...Object.entries({ ...checks, ...other }).map(([k, v]) => '- ' + k + ' · ' + v),
      '## 官方资料（平台能力依据，不规定 HIMA 断点）',
      ...Object.entries(platforms).map(([k, v]) => k + ' · ' + Object.values(v).map(link).join(' / ')),
    ];
    for (const r of [...d.rules].sort((a, b) => Number(b.active) - Number(a.active))) {
      rows.push(
        '## ' + r.id + ' · ' + r.title + ' · ' + (r.active ? '已测量' : '未挂载 / 未测量'),
        r.basis,
        '触发  `' + r.trigger + '`',
        '口径  ' + r.measurement + ' ' + r.bounds.map((b) => b.width + ' × ' + b.height).join(' / '),
        '项目策略  ' + r.result,
        r.artwork?.length ? '配图规则  ' + r.artwork.join(' / ') : '',
        '原因  ' + r.why,
        ...Object.entries(r.api).map(([k, v]) => '- ' + k + ' · ' + v),
        r.support ? r.support.capability + r.support.material : '',
        '平台参考  ' + r.official.map(link).join(' / '),
        '回退  ' + r.fallback,
        ...r.steps.map((v, i) => i + 1 + '. ' + v),
      );
    }
    return rows.join('\n\n');
  }
  return { describe, markdown, contract, platforms, checks };
})();
