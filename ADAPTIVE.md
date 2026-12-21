# 鸿蒙智行前端复刻与三端研发验收台

[原版复刻](./index.html) · [验收台](./os7.html?sample=showroom) · [智选购车双栏](./os7.html?sample=showroom&stateId=m8&os=harmony&model=xt&compare=target) · [充电地图半折](./os7.html?sample=stationMap&stateId=pin1&os=android&model=fold7&fold=book) · [预约键盘](./os7.html?sample=contact&stateId=draft&day=16&slot=29&ime=true&os=ios&model=iphone)

## 同页操作与验收

[爱车](./os7.html?page=car) · [服务](./os7.html?page=service) · [充电地图](./os7.html?sample=stationMap&stateId=pin1) · [维保预约原版](./os7.html?page=service&sample=booking&compare=original) · [商品详情](./os7.html?page=select&route=product&item=charger)

手机画布、左栏常用路径和页面树进入同一套页面。切换「原版 / 目标适配」不替换当前 DOM。原版固定 392 × 827，切机型只更新待预览的目标设备，切回适配后按该设备重排。「锁定对照」单独冻结输入并保留静态参考，用于看组件边界变化。解锁后继续操作。顶栏的两个独立入口会打开新页面。

| 复刻页起点与操作 | 切换系统、折叠形态和视图时核对 |
|---|---|
| 爱车 → 空调 → 智能空调 | 初始离线。在提示中打开体验状态，设为在线后返回，调温并确认开关。换车核对温度分别保存 |
| 爱车 → 一键备车 → 新建预约备车 | 保留时间、计划名与备车项，离线不能保存。在线确认后回到备车列表，点本地记录可删除 |
| 服务 → 去预约 → 维保类型 → 门店 → 时间 → 联系人 | 选中项、描述和输入保留。确认后可从我的订单 → 维保订单查看或取消。日期为真机历史样本，未接门店排期 |
| 服务 → 预约试驾 → 车型与门店 | 保留车型和手机输入。在试驾记录回查。联系方式只用于表单校验 |
| 服务 → 最优站点 → 地图定位 → 站点 → 交流 → 扫码充电 | 模拟选枪，检查站名和费率。切端核对枪号、同一次会话的计时和电量。结束后点充电记录核对详情 |
| 精选 → 搜索 ETC → 规格 → 确认订单 → 体验支付 | 保留商品与规格，电子商品限一份。实体商品可调数量和填写收货标签。回到我的订单 → 精选订单查看 |
| 智选购车 → 问界新 M8 → 配置 → 下一步 | 保存本地方案，购车订单的本地记录可重新打开颜色、轮毂选择。不会下定 |
| 文章 → 写评论 → 发送到本地 | 模拟键盘避让，草稿和输入不写入分享链接或标注。新评论与截图内容独立显示 |

### 实现与边界

- [页面渲染](./journeys.js) 使用原有截图组件，[交互绑定](./integration.js) 将事件交给 [本地状态](./replica.js)。进入补充详情时保留来源页，返回先关闭弹层，再恢复来源页和本地记录。旧链接的 `mode=business` 仅作兼容。订单、输入、临时弹层与登录状态不会通过分享链接跨设备传输。
- [规则](./component-rules.js) 和 [标注与导出](./delivery.js) 共用组件实测边界。开启标注后选择数量、预约确认、选枪、空调或本地记录，切换设备检查规则和 JSON、Markdown。网页断点和交互映射均为项目策略，三端原生未验。
- 只有样本支持的页面标作截图观察。E2477 是充电服务文章正文，不能证明扫码相机界面。手动选枪、交易确认、模拟结果等补充状态单独标识。未采集的车辆权限、真实支付、远端排期和缺少后续证据的入口不推断成功。
- `npm run replica` 启动本地服务。用 `ENGINE=chromium`、`ENGINE=webkit` 分别执行 `node tests/business.browser.cjs` 验证实际操作链，`node tests/business-layout.browser.cjs` 仅验证补充模板的布局。全量状态用 `tests/app-review.browser.cjs` 和 `tests/ledger.browser.cjs`。本地核对图不进仓库。

## 本轮验收范围

台账逐项登记主页面、频道和现有业务路由及已区分的样本状态。可搜名称、ID、证据或缺口。「缺截图」含只有相邻态截图的记录。「缺流程」表示还没有登记可证明的入口链，页面树直接加载只用于测试。「缺状态」表示状态集合未核完整，包括无法验证的异常和成功态。非样板页面默认保留状态缺口。台账不统计全部可能的输入组合、临时浮层或原生功能总数。网页回归按样本状态记录，三端原生全为未验，WAP、小程序仅列建议。

## 2026-12-21 全应用网页回归

[三端布局、折叠与复验命令](./FOLD_ADAPTATION.md) · [折叠前后对照](./FOLD_REVIEW.md) · [61 类组件配图](./ARTWORK.md) · [按入口打开 259 个状态](./APP_COVERAGE.md) · [12 月 15 日样本的历史复核](./FIDELITY_24.md)

| 业务域 | 页面 ID | 状态数 | 本轮检查重点 |
|---|---:|---:|---|
| 发现 | 18 | 23 | 频道、轮播、广场活动、正文与评论双栏 |
| 精选 | 5 | 11 | 分类指示、商品价格与图集、规格和服务说明 |
| 爱车 | 29 | 41 | 三车离线数据与提醒、横滑与排序、状态、胎压、空调、车辆报告 |
| 服务 | 76 | 111 | 门店、品牌筛选、车型半屏与全屏、试驾、站点、维保预约 |
| 我的 | 73 | 73 | 购车订单详情、历史和地图选择，充电明细与费用、个人主页、签名、头像、隐私和反馈草稿 |

201 个页面 ID 共 259 个可定位状态。246 个有同态截图，9 个仅有相关截图，4 个没有对应参考。另有 4 个入口链待核，254 个状态仍需核对其他业务分支，这些缺口可重叠。D19-E 指 HIMA-20261219 批次，单独的 E 指旧样本。相同数字的证据不能跨批次合并。详情、弹层和本地模拟结果不按点击数重复计入覆盖率。

- Chromium 与 WebKit 各点选 259 条路由，逐态检查 76 个窗口，每个引擎共 19,684 组网页视图。各引擎另有 100 个窗口各 30 项常用场景及 265 个配图场景各 76 个窗口。配图增加了 6 个 SKU 视图，未重复计入页面状态。
- 逐状态保留 25 个机型姿态的 Chromium、WebKit 截图，并补充 Chromium 深色和换向。另用两套浏览器逐态拖动 8 条折叠路径，比较闭合、展开、回程和 Mate XT 双屏停点。截图、分镜与几何测试各自独立记录。
- [259 个状态 × 25 档窗口](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#service-0&scope=triple&grid=1) · [七页改前改后与车型对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/index.html#car-0&scope=triple)。公开总览可按业务、证据和机型查找网页缩略图，通过「缺同态图」定位待补的 13 个状态，再带标注回到选中的工程窗口。分镜图册保留 7 个页面和另外 2 个车型的原尺寸网页示例。本机 \`output/playwright/fold26/contact/index.html\` 另含改前、深色、WebKit 和换向四组对照。新增 5 个状态的改前位置明确标缺图。
- [复核低矮窗口、暗色车图和评论位置](./FOLD_REVIEW.md#展开后深色卡片还有白色图框吗)。窄窗按先后顺序滚动，矮窗按剩余高度缩图，足够宽高才拆分评论栏。详情说明与导出区分了原图缺口、网页样图处理和正式配图要求。
- [车主指南封面](./FOLD_REVIEW.md#v8-版本菜单为什么在双屏时偏到右侧)只扩展背景。版本选项跟随左栏按钮，翻转途中和静止时分别复验。在 76 个窗口检查车型、版本、章节、选中项与回退。
- [标注复核](./tests/pane-guides.browser.cjs)使用鼠标锁定组件，比较当前屏幕、JSON 与 Markdown。蓝色基准列按页面计算，所在栏读实际网格，绿色行内格读取布局后子项边界。横滑项另列全部、完整和局部可见数。只设置 display:contents 的容器不占一个格。
- [同一业务的折叠测试](./tests/fold-stage.browser.cjs)覆盖拖动、翻转、取消、键盘、减少动态、草稿、列表和站点。放大只改变工作台缩放。原版维持 392 × 827，双栏为目标适配策略。
- [真机路径](./tests/d19.browser.cjs)核对快捷编辑隔离、三车数据、车型面板和两笔充电订单。[图文与回复](./tests/story.browser.cjs)核对阅读区、草稿和滚动锚点。[配图指南](./tests/guide.browser.cjs)核对共同可见区、主体保护、冲突回退和本地文件隔离。
- 上述结果仅证明网页中的相应检查通过。未验证原生交互时序、系统材质、高后果动作和真实业务状态。原始记录与逐页对照册保留在本地。

## 三条样板用例

| 样板与证据 | 操作 | 核对 |
|---|---|---|
| 智选购车 E1900–1903、E1968、E1970 | 从原深链进入，核对「服务」，选问界、新 M8，查看试驾与定购操作，锁定并切窄屏、三屏、横屏 | 容器到 640 才并排，双栏高度到 670 才吸顶。车身等比，关键按钮可滚到安全区内。M8 进入版本页，V8 缺定购后续，不能推断已下单。M9 跨版本入口仅作项目串接 |
| 充电地图 E602、E220，站点另见 E1869 | 从最优站点选万科城，展开和收起列表，切 Fold7 内屏与竖向半折，返回原窗口 | 720 dp 全窗为 Medium，16 dp 遮挡后左区 352 dp，局部 Compact。并排退回抽屉，保留选中标记。地图为历史截图局部，点位和坐标为模拟，未验证双区联动 |
| 预约服务 E1409、E1418、E1500、E1502、E1504 | 从预约服务点下一步，选 16 日 14 时 30 分，下一步填写示例字段。打开模拟键盘、聚焦描述、切横屏、大字。点两次返回，再点下一步 | 输入区单列上限 560，底部取键盘与系统区最大值。第一次返回收键盘，第二次回到日期页，重新进入保留草稿。同标签刷新保留填写值，分享链接只携带示例态。无提交成功证据 |

## 实现与交付

- [测量模型](./layout-rules.js) 依次保留应用窗口、系统区、折痕、活动分区和内容边界。平台等级使用应用窗口，iOS 等待原生 traits。项目 A0–A5 用扣除避让后的 W、H，再扣业务导航得到正文宽。组件用实际 .j-flow 内容视口，导出元素坐标扣除预览缩放。机型仅提供预设尺寸、模拟避让和工具位置提示。
- [页面与对照](./acceptance.js) 与 [组件目录](./component-rules.js) 复用原版数据和操作。[交付脚本](./delivery.js) 生成当前目标视图的 Markdown 和 JSON，含全部规则及是否已测量。未挂载规则只作条件说明。对照快照不能充当原生截图。网页大字是局部压力测试，模拟键盘高最多 280，标题下保留至少 144 个逻辑单位。
- 修改样板阈值只改 HimaLayout.limits，执行 `node scripts/sync-pilot-layout.cjs` 更新带 @pilot 的 CSS，再执行 `node tests/acceptance-rules.test.cjs`。独立原版仍可直接从文件打开。
- 静态服务器与 Playwright 安装同下文。两个引擎分别执行 `ENGINE=chromium node tests/acceptance.browser.cjs` 和 `ENGINE=webkit node tests/acceptance.browser.cjs`。将文件名换成 `tests/ledger.browser.cjs` 复验树和路由。默认输出到 output/playwright/acceptance。路由回归核对业务域、页面 ID 和状态，不验证每一条业务入口或真机像素。WebKit 的快速切换测试留出 History API 写入间隔。

## 原生未验清单

| 平台 | 待研发验证 |
|---|---|
| 鸿蒙 | 分别确认 [HdsNavigation](https://developer.huawei.com/consumer/cn/doc/doccenter-references/api/ui-design-hdsnavigation)、[HdsTabs](https://developer.huawei.com/consumer/cn/doc/doccenter-references/api/ui-design-hdstabs)、[bindSheet](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-universal-attributes-sheet-transition) 版本、系统能力、焦点和返回栈。[材质接口](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/ui-design-hds-component-material) 另验设备支持、系统设置和实体回退。CSS 值不作 SDK 常量 |
| iOS | [safeAreaInsets](https://developer.apple.com/documentation/uikit/uiview/safeareainsets)、实际 traits、[Dynamic Type](https://developer.apple.com/design/human-interface-guidelines/typography)、[减少动态](https://developer.apple.com/documentation/swiftui/environmentvalues/accessibilityreducemotion)、键盘焦点、手势返回和玻璃对比度 |
| Android | [窗口等级](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)、[Insets 与 IME](https://developer.android.com/develop/ui/compose/system/insets)、[折痕、遮挡和分隔](https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware)、[预测返回](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture) 完成和取消、进程重建 |

[爱车与标注](./os7.html?page=car&os=harmony&model=xt&inspect=true) · [iOS 发现](./os7.html?page=discover&os=ios&model=iphone) · [Android 站点](./os7.html?os=android&model=fold7&scene=stations)

在左侧选系统和机型。点选内外屏、单至三屏，或输入逻辑宽高后回车。右侧同时呈现平台窗口等级和 HIMA 页面决策。关闭标注可操作原页面。开启后悬停或点选，点击锁定，Esc 解锁，「上一级」查看容器。蓝色显示基准列，橙色斜纹显示模拟的上下避让区，绿色显示局部同排格子。屏幕外缩放只影响演示大小。

## 屏幕与模板来源

工作台左栏提供尺寸、像素来源和设计资源链接。设计稿按「设计画布」复核，开发联调默认看「工程窗口」。旋转交换宽高。手动改宽高、分屏与半折生成测试窗口，预设像素仅描述原设备。原版参考画布与 Android 窗口不作实机尺寸依据。

| 机型 | 工程窗口 vp 或预览 pt | 设计表 vp 或截图 px | 来源 |
|---|---|---|---|
| Pura 70 | 采用设计值 | 372 × 818 | [华为中文布局基础](https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/) |
| Mate X5 内、外 | 711 × 798、345 × 801 | 712 × 798、346 × 802 | [双折叠工程指南](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-foldable-guide/) |
| Mate XT 单、双、三 | 350 × 776、712 × 776、1107 × 776 | 单双同左，三屏 1108 × 776 | [响应式布局](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-multi-device-responsive-layout/) |
| Pura X 内、外 | 440 × 707、326 × 326 | 440 × 706、326 × 326 | [阔屏工程指南](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-purax-guide) |
| Pura X Max 内、外 | 939 × 664、459 × 672 | 940 × 665、460 × 672 | 同上，内屏竖向交换宽高 |
| Pura X View | 440 × 744 | 沿用工程窗口 | 同上 |
| iPhone SE 第三代 | 375 × 667 | 750 × 1334 | [Apple 截图规格](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) ÷ 2 |
| iPhone 15 Pro | 393 × 852 | 1179 × 2556 | 同上 ÷ 3 |
| iPhone 17 Pro Max | 440 × 956 | 1320 × 2868 | 同上 ÷ 3 |
| iPhone 18 Pro、Pro Max | 402 × 874、440 × 956 | 1206 × 2622、1320 × 2868 | [Apple UI Kit · Bezels](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=Bezels) |
| iPhone Duo 内、外 | 951 × 669、466 × 678 | 2853 × 2007、1398 × 2034 | [Apple UI Kit · Layout Guide](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=Layout%2520Guide) |

华为设计表与开发示例的取整存在差异，保留两组值。iOS 优先用组件库的画布尺寸，SE、15 Pro 和 17 Pro Max 用截图像素与预览倍率推算逻辑尺寸，截图不能代替面板分辨率或运行时 bounds。设计验收请对照[华为设计资源](https://developer.huawei.com/consumer/cn/design/resource/)、[Apple Design Resources](https://developer.apple.com/design/resources/#ios-apps) 和 [iOS 27 UI Kit](https://www.figma.com/community/file/1651309003795292092/ios-and-ipados-27)。网页没有嵌入原始设计套件，机身圆角、状态栏、安全区和材质是示意，不能当作开发常量。

### 已核对的设计模板

- [华为设计资源](https://developer.huawei.com/consumer/cn/design/resource/)中选择「手机/折叠屏/平板/电脑」的 Sketch 组件库（2026-06-12）。工作台「华为组件库 · 基准画布」对应 HarmonyOS Component Library 的 Templates / Design size。Phone / Port 为 360 × 792，Phone / Land 为 792 × 360，Foldable / Port 为 740 × 834。模板状态栏高 36，底部区域从画布底端上方 32 开始。手机竖向模板底部指示器图层自身高 28。网页取上 36、下 32 作为预览占位。
- 同库 Navigation / TitleBar 单行高 56。Input / SearchBar / Phone 的搜索行高 56，内层为 328 × 40，上下各 8。预览中推荐、动态、广场按此高度共用搜索行，宽度跟随窗口。组件库 BottomTabBar 中 Phone 和 Foldable 都有横向五项样例，Tablet / Land 有竖向样例。当前使用悬浮款，尺寸按下方 HdsTabs 说明复核。
- [Apple UI Kit · Status Bars](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=Status%2520Bars)中 18 Pro 和 Pro Max 的竖屏状态区高 62。Duo 侧边状态组件为 48 × 83，摄像头另占空间。内屏竖向的水平状态组件高 48。
- [Tab Bars](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=Tab%2520Bars)里 Tabs – No Search 五项横栏样例为 346 × 62，Duo 竖栏为 48 × 260，单项 48 × 48。站内搜索位于页面上方，因此选用无独立搜索页签的款式。横栏按可用宽度缩窄，346 是本项目采用的样例值。竖栏可用高度不足时，一级页面保留页签，工具收进「更多」，详情隐藏页签，返回置顶。参考 [Toolbars](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02/components?g=Toolbars) 和 [Duo 的控件优先级](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo)。

## 研发应按什么顺序实现

1. 读取运行时应用窗口、方向变化后的安全区、折叠遮挡与系统字号。设备名称只用于测试。页面内一个 CSS px 对应预览中的一个逻辑单位。鸿蒙、Android 与 iOS 分别用 vp、dp 和 pt 表示距离，开发时按平台处理 fp、sp 和 Dynamic Type。
2. 先取窗口的平台等级。再对应用分区扣除四边避让，得到项目可用 W、H。Duo 竖向控件已计入侧边避让。Android 的侧导航在决定模式后另扣。窗口缩放、折叠和分屏要重新计算，保留导航栈、当前项目、筛选与表单内容。
3. 依据下表确定容器，再按模块最小可用宽度计算实际卡片列数。产品分栏要求与平台窗口等级独立。平台没有统一规定下表、控制尺寸、圆角或 CSS 透明度。
4. 页面外壳、原生接入和 H5 内容分别验收。若内容通过 WebView 加载，容器负责传递可用窗口，H5 仍需响应自身宽度变化。工作台使用浏览器布局，未调用原生组件或系统传感器。

| 模式 | HIMA 试行条件 | 项目列（iOS / Android） | 页面行为 |
|---|---|---:|---|
| A0 极窄 | W < 320 | 4 | 缩小页边距，卡片单列，横滑入口，收起装饰 |
| A1 标准 | 320 ≤ W < 420 | 4 | 纵向主任务，内容流按可用宽度计算 |
| A2 阔屏 | 420 ≤ W < 600 | 4 | 继续单栏，车图区限高 194 |
| A3 紧凑横屏 | W ≥ 600 且 H < 480 | 8 | 压缩主视觉，发现横排推广与入口，避免强制详情分栏 |
| A4 中型 | 600 ≤ W < 840 且 H ≥ 480 | 8 | 主辅并列，导航遵循系统规则 |
| A5 宽屏 | W ≥ 840 且 H ≥ 480 | 12 | 内容展开，导航另按系统与实际可用区判断 |

鸿蒙窗口按[布局基础](https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/)选栅格，独立于 A0–A5。窗口宽小于 600、600 至不足 840、840 及以上分别取 4、8、12 列。项目选用的边距 M / 沟槽 G 分别为 16/8、24/12、32/16 vp。短横屏仍按窗口宽度确定栅格。

基准列宽 = (正文宽 − 2M − (基准列数 − 1) × G) / 基准列数。iOS 与 Android 的项目边距 M 为 16，A0 为 12。沟槽 G 为 12。正文宽为 W 扣除侧导航。信息流列数 = min(上限, max(1, floor((正文宽 − 2E + G) / (最小卡宽 + G))))。信息卡目标最小宽 160，上限 5 列。信息流边距 E 通常等于 M。若正文宽恰够放下双列，令 P = floor((正文宽 − 2 × 160 − G) / 2)，当 8 ≤ P < M 时 E = P。只调整图文流两侧的留白，置顶文章、轮播和系统避让区不变。手动单列优先。

这是 HIMA 的组件策略。Mate XT 外屏 350 vp，E = 11，G = 8，两张卡片各宽 160。Android Fold7 的 352 dp 左区，E = 10，G = 12，也能放下两张。再窄到不足 344 vp（鸿蒙）或 348 dp / pt（Android / iOS）退回一列。卡内先保留头像、身份标签、点赞热区与计数，作者名超长再省略。图片在加载前使用源图比例占位，换图要一起替换宽高。商品卡目标最小宽 140，上限 4 列，精选的四件一组使用 1、2 或 4 列。

以 Mate X5 内屏 711 vp 为例，M=24、G=12，基准 8 列每列 72.375，信息流为 3 列，每卡 213。保留小数直到最终渲染。

## 按页面交付

| 页面 | 布局与状态 | 开发检查 |
|---|---|---|
| 发现 | 频道横滑，推荐与动态保留搜索和车型吸顶联动，广场共享搜索。宽屏推广与快捷区并排 | 往下浏览时两种隐藏模式收起推荐、动态整组顶部，回滑恢复。Android 侧导航与 Duo 竖向页签常显 |
| 精选 | 商品随容器分列，宽屏详情图文并排，操作区留底 | 检查规格层与横滑图集，切屏保留当前详情 |
| 爱车 | 单栏按车况、车辆图、控制组排列，A4/A5 左车况右控制 | 车辆图等比完整显示。默认载入车图，取消勾选可看资源弹层。M8 Ultra 离线帧只有地平线，显示未知读数。无真实车控执行 |
| 服务、我的 | 服务与账户信息分组重排 | 检查入口换行、底部留白和滚动可达 |
| 服务记录 | 窄屏列表进入详情，宽屏列表与详情共存 | 选第二条，折叠后仍显示同一条 |
| 充电地图 | 窄屏地图与下方列表，宽屏列表与地图并列 | 点击站点或标记同步选择。使用示意地图，无定位与充电服务 |
| 试驾报告、预约表单 | 评分并列，表单居中限宽 440 | 切屏保留选择和草稿。表单仅本地校验，示例数据无后台 |

## 按组件落地

工作台的「当前适配」是 HIMA 项目策略，「设计原因」说明约束，「验收要点」用于编写测试。原生组件供选型，平台链接提供设计方向。所有分栏比例、业务断点、动效阈值与示例尺寸均为本项目取值。开发时先按窗口分区，再按下列组件规则实现。通过规则 ID 在 [组件规则表](./component-rules.js) 中定位具体选择器和平台建议。

<a id="shell"></a>
### 导航与页面外壳

- 鸿蒙有侧边页签与侧边栏。[多设备设计](https://developer.huawei.com/consumer/cn/doc/design-guides/practices-overview-0000001746498066/)通常推荐手机及折叠屏用底部页签，平板等宽屏可以使用侧边导航。[Mate XT 工程指南](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-matext-guide/)给出了 HdsTabs.barFloatingStyle 三态连续方案。本项目保留五个一级入口，频道单独用 Tabs。折叠或旋转只重排内容，保留选中项。
- [底部页签设计](https://developer.huawei.com/consumer/cn/doc/design-guides/bottomtab-0000001956787789/)悬浮栏高 56 vp，五项设计上限 360 vp。[HdsTabs 接口](https://developer.huawei.com/consumer/cn/doc/doccenter-references/api/ui-design-hdstabs#hdsbarwidthrangeoptions)四项及以上默认最大宽 328 vp。预览采用后者，实际宽为 min(328, 窗口宽 − 2M)，居中，真机以 SDK 和实际避让为准。
- iPhone 的 [Tab Bar](https://developer.apple.com/design/human-interface-guidelines/tab-bars) 表示一级功能。[Sidebar](https://developer.apple.com/design/human-interface-guidelines/sidebars) 适合需要展示层级的内容。此处没有额外目录层级，普通 iPhone 保持底栏。优先用 TabView 和系统 toolbar，不要在横屏手写一列按钮替代 TabView。
- [iPhone Duo 设计指南](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo)和[开发讲解](https://developer.apple.com/videos/play/tech-talks/111466/)说明系统会重新摆放工具和页签。外屏、横向内屏沿侧边，上方是状态和工具，下方是页签。竖向内屏回到上下栏。分屏模拟左侧应用。预览为竖向控件预留 80 pt，高不足 624 时将一级页工具收进「更多」，合成小窗宽不足 348 或高不足 466 使用水平布局兜底，这些数字仅服务网页压测。原生读取 traits、safeAreaInsets 和折叠保留区。
- Android 按[自适应导航](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation)判断。应用窗口宽高均非 Compact 且非桌面半折时，一级页为 NavigationRail 预留 80 dp。项目在书本半折的窄单区改用底栏，进入详情或分类释放占位。
- 鸿蒙使用 56 的单行标题模板。iOS 和 Android 可用高度小于 480 时标题行从 60 降为 48，另加顶部避让。可选的滚动隐藏模式按浏览方向累计，往下阅读 16 收起，回看 8 恢复。折叠时保留当前频道、筛选和列表锚点。
- 40 vp、44 pt、48 dp 为对应系统的项目热区检查值。尺寸合格仅表示 DOM 边界达到目标，仍需检查遮挡、手势竞争和辅助功能。

<a id="discover"></a>
### 发现

推荐首区在 A4/A5 按 3∶2 分给轮播和快捷入口，A3 各半。信息流仍用全宽独立算列。推荐与广场初始展示搜索，动态初始收起，回滑 5 唤出。车型栏吸顶后，短距离继续向下浏览可暂时显示搜索，累计到 52 收起。广场展开后活动在左，话题与图集在右。专题操作跟随说明，不能叠在带字海报上。手动单列上限 560，正文阅读列上限 660。

<a id="shop"></a>
### 精选与购买

首页四件商品按目标宽 140 计算，选 1、2 或 4 列。分类先扣目录和内距，按最小 218 和间距 12 计算，最多 3 列。两列起且净高至少 500 时上图下文，其他情况左图右文。详情宽屏和低矮横屏对半，图集粘在左侧，购买按钮固定在右栏底部。规格弹层上限 440，超高时滚动，不设固定最小高度。提交只到演示边界。

<a id="car"></a>
### 爱车

A4/A5 左栏展示车况和完整车图，右栏是车控、空调、位置、电量和设置。栏宽 = (正文宽 − 2M − G) / 2。控制项宽 = (栏宽 − 4 × 4) / 5。五个位置同排，更多控制横滑。M6 和 M8 各自保存排序，已选列表与编辑草稿分开。A3 里程和车图并排，操作仍放下方。高亮只表达预览选中，生产版必须等待业务回执。

| 预设窗口 | 正文宽 | 左右各宽 | 单个车控宽 |
|---|---:|---:|---:|
| Mate X5 内屏 711 | 711 | 325.5 | 61.9 |
| Mate XT 双屏 712 | 712 | 326 | 62 |
| Mate XT 三屏 1107 | 1107 | 513.5 | 99.5 |

<a id="service"></a>
### 服务

展开时充电和维保共用左栏，门店与服务工具在右栏，各栏独立排布。左右等分，间隔 G。充电固定三项，服务工具每项至少 76，列距 8。窄窗按充电、维保、门店、工具顺序恢复，工具目标最小宽度 74。

<a id="mine"></a>
### 我的

展开时按 2∶3 分给个人资料和设置，资料栏至少 256，资料与快捷入口一起吸顶。四项统计等分，资料栏内快捷卡纵排。A5 右侧再拆成两组功能，底部设置与帮助通栏。折叠后资料在前，设置恢复下方。可用宽度小于 355 时收起装饰并保留主标题和功能名。

<a id="scene"></a>
### 业务示例

「历史场景」保留旧 scene 链接，和三个验收样板使用不同的演示数据。其中的服务记录、充电地图和试驾报告在 A4/A5 使用 2∶3 主辅栏，容器上限 1080。切窄后服务记录保留选中项，站点地图优先，报告按总分和分项纵排。表单上限 440，保持单列，选择和输入留在当前会话。

<a id="layer"></a>
### 面板与弹窗

普通面板上限 480，规格与资源确认上限 440。面板不越过顶部避让，底部留出手势区，内容超高时内部滚动。分类、搜索与规格返回原层级。扫码、发布、购买和下载均为本地演示。

## 平台参考与项目模拟

- 鸿蒙参考华为[响应式布局](https://developer.huawei.com/consumer/cn/doc/best-practices/bpta-multi-device-responsive-layout/)、[布局基础](https://developer.huawei.com/consumer/cn/doc/design-guides/design-layout-basics-0000001795579413/)与[沉浸光感](https://developer.huawei.com/consumer/cn/doc/design-guides/immersivelight-0000002612101053)。按中文设计表和工程指南录入设备尺寸。建议窗口避让区、GridRow / GridCol、Navigation。顶部连续背景，前景保持实色。CSS 模糊强度不对应原生材质档位。
- Android 参考 [Window Size Classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)、[Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) 和 [FoldingFeature](https://developer.android.com/develop/adaptive-apps/guides/foldables/make-your-app-fold-aware)。采用实体导航表面、选中指示和 WindowInsets 避让思路。三星 dp 是测试窗口，开发要采集实际窗口与密度。
- iOS 参考 [HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)、[Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) 与 [Duo 适配](https://developer.apple.com/iphone-duo/prepare/)。玻璃集中在浮动导航、工具和搜索。仅 Duo 全屏预设标注指南给出的宽度等级，运行时以系统 traits、Safe Area、保留区域为准。
- 检查器用 40 vp、48 dp、44 pt 作为项目点击范围目标，检查 DOM 盒的宽和高。原生点击扩展、重叠、无障碍和真实触感需另测。分屏最小宽 280，半折时仅模拟单侧可操作区，16 为演示折痕，分区不足时显示原因。未模拟双区同时操作、真实键盘、字体缩放和硬件传感器。
- Web 材质与真实光学效果存在差异。开发须检查深浅主题、减少动态、减少透明度、原生控件降级和高风险操作反馈。工作台与原版复刻共用素材，业务场景示例独立于实际线上业务。

## 标注与回归

「复制链接」保存当前一级页面、频道、机型、尺寸、分屏、外观、标注开关与示例入口，不携带表单、锁定项、滚动位置或商品深层历史。「复制规格」用于单个模块。「导出标注」生成 JSON，包含当前布局、来源、选中模块 selected、中心可命中的可见模块 visible，以及当前活动页面内已布局的组件 modules（含折叠线下内容，排除隐藏和 inert 子树）。每项含规则 ID、当前策略、原因、验收点、原生建议、项目与平台链接。导出不读取输入框值。X/Y 相对当前预览分区左上角，宽高是完整边界框，可超出可见窗口。覆盖列按相交计算，距栅格边界的负值表示越界。局部格宽来自同排 DOM 子元素，横滑区域可含屏外项。字号和半径为 Web 计算样式，组件映射供研发选型。

- 设备与纯函数在 [layout-rules.js](./layout-rules.js)，运行 `node tests/layout-rules.test.cjs` 验证断点与窗口组合。
- [adaptive.css](./adaptive.css) 负责容器与材质，[workbench.js](./workbench.js) 负责标注、缩放与导出，[scenarios.js](./scenarios.js) 负责四个示例。
- 运行 `node tests/os7-motion.test.cjs` 校验动效基础。浏览器交互检查见 [tests/workbench.browser.cjs](./tests/workbench.browser.cjs)。


### 复验范围 · 2026-12-14

- [窗口矩阵测试](./tests/window-matrix.browser.cjs) 遍历 17 个预设的 28 种屏幕形态，分别按原方向和旋转方向运行。含参考画布和通用窗口，方屏旋转后尺寸相同。另有 7 组不同的华为设计画布各两个方向，以及三平台各 7 个边界窗口。合计 91 个窗口组合，每种运行 30 个页面或弹层状态。
- 30 个状态包括发现四频道与发布菜单、草稿、消息、文章、评论、排序、搜索，精选四频道与商品、规格、分类、检索、结果，爱车、服务、我的及资源确认、扫码、个人二维码，另有四个业务示例。
- 检查页面和控件越界、触控尺寸、图片加载、频道偏移、分栏交叠、商品空列、车控换行、面板上沿、按钮规则缺失。矩阵以程序切换页面为主。[工作台测试](./tests/workbench.browser.cjs) 另测实际悬停、锁定、切屏、半折、分屏、滚动、草稿和下载的 JSON。
- 本地从仓库根目录启动静态服务器并安装 Playwright 浏览器。设置 PLAYWRIGHT_CORE 为 playwright-core 的模块路径，或使用项目可解析的安装。可用 BASE 指向其他静态服务。运行示例如下。

```sh
python3 -m http.server 4188 --bind 127.0.0.1
# 在另一个终端运行
export BASE=http://127.0.0.1:4188/os7.html
node tests/layout-rules.test.cjs
node tests/os7-motion.test.cjs
for engine in chromium webkit; do
  ENGINE=$engine node tests/workbench.browser.cjs
  ENGINE=$engine EDGES=1 node tests/window-matrix.browser.cjs
done
```

这些检查只覆盖 Web 预览。多窗口系统行为、真实铰链、键盘遮挡、字号放大、辅助技术、原生材质和车辆回执另做真机验收。

### 2026-12-15 首屏视觉复查

覆盖 17 个预设的 28 种默认形态，每种对照发现推荐、精选推荐、爱车、服务、我的五个首屏。华为和 Apple 组件模板提供外壳、页签、标题与搜索等组件参照。Android 使用自适应布局指南。没有对应业务模板的页面按 HIMA 自身的对齐、可读性和图片完整性检查。

展开态精选的旧版等宽双栏在限高后留下大块空白。新方案将海报列限制在正文宽的 46% 与海报限高 × 4/3 中的较小值，右侧扣除间距后三张方卡等分。发现车型栏跟随正文边距，爱车延伸卡按素材比例顶对齐。这些比例均为项目策略。标注导出中 official 为平台依据或证据缺口，how、why、accept 为项目方案和验收建议，几何值来自网页渲染。

### 鸿蒙智行 Android 3.0.4.260 · 2026-12-15

下列编号对应知识库截图。公开网页只包含局部界面素材和示例数据。原始截图留在本地对照目录。截图只证明当时的页面状态，不能据此推断车辆实时状态、在线控制结果或平台要求。

| 页面 | 观察 | 网页实现和限制 |
|---|---|---|
| 爱车 | r06 E1365、E1386、E1389、E1396、E1463 | 车名展开选择器。当前车辆置顶，默认车标记保留。M8 Max+、M8 Ultra 与 M6 联动车况。M6 增加报告、统计和版本。 |
| 服务 | r06 E1404、E1407–E1413 | 里程、保养余量和进度条随示例车辆切换。四类项目接门店、样本日期、时段与联系人。仅本地校验。 |
| 广场 | r06 E1733、E1754 | 手机入口三列两排。展开态六项一排由 HIMA 选择。 |
| 精选 | r06 E1765 | 手机直接显示双12活动组，运营内容为历史样例。大屏保留头图与车型入口。 |
| 我的 | r01 E5 | 保留车辆和订单两项快捷入口。车辆列表按授权身份进入不同详情。 |

在工作台底部切换五个主页面。研发标注 observed 字段对应有证据的模块，official 表示平台资料，how 表示项目决策。运行 node tests/owner.browser.cjs 验证原版和工作台的车辆切换、默认车与预约预览。ROOT 可指定以斜线结尾的站点地址。

## journey

[知识库](https://github.com/wuji3925/android-app-competitive-analysis/tree/217f2737cb30c6c33e2d834b90249d558519246d/projects/automotive/竞品知识库/鸿蒙智行) 的 r02/r03、r06 操作记录和核查表用于确认入口，r07 原图用于比对画面。工作台「页面台账」可直接查看单个页面。选取后先关闭标注体验操作，再开启标注悬停检查。直接跳转缺少上级表单，选择结果需从首页流程验证。

| 入口 | 观察编号 | 复核重点 |
|---|---|---|
| 爱车 → 左上车名 → M6 → 车辆状态 | E1368、1370、1371、1400、1401 | 区分 M8 历史正常与 M6 四轮低压。离线时不发送命令 |
| 爱车 → 空调、座椅、电量 | E1464、1466、1469、1533、1539、1540 | 控温刻度、座位数、充电时段按车区分。座椅使用底图与热区 |
| 爱车 → 数字车钥匙 → 权限管理 | E1484、1486、2263、2265 | 手机与穿戴页签，权限只读 |
| 爱车 → M6 → 报告、统计 | E1374–1383、1513、1521、1524、1530 | 周月切换、选择周期、空数据。日期仅限样本演示 |
| 服务 → 维保服务 → 更多、去预约 | E1405、1409–1412、1418、1493、1498、1502、1504 | M6 过期部件，机电 → 16 日 → 14:30 → 联系人。换日清除时段，回退保留草稿。未采到预约成功 |
| 服务 → 最优站点 → 站点详情 | E2393、1869、1872、1875 | 交流状态与电价。地图示意、筛选项未接后台 |
| 服务 → 试驾、门店、家充、救援 | E1841、1843、1844、1851、1882、1888、1806、1807、1819 | 门店及车型选择、安装流程、热线面板。无实际外呼与下单 |
| 服务 → 智选购车 → 新 M8 | E1970、1986、1988、1991、1993、1997、2008 | 仅回放采到的车色与轮毂组合，恢复原价需先恢复 21 英寸。金融页仅两档截图值 |
| 我的 → 车辆、订单、试驾 | E1426–1433、1437、1440、1443、1455、1457、1547、1549、1551、1554 | 区分被授权与管理，核对空记录、账单、试驾报告。报告正文节选 |
| 发现、精选 | E1744、1750、1751、1757、1759、1784、1785、1788 | 历史活动、话题、ADS 套餐与选车。运营内容、条款、文章均为节选 |

### 交付边界

- E 编号是页面或相近状态的来源。安卓单屏不能证明 iOS 或鸿蒙的组件尺寸。直接跳转、示例车辆、部分入口串接、离线反馈、表单校验与折叠布局均为本项目策略。工作台保留独立的「历史场景」模拟样例。
- 容器宽度达到 680 时，日期保持通栏、时段扩至四列，座舱与操作、账单与明细可并排，最大宽度 1024，沟槽 20。其余阅读流居中，最大宽 560。选择器按本地格数计算，间距 9。系统避让需在设备端重新测量。
- 没有接入车控、支付、预约、账号修改、摄像头或实时定位。未覆盖所有配置、空态、详情与返回分支。上层图卡、地图、热线及部分说明文案仍有简化。
- 本地启动静态站后运行 `node tests/owner.browser.cjs` 和 `node tests/journeys.browser.cjs`。设置 `REF_DIR` 为以数字命名的原图绝对目录后运行 `node tests/journeys-gallery.cjs`。图库输出到仓库外的上级目录，包含原图，勿同步到 Pages。

### 车主路径补充

原图编号对应 r07 清单。E217–E263、E590–E620 是 r02/r03 的历史界面，不能据此认定 r06 一定具有相同的筛选结果。入口、动效和宽屏布局由网页项目实现。管理台的独立「历史场景」使用另一组演示数据，逐项检查需从五个首页或「页面台账」进入。

| 路径 | 真机依据 | 网页可复查范围 |
|---|---|---|
| 爱车 → 位置 | E1474 | 历史道路底图可拖动、缩放和复位。定位按钮不请求 GPS，闪灯鸣笛不发送指令 |
| 爱车 → 泊车、代驾、智慧场景 | E2275、2278、2361 | 钥匙开通前置、身份校验、隐私协议提示。后续授权未验证 |
| 爱车 → 一键备车、冷暖箱 | E2281、2283、2284、2269 | 设置时间、填写计划名、勾选设备。校验为本地策略，未执行保存或制冷 |
| 服务 → 最优站点 | E217、219、602、604、606、608、609、2393 | 展开、收起、拖移、搜索、选择排序、筛选、重置和空结果。地图是截图局部，标记位置为演示。站点来自不同样本，距离和价格顺序可能相同 |
| 金园公寓站 → 停车费用、站点图片、扫码图示 | E610、611、615、617、620 | 交流 93/126，起价 0.45。未提供电费拆分 |
| 万科城站 → 交流、收费标准 | E1869、1872、1875 | 交流 10/12，仅展示截到的四个充电桩。单价 1.50，电费 0.70，服务费 0.80 |
| 服务 → 我的充电 | E2387、233、255、258、261、263、590–593、2379、2473、2476 | 支付账单、支付设置、停车减免、通知、开票、家充记录和充电指南。账单空态与发票记录均不生成新记录 |
| 我的 → 我的订单 | E1437、1440、1443、1449、1452、1455、1457、2064、2067、2085、2091、2127、2129、2131 | 充电订单首笔有明细，次笔仅有摘要。精选详情原图仅加载标题。购车历史区分已采集和缺失记录。旧样本 E126 独立标记 |
| 服务 → ETC、置换、尊出行 | E2176、2186、2191、2196、2199 | 显示开通前提示、置换表单及租车和包车套餐，未接入验证码或真实预订 |

地图区域以容器宽度为准。宽度达到 680 时，左栏宽为容器的 40%，限制在 332 至 440 之间，右栏用剩余空间。其他窗口叠放列表和地图，常规收起高度 48%，展开 100%（均相对标题下方的地图内容区）。高度不超过 500 时优先露出两个站点，排序移动到搜索框旁。切换设备后需要重新验证原生避让区。

进入 260 ms、退出 200 ms、面板上移 280 ms、同层页签 170 ms、抽屉吸附 290 ms 均为网页策略。截图不提供时间曲线。返回时退出层禁用点击，底页保留滚动和表单。减少动态时跳过动画。真实设备的地图渲染、系统返回手势、实时站点和账号权限需另验。

回归脚本使用已有的 Playwright Core 环境。运行 `node tests/owner-entries.browser.cjs` 逐项检查入口，`node tests/owner-motion.browser.cjs` 检查拖动、返回与动效事件，`node tests/owner-layouts.browser.cjs` 检查窗口与标记遮挡。使用 `ENGINE=webkit` 切换浏览器。历史截图区域见 [素材清单](./assets/journeys/source.csv)。

### 文章与购车的复刻基准

两个入口共享 `original.js` 的内容顺序和交互，`original.css` 以 1176 × 2480 真机截图、392 逻辑宽为复刻基准。工作台另外应用窗口规则。直接链接可将 `index.html` 改成 `os7.html` 查看适配版。

| 原版入口 | 对照材料 | 已还原的画面与交互 |
|---|---|---|
| [动态箭头寻车](index.html?sample=arrow) | 项目 DET-01_01_article.png 和同名 XML | 封面与状态栏重叠，正文圆角压住封面下沿。标题、摘要、作者、两段正文、配图和 21 / 10 / 28 操作栏 |
| [官方公告](index.html?sample=announcements) → [积分提醒](index.html?sample=noticeDetail) → [评论](index.html?sample=comments) | E1711、1721、1723、1724、1726 | 发现页入口、公告列表、长图节选、已关注、积分与购物入口、五条可见评论和独立点赞 |
| [R7 话题帖](index.html?sample=post) | E1759、1760 | 作者在前，正文保留原段落，话题和浏览信息在媒体下方，评论区为空。媒体仅保留截图可见区域 |
| 升级尝鲜、智能充电服务 | E1744、1745、2476、2477 | 采用官方文章布局，只展示有截图的段落、插图和入口 |
| [智选购车](index.html?page=service&sample=showroom) | E1900–1903、1968、1970、1973 | 享界 V8 全屏海报、权益、版本、工具和门店。切换问界后，可看新 M7、新 M8。M8 产品详情依据历史 E58、59 |
| [旧版购车](index.html?sample=legacy) | 项目 142、143 | M9 首屏与下滑权益，保留旧版购车底部标签。将 M9 加到新版车系选择为项目串接 |
| M8 版本 → [选配](index.html?sample=config) → 价格明细 | E1986、1988、1991、1993、1997、2002 | 天幕青、星际蓝和截图支持的轮毂组合。预计总价随本地选项联动。配置表的车型与 RX 对比依据 E1908、1912、1914 |

**实现边界**　文章、列表、评论、车系按钮和价格明细用页面元素实现。封面、车型主视觉、权益图与部分图文使用原图切片，海报内的产品详情使用定位热区。素材属于不同采样时间，金额及权益是截图样例。缺失的文章只展示卡片已有信息，未收录评论和真机空评论使用不同状态。未采集的选项不生成报价，草稿不发布，定购不提交。系统字体、局部背景补边、未采集的长文区间与真机存在差异。

**项目适配策略**　正文两边各留 4.25%，阅读列上限 560。分区达到 640 时，车型与权益并排，车身与选项按 1.15 比 1 分栏，车型和版本列表使用两列。短窗口可纵向滚动查看整张海报。以上数值是项目选择。工作台悬停查看证据编号、当前实测尺寸、建议使用的原生组件与验收条件。

**本地对照**　从仓库根目录运行 `node tests/original.browser.cjs`。设置 `PLAYWRIGHT_CORE` 指向 Playwright Core，`ROOT` 指向站点根路径。附加 `FRAMES` 指向已按编号命名的真机 PNG 目录，`SHOTS` 指向站点外的本地目录，可重建 19 组对照。DET-01 取自相邻项目的 device-research 目录。原始截图对照页仅在本地保存。
