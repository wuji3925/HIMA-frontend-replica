# 鸿蒙智行三端适配与折叠屏验收

2026-12-21 · [打开验收台](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt&pose=2&vehicle=m6) · [折叠图册](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=car-0&mode=fold&model=xt) · [逐项对照](./FOLD_REVIEW.md) · [配图清单](./ARTWORK.md) · [页面台账](./APP_COVERAGE.md) · [窗口来源与原生待验](./ADAPTIVE.md#屏幕与模板来源)

[259 个状态 × 25 档窗口](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#service-0&scope=triple&grid=1) · [七页改前改后与车型对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/index.html#car-0&scope=triple)

## 先试三个场景

| 入口 | 怎么操作 | 应该看到什么 |
|---|---|---|
| [Mate XT · 爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt&pose=2&vehicle=m6) | 向左滑到快捷栏末尾，打开「更多」。拖画布下的滑杆，依次停在双屏和三屏，折回后取消编辑 | 页面和车辆不变。窄屏从上向下看，展开后左看车、右操作。半途按 Esc 取消翻转。编辑不会发车控指令 |
| [iPhone Duo · 试驾](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=drive&stateId=trial-m6&trial=6&shopIndex=4&fromStore=1&os=ios&model=duo&pose=1) | 打开车型列表，拖动顶端把手展开，选车型，切内屏和竖屏 | 门店和已选车型跟随表单。宽屏海报与表单并排，操作区不盖住字段。返回时恢复上层 |
| [Galaxy Z Fold7 · 充电地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=map&os=android&model=fold7&pose=0) | 选择站点，展开列表。高级参数中选竖向半折，恢复全屏 | 720 dp 应用窗口与 352 dp 活动区分别标注，地图标记与列表选择保持一致。条纹表示遮挡，另一半没有参与布局 |

打开「可视化标注」，悬停看边距和图框，点击固定选择。在「组件配图指南」打开对应位置或选择「一图多用」。顶部可复制页面链接、导出组件规则。配图窗口内的导出包含独立裁切计算。手机先选系统和机型，点尺寸旁的放大按钮可以专心操作页面。竖向空间足够时可按局部放大。相邻视野重叠，不更改模拟窗口。进入新页面或拖动翻转后回到整屏。

![验收台的折叠预览](./docs/fold-stage.jpg)

## 产品和研发共用的判断顺序

1. **取应用窗口。** 横竖切换或系统分屏时重读 appWindow。安卓窗口等级和鸿蒙窗口断点从这个值计算。iOS 原生读取环境 traits。预设机型提供测试起点，手动调节仍有效。
2. **扣除遮挡。** 分开记录 systemInsets、foldFeatures 与 activePane。先找真实分隔或遮挡，再确定本次可排布的区域。顶部和底部可以延伸背景，内容、点击与输入区域须避让。折叠屏展开且没有遮挡时允许连续画面。
3. **按内容分配。** 页面按安全区后的 W、H 选 A0–A5，正文可用宽度再扣常驻导航。用模块自己的内容框决定行列、吸顶与图像比例。分类页还要扣左侧目录。导出中的坐标会还原画布缩放，禁止拿浏览器截图的像素宽度判断设备等级。
4. **让状态独立于布局。** 持有路由栈、车型或站点 ID、已选商品与图序、表单值、文章阅读位置，布局变化只更新呈现。展开面板与草稿不隐式提交。复制链接只带可序列化的示例参数，个人输入、滚动坐标和本地试用的图片不会分享。
5. **检查失效路径。** 低高度优先给标题、当前任务与关键操作留空间。大字先换行、减少列数或滚动。关闭材质退回实体底色。减少动态效果时直接完成切换。

### 三端各自的实现边界

| 平台 | 开发者平台的能力与依据 | 本项目如何使用 | 需要原生复验 |
|---|---|---|---|
| HarmonyOS 7 | [ArkUI GridRow](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-guides/arkts-layout-development-grid-layout/) 支持窗口和容器断点。[多设备响应式布局](https://developer.huawei.com/consumer/cn/doc/doccenter-multi-device/bpta-multi-device-responsive-layout/)提供重排思路 | 窗口先看 320、600、840 vp。1440 是项目扩展。分区栅格按 4、8、12 列，边距 16、24、32，沟槽 8、12、16。一级任务保持底部页签，服务和车控在内容区重排 | 读取真实窗口避让区、折痕和可用材质，确认悬浮页签及半模态的焦点与返回 |
| iOS | [Duo 设计指南](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo)与[开发者讲解](https://developer.apple.com/videos/play/tech-talks/111466/)区分标准垂直工具、标签和可选的 Sidebar | 使用系统 TabView、工具栏及导航栈。预览在外屏与内屏横向留出侧边工具区，内屏竖向仍用横向控件。分屏的左右选择、模拟安全区和宽度属于项目参数 | 从原生容器取得控件位置、safeAreaInsets 和文字缩放。检查部分折叠时靠近折线的避让，验证转场手势及旁白 |
| Android | [应用窗口分级](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)分别判断宽高。[自适应导航](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation)按尺寸与姿态选择底栏或侧栏。[折叠特征](https://developer.android.com/develop/ui/compose/layouts/adaptive/foldables/make-your-app-fold-aware)可提供分隔、方向与遮挡 | 宽分界 600、840、1200、1600 dp，高分界 480、900 dp。宽高均非 Compact 且非桌面半折，一级页面预留 80 dp 的 NavigationRail。窄单区由项目回到底栏。详情释放导航占位 | 用 NavigationSuiteScaffold、WindowInsets 与 FoldingFeature 读取真实值。检查边到边、IME、缩放、进程重建、预测性返回及双区联动 |

**720 dp 示例。** 一级爱车在 720 × 799 的内屏上，宽等级是 Medium，预留 80 后正文 640。竖向半折模拟留出 16，左区宽为 (720 − 16) ÷ 2 = 352。此时分区为 Compact，平台窗口仍为 Medium。若应用本身只占半屏，窗口宽改为 360，平台才变为 Compact。16、80 和单区取左或上均为预览策略，设备运行时应使用系统报告的数据。

### 材质与手势

- **鸿蒙。** 标题与返回区优先核对 HdsNavigation、HdsNavDestination 的 systemMaterialEffect，悬浮页签核对 HdsTabs 的 barOverlap、barFloatingStyle 与 HdsTabsFloatingStyle。先校验 SDK 接口、系统能力和设备材质类型。支持 IMMERSIVE 再评估沉浸效果，能力不足时评估 SMOOTH，系统关闭或文字对比不足时用实体底色。具体以[沉浸光感最佳实践](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-spatiality-immersive/)与[材质能力](https://developer.huawei.com/consumer/cn/doc/harmonyos-Guides/ui-design-hds-component-material/)为准。
- **iOS。** [Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/)用于浮动导航、搜索和操作面。内容卡、金额和表单保持可读底色。网页滑动选中背景、边缘亮度与层次用于效果评审。自定义表面响应[降低透明度](https://developer.apple.com/documentation/swiftui/environmentvalues/accessibilityreducetransparency)。切换降低动态后仍能完成所有任务。
- **网页。** 顶栏文字与磨砂底分层，手机车控区保持可读。光感强度是人工对比档位，不能映射为 SDK 常量。系统强制颜色、降低透明度、滤镜不可用时优先降级。手势反馈只代表输入。支付、车控和预约均限本机演示。
- **底部手势提示。** 研发单的 `layout.gesturePreview` 给出当前提示条能否看见、色调和尺寸。示意条为 108 × 4 CSS px，距底 8 CSS px，照片与深色底单独复查。原版、无底部避让或键盘覆盖时查看具体标注。原生端读取系统避让区域，不额外画条。
- **翻转。** 可以直接点姿态名称，也可以用滑杆拖动、方向键、Home 和 End。翻转时临时画面不接收输入，松手吸附姿态后继续操作原页面。Mate XT 支持单、双、三屏。第一段以外屏翻开并露出内屏，第二段保留双屏主体，连续重算向右展开的可见宽度。两段共用双屏停点。只有内外屏依据的三折设备只提供两个停点。上下翻折和左右对折分别处理。原版固定 392 × 827，翻转在目标适配中启用。动效时长、明暗和透视为 Web 演示参数，待真机录屏校准。

### 先核对屏幕和窗口

| 对照机型 | 厂商公布的像素 | 验收台预设和判定方法 |
|---|---|---|
| [Mate XT](https://consumer.huawei.com/cn/phones/mate-xt-ultimate-design/specs/) | 单、双、三屏宽 1008 / 2048 / 3184，高 2232 | 工程档 350 / 712 / 1107 × 776 vp。按[华为适配指南](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-matext-guide/)核对姿态。项目以 50% 为双屏停点。 |
| [Galaxy Z TriFold](https://www.samsung.com/us/support/answer/ANS10010265/) | 外 1080 × 2520，内 2160 × 1584 | 项目测试 360 × 840 / 1080 × 792 dp。[合拢先左后右](https://www.samsung.com/us/support/answer/ANS10010261/)。网页按逆序展开，52% 只换边，禁止派发双屏页面事件或请求第三种 Banner。 |
| [Galaxy Z Fold7](https://news.samsung.com/global/samsung-galaxy-z-fold7-raising-the-bar-for-smartphones) | 外 1080 × 2520，内 1968 × 2184 | 项目测试 360 × 840 / 720 × 799 dp。半折后按 352 dp 可用区重排，平台窗口宽仍是 720 dp。 |
| [iPhone Duo](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo) | [商店截图规格](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)外 1398 × 2034，内 2853 × 2007 | 画布 466 × 678 / 951 × 669 pt。按外屏、内屏横向、内屏纵向分别检查侧边、侧边、底部页签。截图尺寸单独标记。 |

在验收台的窗口信息里点「屏幕参数」可查物理像素。Android 的 dp 是工程测试输入，实际值随显示缩放、窗口和系统设置变化。Markdown 和 JSON 同时记录预设依据与当前窗口。内容排版始终按有效区域测量。切换时按同一业务对象保留选择、读到的位置和图片，不能按翻转进度生成新素材。合拢顺序及具体演示值见[同位置分镜](./FOLD_REVIEW.md#trifold-为什么不在中间停住)。

### 双屏后怎样连续展开

[锁定服务页横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&os=harmony&model=xt&pose=1&motion=full&inspect=true) 后拖到三屏。图框两端为 326 × 183.3 和 337 × 189.5 vp。紫框跟着所选元素移动，读数给出两个稳定端点，行程只用于演示。找不到相同对象时只显示窗口。可来回拖动，再按 Esc 取消。

- 先量双屏和三屏的真实位置。爱车主图从 326 到 381.2，服务充电从 326 到 337。翻转使用同一条可逆路径。车辆设置和更多服务向右移动，再进入独立栏。服务页先给维保按钮留出横向空间。门店卡增高时，右下方标题和工具跟随维保行一起下移。标题左边越过门店卡的右边后，整组再往上移动。避免先随窗口放大再突然缩小。
- 在[我的双屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&os=harmony&model=xt&pose=1&motion=full&inspect=true) 上拖到三屏。先看「我的订单」从资料右下方进入右上方，再看设置和帮助五个入口由通栏转成第三组。慢慢经过 70% 到 82%，文字应跟随各自的图标，折回后能继续打开订单。
- 切换[爱车样本](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=car-0&vehicle=m6&mode=fold&model=xt&marks=1) 后可查看三款车的改前、改后与翻转分镜。本机完整图册另有 WebKit、深色和换向截图。M6 车辆设置从每行 2 项过渡到每行 1 项，更多服务从 4 列过渡到 3 列。行程中先按可用空间重排再抬起右栏，透视只施加到折页面。验收台标注可锁定这两组入口，对照两端的列数和首个按钮尺寸。
- 购车页已显示的海报和权益图在下个翻转面完成解码前保持可见。滑杆可随时反向或取消，点击时若等待过久，直接显示目标窗口。仅在确认目标后写入深链。验收时模拟延迟，检查有无黑帧、错图、滚动位置丢失或延迟返回。见[限速下的前后对照](./FOLD_REVIEW.md#收起第三屏时海报有没有闪黑)。
- 发现轮播保留当前图序，正式接入按活动 ID 关联。翻转中暂停，正向、反向和取消后都从稳定时刻重新计算展示时间。网页沿用项目的 6.5 秒周期，系统或预览打开减少动态时仅手动切图。该时长仅供本项目演示。
- 购车页双屏的海报栏约 334.6，三屏约 368。权益栏从约 345.4 变为 352.6。V8 的指南与工具从右栏下部移到最右栏，四项工具从两行两列排为四行。到达末尾时对齐段尾，门店和工具依据实际内容总高度决定吸附位置。复查时在右栏滚动到最后再拖动，不能只看首屏。
- 充电指南和升级说明以可滚动容器量宽高。宽度达到 680 才把标题、封面和作者放到左边。分栏后滚动视口净高小于 670 时，仅将附近站点的查询按钮放在覆盖图旁。更高的视口仍将按钮放在插图上方。这里的净高扣除固定操作区，不能拿正文总高度或整机高度来代替。保留可见段落在标题下的相对位置，折叠时正在看的插图按图内比例对齐，滚到底则维持贴底。
- 预览画面不响应业务点击。切换时保留原业务 DOM、列表锚点、文章回复、草稿和已选车型。进入滚动末尾的面板保持贴底。减少动态时可直接到目标窗口。
- [分镜](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=xt&frame=10) 支持在单屏、双屏、三屏、回折双屏、折回单屏五处跳转。方向键逐格检查。换页保留行程，切换机型优先在同一展开或回折方向就近匹配。Web 采样不能证明原生动画速度。

### 购车页在阅读途中展开

保留「当前车型、权益阅读位置、是否读到底」三项。双屏与三屏的滚动范围不同。读到底时按新范围的末端还原，中间段保留实际阅读偏移。工具区随右边缘移动，按新露出的宽度显示中间的权益图片，避免让整个工具组先滑出画面。只对翻转用的临时画面做遮挡裁切。停止、反向和取消都要检查正文、主操作与指南的位置。

[查看同一帧修订前后](./FOLD_REVIEW.md#已经看到权益末尾再展开)。以上是本项目的网页动效策略。机身几何、原生系统转场节奏及滚动恢复仍需在设备上核实。

### 竖向展开时怎样分配留白

双栏爱车和服务采用[同一净高规则](./layout-rules.js)。以 Mate XT 为例，页面扣除 36 和 32 的系统避让、56 的标题、56 的悬浮页签。双屏 712 × 776 可分配 596 vp。将三屏从 1107 × 776 旋转到 776 × 1107，可分配 927 vp。按旋转后的内容宽退回两栏。

| 计算项 | 项目策略 | 复核 |
|---|---|---|
| 双栏容器 | 最小高度取净高和 912 的较小值。内容更长允许整页滚动 | 竖向三屏两页的容器高 912，留给容器外的余量为 15 vp |
| 新增间距 | 取 (净高 − 640) ÷ 12，限制在 0 到 24 之间。净高 927 时为 23.9 | 用于卡片上下内距与行距，保留标题原高。实际间距可锁定组件读数 |
| 爱车 | 左栏优先给车图背景留空间。右栏车控卡和设置行分配剩余高度 | 两列设置按阅读顺序放置，检查最后一项能点。车图不能裁轮胎 |
| 服务 | 两行标题按内容定高，余量分到两行卡片，维保卡与工具区齐底 | 充电 16∶9 和门店约 2∶1 各复用同一母图。大字允许换行，检查预约按钮不压住提醒 |

表内数值均为网页适配策略。Android 沿用窗口等级决定是否展示导航栏，正文先扣占位再分栏。以预留 80 dp 的侧栏为例，600 和 840 的正文宽分别需要至少 680 和 920 dp 的窗口宽。设备横竖屏、应用分屏和折痕遮挡都可能影响真实可用区域。[查看同窗截图](./FOLD_REVIEW.md#三屏转成竖向还剩多少空白)。

### 低矮窗口先给操作留高

HIMA 项目在分区净高低于 480 时启用低矮窗口布局。这里的净高已扣系统占位。组件再扣各自的标题、页签、固定价格区和主按钮。下列宽度指目标组件可用宽，不以型号决定。正文和评论独立滚动还需检查文章容器的实际高度。尺寸来源可在 [layout-rules.js](./layout-rules.js) 与标注中核对。

| 查哪个组件 | 怎么排 | 为什么和怎样验证 |
|---|---|---|
| 胎压、空调、充电 | 胎压按 494∶1080 等比缩小示意，车况标签与更新时间在图外。宽度足够时充电图与电量并排 | 横放时先读四个轮位，数值不能移到车图下面。充电状态文案与操作位置独立于车图 |
| 维保预约 | 低矮窗宽达 680 时，车辆与类型同高，下一行给门店。更窄时顺序滚动 | 车牌和型号先露出，切换车系后保留车型、已选服务和下一步。外屏检查最后一行是否进入操作栏 |
| 选配 | 640 起 1.15∶1 分栏。低矮单栏按滚动区高度的 53% 放车图，至少 76。轮毂缩略图和选项文字同行 | 看得到车身与当前选项。滚到最后一项，价格和下一步不盖住最后一行 |
| 记录仪、积分公告、动态箭头寻车 | 分区净高低于 480 且正文宽达 420 时，4∶3 封面与题头并排。有评论内容的文章在容器至少 680 × 480 时分正文和评论两栏 | 翻转前记录可见回复行在当前滚动区的偏移。短内容把滚动值限制到末尾时，保留原位置。来回跨越双屏仍能接着读 |
| 充电与停车图 | 先给地图控件、当前车位和选中站点留位，再按剩余空间放地名。宽达 680 的充电图可同时看图与列表 | 结构化地名和控件随窗口重排。停车页保留一个车位。列表样本只核实到卡片时，不为其创建坐标或详情 |

[查看逐项图证与操作路径](./FOLD_REVIEW.md#折回窄屏再横放能看到哪些内容)。

## 运营究竟交几张图

按**独立构图**计数，图片服务为 1×、2×、3× 派生的文件另计传输成本。尺寸均为 HIMA 起稿建议。同一内容优先交一张高清母图，三端和折叠姿态共用。

| 内容 | 首次交付 | 怎样尽量少出图 |
|---|---|---|
| 发现轮播、服务充电横幅 | 同一活动 1 张 16∶9，建议 1920 × 1080 | 窄屏铺内容栏，展开后让横幅与入口并排。三个不同活动交三张 |
| 精选头图、活动卡 | 4∶3 头图建议 1600 × 1200，独立封面 1200 × 900 | 同活动先复用不带文字的原图。按位置单独调焦点，图上文案尽量拆出 |
| 活动详情横幅 | 先复用列表活动母图 1 张，详情画幅约 1.88∶1，建议 1880 × 1000 | E1750 为 1176 × 625。分别验 4∶3 列表框和详情框，先完整显示并用底色延展，文案另排 |
| 购车指南、门店 | V8 两个独立指南主题各 1 张，26∶11，建议 1040 × 440。每处真实门店 1 张，约 2∶1，建议 1800 × 900 | 两张指南原图各 520 × 220。展开后仍用这两张，标题在图下。购车和服务若取同一门店、同一视角，复用该门店素材 |
| 升级与充电文章插图 | 升级说明的两幅导航示意、充电覆盖示意各 1 张，三端共 3 张 | 实测图区各 1076 × 514，按内容栏等比完整放置。图注、按钮不压入图片，不为深色和折叠重复交稿 |
| 车型专题、智选购车 | 每款车的独立构图 1 张 3∶4，建议 1440 × 1920 | 先限宽与分栏。运营明确要求满铺、焦点调整与重新排字后仍然误裁车身或权益，才补 1 张横稿 |
| 社区封面、动态 | 每张独立照片 1 张，保留宽高元数据 | 换图时更新期望宽高，加载前占位，解码后复测卡片。置顶图最多占两个信息流栏位，封面不随列数重复出图 |
| 试驾、商品与规格 | 每个年款或独立商品视角 1 张。试驾建议原比例、宽 1600 px，商品 1440 方图 | 商品主图派生列表、规格、结算缩略图。两款外观不同的充电枪须绑定不同商品 ID |
| 爱车整车图 | 同一车型、视角与车色 1 张，约 2.2∶1，建议 2200 × 1000 | 图宽取外框净宽与净高 × 原图宽高比中的较小值，双轴居中。深色复用，边缘延展环境色。检查轮胎下缘和车尾。实测见[两组对照](./FOLD_REVIEW.md#同一张车图在矮窗和深色下怎么放) |
| 座舱、位置图 | 同一视角和车色 1 张。动态数据和图标新增 0 张运营图 | 车况读数和开关独立排版，车辆与年款有差异才换对应画面。地图由原生地图绘制 |
| [车辆管理品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=brands&os=harmony&model=xt&pose=1&inspect=true) | 5 个品牌各 1 份，优先矢量，位图按 216 × 216 交付 | E1652 标志和名称并排。网页固定方框 72 × 72，深浅与折叠姿态共用，启用状态用文字。广场 3∶4 品牌卡另计 |
| 标题、底栏、表单、弹层 | 0 张运营图 | 控件、字体、图标、焦点、材质走系统组件。深色优先换文本和背景，避免为同一内容重复设计 |

试驾海报保持原图比例，V8 和 R7 参考切片为 1176 × 1200，M6 和新 M7 为 1176 × 1350。横屏复用这四张图。每次只放当前车型的一张。若左栏受高度限制，先扣掉顶部和手势区，取剩余高度与返回键右侧宽度可容纳的较小比例，保留完整标题与车身。原稿内带文字的上沿留白不足时，只延展纯色天空，价格和操作独立实现。对照[横屏试驾](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=2&width=776&height=350&page=service&sample=drive&stateId=trial-m6)。

配图有两个独立门槛。**构图能放下**取决于焦点安全区，**够不够清楚**取决于最大绘制尺寸与像素密度。以发现轮播为例，Mate XT 的三档代表图框为 318 × 178.9、385.1 × 216.6、552 × 310.5 vp。单独看三屏的 3× 情况，图框约需 1656 × 932 px，1920 × 1080 的 16∶9 原稿可覆盖。真机截图切片只作比对，实际交付需换回高清母图。

配图指南入口显示本页实际文件数。同一个文件占了多个位置，整页只算一份。目录「当前页面」按组件单独去重，相同素材会在不同组件分别出现，不能把目录数字相加当作整页总数。每项建议和当页文件数分开读。例如车辆管理每个品牌 1 张，本页共 5 份。

### 一张母图跨三个组件

[打开试排](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&art=discover&artSet=bundle) · [按端与组件查全部 61 类](./ARTWORK.md) · [检查 76 组窗口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&art=discover&artSet=all)

1. 选择同一活动要投放的三个位置，例如轮播、活动卡、商品卡。导入本地素材，框住车身、标识和不能被切掉的字。截图里的按键和价格请在正式稿中拆开。
2. 对单个图框，设源图尺寸为 W₀、H₀，容器宽高为 w、h。完整显示取 min(w/W₀, h/H₀)，满铺取 max(w/W₀, h/H₀)。满铺后从源图反推可见矩形。所有窗口可见矩形的交集就是当前对齐方式下的共同可见区。
3. 逐个位置检查是否存在能容纳保护矩形的对齐范围。先移焦点，无法同时保留时点击「仅调整有冲突的组件」，只让有冲突的位置完整显示。留白交给组件底色。即使面积裁损很小，挡住车标或必要文案也判为失败。
4. 下载 JSON 或 Markdown。将素材 ID、图片版本、原始像素、保护矩形、各位置对齐点、缩放策略和最低分辨率交给研发。圆角、文字叠层、颜色和实际解码清晰度仍要看图。导入图在浏览器内处理，预览链接不含原图或本地路径。
5. 使用项目示例时可点「复制试排链接」。[打开已框选的轮播、活动卡和方卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&pose=0&art=discover&artSet=bundle&artItem=0&artUse=discover,event,product&artFit=cover&artBox=4,10,92,88&artOpt=1)，核对图序、三个位置、倍率、主体框、对齐点和逐项调整。链接按当前示例目录定位，素材换版后请重新核对。使用本地图片时仅导出数值，图片单独交付。
6. 切换图片期间清空上一张的裁切数据，暂停导出。加载失败可重试或更换本地图片。网页测试覆盖延迟响应、切换中断和模拟 503，公网测试另用线上图片验证分享和回读。

![一张母图在三个组件中的取舍](./docs/artwork.jpg)

图像 API 映射见 [ArkUI Image](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-references/ts-basic-components-image/)、[SwiftUI 图片布局](https://developer.apple.com/documentation/swiftui/fitting-images-into-available-space)和 [Compose 图片缩放](https://developer.android.com/develop/ui/compose/graphics/images/customize)。统一实现的是放置策略与焦点，端内各自选择合适的组件、缓存与解码尺寸。

## 页面与组件的决策表

以下阈值来自 [layout-rules.js](./layout-rules.js) 的项目规则，单位随平台为 vp、pt 或 dp。先判断页面，再量组件。样式断点从同一来源生成或校验。验收时可直接点页面标题。

| 页面 | 触发与布局 | 为什么这样排、如何验 |
|---|---|---|
| [发现](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt) | 内容宽达到 600，给横幅和快捷入口各自空间。信息流目标宽 160，最多 5 列。双列不够时仅将信息流左右边距收至最小 8，仍不够才改单列。手动单列优先 | 避免一张横图撑满整块展开屏。向下浏览再回滑，检查顶部、搜索与车型栏连续性 |
| [文章与评论](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=storage&stateId=discussion&os=harmony&model=xt) | 阅读容器宽至少 680 且高至少 480 后，左正文、右评论。其余窗口评论接在文末 | 切回单列仍能看到正在读的回复。检查点赞、回复草稿和返回位置 |
| [精选分类](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&sample=shopCatalog&stateId=energy&os=android&model=fold7) | 首页每组 4 件按目标宽 140 选 1、2、4 列。分类先扣目录，右侧每格 218、间距 12、最多 3 列。右栏净宽到 448 且净高到 500 后上图下文 | 一组 6 件在大屏排成两行。1,280 和 1,399 元的两款充放电枪分别打开。横屏详情左图右文，图框受可用高度约束 |
| [爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt) | 直板先车况再操作。内容宽 ≥ 600、高 ≥ 480 时左右分区，车辆设置按两列排，M8 四行、M6 五行。宽达 960 时改为车况、常用控制、车辆设置三栏，右栏恢复单列。低矮窗口优先保留车况和快捷控制 | 车况不盖住车身。不同车的快捷栏独立保存，缺失读数用双横线。观察位置、电量和空调卡 |
| [服务](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&vehicle=m6&os=harmony&model=xt) | 内容宽 ≥ 600、高 ≥ 480 后，充电与维保同栏，门店与服务入口在另一栏。宽达 840 时右栏放更多服务，维保横跨前两栏。极短小窗把三项充电操作与横幅并排 | 以任务分组，避免入口散落到屏幕两端。检查当前车辆对应的维保提醒和可见热区 |
| [智选购车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=showroom&stateId=m8&os=harmony&model=xt) | 海报容器 640 起分栏。宽达 960 且该车有权益长图时，将工具和门店独立成第三栏。分栏后高度达 670 才吸顶，矮窗可随内容滚动 | 价格、车型和 CTA 独立于图，可用高度小于 480 时左边完整车图、右边选车和操作。产品详情保留权益滚动，按钮离开后顶部接管，恢复时只保留原位入口 |
| [试驾车型](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=models&stateId=new-m7&trial=3&shopIndex=4&sheet=half&fromStore=1) | 表单到 640 分栏。分区高度低于 480 时整张图放在返回热区以右，适度收紧字段间距。保留电话行和按钮。车型面板能拖动、点按或键盘收展 | 不让模拟键盘或提交区盖住正在编辑的行。切车型后门店保持，取消不提交 |
| [站点地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=list&os=android&model=fold7) | 自身到 680 后图与列表并列，列表宽限制在 332–440，窄屏用可拖面板 | 相同站点 ID 贯穿地图、列表与详情。无证据的标记组合保留模拟标识 |
| [维保预约](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=contact) | 联系人栏宽上限 560，键盘缩小有效可视区。排期五个日期保持顺序，容器到 680 后时段从两列增为四列 | 焦点不被遮挡。返回先收起键盘，换系统后草稿还在，确认按钮不触发真实预约 |
| [我的](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&os=harmony&model=xt&pose=1&motion=full) | 安全区内高 ≥ 480 时，正文宽 600 起两栏，840 起三栏。两栏时左侧资料、右侧两张快捷卡，底部五个入口通栏。三栏将资料、车辆、订单齐排，功能按三组分列 | 头像复用用户图，直径从 50 到 56。车辆、订单使用独立矢量图标，运营新增 0 张。检查设置、帮助图标不压字，切回原页仍保留订单入口 |
| [充电账单](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=billSummary) | 账单金额、明细和支付状态独立排版 | 逐笔核对电费、服务费、实付和停止原因，不用另一笔记录补值 |
| [试驾报告](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=s9t&os=harmony&model=xt&pose=1) | 窄屏逐章读，双屏并列顾问信息与试驾车型，三屏增加能耗一栏。正文分节吸附只在实际滚动时生效 | 从报告中段切换再折回，选中段落不跳到相邻页。末段配置图、邀请与分享入口保留顺序，未取证的操作到入口为止 |
| [家充介绍和安装](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=home&os=harmony&model=xt&pose=1) | 容器宽 680 起两张 1176 × 1640 原图等高并排，窄窗横滑。先扣操作栏，再按能放入的高度反算图宽 | 切到安装流程后展开，再折回。最后一步、定购和扫码入口保持可见 |
| [购车订单](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=purchase&os=harmony&model=xt&pose=0) | 680 起两列，840 起三列，车图 2∶1。详情中配置与订单信息按组重排 | 到末条订单打开详情，查看历史和地图选择，再返回原订单。无截图的其他详情不挪用 |
| [车主指南](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=manual&guide=v8&os=harmony&model=xt&pose=1&inspect=true) | 正文宽 680 起两栏。安全区内高至少 480 时，封面随目录增高，最多占滚动区高度减底部避让和上下各 16。较矮窗口让两栏一起滚动。车型与搜索在上、切换项在下 | M6、V8 每个车型视角各一张 1176 × 508 样图，建议交付宽 1440，高度等比。增程、纯电、折叠档不另出图，等比居中只延展底色。车型菜单留在封面内，翻转两面独立按按钮坐标定位。[逐帧核对](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=manualVersion-default&mode=motion&model=xt&frame=10) |
| [官方公告](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=announcements&os=harmony&model=xt&pose=1&inspect=true) | 宽达 680 后专题封面、简介在左，三条资讯在右，图框 4∶3 | 悬停第一张缩略图，比较行内格、分栏和页面基准列。点击资讯进入下一层前关闭标注 |
| [个人主页](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=profile&os=harmony&model=xt&pose=1) | 宽达 680 后资料与动态按 2∶3 排列。签名编辑居中，避开键盘。头像大图只复用已有缩略图 | 编辑中切系统、展开并折回，取消保持原值。确认仅在当前演示中保存。检查侧置返回可用 |

## 12 月 19 日截图对照

[鸿蒙智行知识库](https://github.com/wuji3925/android-app-competitive-analysis/blob/main/projects/automotive/%E7%AB%9E%E5%93%81%E7%9F%A5%E8%AF%86%E5%BA%93/%E9%B8%BF%E8%92%99%E6%99%BA%E8%A1%8C/README.md)采用 3.0.4.260 目录。本次校验 HIMA-20261219 r03、r04 两份清单及 1,078 个散列，含 1,072 份设备记录和 6 份模拟器记录。与 HIMA-20261215 r07 的 E 编号重叠，新增引用统一写作 D19-E。页面版本、账号角色和权限以台账为准。手机截图只支持可见状态，操作路径只支持已记录的顺序。

| 参考帧 | 对照结论与落点 |
|---|---|
| D19-E220、E221、E968、E213–E218 | 发现首屏、广场品牌顺序与活动位置，以及存储空间文章、评论区、楼中楼回复。旧版车型频道保留深链。默认三频道 |
| D19-E192、E193–E206、E908 | 双 12 四个商品、Mate X8 多图、两类商品的服务说明与规格。今日上新只看得到第一张图和下一张局部，其余商品顺序待核 |
| D19-E909–E936 | 从全部分类进入双 12、软件服务和充电补能。E911、E918 和 E925 的左栏指示在新车必备，右栏为软件服务。原版保留偏移，适配版按右栏同步。未观察到具体页面的入口只提示缺证据 |
| D19-E1、E340、E620–E625、E631、E639、E997–E1004 | [M6](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=m6) 有电量和燃油两条读数，快捷控制末尾进入更多。[M8 Ultra](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=ultra) 离线时画面只见地平线，CLTC 与电量无读数。Max+ 有车图与 303 km 示例。提醒分开显示 |
| D19-E8、E18–E24、E45、E862、E866、E868、E870–E879 | 门店实景与筛选、到店试驾、车型选择半屏和全屏、试驾门店保留。半屏拖动距离与回弹尚需实机录屏 |
| D19-E777、E778、E780、E781 | 25.44 元和 31.68 元两笔订单分别建明细。第二笔 21.38 元电费、10.30 元服务费，与停止原因、支付信息一并核对。公开演示使用示例单号 |
| D19-E784、E788–E795、E797–E800、E803 | 购车订单的车型、车色、年款、详情和附件。部分订单仅有列表截图，地图选择不唤起真实导航 |
| D19-E151–E158、旧库 E1693 / E1697 | 主页头像、签名、动态、收藏和发布。E152 只保留街景照片边界，去掉截图卡片的底色 |
| 旧库 E1744–1745、E2476–2477、E1750 | 升级说明、充电服务指南和活动详情。拆出三幅独立插图。页面内看不全的文案不续写 |
| 旧库 E1806、E1807、E1721、E1778 | 家充介绍和安装流程，公告封面与三条信息，ADS 的正确商品缩略图 |

**仍缺 13 个精确状态。** 上次 237 个状态中有 223 个可对应截图。本次确认 31.68 元账单后，原集合达到 224 个。上版加入 17 个有证据的状态达到 241 / 254。本轮新增 5 个可定位状态，合计 246 / 259。这是页面与状态的证据覆盖，未给视觉还原度打分。

| 台账键 | 数量 | 需要补采什么 |
|---|---:|---|
| `discover/3` | 1 | 发现内享界 V8 频道激活。D19-E220、E968 只有三个频道 |
| `select/1、2、3` | 3 | 双 12、今日上新、M7 专属分别激活的频道。分类页与推荐页的同名模块不能替代 |
| `date/15-slot`、`contact/draft` | 2 | 15 日已选时段，联系人草稿。D19-E37–E42、E892 对应不同日期与操作，不回填为旧状态 |
| `scan/default` | 1 | 相机扫码界面。D19-E58、E111 是引导或其他步骤 |
| `stationMap/pin0、pin1、pin0-list、pin1-list` | 4 | 两个指定标记选中后，分别保留地图和列表状态。D19-E46–E52 可见筛选与地图，未见这四个组合 |
| `noHistory/default` | 1 | 指定 V8 Ultra 的订单历史。D19-E785 和 E799 对应其他车型 |
| `showroom/m9` | 1 | 当前版本 M9 的智选购车海报与操作入口。缺少同入口、同车型的完整画面 |

## 实测与验收边界

- 201 个页面 ID、259 个可定位状态。Chromium 和 WebKit 各核对 259 条页面树路由及 259 × 76 组页面布局。另有 100 × 30 组常用场景和 265 × 76 组配图测量。不同检查有交集，不能相加当作覆盖率。
- 逐状态截图保留在本机。改前 254 × 25 张，改后分别采集 Chromium、WebKit、深色和换向各 259 × 25 张。爱车另采 M6、M8 Ultra 两个样本，共 32,500 张姿态图、61,074 张翻转分镜。逐页图册支持按状态、业务域和证据检索，同屏查看折叠各档、改前改后、参考帧及翻转过程。勾选「标注图片框」，展开「图框尺寸与裁切」逐个定位。勾选「滑动对照」可在同一位置拖动分界线。分镜是浏览器对滑杆行程的离散采样。
- 人工按机型和页面查看成组截图，放大检查异常处和高频任务。首屏通过不能推断所有滚动位置均正确。深色、换向和双浏览器是独立检查，未宣称做完它们的全组合。详见[逐页复核](./FOLD_REVIEW.md)。
- **仍需实机。** 三端原生均待验。安卓手机补采需重新可见的 ADB 设备。先录快捷栏横滑、控制排序、门店筛选、车型面板、试驾回填、站点列表、键盘返回与账单进入退出，随后逐帧测位移、起止时刻和取消条件。实机录屏前不报告滑动速度、吸附点或弹簧参数已还原。
- WAP 使用浏览器可用区、CSS 安全区与实体回退。微信小程序按可用窗口重算，优先使用原生导航、图片和输入控件。两者不计入三端原生验证。

## 复验命令

如需重建文章内三幅独立插图，使用 `node scripts/capture-reader.cjs "$PACKAGES/HIMA-20261215/r07/screens"` 核对输入摘要并裁切。`PACKAGES` 指向本机对应版本的授权样本目录，仓库已有输出，普通回归无需再裁切。

先安装 Node.js 22、Playwright Core、Chromium、WebKit 与 Python 3。浏览器全量回放会占用数 GB 磁盘。外部安装时用 PLAYWRIGHT_CORE 指向模块目录。先在仓库根目录运行 `python3 scripts/serve-replica.py`。另开终端执行下列命令，输出均在忽略目录内。

```sh
set -e
export ROOT=http://127.0.0.1:4174/ BASE=http://127.0.0.1:4174/os7.html
export OUT=output/playwright/fold26/release
mkdir -p "$OUT"
node scripts/sync-pilot-layout.cjs --check
node --test tests/*.test.cjs
for ENGINE in chromium webkit; do
  export ENGINE
  node tests/ledger.browser.cjs
  node tests/artwork-matrix.browser.cjs
  if [ "$ENGINE" = chromium ]; then
    SHOTS=1 WORKERS=1 node tests/app-review.browser.cjs
  else
    WORKERS=1 node tests/app-review.browser.cjs
  fi
  OUT="$OUT/matrix-$ENGINE" EDGES=1 node tests/window-matrix.browser.cjs
  STRICT=1 node scripts/audit-headers.cjs
done
node scripts/record-app-review.cjs
node scripts/record-artwork.cjs
for ENGINE in chromium webkit; do
  export ENGINE
  for suite in workbench original d19 story short-pane fold-stage stage-info fold-paint guide artwork-link art-placement owner owner-entries owner-depth owner-motion owner-layouts capture business business-layout replica-entry journeys acceptance expanded-scenes pane-guides hinge-continuity feed-fold banner-continuity order-fold compact-art charger-poster profile-fold service-reminder vehicle-settings vehicle-horizon dashboard-spacing handbook service-fields dark-vehicles short-wide account-fold showroom-fold feature-reader; do
    node "tests/$suite.browser.cjs"
  done
  EVERY=1 node tests/artwork-catalog.browser.cjs
  node tests/reader-switch.browser.cjs
  HINGE_SWEEP=1 node tests/hinge-continuity.browser.cjs
  HINGE_SWEEP=1 node tests/showroom-fold.browser.cjs
  HINGE_SWEEP=1 node tests/account-fold.browser.cjs
done
# 如需重拍文档插图，在下节生成公开图册后运行 node scripts/capture-fold-guide.cjs
```

## 生成本机截图与翻转对照册

图册的「栅格与避让」直接从同一份布局规则取得应用窗口、平台窗口等级、安全区、栏位和列距。生成脚本还会核对采集时的窗口和布局数据。图片的位置来自当时的组件测量。开启「标注图片框」可同时对照这两层，回到验收台再看滚动和可点击的真实内容。

保留上一步的 ROOT 与 BASE。用独立目录启动改前版本 dc74c2b，保留旧版路由。进入新版本目录后运行以下命令。需要 Pillow。`--examples` 另在 `docs/fold/` 重建七组公开网页示例，含 25 个窗口和 8 条翻转路径。不传该参数只生成本机内容。生成器逐项检查路由、版本、图片可读性、尺寸、铰链停点和分镜完整性。完整重采要用新的输出目录，不能把旧记录拼作新结果。

```sh
set -e
export OUT=output/playwright/fold26
mkdir -p "$OUT/source-before"
git archive dc74c2b | tar -xf - -C "$OUT/source-before"
python3 -m http.server 4175 --bind 127.0.0.1 --directory "$OUT/source-before" &
old_server=$!
trap 'kill "$old_server"' EXIT
curl -fsS --retry 5 --retry-connrefused http://127.0.0.1:4175/os7.html -o /dev/null
ROOT=http://127.0.0.1:4175/ ENGINE=chromium RUN=before node scripts/capture-postures.cjs
ENGINE=chromium RUN=after node scripts/capture-postures.cjs
ENGINE=webkit RUN=webkit node scripts/capture-postures.cjs
ENGINE=chromium THEME=dark RUN=dark node scripts/capture-postures.cjs
ENGINE=chromium ROTATE=1 RUN=rotated node scripts/capture-postures.cjs
for ENGINE in chromium webkit; do
  ENGINE="$ENGINE" LEDGER=1 RUN=after node scripts/capture-hinges.cjs
done
for CAR_SAMPLE in m6 ultra; do
  export CAR_SAMPLE
  ROOT=http://127.0.0.1:4175/ ENGINE=chromium RUN=before node scripts/capture-postures.cjs
  ENGINE=chromium RUN=after node scripts/capture-postures.cjs
  ENGINE=webkit RUN=webkit node scripts/capture-postures.cjs
  ENGINE=chromium THEME=dark RUN=dark node scripts/capture-postures.cjs
  ENGINE=chromium ROTATE=1 RUN=rotated node scripts/capture-postures.cjs
  for ENGINE in chromium webkit; do
    ENGINE="$ENGINE" RUN=after node scripts/capture-hinges.cjs
  done
done
unset CAR_SAMPLE
python3 scripts/audit-gestures.py "$OUT" --strict
node scripts/export-fold-handoff.cjs --all
node scripts/export-fold-handoff.cjs
python3 scripts/contact_postures.py "$OUT"
python3 scripts/review-postures.py "$OUT" "$OUT/release" --examples
node scripts/capture-fold-guide.cjs
(cd "$OUT" && zip -qr HIMA-全量研发验收.zip handoff-all -x '*/.DS_Store' && unzip -tq HIMA-全量研发验收.zip)
(cd "$OUT" && zip -qr HIMA-三端组件实测.zip handoff -x '*/.DS_Store' && unzip -tq HIMA-三端组件实测.zip)
for ENGINE in chromium webkit; do
  ENGINE="$ENGINE" node tests/handoff-index.browser.cjs
  ENGINE="$ENGINE" node tests/contact-view.browser.cjs
  ENGINE="$ENGINE" node tests/posture-view.browser.cjs
  ENGINE="$ENGINE" node tests/fold-examples.browser.cjs
  ENGINE="$ENGINE" node tests/film-network.browser.cjs
  CATALOG_ROUTES=1 ARCHIVE="$OUT" ENGINE="$ENGINE" node tests/fold-catalog.browser.cjs
done
```

`export-fold-handoff.cjs` 从验收台的导出按钮读取当前状态的规则及配图数据。截图沿用 `after` 中同一页面、同一窗口的浅色网页截图。需先完成本轮浅色采集。

- 全量用 `--all`，从 `$OUT/handoff-all/index.html` 进入 259 个状态 × 25 档。先导出再生成图册，本机「改后」栅格下会有各自的研发单和 JSON。额外车辆、深色和换向视图不复用浅色数据。公开图册保留「查看标注」，按需从验收台导出。
- 默认包为 18 个代表状态 × 25 档，从 `$OUT/handoff/index.html` 进入。两种包都只导出当页规则。导出脚本校验完成后，生成图册时才写入可搜索的 HTML 入口。浏览截图、量取图框、切换预设和打开同名文件不依赖本地服务，在线操作和实时标注需要联网。按文本查阅可用包内的 README.md。
- 仅复核全量包用 `node scripts/export-fold-handoff.cjs --all --verify`，小包去掉 `--all`。逐窗校验截图、页面、窗口、组件框、裁切率、净露出及相对链接。重复素材逐次配对。`--resume` 仅适用于同版本、同一组输入意外中断后继续，页面、样式或规则有变化时重新生成。

### 重录网页操作过程

本机已生成上述对照册并通过本地服务打开验收台后，可选用带 libx264 的 FFmpeg 编码。先运行回放脚本，核对 `tour-chapters.json` 的状态和操作时刻，再编码。回放采用隔离的浏览器上下文，只添加鼠标位置提示。录制期间避免并发跑高负载截图。发布前按本次走查调整[回放章节](./FOLD_REVIEW.md#按操作回放)，并复看页面切换、悬停、翻转中段和反向过程。

```sh
node scripts/capture-fold-tour.cjs
ffmpeg -i "$OUT/tour.webm" -f ffmetadata -i "$OUT/tour.ffmetadata" \
  -map 0:v:0 -map_metadata 1 -map_chapters 1 -c:v libx264 -pix_fmt yuv420p \
  -preset fast -crf 17 -movflags +faststart -an "$OUT/tour.mp4"
ffmpeg -v error -i "$OUT/tour.mp4" -f null -
```

若已获授权查阅知识库，可在生成器命令末尾追加 `--packages "$PACKAGES" --article "$ARTICLE"`。PACKAGES 指向 3.0.4.260/packages，ARTICLE 指向 DET-01_01_article.png。程序核对清单散列，用相对路径读取本地原图。打开 `$OUT/index.html` 逐页查看或从 `$OUT/contact/index.html` 搜索，点击某个机型的缩略图直接进入该窗口。网页独立预览不需知识库。图册需与关联文件保存在原有相对位置。

可选的素材重采命令为 `node scripts/capture-manual.cjs "$PACKAGES/HIMA-20261215/r07/screens"` 和 `node scripts/capture-orders.cjs "$PACKAGES/HIMA-20261219"`。脚本在校验来源和原图尺寸后仅截取指定素材范围。发布前需单独核对图片内容。真机原图、录屏和逐页对照册保留在本机，线上提供可操作网页、按 13 行分组的网页缩略图和七页分镜示例。公开总览只读浅色网页渲染，拼图高度每格 196 px，禁止把原始参考帧或输入数据混进发布目录。公开样例清单由 \`scripts/fold-highlights.json\` 统一维护，增减后同时运行 \`record-app-review.cjs\` 和 \`review-postures.py --examples\` 的完整命令。
