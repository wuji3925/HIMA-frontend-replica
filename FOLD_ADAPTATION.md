# 鸿蒙智行三端适配与折叠屏验收

2026-12-20 · [打开验收台](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt&pose=2&vehicle=m6) · [配图清单](./ARTWORK.md) · [页面台账](./APP_COVERAGE.md) · [窗口来源与原生待验](./ADAPTIVE.md#屏幕与模板来源)

## 先试三个场景

| 入口 | 怎么操作 | 应该看到什么 |
|---|---|---|
| [Mate XT · 爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt&pose=2&vehicle=m6) | 向左滑到快捷栏末尾，打开「更多」。拖画布下的滑杆，依次停在双屏和三屏，折回后取消编辑 | 页面和车辆不变。窄屏从上向下看，展开后左看车、右操作。半途按 Esc 取消翻转。编辑不会发车控指令 |
| [iPhone Duo · 试驾](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=drive&stateId=trial-m6&trial=6&shopIndex=4&fromStore=1&os=ios&model=duo&pose=1) | 打开车型列表，拖动顶端把手展开，选车型，切内屏和竖屏 | 门店和已选车型跟随表单。宽屏海报与表单并排，操作区不盖住字段。返回时恢复上层 |
| [Galaxy Z Fold7 · 充电地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=map&os=android&model=fold7&pose=0) | 选择站点，展开列表。高级参数中选竖向半折，恢复全屏 | 720 dp 应用窗口与 352 dp 活动区分别标注，地图标记与列表选择保持一致。条纹表示遮挡，另一半没有参与布局 |

打开「可视化标注」，悬停看边距和图框，点击固定选择。在「组件配图指南」打开对应位置或选择「一图多用」。顶部可复制页面链接、导出组件规则。配图窗口内的导出包含独立裁切计算。手机先选系统和机型，点尺寸旁的放大按钮可以专心操作页面。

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
- **翻转。** 滑杆支持拖动、方向键、Home 和 End。翻转时临时画面不接收输入，松手吸附姿态后继续操作原页面。Mate XT 支持单、双、三屏。只有内外屏依据的三折设备只提供两个停点。上下翻折和左右对折分别处理。原版固定 392 × 827，翻转在目标适配中启用。动效时长、明暗和透视为 Web 演示参数，待真机录屏校准。

## 运营究竟交几张图

按**独立构图**计数，图片服务为 1×、2×、3× 派生的文件另计传输成本。尺寸均为 HIMA 起稿建议。同一内容优先交一张高清母图，三端和折叠姿态共用。

| 内容 | 首次交付 | 怎样尽量少出图 |
|---|---|---|
| 发现轮播、服务充电横幅 | 同一活动 1 张 16∶9，建议 1920 × 1080 | 窄屏铺内容栏，展开后让横幅与入口并排。三个不同活动交三张 |
| 精选头图、活动卡 | 4∶3 头图建议 1600 × 1200，独立封面 1200 × 900 | 同活动先复用不带文字的原图。按位置单独调焦点，图上文案尽量拆出 |
| 车型专题、智选购车 | 每款车的独立构图 1 张 3∶4，建议 1440 × 1920 | 先限宽与分栏。运营明确要求满铺、焦点调整与重新排字后仍然误裁车身或权益，才补 1 张横稿 |
| 试驾、商品与规格 | 每个年款或独立商品视角 1 张。试驾建议 1600 方图，商品 1440 方图 | 商品主图派生列表、规格、结算缩略图。两款外观不同的充电枪须绑定不同商品 ID |
| 车身、座舱、位置图 | 同一视角和车色 1 张。动态数据和图标新增 0 张运营图 | 车况读数和开关独立排版，车辆与年款有差异才换对应画面。地图由原生地图绘制 |
| 标题、底栏、表单、弹层 | 0 张运营图 | 控件、字体、图标、焦点、材质走系统组件。深色优先换文本和背景，避免为同一内容重复设计 |

数码资产有两个独立门槛。**构图能放下**取决于焦点安全区，**够不够清楚**取决于最大绘制尺寸与像素密度。以发现轮播为例，Mate XT 的三档代表图框为 318 × 179、385 × 217、552 × 311 vp。单独看三屏的 3× 情况，图框约需 1656 × 933 px，1920 × 1080 的 16∶9 原稿可覆盖。真机截图切片只作比对，实际交付需换回高清母图。

### 一张母图跨三个组件

[打开试排](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&art=discover&artSet=bundle) · [按端与组件查全部 26 类](./ARTWORK.md) · [检查 40 组窗口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&art=discover&artSet=all)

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
| [发现](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt) | 内容宽达到 600，给横幅和快捷入口各自空间。信息流目标宽 160，最多 5 列 | 避免一张横图撑满整块展开屏。向下浏览再回滑，检查顶部、搜索与车型栏连续性 |
| [文章与评论](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=storage&stateId=discussion&os=harmony&model=xt) | 阅读容器宽至少 840 且高至少 480 后，左正文、右评论。其余窗口评论接在文末 | 切回单列仍能看到正在读的回复。检查点赞、回复草稿和返回位置 |
| [精选分类](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&sample=shopCatalog&stateId=energy&os=android&model=fold7) | 首页每组 4 件按目标宽 140 选 1、2、4 列。分类先扣目录，右侧每格 218、间距 12、最多 3 列。右栏净宽到 448 且净高到 500 后上图下文 | 一组 6 件在大屏排成两行。1,280 和 1,399 元的两款充放电枪分别打开。横屏详情左图右文，图框受可用高度约束 |
| [爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt) | 直板先车况再操作。内容宽 ≥ 600、高 ≥ 480 时左右分区。低矮窗口优先保留车况和快捷控制 | 车况不盖住车身。不同车的快捷栏独立保存，缺失读数用双横线。观察位置、电量和空调卡 |
| [服务](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&vehicle=m6&os=harmony&model=xt) | 充电与维保同栏，门店与服务入口另一栏。极短小窗把三项充电操作与横幅并排 | 以任务分组，避免入口散落到屏幕两端。检查当前车辆对应的维保提醒和可见热区 |
| [智选购车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=showroom&stateId=m8&os=harmony&model=xt) | 海报容器 640 起分栏，双栏且高度达 670 才吸顶。较矮窗口可随内容滚动 | 价格、车型和 CTA 独立于图，旋转后操作仍可达 |
| [试驾车型](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=models&stateId=new-m7&trial=3&shopIndex=4&sheet=half&fromStore=1) | 表单到 640 分栏，右侧表单按按钮实高预留底部。车型面板能拖动、点按或键盘收展 | 不让模拟键盘或提交区盖住正在编辑的行。切车型后门店保持，取消不提交 |
| [站点地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=list&os=android&model=fold7) | 自身到 720 后图与列表并列，列表宽限制在 332–440，窄屏用可拖面板 | 相同站点 ID 贯穿地图、列表与详情。无证据的标记组合保留模拟标识 |
| [维保预约](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=contact) | 联系人栏宽上限 560，键盘缩小有效可视区。排期五个日期保持顺序，容器到 720 后时段从两列增为四列 | 焦点不被遮挡。返回先收起键盘，换系统后草稿还在，确认按钮不触发真实预约 |
| [我的和充电账单](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=billSummary) | 宽屏将账户快捷入口和功能列表分区，宽度足够时功能再分组。账单金额、明细和支付状态独立排版 | 逐笔核对电费、服务费、实付和停止原因，不用另一笔记录补值 |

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

**仍缺 13 个精确状态。** 上次 237 个状态中有 223 个可对应截图。本次确认 31.68 元账单后，原集合达到 224 个。再纳入 17 个有证据的状态，总计 241 / 254。这是页面与状态的证据覆盖，未给视觉还原度打分。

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

- 196 个页面 ID、254 个可定位状态。每个浏览器实际点选 254 条路由，逐态测 40 个窗口，共 10,160 组。另测 100 个窗口各 30 个常用场景，以及三个验收样板的 303 个边界用例。配图校验独立运行 39 × 40 组。不同检查有交集，不能相加当作覆盖率。
- Chromium 留存每状态的原版、鸿蒙直板和鸿蒙三屏、iOS 内屏、Android 内屏五张网页截图。逐页对照册由本机生成，支持业务筛选、查找证据、切换展开屏和查看缺图。人工重点看新截图、折叠后的各组关键组件与遮挡问题。浏览器回归不等同于每张截图已逐像素一致。
- **仍需实机。** 三端原生均待验。安卓手机补采需重新可见的 ADB 设备。先录快捷栏横滑、控制排序、门店筛选、车型面板、试驾回填、站点列表、键盘返回与账单进入退出，随后逐帧测位移、起止时刻和取消条件。实机录屏前不报告滑动速度、吸附点或弹簧参数已还原。
- WAP 使用浏览器可用区、CSS 安全区与实体回退。微信小程序按可用窗口重算，优先使用原生导航、图片和输入控件。两者不计入三端原生验证。

## 复验命令

安装 Playwright Core 与 Chromium、WebKit。如使用外部安装，将 `PLAYWRIGHT_CORE` 指向对应模块。先在仓库根目录运行 `python3 scripts/serve-replica.py`，另一终端执行以下命令。只需要检查网页时，可以跳过最后的私有资料步骤。

```sh
set -e
export ROOT=http://127.0.0.1:4174/ BASE=http://127.0.0.1:4174/os7.html OUT=output/playwright/field25
node --test tests/*.test.cjs
for ENGINE in chromium webkit; do
  export ENGINE
  for suite in workbench original d19 story short-pane fold-stage guide artwork-link owner owner-entries owner-depth owner-motion owner-layouts capture business business-layout replica-entry journeys acceptance ledger artwork-matrix; do
    node "tests/$suite.browser.cjs"
  done
  OUT="$OUT/matrix-$ENGINE" EDGES=1 node tests/window-matrix.browser.cjs
  if [ "$ENGINE" = chromium ]; then
    SHOTS=1 WIDE_SHOTS=1 WORKERS=2 node tests/app-review.browser.cjs
  else
    WORKERS=2 node tests/app-review.browser.cjs
  fi
done
node scripts/record-app-review.cjs 2026-12-20
node scripts/record-artwork.cjs
node scripts/capture-fold-guide.cjs
```

若要在本机构建逐页对照册，准备知识库中对应版本的 packages 目录、上版截图目录和文章参考帧。校验或重新生成切片要用 ImageMagick。任何通知弹窗应在引用前单独复核。

```sh
python3 scripts/extract-d19.py "$PACKAGES/HIMA-20261219"
python3 scripts/visual-review.py "$PACKAGES/HIMA-20261215/r07" "$PREVIOUS" "$OUT" \
  --d19 "$PACKAGES/HIMA-20261219" --article "$ARTICLE" --wide "$OUT"
```

网页例图由 [采集脚本](./scripts/capture-fold-guide.cjs) 打开本项目重新截取。原始设备帧、录屏和本地对照册不纳入公开部署。
