# HIMA 前端复刻

[三端研发验收台](https://wuji3925.github.io/HIMA-frontend-replica/os7.html) · [爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car) · [服务](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service) · [原版复刻](./index.html) · [独立演示](./replica.html) · [购车 KV 实验室](./kv-lab.html)

在验收台的复刻页面直接操作，切换「原版 / 目标适配」或设备后可继续同一任务。试试从服务页点「去预约」，选择项目和排期，在联系人页切端填写，再去我的订单查看或取消。所有交易、车控和预约仅在本机演示。[验收路径及证据边界](./ADAPTIVE.md) · [页面台账](./APP_COVERAGE.md)

## 2026-12-21 三折叠逐页复核

[79 秒操作回放](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4) · [直接看智选购车展开与折回](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=43.8) · [分段说明与修订证据](./FOLD_REVIEW.md#按操作回放)

[259 个状态 × 25 档窗口](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#service-0&scope=triple&grid=1) · [七页改前改后与车型对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/index.html#car-0&scope=triple)

在总览输入页面名或证据编号，点「三折叠对照」并排看五档。勾选「带标注打开」后点缩略图，进入该页、该状态和对应的工程窗口。验收台的「折叠图册」也会定位到当前状态。示例页可继续看改前改后与分镜。点击「缺同态图」可逐一核对 9 条仅有相关截图和 4 条尚无截图的记录。

[服务双屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=service&motion=full) · [爱车三屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=0&page=car&motion=full) · [家充桩两张海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=service&sample=install) · [打开折叠图册](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt) · [滑动对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=diff&model=xt&pose=0&wipe=1&at=48) · [逐图核对尺寸](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&marks=1&sizes=1) · [复核方法](./FOLD_REVIEW.md)

[TriFold 展开到换边](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=tri&frame=7) · [反向同一位置](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=tri&frame=15) · [屏幕像素、应用窗口和停点依据](./FOLD_ADAPTATION.md#先核对屏幕和窗口)

分镜图册可选 15 组预设和 25 档窗口，七组页面覆盖爱车、服务、家充、购车、精选、公告和车主指南。查看[半程的 V8 版本菜单](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=manualVersion-default&mode=motion&model=xt&frame=10)，或[在验收台拖动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=manualVersion&os=harmony&model=xt&pose=1&motion=full)。完整 259 个状态的图册可在本机[按步骤生成](./FOLD_ADAPTATION.md#生成本机截图与翻转对照册)。

在 Mate XT 下点「单屏」「双屏」「三屏」，或拖动下方滑杆。手机上点放大画布，选择左侧、中间或右侧查看局部。停在双屏时，可继续展开右侧屏幕，松手后操作当前业务。点「可视化标注」再点一张图片，核对所在栏、图文行、图框裁切与当前窗口可见范围。锁定充电横幅再拖动，紫框跟随图框并显示两端尺寸。红色斜线表示图片和固定页签或操作区的交集。[逐帧看双屏停点](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=xt&frame=10)，切换页面会保留当前帧。

[并排查看单、双、三屏的栅格与避让](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&grid=1) · [核对门店与充电横幅的裁切和净露出](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&marks=1&sizes=1)。在验收台开启标注后点「折叠图册」，会一并打开栅格。每档下方可点「查看标注」回到对应的可操作页面。

### 三端布局与配图

[折叠与三端实现](./FOLD_ADAPTATION.md) · [61 类组件配图清单](./ARTWORK.md) · [试排一张图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&art=discover&artSet=bundle) · [M6 快捷控制](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=m6&model=xt&pose=2) · [充电补能分类](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&sample=shopCatalog&stateId=energy&os=android&model=fold7)

拖动画布下方滑杆预览折叠、展开，在同一页面切换系统。点击尺寸旁的放大按钮体验操作，按 Esc 返回。打开组件配图指南，可把同一张图投到三个组件，逐窗口检查裁切和出图像素。三端适配均为网页原型，原生材质、真实折叠铰链和手势时间线需在设备上复验。

![验收台 · 折叠交互](./docs/fold-stage.jpg)

## 发布与历史

GitHub Pages 自动发布推送到 `main` 的提交。各入口共用仓库根目录，新增依赖和素材随页面一并提交。

2026-11-25 爱车首页已按账号、实名车辆和购车订单切换。可打开独立示例，比较不同订单的排序、选中和重进恢复。[体验车辆与购车订单切换](replica.html?page=car&scenario=garage&route=garage-list)

2026-11-24 根据 APK 内的字节码和布局校正了空调档位、车控横滑指示与商城分类卡片。[试用页面规则](reverse-analysis.html) · [逆向分析记录](REVERSE_ANALYSIS_20261124.md)。

2026-11-19：新增独立的 [业务交互复刻入口](replica.html)。运行 `npm run replica`，打开 `http://127.0.0.1:4174/replica.html`。在原版五栏界面上串联内容收藏/本地评论、分类搜索/商品规格/体验订单、支付与取消、试驾与维保预约、站点选枪/充电记录、积分、设置和车辆条件分支。页面与数据均在本机运行，未接真实车辆或平台交易。来源版本、逐项范围及验证见 [复刻范围说明](REPLICA_GUIDE.md)。原版入口与 OS7 入口继续保留。

2026-11-08核验：**当前ArkUI/HDS原生接入为0**。本项目是参考鸿蒙设计方向的网页，材质、导航与弹层由HTML/CSS/JavaScript实现。已撤下“OS7特性覆盖8类”和无依据的握姿迁移演示。[特性与组件清单](capabilities.html)按实际代码、官方依据、未实现项逐项列明；[Markdown记录](HARMONYOS_CAPABILITY_AUDIT.md)同源生成。

同日完成已实现页面的组件样式自查：五页56px悬浮底栏、40px点击热区、32px半模态/对话框、分组列表与主次按钮统一；补查其他频道及搜索/详情/规格等面板。[逐页整改与前后对照截图](COMPONENT_STYLE_REVIEW.md)。内部px近似vp，原生接入状态不变。

基于鸿蒙智行原始截图与用户提供的真机操作视频制作。手机内部已经改为可滚动、可点击、可变化的 DOM 组件，不再通过整张截图切换模拟交互。仓库保留“原版复刻”和“HarmonyOS 7 特性适配”两个互不污染的入口。

## 在线预览

2026-11-02 实机首批修订：车型栏三横线改为18车型拖排面板，精选恢复单行频道。[实机证据、覆盖与接续](research/20261102/README.md)。当前全量采样仍未完成。

第二批：新增独立精选搜索→结果→商品详情→规格，以及内容详情、本地评论草稿和逐层返回；动态双列、分类单列和运营专题据实机纠偏。[证据与验收](research/20261102/第二批交互记录.md)。

2026-11-03图片纠错：OS7入口新增27张逐项映射的实机图片，移除跨商品混图和无依据的重复图集，修正分类、宣传图、车型卡、文章封面/正文及遮挡裁切。[修正范围、来源和未完成项](research/20261102/图片纠错记录.md)。

同日顶部衔接修订：消除频道导航与车型筛选的12px露缝，吸顶后共用连续背景；修复减少动态时的占位跳动。[修订与验收](OS7_ADAPTATION.md#2026-11-03-顶部导航与车型筛选衔接修订)。

- [HIMA 前端界面复刻](https://wuji3925.github.io/HIMA-frontend-replica/)
- [HIMA 沉浸光感适配预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html)
- [iPhone Duo 交互适配](https://wuji3925.github.io/HIMA-frontend-replica/duo.html)

在线版本由 GitHub Pages 托管。推送到 `main` 分支后，在线预览会同步更新。

当前原版复刻的逐帧校准与回归结果见 [HIMA 原版复刻优化记录](FIDELITY_REBUILD.md)。HarmonyOS 7 的官方依据、产品洞察、组件映射、研发实现和验收门槛见 [HarmonyOS 7 设计语言与 HIMA 落地指南](HARMONYOS_7_DESIGN_LANGUAGE.md)，本轮网页实现记录见 [OS7 适配说明](OS7_ADAPTATION.md)。

## 打开方式

在本目录运行：

```bash
npm start
```

然后访问 `http://localhost:4173`。

### HarmonyOS 7 独立适配预览

访问 `http://localhost:4173/os7.html`，可体验CSS背景模糊、滚动联动顶栏、自定义频道切换和弹层拖拽、按压反馈、浏览器深浅色和减少动态效果。网页背景的高透明/标准/低透明/实体为项目自定义设置，未接入鸿蒙系统材质档位、设备算力或握姿识别。视觉方向仍待用户评审。

弹簧运动模型的回归测试：`node tests/os7-motion.test.cjs`。本次修改及验证边界见 [自然交互修订](OS7_ADAPTATION.md#2026-09-20-自然交互修订)。

## 已实现的交互

以下为原版复刻行为；OS7 入口的差异以适配说明为准。

- 顶部频道支持点击或左右跟手滑动，松手后按距离和速度吸附到目标频道。
- 一级频道通过字号、字重与颜色区分选中态；蓝色下划线仅用于车型筛选栏。
- 首次频道加载显示参考视频中的圆环与“正在加载…”状态。
- 每个频道拥有独立纵向滚动位置；顶部标题栏和底部一级导航保持固定。
- 发现页车型栏吸顶，支持下拉、松开刷新、刷新中与刷新完成状态。
- 精选页头部叠在首屏宣传图上，滚动后过渡为白底深色文字。
- 底部「发现 / 精选 / 爱车 / 服务 / 我的」直接切换一级页面并保留浏览状态。
- 爱车页复刻车辆资源未就绪、下载弹层、下载进度、资源加载完成和车辆 Hero 恢复等状态。
- 爱车页上滑后告警收拢进标题栏。离线车控点击显示“车辆不在线”，不会伪装真实车控成功。
- 服务、我的页面均为真实长页面，可连续滚动并触发组件状态。
- 键盘方向键支持频道切换和页面滚动，`Esc` 可关闭弹层。

## 页面参数

地址栏支持直接指定一级页面与频道，例如：

```text
?page=discover&channel=1
?page=select&channel=3
?page=car
```

当前加载 `reference.js` 与 `reference.css`。前一版 `app.js`、`styles.css` 保留作为历史文件，入口不再加载。源图素材、裁切坐标与验证说明见 `REFERENCE_ACCEPTANCE.md`。

## 当前边界

### 按参考重建（2026-09-09）

- 原图尺寸 1176 × 2480，网页内部固定 392 × 826.667，外层整体等比缩放。
- 按原图恢复白底导航、双色实心底部图标、图片快捷入口、不等高双列信息流、动态帖子、广场品牌宫格、精选商品列表、爱车控制区、服务与个人中心分组列表。
- 删除前一版无依据的一级频道下划线、图片视差、悬浮回顶和底部切页横向进退动画。
- 原图宣传图、照片、系统装饰、独立导航图标从素材中提取；页面排版、文字、滚动与交互由 DOM 实现。
- 已核对 392×827、360×780 和桌面视口；已验证真实浏览器触摸事件下的横滑与纵滑、吸顶、位置保留、刷新、精选头部转换、分类返回、车辆告警收拢及资源弹窗。

本版本为组件化网页 Demo，卡片内容属于演示数据；局部图片来自原始截图裁切。`archived-screenshot-prototype` 与 `assets/v7-reference` 仅作上一版可回退备份，当前页面不会加载。此 Demo 不是 HDS/ArkUI 真机实现，也不代表真实车控、交易或后台服务已接入。
