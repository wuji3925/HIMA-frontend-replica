# HIMA 多端适配工作台 · 开发交付

[爱车与标注](./os7.html?page=car&os=harmony&model=xt&inspect=true) · [iOS 发现](./os7.html?page=discover&os=ios&model=iphone) · [Android 站点](./os7.html?os=android&model=fold7&scene=stations)

在左侧选系统和机型。点选内外屏、单至三屏，或输入逻辑宽高后回车。右侧同时呈现平台窗口等级和 HIMA 页面决策。关闭标注可操作原页面。开启后悬停或点选，点击锁定，Esc 解锁，「上一级」查看容器。蓝色显示基准列，橙色斜纹显示模拟的上下避让区，绿色显示局部同排格子。屏幕外缩放只影响演示大小。

## 研发应按什么顺序实现

1. 读取运行时应用窗口、方向变化后的安全区、折叠遮挡与系统字号。设备名称只用于测试。页面内一个 CSS px 对应预览中的一个逻辑单位。鸿蒙、Android 与 iOS 分别用 vp、dp 和 pt 表示距离，开发时按平台处理 fp、sp 和 Dynamic Type。
2. 先取窗口的平台等级。再对应用分区扣除四边避让，得到项目可用 W、H。侧导航属于应用布局，在决定模式后扣除。窗口缩放、折叠和分屏要重新计算，保留导航栈、当前项目、筛选与表单内容。
3. 依据下表确定容器，再按模块最小可用宽度计算实际卡片列数。产品分栏要求与平台窗口等级独立。平台没有统一规定下表、控制尺寸、圆角或 CSS 透明度。
4. 页面外壳、原生接入和 H5 内容分别验收。若内容通过 WebView 加载，容器负责传递可用窗口，H5 仍需响应自身宽度变化。工作台使用浏览器布局，未调用原生组件或系统传感器。

| 模式 | HIMA 试行条件 | 基准列 | 页面行为 |
|---|---|---:|---|
| A0 极窄 | W < 320 | 4 | 缩小页边距，卡片单列，横滑入口，收起装饰 |
| A1 标准 | 320 ≤ W < 420 | 4 | 纵向主任务，内容流按可用宽度计算 |
| A2 阔屏 | 420 ≤ W < 600 | 4 | 继续单栏，车图区限高 194 |
| A3 紧凑横屏 | W ≥ 600 且 H < 480 | 8 | 压缩主视觉，发现横排推广与入口，避免强制详情分栏 |
| A4 中型 | 600 ≤ W < 840 且 H ≥ 480 | 8 | 主辅并列，保留底部导航 |
| A5 宽屏 | W ≥ 840 且 H ≥ 480 | 12 | 一级页面预留 80 的常显侧导航，详情收回导航空间 |

基准列宽 = (正文宽 − 2M − (基准列数 − 1) × G) / 基准列数。边距 M 为 16，A0 为 12。沟槽 G 为 12。正文宽为 W 扣除侧导航。信息流列数 = min(上限, max(1, floor((正文宽 − 2M + G) / (最小卡宽 + G))))。信息卡目标最小宽 160，上限 5 列。商品卡目标最小宽 152，上限 6 列。强制单列优先。例子：711 宽、M=16、G=12，基准 8 列每列 74.375，信息流为 4 列，每卡 160.75。保留小数直到最终渲染。

## 按页面交付

| 页面 | 布局与状态 | 开发检查 |
|---|---|---|
| 发现 | 频道横滑，推荐与动态保留搜索和车型吸顶联动，广场共享搜索。宽屏推广与快捷区并排 | 往下浏览时两种隐藏模式收起推荐、动态整组顶部，回滑恢复。A5 侧栏常显 |
| 精选 | 商品随容器分列，宽屏详情图文并排，操作区留底 | 检查规格层与横滑图集，切屏保留当前详情 |
| 爱车 | 单栏按车况、车辆图、控制组排列，A4/A5 左车况右控制 | 车辆图等比完整显示。默认载入车图，取消勾选可看资源弹层。无真实车控执行 |
| 服务、我的 | 服务与账户信息分组重排 | 检查入口换行、底部留白和滚动可达 |
| 服务记录 | 窄屏列表进入详情，宽屏列表与详情共存 | 选第二条，折叠后仍显示同一条 |
| 充电地图 | 窄屏地图与下方列表，宽屏列表与地图并列 | 点击站点或标记同步选择。使用示意地图，无定位与充电服务 |
| 试驾报告、预约表单 | 评分并列，表单居中限宽 440 | 切屏保留选择和草稿。表单仅本地校验，示例数据无后台 |

## 平台参考与项目模拟

- 鸿蒙参考华为[响应式布局](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-multi-device-responsive-layout/)、[布局基础](https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/)与[沉浸光感](https://developer.huawei.com/consumer/cn/doc/design-guides/immersivelight-0000002612101053)。按分享记录录入设备尺寸与横向断点和 H/W 分类。建议窗口避让区、GridRow / GridCol、Navigation。顶部连续背景，前景保持实色。CSS 模糊强度不对应原生材质档位。
- Android 参考 [Window Size Classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)、[Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) 和 [FoldingFeature](https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware)。采用实体导航表面、选中指示和 WindowInsets 避让思路。三星 dp 是测试窗口，开发要采集实际窗口与密度。
- iOS 参考 [HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)、[Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) 与 [Duo 适配](https://developer.apple.com/iphone-duo/prepare/)。玻璃集中在浮动导航、工具和搜索。Size Class 是网页估算，运行时以系统 traits、Safe Area、保留区域为准。
- 检查器用 40 vp、48 dp、44 pt 作为项目点击范围目标，检查 DOM 盒的宽和高。原生点击扩展、重叠、无障碍和真实触感需另测。分屏最小宽 280，半折时仅模拟单侧可操作区，16 为演示折痕，分区不足时显示原因。未模拟双区同时操作、真实键盘、字体缩放和硬件传感器。
- Web 材质与真实光学效果存在差异。开发须检查深浅主题、减少动态、减少透明度、原生控件降级和高风险操作反馈。工作台与原版复刻共用素材，业务场景示例独立于实际线上业务。

## 标注与回归

「复制链接」保存当前一级页面、频道、机型、尺寸、分屏、外观、标注开关与示例入口，不携带表单、锁定项、滚动位置或商品深层历史。「复制规格」用于单个模块。「导出标注」生成 JSON，包含当前布局、来源、选中模块、中心可命中的可见模块。X/Y 相对当前预览分区左上角，宽高是完整边界框，可超出可见窗口。覆盖列按相交计算，距栅格边界的负值表示越界。局部格宽来自同排 DOM 子元素，横滑区域可含屏外项。字号和半径为 Web 计算样式，组件映射供研发选型。

- 设备与纯函数在 [layout-rules.js](./layout-rules.js)，运行 `node tests/layout-rules.test.cjs` 验证断点与窗口组合。
- [adaptive.css](./adaptive.css) 负责容器与材质，[workbench.js](./workbench.js) 负责标注、缩放与导出，[scenarios.js](./scenarios.js) 负责四个示例。
- 运行 `node tests/os7-motion.test.cjs` 校验动效基础。浏览器交互检查见 [tests/workbench.browser.cjs](./tests/workbench.browser.cjs)。
