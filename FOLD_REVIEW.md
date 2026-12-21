# 折叠前后逐页复核

2026-12-21　[打开折叠图册](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=car-0&mode=diff&model=xt&pose=1) · [操作同一页](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&os=harmony&model=xt&pose=1&motion=full) · [页面台账](./APP_COVERAGE.md) · [配图清单](./ARTWORK.md) · [复验命令](./FOLD_ADAPTATION.md#复验命令)

**快速选页**　[259 个状态 × 25 档窗口](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#service-0&scope=triple&grid=1) · [七页改前改后与车型对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/index.html#car-0&scope=triple)

先在总览选择「三折叠对照」，同一行依次看 Mate XT 单、双、三屏与 TriFold 两档。点列头只看一台机型，再点一次返回全表。输入完整状态 ID 可直接定位，模糊搜索等停打 220 毫秒后执行，也可按回车。使用中文输入法时等待选字完成。勾选「带标注打开」，点任意截图就能在对应系统、页面状态和窗口上检查组件。公开总览只列浅色网页画面。其他主题和自定义尺寸可在验收台手动切换。

[![从左向右为 Mate XT 的单、双、三屏和 TriFold 的外、内屏](./docs/fold-overview.jpg)](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#car-0&scope=triple&grid=1)

「缺同态图」列出 13 条待补的原始截图。选中一条可对照其相邻参考或查看无图说明。行号旁的证据编号描述内容来源。展开后的布局和缩略图始终是网页模拟。图册各列按高度对齐，不能从缩略图像素推算原生尺寸。

## 按操作回放

[播放约 80 秒的验收台网页录屏](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4)。浏览器录制为 1536 × 1000、25 帧每秒，蓝点表示鼠标位置，保留拖动、停顿、图片载入和换页时间。设备外观和翻转由验收台模拟。视频没有插帧，无法据此判断原生 App 的帧率。若播放器不支持章节，用下面的时间定位。

| 回放 | 建议看哪里 |
|---|---|
| [00:00 · 服务](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=0) | 从单屏翻到双屏，固定门店横幅，继续展开第三屏。对照两端图框 |
| [00:10 · 爱车](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=10.0) | 逐段折回，保持同一车型，观察车身比例、车控与底栏 |
| [00:17 · iOS](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=16.8) · [00:21 · Fold7](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=20.8) · [00:25 · TriFold](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=25.0) | 比较导航与内容区。观察向内折叠的两侧在回程中的次序 |
| [00:32 · 配图](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=31.6) | 用一张母图试排三类组件，框选主体，单独处理会裁掉主体的位置 |
| [00:44 · 智选购车](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=44.0) | 右栏滑到门店后展开再折回。留意中间行程和门店的位置 |
| [00:52 · 改前改后](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=52.2) | 拖分隔线，查看同一页的窗口、栅格和图片尺寸 |
| [01:03 · 逐页检查](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=63.4) | 从七页示例进入全量总览，按名称查找，带标注打开同一状态 |
| [01:13 · M6 预约](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold-tour.mp4#t=72.9) | 展开和折回后仍是 M6，不创建真实预约 |

## 先看双屏与三屏

对比对象是同一业务状态在 [dc74c2b](https://github.com/wuji3925/HIMA-frontend-replica/tree/dc74c2b) 和本次改动下的网页渲染。下列图像取自实际页面。真机证据主要是安卓手机截屏，展开后的分栏、尺寸与转场均为项目设计。表中的逻辑尺寸按当前模拟系统读取。

| 爱车 · Mate XT 双屏 · 改前 | 同一窗口 · 改后 |
|---|---|
| ![双屏改前，车辆设置长列表进入底栏](./docs/fold/before/car-0/xt1.jpg) | ![双屏改后，车辆设置两列，底栏前留出距离](./docs/fold/after/car-0/xt1.jpg) |

| 服务 · Mate XT 三屏 · 改前 | 同一窗口 · 改后 |
|---|---|
| ![三屏改前，放大的图片将维保和更多入口挤到下沿](./docs/fold/before/service-0/xt0.jpg) | ![三屏改后，更多服务独立成栏，维保放到前两栏下方](./docs/fold/after/service-0/xt0.jpg) |

1. 在图册选「折叠姿态」和「统一缩放」，按同一尺度看宽高变化。选「改前与改后」可单独核对一档。勾选[滑动对照](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=diff&model=xt&pose=0&wipe=1&at=48)即可在同一位置来回比较。向左拖到底看改后，向右拖到底看改前。点击「放大改前」或「放大改后」可按原始像素查看。
2. 打开[智选购车的双屏分镜](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=showroom-v8&mode=motion&model=xt&frame=10)，按左右方向键逐帧核对。点「回至双屏」比较反向拖动。换页时保留所选帧，换机型时在同一方向找最接近的滑杆行程。在验收台操作时可反向拖动，或按 Esc 取消。分镜按滑杆行程采样，不能用播放间隔推算 App 动画时长。
3. 打开「在验收台操作」检查手势与点击，点尺寸旁的放大按钮。手机竖屏查看大画布时若高度足够，可按「左侧 / 中间 / 右侧」查看局部。相邻区域重叠，按整屏回看全貌。查看倍率不改变应用窗口或业务断点，开始折叠、进入其他页面时自动恢复全景。

## 拖到一半才看得见的问题

| 调试中 · 首次拖到双屏 | 修正后 · 同一滑杆位置 |
|---|---|
| ![首次到 50% 时封面行高未就绪，卡片互相覆盖](./docs/feed-loading.jpg) | ![预留真实宽高后，停在双屏的三列正文互不遮挡](./docs/feed-ready.jpg) |

这组是本轮调试留存的网页过程图。单独看 [动态的静态双屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&channel=1&os=harmony&model=xt&pose=1) 复现不了左图。第一次从单屏拖到 50% 时，新建的画面在图片解码前就决定了卡片行高。折回到同一位置时，图片已经在缓存中。

- 用源图宽高预留空间。旧图替换为真机裁片时一起切换宽高。图像晚到时合并到下一帧复核两片画面的行跨度，并恢复滚动位置。
- 在推荐和动态中拦住封面请求，连续经过 49%、50%、51% 后停在双屏。放行请求，核对卡片位置不变。继续拖到三屏、折回、再展开。两种浏览器分别检查行跨度、同列重叠和释放后的当前页面。
- 在 345、350、360 的外屏查看动态。信息流保留两列和至少 160 的卡宽，作者名允许省略，身份与计数完整。置顶文章和轮播仍对齐页面。低于双列容纳条件或点了单列开关就用单列。

### TriFold 为什么不在中间停住

先看[服务页正向换边](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=tri&frame=7)，再跳到[反向同一位置](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=tri&frame=15)。看门店照片上沿、第三栏图标和整机外沿。右面展开之后左面才翻开，回折顺序相反。此时只看到部分应用，是因为一面仍折在背后，松手后不应进入双屏页。

| 调试中 | 校准后 |
|---|---|
| ![25% 时右侧折页未显出，外屏像在翻书](./docs/tri-25-before.jpg) | ![25% 时右面展开，左面仍保持合拢](./docs/fold/after/motion/chromium/tri-service-25.jpg) |
| ![65% 时两个外侧同时张开](./docs/tri-65-before.jpg) | ![65% 时右面已经展平，左面继续展开](./docs/fold/after/motion/chromium/tri-service-65.jpg) |

[三星操作说明](https://www.samsung.com/us/support/answer/ANS10010261/)给出合拢顺序。网页按相反次序展开，两面沿原路径返回。换边位置 52% 和自动完整开合单程 690 ms 是项目演示值。测试在 25%、52%、76% 反向取同一位置，核对左右两面角度、应用状态、松手前后的网址。原生耗时和应用画面在实际铰链角度下的切换仍待录屏核实。

### 更多服务会不会压住门店卡

| 复查时 · Mate XT 行程 69% | 修正后 · 同一行程 |
|---|---|
| ![门店卡增高，更多服务仍停在原高度](./docs/service-turn-before.jpg) | ![更多服务与维保标题一起让开门店卡](./docs/service-turn-after.jpg) |

[从双屏开始拖动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&os=harmony&model=xt&pose=1&vehicle=max&motion=full&inspect=true)，观察门店卡右下角。上图为 WebKit 网页截图。以内容区为起点，门店卡下沿在 435，标题框上沿从 421 调至 444，原先重叠 14，现留出 9 个预览单位。两组标题随上方卡片同步下移，等右栏让开门店再向上升起。折回时走原路。

Chromium 按三种车型数据、常规浅色与深色大字两组设置、每组 101 个指针位置复查这段行程。标题和卡片边界相交的采样从 112 / 606 降至 0 / 606。端点附近会吸附，同组对应 99 个不同的滑杆值。两个浏览器的回归都检查四个标题和四块内容的边界。这里的间距是本项目网页测量值。

### 右栏移出时，圆图标会不会变扁

| 调试中 · Mate XT 行程 71% | 改后 · 同一行程 |
|---|---|
| ![右栏用横向缩放，图标与文字被压窄](./docs/tools-pressed.jpg) | ![先按右栏余宽重排，图标与文字保留自身比例](./docs/tools-reflow.jpg) |

[打开服务页分镜](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=xt&frame=15) 看第三片屏升起的过程。折页保留透视，内容按可用空间换列。维保按钮先横移，进度条随后缩短。右栏让开门店卡后再上移，更多入口从底部逐行显现。

切到[爱车 M6](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=car-0&vehicle=m6&mode=diff&model=xt&pose=1&wipe=1&at=47) 核对十个设置。验收台选中设置或更多服务，再拖动折叠滑杆。对照两个稳定端点的列数和首个按钮宽高，中途不能把一整排按钮沿水平方向压扁。

在 [M6 服务页](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&vehicle=m6&os=harmony&model=xt&pose=1&motion=full&inspect=true) 停在 65% 到 70% 之间反复拖动。调试时，维保卡上沿跟随充电卡下移，下沿却在等按钮移开，导致卡底短暂越界。现在上下沿一起走，按钮移动时保留卡内边距，先避开红色进度条再升高。换回正常保养的 M8，确认蓝条和预约按钮仍然分离。

### V8 版本菜单为什么在双屏时偏到右侧

| 调试中 · 滑杆到 50% | 定位修正 · 同一帧 |
|---|---|
| ![菜单按三屏终点定位，偏到按钮右侧](./docs/handbook-offset.jpg) | ![双屏时菜单左缘跟随按钮，停点不跳动](./docs/handbook-anchored.jpg) |

停稳后单看截图很难发现这个问题。按住滑杆从双屏继续展开，原先翻转面沿用了三屏终点的坐标。到 50% 时，菜单左缘比按钮右移约 38.5 vp。现在在透视变换前分别读取两侧画面的按钮位置，左缘对齐，按钮下留 8。两侧至少留 12，底部不够时菜单内滚动。这些间距属于项目取值。

1. [打开 V8 版本菜单](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=manualVersion&guide=v8&os=harmony&model=xt&pose=1&motion=full)。对照 E755 看菜单与按钮，拖到 70% 再折回，切到纯电版及「用户手册」，刷新并返回。E755 记录了两个选项，已选纯电版组合缺少同态截图。车型抽屉从左侧进入，对照 E758 核对标题下沿。
2. [看修订后的分镜](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=manualVersion-default&mode=motion&model=xt&frame=10)。[连续手势测试](./tests/hinge-continuity.browser.cjs)从 50% 到 100% 每次增加一个百分点，再回拖 5 次，逐次量两面。两引擎的每次横向偏差均小于 1.1 vp。另以[手册测试](./tests/handbook.browser.cjs)各验 76 档窗口的菜单位置、版本与章节保留。

| 只改定位后 · 双屏 | 同一双屏 · 调整封面高度后 |
|---|---|
| ![左侧封面明显短于目录](./docs/handbook-short.jpg) | ![上下延伸背景，左右卡片底边齐平](./docs/fold/after/manualVersion-default/xt1.jpg) |

[切至 M6](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=manual&os=harmony&model=xt&pose=1&inspect=true)。双屏封面原来高 226，目录高 476 vp。现有 322 vp 栏宽不变，左右同高。目录变长时，封面止于屏底安全距离，目录继续滚动。展开到三屏时，封面与目录同为约 518 vp。V8 用 E571 的白色车身，M6 用 E1600，均保留整车比例。上方车型按钮、下方切换项为独立组件。中控屏章节 E573 只见加载，保留当时状态。

### 三屏转成竖向还剩多少空白

| 校准中 · 776 × 1107 | 调整后 · 同一窗口 |
|---|---|
| ![爱车原本聚在上方](./docs/tall-car-early.jpg) | ![车图等比，左右两栏共同利用纵向空间](./docs/tall-car-balanced.jpg) |
| ![服务卡片下方留下大块空白](./docs/tall-service-early.jpg) | ![两行卡片获得余量，底边齐平](./docs/tall-service-balanced.jpg) |

打开 [竖向爱车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=max&os=harmony&model=xt&pose=0&width=776&height=1107&inspect=true) 或 [竖向服务](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&os=harmony&model=xt&pose=0&width=776&height=1107&inspect=true)。这是三屏内窗旋转后的两栏。以 M8 Max+ 为例，扣除系统、标题和底部页签后净高 927 vp。原布局两页容器外分别剩 303、310 vp。现在均为 15 vp，另保留卡片内距和底部安全距离。两组都是本轮调试帧。[查看高度和间距算法](./FOLD_ADAPTATION.md#竖向展开时怎样分配留白)。

### 同一张车图在矮窗和深色下怎么放

| 调试时的网页截图 | 改后 · 同一车型和窗口 |
|---|---|
| ![横向内屏，图片元素比父框更高，轮胎下沿被切掉](./docs/hero-clipped.jpg) | ![横向内屏按净高缩图，轮胎与车底完整](./docs/hero-fitted.jpg) |
| ![双屏深色，主图下沿露在渐变区域之上](./docs/night-early.jpg) | ![图片居中，地平线与卡片边缘柔和过渡](./docs/night-late.jpg) |

[Pura X Max 横向内屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=max&os=harmony&model=xmax&pose=0&inspect=true) 上，原先 430 × 195.3 的图片被 430 × 142 的父框裁掉，检查图片内部的 `contain` 仍会得到零裁切。现在按净高缩到 312.7 × 142，左右各留约 58.6 vp。选中车图可同时读取父框和图像尺寸。图片边缘的渐隐不计入矩形裁切率。

[双屏深色](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&vehicle=max&os=harmony&model=xt&pose=1&theme=dark&inspect=true) 下，326 × 148 的画面在 326 × 198 的框中上下各留 25 vp。浅深共用 1176 × 534 样图，只在边缘衔接环境色。M8 Ultra 的 D19-E621 是只有地平线的离线状态，不能用 Max 的红车填上。

### 折回来还是同一张活动图吗

WebKit 中 TriFold 和 Duo 的少数回程帧从存储活动换到了周年活动。对照浏览器中的手势记录，旧的定时器会在松手后立即到期。[打开推荐页](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=android&model=tri&pose=1&page=discover&channel=0&motion=full)，等两秒再展开，停住观察。展开、折回、中途按 Esc 后都应重新看满一个周期。网页实测两个浏览器均在停稳约 6.5 秒后切图，减少动态时保留手动切换。这个间隔是演示取值。

### 已经看到权益末尾，再展开

| WebKit 调试中 | 修正后，同一阅读位置 |
|---|---|
| ![70% 处，权益结束后出现大片空白，侧面未显出指南](./docs/offer-early.jpg) | ![70% 处，权益末尾留在下方，指南与工具沿右边进入](./docs/offer-late.jpg) |
| ![100% 处，只见后面的几项工具和部分门店](./docs/offer-tail-early.jpg) | ![100% 处，指南、四项工具与门店都在画面内](./docs/offer-tail-late.jpg) |

上下两组均为这次排查所留的调试帧。打开 [V8 双屏](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=showroom&stateId=v8&os=harmony&model=xt&pose=1&motion=full)，在右栏滑到底，慢拖至 70% 再到三屏。左栏的车和按钮保持完整。权益文字换行时以段尾为准。指南和工具排好后重算门店的可用高度，不能带入双屏的滚动偏移。停在 70% 反向拖动，再松手复验。

**再看两档之间。** 回放时发现只核对 70% 和终点仍会漏掉中间的空档。双屏从 712 vp 展开到 866 vp 这一帧，门店卡顶边曾经滑到滚动区顶部以下 886 vp。此时整个窗口高 776 vp，已经看不见门店。调整后同一帧为 601 vp，指南、工具与门店随右边缘一起移动，中间逐步露出权益。临时画面只遮住工具栏下方的图片部分，原图比例和停稳时的图片框保持不变。

| 同一位置 · 首轮修订 | 同一位置 · 最终修订 |
|---|---|
| ![展开途中门店卡滑出，权益下方短暂露黑](./docs/offer-turn-gap.jpg) | ![价目表随屏幕展宽逐步出现，右侧仍能看到门店](./docs/offer-turn-fixed.jpg) |

[购车页回归](./tests/showroom-fold.browser.cjs)对 V8、M7、M8、M9 和旧版入口，分别在 Chromium、WebKit 检查第二段滑杆的 101 个取值。按设备像素和曲线换算后，每段实际出现 85 个不同窗口宽度。长页覆盖起始位置、中途阅读和门店底部，M7 短页只查起始位置。检查海报比例、两片画面的坐标、可见内容交叠、卡片是否滑出、折回及取消。

### 收起第三屏时，海报有没有闪黑

| Chromium 限速复现 · 修订前 | 同样延后图片响应 · 修订后 |
|---|---|
| ![第三屏收起时，车身和多张工具图暂时消失](./docs/offer-pending.jpg) | ![新面尚未就绪时保留上个完整画面](./docs/offer-held.jpg) |

在三屏将 V8 权益滚到底部。先按住滑杆向回拖，再点「双屏」复验。即使原页面的图片已显示，克隆到翻转面时，浏览器仍可能再次请求这批图片。现在等已显示的图片完成解码再接替，跨第二道折痕时也保留上一面。中途取消应恢复原阅读位置，放开被拦截的请求后不应再切页。用同样操作复核深链，未完成的测量过程不写入地址栏。Chromium 复现了图片重新请求。WebKit 本轮复用了已解码图，未触发同一等待分支。实际设备需录屏逐帧再验。

### 展开后，深色卡片还有白色图框吗

下列左右图来自同一轮网页调试。左图记录发现问题的中间版本，右图是修订后同窗截图。需要核对仓库起点的请用上面的改前改后图册。

| 修订前 | 修订后 |
|---|---|
| ![胎压示意留有白色矩形](./docs/tire-matte.jpg) | ![沿车身轮廓收边，四轮读数独立](./docs/tire-frame.jpg) |
| ![电池样车带白色底板](./docs/battery-matte.jpg) | ![车身和电池保留原色，电量与开关独立渲染](./docs/battery-frame.jpg) |
| ![车辆管理三张卡片有白色棚拍底](./docs/vehicle-matte.jpg) | ![保留 M6、Max+ 与 Ultra 车漆和状态差异](./docs/vehicle-frame.jpg) |
| ![版本选择两张大白卡](./docs/edition-plate.jpg) | ![调整版本卡片和车身在三屏中的比例](./docs/edition-final.jpg) |
| ![车系列表进入深色仍有白色卡底](./docs/series-plate.jpg) | ![各车系沿相同基线排布，保留有证据的六项](./docs/series-final.jpg) |

[查看车系在各窗口的布局](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#series-default&scope=triple&grid=1)。正式配图每个独立车型、视角、车色各一张透明母图。明暗两套主题共用，环境光和底色由组件承担。现有截图带白底，网页对这些样图单独处理轮廓和边缘。查看「仅样图」说明，交付透明图后移除处理。享界 G9 的 E1908 原图已经截到前轮，标注和导出均保留换图提示。切到黑车时检查车顶和后视镜轮廓，切到白车时检查车身是否误透底色。

### 地图的层级与站点证据

| 调整前 | 调整后 |
|---|---|
| ![深色状态下浅色充电地图过亮](./docs/district-late.jpg) | ![充电地图道路与标签随主题调整，站点保持高对比度](./docs/district-night.jpg) |
| ![停车地图与深色车辆状态断开](./docs/parking-late.jpg) | ![停车图保留车位、道路与车身区分](./docs/parking-night.jpg) |
| ![上拉列表只显示两个可进详情的站点](./docs/station-list-prior.jpg) | ![加入参考中可见的 A2 区和 C 区信息卡](./docs/station-list-updated.jpg) |
| ![展开后列表下方空白](./docs/station-focus-prior.jpg) | ![列表与地图并排，已知的两个定位点保持对应关系](./docs/station-focus-updated.jpg) |

[在双屏试充电地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=pin0&os=harmony&model=xt&pose=1&inspect=true)。检查图钉、筛选、地图控件与抽屉上下沿。标签空间不足时先让次要地名退出。站点卡按 E220 补入，A2 区和 C 区只有列表证据，只能查阅和筛选。只有具备位置与详情证据的两个站点可联动地图和详情。网页用分层绘制的静态地图示意，未调用原生地图和定位。

### 查站点和试算，折回小窗还能继续吗

| 本轮调整前 · XT 双屏 | 调整后 · XT 双屏 | 继续操作 · WebKit |
|---|---|---|
| ![站点搜索有两行重复提示](./docs/search-before.jpg) | ![返回键与输入框同排](./docs/search-after.jpg) | ![双屏用万科城查询，模拟键盘上方显示结果](./docs/search-keyboard.jpg) |
| ![单选行同时有勾选和下一级箭头](./docs/bank-before.jpg) | ![打开金融机构后只保留当前项的勾选](./docs/bank-after.jpg) | ![Pura X 方窗滚到底部还能看到标题、关闭和最后一家机构](./docs/bank-end.jpg) |

- [搜索目的地与充电站](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=destination&os=harmony&model=xt&pose=1&inspect=true)。对照 E604，返回与搜索并排，取消第二行重复标题。输入「万科城」后切三档姿态，检查搜索结果在模拟键盘上方。关掉键盘，切原版、适配和系统，再进站点返回，输入应保留在当前会话里。副本仅查本机样本。
- [金融试算器](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=finance&os=harmony&model=purax&pose=1&inspect=true)。按 E457、E459、E461、E1827 核对四组单选。放大文字，在「金融机构」内滚到最后一项，检查关闭和标题留在上方，末项可点，返回能回显。展开后限制面板宽度，勾选不贴屏幕边。E1814、E1831 用于还原两种输入布局，合计独立于滚动区，未接入实际金融试算。

### 底边的手势提示是否清楚

| 本轮试调 · 整条白雾影响海报 | 修正 · 深色草地上用浅色条 | 修正 · 手册弹层下的棕色底 |
|---|---|---|
| ![临时遮罩覆盖海报底边](./docs/marker-veil.jpg) | ![保留原图底部和浅色提示](./docs/marker-s9t.jpg) | ![打开 V8 版本菜单后底边提示可辨](./docs/marker-manual.jpg) |

实图里能看出，给海报整条底边压浅色会破坏画面。现在按内容换提示条的明暗，保留海报。查看验收台的手势标注，再打开模拟键盘，标注应变成「键盘遮挡区」。原生端由系统绘制，网页的尺寸和取色仅用于回归。

### 折回窄屏再横放，能看到哪些内容

以下除第一行外，都是 Mate XT 单屏换向后的 776 × 350 vp 窗口。检查时先找页面标题和底部操作，再看剩余空间能否读出图和文字的关系。长列表可以继续滚动，价格与主操作保留在当前窗内。

| 调试时的矮窗 | 修订后同一窗口 |
|---|---|
| ![iPhone Duo 外屏换向，车轮进入价格栏](./docs/config-duo-old.jpg) | ![车图按净高收小，留出第一排选项与价格](./docs/config-duo-final.jpg) |
| ![轮毂被价格区截住](./docs/config-rims-old.jpg) | ![轮毂和说明横排，右边选项可滚动](./docs/config-rims-final.jpg) |
| ![空调温度数字挤掉车舱](./docs/air-default-old.jpg) | ![实测温度与单位同行，车内预览完整](./docs/air-default-final.jpg) |
| ![胎压只看到前两轮](./docs/tires-m6-old.jpg) | ![四轮与更新时间均可见](./docs/tires-m6-final.jpg) |
| ![充电管理看不到完整电池图](./docs/battery-default-old.jpg) | ![电池图与电量并排，按钮仍可见](./docs/battery-default-final.jpg) |
| ![预约页车型信息落到下一步下方](./docs/booking-default-old.jpg) | ![车型与类型卡对齐，门店选择独占下一行](./docs/booking-default-final.jpg) |
| ![直流无数据提示被固定栏遮挡](./docs/stationDC-default-old.jpg) | ![提示、支付说明和扫码操作各自保留空间](./docs/stationDC-default-final.jpg) |
| ![出行配图只剩一截天空](./docs/travel-default-old.jpg) | ![页签和车图同栏，取还车与时间在另一侧](./docs/travel-default-final.jpg) |
| ![积分横幅被截去主体](./docs/points-default-old.jpg) | ![积分和完整横幅留在左栏](./docs/points-default-final.jpg) |
| ![活动图只露标题](./docs/event-default-old.jpg) | ![保留图中日期和活动信息，避开底部按钮](./docs/event-default-final.jpg) |

在[预约服务各档窗口](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#booking-default&scope=xt&grid=1)点一格，交换宽高后检查。正常高度可分栏时对齐卡片。低矮窗口先按车型卡内的图文决定行高，压缩装饰性空白，再让店名用整行宽度。Pura X 326 × 326 的外屏仍能滚动到后续内容。

### 正文和评论分开后，原来那条回复还在吗

| 调试时的矮窗 | 修订后同一窗口 |
|---|---|
| ![记录仪文章只有一截图片](./docs/storage-default-old.jpg) | ![封面、文章标题和作者可同时阅读](./docs/storage-default-final.jpg) |
| ![积分公告只看到天空](./docs/noticeDetail-default-old.jpg) | ![保留封面主体、标题和关注状态](./docs/noticeDetail-default-final.jpg) |
| ![动态箭头寻车封面被截](./docs/arrow-default-old.jpg) | ![缩小封面，文字从图外阅读](./docs/arrow-default-final.jpg) |
| ![充电指南封面只见顶部](./docs/guideArticle-default-old.jpg) | ![限制封面高度，保留右侧章节入口](./docs/guideArticle-default-final.jpg) |
| ![OTA 示意图过大](./docs/ota-default-old.jpg) | ![封面等比收小，与首段说明并列](./docs/ota-default-final.jpg) |

[打开记录仪讨论](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=storage&stateId=discussion&os=harmony&model=xt&pose=2&motion=full)。在一条评论的第二层回复停住，拖动滑杆跨越双屏，停在三屏再折回。折到矮窗后，封面和题头先并排，下方继续按阅读顺序排正文和评论。空间足够时，评论成为可独立滚动的右栏。记录正在看的那行回复及其相对顶部的位置。某个窗口内容太短而滚不到原位置时保留原记录，恢复原窗后还原。

| Chromium 换向后往返同窗 | 原先的滚动偏移 | 调整后 | 观察 |
|---|---|---|---|
| 记录仪文章 · 讨论 | 2069 → 1944 | 2069 → 2069 | 原先回到上一级评论，退了 125 个逻辑单位 |
| 积分公告 · 评论 | 2161 → 2112 | 2167 → 2167 | 原先向上偏 49 个逻辑单位 |

WebKit 上两条路径分别为 2062 → 2062 和 2167 → 2167。翻转过程中也要跟随具体回复。原先在 49% 至 50% 之间，父评论换行会把下方回复推开一行。现针对当前可见回复检查屏幕位置。两种引擎的换行高度可以不同，各自折回时应能接着读。

[积分公告评论](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=comments&stateId=comments&model=xt&pose=1&os=harmony&inspect=true) 对照 r07 E1726。原图宽 1176，前两条头像上沿约在 310 和 700。缩至 392 宽，首条头像与 98 高的顶栏相距约 5，单行回复的头像纵向间距约 130。网页以此对齐首条回复，多行可增高。切换原版前记录可见回复，滚动空间不足时停在列表底部，折回后恢复阅读位置。表中的滚动量含正文高度，验收时先看同一条回复和页头之间的距离。

## 逐项看什么

| 场景 | 观察到的问题 | 修订与复验路径 |
|---|---|---|
| [爱车](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=car-0&mode=fold&model=xt) | 双屏设置挤到底栏，三屏车图过大，右侧列表延伸到导航下面 | 712 vp 减两侧各 24 和沟槽 12，左右各 326。右侧每行两个设置，M8 四行，M6 五行。三屏给设置独立一栏。静图和分镜均可切换 M6、M8 Max+ 与 M8 Ultra。离线 Ultra 按参考保留地平线和缺失读数 |
| [服务](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=diff&model=xt&pose=0) | 横幅与门店被等比例放大，入口和维保操作移到屏幕下沿 | 1107 vp 扣左右各 32，余 1043。前三栏各 337，两道沟槽各 16。维保横跨前两栏，右区独立承接服务入口。切换车辆核对提醒与预约入口 |
| [我的](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&os=harmony&model=xt&pose=1&motion=full&inspect=true) | 双屏左栏空、右栏过长。慢拖时「帮助中心」和「关于我们」的图标压住名称 | 两栏各放一组，设置与帮助在下方横排。三屏移入右栏。拖过 70% 至 82% 看图标与文字一起移动，再折回点「我的订单」 |
| [家充与安装](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=home-default&mode=fold&model=xt&marks=1) | 一张纵向海报居中，两侧空，安装步骤与底部操作难以一起核对 | E1806、E1807 各用一张，窄窗横滑，内容宽到 680 并列。双屏每张约 322 × 449，三屏每张约 410 × 572。检查最后一步、选中框与操作区，折回仍显示所选一张 |
| [智选购车](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=showroom-v8&mode=motion&model=xt&frame=10) | 长权益区占满展开余宽，工具与门店落到长图之后，矮窗只能看到天空 | 先保车身、价格与按钮。640 起分栏，有权益稿且宽达 960 才分第三栏，缺权益的车型沿用两栏。横屏缩短顶部，工具和门店独立组织。M8 详情滚动时原位和吸顶操作互相交接 |
| [精选](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=select-1&mode=diff&model=xt&pose=0) | 图片过大导致价格落入浮动页签下，ADS 缩略图与商品不符 | E1778 对照商品图。方图按可用高度限宽，三屏示例净宽 844，四张各 199，三道间距各 16。核对两排价格。双 12 频道激活态仍缺同态真机图 |
| [官方公告](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=announcements-default&mode=fold&model=xt&marks=1) | 封面和列表串成细长单列，两边留白过多 | 按 E1721 恢复封面、简介和三条资讯。宽屏左侧封面，右侧图文列表，缩略图 4∶3。标题随真实封面位置切换 |
| [文章与评论](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=storage&stateId=discussion&model=xt&pose=2&os=harmony) | 深链滚动未停就开始折叠，评论位置漂移。原版回目标适配偶尔保留单列 | 直接打开评论立即定位，手动点击保留滚动。到 680 × 480 后同一文档分栏。来回折叠两次，检查首条可读回复、点赞、草稿和原版切回 |
| [充电指南](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=guideArticle&os=harmony&model=xt&pose=1) · E2476–2477 | 插图和按钮挤占高度，短窗末项落入评论栏 | 换为独立插图、图注及查询按钮。改动可用宽 679 / 680 / 681 和净高 669 / 670 / 671，检查九组交点，再去 Pura X Max 横屏看末项 |
| [升级说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=ota&os=harmony&model=xt&pose=2) · E1744–1745 | 带字长图撑大正文，展开后难以继续阅读 | 首图和作者留在左栏，右栏每张插图均按原比完整显示。文字独立放大。读到插图一半时往返折叠，保留图内进度 |
| [活动详情](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&sample=event&os=harmony&model=xt&pose=0) · E1750 | 用列表卡框放详情头图，短窗不够宽高同时容纳主标题和操作 | 详情按 1176 × 625 原图量宽高，先留页头和底部按钮，剩余高度不足时按比例限宽 |
| [试驾报告](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=s9t&model=xt&pose=1&os=harmony) | WebKit 展开松手时海报和配置行高度变化，卡片底部箭头贴边 | E1551–E1554 四段。双屏两列，三屏前三段并排，配置横跨三栏。由内容宽预先计算海报与六张配置图尺寸。给海报末行留 10 个逻辑单位，检查从第二段和最后一段折回 |
| [到店试驾](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=drive&stateId=trial-m6&trial=6&os=harmony&model=xt&pose=1) | 原右栏为了避开左上角返回键整体偏低。信号图标在快速切换时短暂沿用前一姿态的颜色 | 按右栏实际字段、标题与按钮总高居中。短窗表单滚动，保留操作和键盘避让。窄屏时钟与信号按海报选色，宽屏信号跟随表单侧底色。分区高度低于 480 的双栏缩短表单行距，左侧海报避开返回键。iPhone SE 横屏的居中时钟增加连续底色。分别检查 V8、R7、新 M7、M6 |
| [购车订单](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=purchase&model=xt&pose=1&os=harmony) | 重排后丢失最后一笔订单，缩略图与车型版本不符 | 按 D19-E784、E788–E803 区分车型、车色与商品。滚至最后一笔享界 S9，检查详情、历史和地图入口，以弹层打开前的滚动位置还原同一窗口的门店卡片。返回后折叠，仍可找到末尾订单 |
| [充电地图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&sample=stationMap&stateId=map&os=android&model=fold7&pose=0) | 活动区变小时地图、列表和操作可能互相遮挡 | 展开列表、选站、切半折再恢复。720 dp 窗口的左侧 352 dp 独立重排，标记和站点保留。检查站点说明图、停车步骤、键盘和系统栏避让。单区预览只验证该区 |

## 交给研发与配图同事

![选中公告缩略图，核对父栏、当前行的两列、图框尺寸和组件规则](./docs/grid-inspection.jpg)

![同一服务页在三个应用窗口下的栅格、避让与分栏策略](./docs/fold-grid.jpg)

- 在[同一屏上叠加栅格、避让和图片框](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&grid=1&marks=1&sizes=1)。图下逐档列出平台窗口、系统边距、导航占位、可用内容宽和栅格。先关掉图片框比较留白，再点「查看标注」量具体组件。图册记录的是采集当时的窗口，手动改尺寸请进入验收台。
- 先读窗口和遮挡，再读内容宽，最后看实际组件。「可视化标注」区分基准栅格与本行的真实列宽和间距。可点击固定一项再切姿态。规则导出的 `bounds[].localRow` 给出同一行的宽度、间距和当前栏。
- 打开[服务页图片尺寸表](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&marks=1&sizes=1)。Mate XT 的充电横幅图框依次约 318 × 178.8、326 × 183.3、337 × 189.5 vp。三档共用一张 16∶9 母图。单屏的门店图本身完整放入图框，首屏滚动区内有 70.8%，其中 36.6 个百分点与页签相交，净露出 34.2%。展开或继续向下浏览可看全。红斜线标示相交区，按页签外接矩形保守估算。悬停或点选表中尺寸，实线标当前图框，虚线联动其余窗口中同一幅图。此表按文件名、原始像素和同一图名出现次序辅助对照。素材替换、隐藏及未达到标注尺寸的图框分开处理。
- [锁定充电横幅再展开](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&os=harmony&model=xt&pose=1&motion=full&inspect=true)。点左栏充电图，拖动滑杆，紫框跟随已选组件。读数显示该段两端的实测尺寸，百分比表示行程。两端找不到同一组件时回到应用窗口读数。图框净尺寸 `slot` 扣除边线与内距，`borderBox` 保留外框，两者保留一位小数。
- 标注和导出中的 `sampleMask` 单列截屏裁片的遮罩处理，避免把截图里去重的返回按钮等误认为生产设计需要裁掉的区域。`viewport.exposed` 说明当前视口净露出。
- 图片原始比例、容器裁切和当前滚动窗口可见范围分开计算。被底部操作区遮住的像素，不能靠换横版 Banner 解决。按页面、状态、资源和出现序号定位同一幅图，逐个检查首页、列表、详情及弹层。详见[配图试排](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&pose=0&art=discover&artSet=bundle)。
- 同一内容先提供一张高分辨率母图和主体保护框。发现横幅优先 16∶9，商品方图按独立视角各一张，车型纵向主视觉按不同构图各一张。先调焦点或完整显示。必须满铺且关键内容仍会被裁掉，再补一张横稿。家充介绍与安装步骤是两项独立内容。生产环境把文字、读数、价格和操作从图片中拆开。

## 机型、姿态与证据范围

以下为验收台工程窗口，均使用逻辑尺寸。模拟器、设计模板、推算值与设备采集的来源分开记录在[机型说明](./ADAPTIVE.md#屏幕与模板来源)。新增姿态要有独立依据。

| 平台 | 常规预设及尺寸 | 折叠预设及尺寸 |
|---|---|---|
| 鸿蒙 · vp | Pura 70 372×818，Pura X View 440×744 | Pura X 326×326 / 440×707，Mate X5 345×801 / 711×798，Mate XT 350×776 / 712×776 / 1107×776，Pura X Max 459×672 / 664×939 / 939×664 |
| Android · dp | 通用直板 360×800 / 412×915 | Fold7 360×840 / 720×799，TriFold 360×840 / 1080×792 |
| iOS · pt | iPhone SE 375×667，15 Pro 393×852，17 Pro Max 440×956，18 Pro 402×874，18 Pro Max 440×956 | Duo 466×678 / 951×669 |

Mate XT 提供单、双、三屏三个停点。TriFold 在本项目里只有内外屏两个窗口。中间角度只作过渡，未补造第三个应用窗口。Pura X Max 的两种内屏方向分别与外屏配对。

| 核对项 | 实际范围 | 结果与边界 |
|---|---|---|
| 路由与状态 | 201 个页面 ID，259 个状态。发现 23、精选 11、爱车 41、服务 111、我的 73 | 246 个有对应截图，9 个仅有相邻态，4 个无图。同态证据不等于视觉完全一致 |
| 折叠前后截图 | 基线 254 × 25。调整后按 Chromium 浅色、WebKit 浅色、Chromium 深色、Chromium 换向各 259 × 25 | 爱车另以 M6、M8 Ultra 在上述 5 组各拍 25 张，共 32,500 张姿态图。新增订单详情、订单历史、门店地图、签名和头像共 5 个状态没有改前图。另有 261 张原版网页画布。额外车型不增加台账状态数 |
| 翻转过程 | 每个状态采 Mate XT 27 帧、TriFold 18 帧，另 6 组折叠路径各 12 帧，每个浏览器按 259 个状态和 2 个额外车型采集，合计 61,074 帧 | 按页拼图核对，检查首尾、反向、双屏前后与释放帧，放大异常页并重采。没有逐张全尺寸审完所有帧 |
| 竖向与双栏 | 每个浏览器 9 个双栏窗口 × 2 页 × 3 辆车 × 2 种字号 | [检查](./tests/dashboard-spacing.browser.cjs)底边留白、横幅比例、层级标注和操作区。上下排列的分组按两个方向的实际相交面积核对，服务页展开到有尺寸的子卡片 |
| 翻转时继续阅读 | 在充电指南上，Chromium 滚动位置依次为 471 → 123 → 142 → 123 → 471，WebKit 为 471 → 123 → 141 → 123 → 471 | 单、双、三屏宽度变化后，保留阅读中的图内比例。滚到末尾时贴住段尾。原路折回恢复单屏偏移 |
| 顶栏可读性 | 每个浏览器按 259 个状态 × 6 个窗口 × 浅深两色检查。试驾另对时钟和信号区域取合成像素，各浏览器 80 处 | 以 2.5∶1 筛查纯色底上的低对比风险。四款试驾素材加测时钟 4.5∶1 和信号 3∶1。无触发项。使用区域中值估算背景，不能据此判定无障碍合规 |
| 底边提示可辨性 | Android 与鸿蒙预设各轮合计 18 档，259 个状态及 2 个车辆样本共 4 轮，合计 18,792 张 | [截图检查](./scripts/audit-gestures.py)比较提示条中央与上下两处背景的灰度中位数，差值低于 55 的进入复看。修正后 0 张触发。该阈值仅用于发现弱对比，不能代替无障碍和原生验收 |
| TriFold 过渡 | 259 个状态分别查看 25%、52%、65%、76% 和反向 52%，合计 1,295 个 Chromium 关键帧 | 拼排检查开启顺序、中央交接、内容比例和暗面，服务与爱车等异常候选另放大。两次 52% 以同一姿态核对 |
| 布局与配图 | 每个浏览器 259 × 76 组页面布局、265 × 76 组配图场景，另有 100 × 30 组场景检查 | 每个浏览器另验 3 辆车 × 76 个窗口 × 浅深两色，检查整车图的父框、可见范围和标注。另跑 612 项规则与断点检查。各项存在重叠，不能相加计算覆盖率 |

本机的 \`output/playwright/fold26/contact/index.html\` 可按业务和证据检索。每个浏览器检查 5 组各 6,475 个位置及其链接，包含改前浅色、改后浅色、深色、换向和 WebKit 浅色。改前有 125 个空位，对应后来新增的 5 个状态。选择其中一格会提示缺图并打开改后画面。

公开[全页索引](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#service-0&scope=triple&grid=1)以 20 张分组拼图提供 6,475 个网页缩略图。每个状态只传页面与模拟窗口信息，点击进入目标设备的工程尺寸。试验用的账户输入、上传素材、草稿和自定义窗宽不会进入公开图册。

完整图册保留在本机 `output/playwright/fold26/index.html`，支持逐页筛选、查看授权参考帧和原版画布。公开分镜图册深入展示 7 组网页示例，涵盖三套系统、15 组预设、25 个姿态窗口与 8 条翻转路径，共 450 张改前改后截图和 1,053 张翻转分镜。爱车可切换 M8 Max+、M6 和 M8 Ultra。参考原图和本机链接不进入公开图册。按[生成方法](./FOLD_ADAPTATION.md#生成本机截图与翻转对照册)可以重新采集。

### 给研发的逐窗样例

按[导出步骤](./FOLD_ADAPTATION.md#生成本机截图与翻转对照册)生成本地交付包，解压后直接打开包内的 `index.html`。搜索页面和状态，选择机型，点开对应的研发单或 JSON。截图、Markdown 和 JSON 同名，便于离线查找。验收数据来自 Chromium 浅色网页，真机参考以证据编号列出。

| 交付包 | 内含内容 | 怎么用 |
|---|---|---|
| `handoff` | 18 个代表状态 × 25 档窗口，450 组 | 先看 `service-0/xt1` 和 `service-0/xt0`，对照门店和充电组件的宽高、图片裁切、适用规则和回退 |
| `handoff-all` | 259 个状态 × 25 档窗口，6,475 组 | 从台账追溯任一页面及姿态，核对对应窗口下的组件边界、配图与规则 |

全量包核对 6,475 份同页同态导出、125,061 个组件边界、5,725 个图框和 33,670 个相对链接。样例包包含其中的 714 个图框、16,972 个组件边界和 2,340 个相对链接。图框比对包含文件、内容宽高、裁切率及视口内的净露出。同图多次复用时逐个位置匹配。其他轮播位和首屏以下的小图仍可在明细中查找。

### 品牌标志会不会被当成通用图标而漏标

全量核对时发现车辆管理页的品牌标志被排除，漏记 120 个图框。对照 E1652 后，将方形标志和品牌入口的竖图分开。前者使用 `art.marque`，每个品牌 1 份，5 个品牌共 5 份。当前 216 × 216 px 的母图在 72 × 72 逻辑单位的框内完整显示，屏幕展开后沿用同一文件，名称和启用状态由页面排版。

[打开享界标志的三端对照](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&sample=brands&stateId=default&os=harmony&model=xt&pose=1&art=marque&artSet=cross&artItem=1)。[配图表](./ARTWORK.md)中 57 类已挂载的图有 621 条去重后的窗口组链接。在 Chromium、WebKit 分别打开核对路由、图框和图片序号，均指向预期对象。

![车辆管理的五份品牌标志，当前选中享界](./docs/brand-handoff.jpg)

### 分镜加载慢时会不会跳过双屏

[从 49% 开始播放](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=motion&model=xt&frame=9)。下一帧还没载入时，播放器保留当前图、帧号和操作入口。网络请求失败自动重试一次，仍失败时暂停并提供手动重试。缩略图和舞台共用同一张图片。切换机型后，上一机型的迟到帧不会覆盖当前画面。用 [慢网回归](./tests/film-network.browser.cjs) 复现。

### 网速变慢时图框会不会跳动

回放配图操作时发现，切换到另一张母图会短暂收起试排区域。给图框占位之后，宽 320 像素时工具栏换行仍会把图片推低，Chromium 下移 40 像素，WebKit 下移 26 像素。现在工具栏按自身实际高度占位，图框按所选窗口的实测比例出现，加载完成后在原位显示图片。

| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&pose=1&art=shopping&artSet=cross)加载中 | 同一窗口加载后 |
|---|---|
| ![三个位置按目标比例预留，第一档未挂载此图](./docs/guide-320-pending.jpg) | ![标题和图框保持原位，填入实际内容](./docs/guide-320-ready.jpg) |

[延迟响应回归](./tests/artwork-link.browser.cjs)分别用 320、768、1440 像素宽的宿主打开上述链接。在两个浏览器里对比收到图片前后 18 个图框的坐标和大小，均保持一致。等待时不展示上一张图片或裁切结果，也不能分享或导出数据。切换后到达的旧响应会被丢弃。遇到加载失败会显示重试入口。

### 验收台缩到 320 像素还能读到尺寸吗

| 单屏 | 双屏 | 三屏 |
|---|---|---|
| ![单屏 350 × 776](./docs/host-320-single.jpg) | ![双屏 712 × 776](./docs/host-320-double.jpg) | ![三屏 1107 × 776](./docs/host-320-triple.jpg) |

窄窗标题优先保留姿态和逻辑宽高。切换桌面和移动端布局后，在画布重新排版时计算缩放，修正 WebKit 偶发将预览压成细条的问题。预约草稿保持打开，宿主宽度在 320 和 1550 像素间往返 4 次，两浏览器的预览宽度均稳定在约 133 和 336 像素，草稿未丢。这个宽度只用于页面展示，规则仍读模拟窗口。[标题检查](./tests/stage-info.browser.cjs)在每个浏览器对 49 个方向及窗口组合、9 档宿主各检查一次，共 441 项，未发现标题截断。

## 仍待验证

- [13 个缺精确截图的状态](./FOLD_ADAPTATION.md#12-月-19-日截图对照)逐条保留缺口。首屏对照不涵盖所有滚动位置、角色、异常、弱网及输入法组合。
- 鸿蒙真机需检查窗口避让、HDS 材质开关、能力降级及折叠连续性。iOS 需检查 Safe Area、Dynamic Type、减少动态效果、原生工具栏与返回手势。Android 需验证应用窗口等级、Insets、遮挡和分隔、系统返回与重建。浏览器回归不计入原生通过。
- 翻转光影、透视和速度用于预览。尚无本轮设备角度和 App 手势录屏，不能把滑杆百分比当成铰链角度。地图、订单、预约、付款与车辆操作均在网页本地演示。
