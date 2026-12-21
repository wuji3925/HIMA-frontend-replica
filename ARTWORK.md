# HIMA 三端配图清单

[一图多用试排](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=discover&artItem=0&artSet=bundle) · [全窗口裁切核对](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=discover&artItem=0&artSet=all) · [折叠适配与验收说明](./FOLD_ADAPTATION.md) · [改前改后实图](./FOLD_REVIEW.md)

按独立内容与构图计数。每套业务素材在鸿蒙、iOS、Android 和各折叠姿态间共用，**按机型新增 0 张**。同一活动放 3 个位置，先交 1 张不带文字的母图和 1 份焦点数据。三个不同活动的轮播通常是 3 张。商品的 3 个独立视角要 3 张，列表缩略图和结算小图从现有图片派生。

比例、像素、通栏上限和降级方式为 HIMA 项目建议。像素指母图宽高，逻辑单位指布局尺寸。示例截图切片只用于对照。正式交付应使用原始设计文件。运营无需按平台或屏幕分别制作同一幅图。

[打开已框选的轮播、活动卡和方卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&pose=0&art=discover&artSet=bundle&artItem=0&artUse=discover,event,product&artFit=cover&artBox=4,10,92,88&artOpt=1)。项目示例可复制试排链接，链接保留图序与裁切参数。本地图片在浏览器内处理，仅能导出数值。

## 同一张图在不同位置的实测

点击表中的配图名，直接打开对应页面、状态、样图和窗口组。组内从有实测图框的姿态开始。若整组都没有挂载该图，则打开全窗口表。配图入口统计整页去重文件数，目录按组件单独计数。例 [车辆管理品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=xt&pose=2&art=marque&artItem=0&artSet=harmony)，每个品牌各 1 份，当页共 5 份。

先在页面中开启标注，点图片并打开配图指南。网页按页面、状态、组件、文件和同图出现次序定位，共记录 380 处图片引用。相同的尺寸表共用一个编号。切换当前图片时随之切换实测表。未找到相同位置时会说明参考图来自哪里。下方总表仅列每类代表位置。

例如打开 [精选子频道里的 ADS 图卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=0&page=select&channel=2&art=product&artItem=3&artSet=harmony) 或 [购车订单里的车辆侧视图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=mine&sample=purchase&art=order-car&artSet=harmony)。 JSON 的 active 记录所在表号，windows.matrices 按 windows.cases 顺序取值。空值表示未展示，四个数分别是 Chromium、WebKit 的宽高，0 × 0 代表该引擎没有显示。

## 怎么读裁切和可见范围

锁定有图组件后，先读实测宽高、所在分栏、行内格宽与间距。页面栅格、跨栏区域、实际图片绘制框属于不同层级。例如 [双屏公告](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=discover&sample=announcements&inspect=true) 的列表栏宽约 367.1 vp，扣两侧各 16 vp，图与文字按 113.9 / 207.2 vp 分配，中间留 14 vp。

标注中的实测 slot 为图片内容框，扣除边线与内距，borderBox 为外框。两者均保留一位小数。锁定同一组件后拖动翻转，可同时核对两端尺寸。读数按稳定窗口测量，不随三维投影缩放。

示例见[服务横幅与门店图](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&marks=1&sizes=1)。充电横幅从单屏到三屏依次为 318 × 178.8、326 × 183.3 和 337 × 189.5 vp，一张 16∶9 母图即可。首屏门店图未裁源图，70.8% 在滚动区内，其中 36.6 个百分点与页签相交，净露出 34.2%。建议滚动检查完整图，不能据此要求另做一张横稿。

社区预览图按每张独立照片一张制作。初次排版先读宽高元数据占位，资源替换要一起更新比例。图片解码后复核卡高和行跨度。展开停在双屏时也要单验，避免卡片交叠。

图框裁切 croppedPercent 按原图面积计算。当前窗口可见比例 viewport.exposed 按绘制后图像计算，先与滚动区及裁剪容器求交，再扣除与一级页签或详情固定操作栏相交的矩形。viewport.inScrollport 记录滚动区内比例，underNavigation 和 underAction 分别记录与页签、操作栏的相交比例。occlusion 为相交区在图片外框内的百分比 [左, 上, 宽, 高]。半透明页签也按外接矩形计算，仅估算可安全放字的区域。滚动中出现“图框未裁切 · 当前窗口内 62%”表示可继续滚动查看余下部分。圆角、透明度、文字遮盖、浮动页签和截图旧控件的遮罩需看画面复核。

标注与导出的 sampleMask 只说明复刻样图如何处理截图边角、旧按钮或渐隐过渡。不要把它当作正式素材中的遮挡区，也不要把遮罩面积加到裁切率中。活动横幅按 1176 × 625 原图完整放入。若以约 1.88∶1 制作 1880 × 1000 母图，左上角不要烘焙返回键。OTA 和充电指南封面只保留正文需要的文字，分享键由界面绘制。

智选购车按同主题一张主海报制作。权益长图、门店宣传和每则购车指南分别交付。指南沿用 520 × 220 的 26∶11 比例，可交 1040 × 440，门店图约 2∶1。双屏将权益放在海报旁，三屏再分出门店与指南。操作区始终跟随海报，不叠压车身，不要求额外两套横稿。

一张图出现在多个页面时按实际组件定位。样图找不到同状态测量值时，面板明示引用的参考位置。JSON 的 proof.placements 随所选源图和位置更新。图框与原图均不能用另一张相似图片的尺寸代替。

## 暗色、矮窗与原图缺口

整车、胎压和充电示意分别按独立车型与视角交一张透明图，浅深色不增加张数。卡片底色由界面绘制，状态和热区用数据定位。实拍车图和俯视车图视角不同，各需一张。明暗样图的边缘处理见[逐窗对照](./FOLD_REVIEW.md#展开后深色卡片还有白色图框吗)。

供给方先核实源图。E1908 中享界 G9 的前轮在截图下沿已经缺失，即使网页图框的裁切率为零也要补齐原图。选中车系图可在标注和导出 sourceLimit 查看限制。sampleMask 属于截图复刻处理，交付透明图后移除。

低矮窗优先保证按钮、题头和必要状态可见。选配车图保留整车，轮毂图与参数同一行。文章的 4∶3 封面按余高限宽，入口缩略图从同一张派生。已有操作随内容换栏，不把页签、分享键或价格写入图片。可按[机型和页面检索](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#config-rims&scope=triple&grid=1)并带标注打开。

## 每类组件需要几张

点击组件名称进入指南。切换到「一图多用」，把同一张图代入三个实测位置。点「框选主体」后框住车身、标题和权益，优先调整对齐点。无法保留主体时只给冲突项留边，逐一检查叠加控件、圆角、深色和大字。需要强制铺满的车型海报，只有保不住主体时才考虑多 1 张横稿。

| 配图位置 | 默认张数 | 建议比例 | 起稿尺寸 | 画面处理 |
|---|---|---|---|---|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=discover&artItem=0&artSet=all) | 1 张 / 活动 | 16:9 | 1920 × 1080 px | 完整显示 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=charge&artItem=0&artSet=all) | 1 张 / 活动 | 16:9 | 1920 × 1080 px | 完整显示 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=shopping&artItem=0&artSet=all) | 1 张 / 活动 | 4:3 | 1600 × 1200 px | 完整显示 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=harmony&model=xt&pose=0&art=campaign&artItem=0&artSet=all) | 1 张 / 车型活动 | 3:4 | 1440 × 1920 px | 完整显示 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=0&art=showroom&artItem=0&artSet=all) | 1 张 / 车型与独立画面 | 3:4 | 1440 × 1920 px | 完整显示 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=harmony&model=xt&pose=0&art=trial&artItem=0&artSet=all) | 1 张 / 车型与年款 | 沿用原比例 | 按原比例 · 建议宽 1600 px | 完整显示 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=harmony&model=xt&pose=0&art=poster&artItem=0&artSet=all) | 1 张 / 产品画面 | 原比例竖图 | 1440 × 2016 px | 按原比例 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=harmony&model=xt&pose=0&art=installation&artItem=0&artSet=all) | 1 张 / 独立说明图 | 原比例竖图 | 1440 × 2016 px | 按原比例 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=harmony&model=xt&pose=0&art=subscription&artItem=0&artSet=all) | 1 张 / 功能包 | 原比例 | 按原比例 · 建议宽 1440 px | 完整显示 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=harmony&model=xt&pose=0&art=model-poster&artItem=0&artSet=all) | 1 张 / 车型构图 | 约 3:5 | 1440 × 2400 px | 完整显示 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=harmony&model=xt&pose=0&art=digital-key&artItem=0&artSet=all) | 1 张 / 车系标识 | 按标识原比例 | 按原比例 · 建议宽 512 px | 完整显示 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xt&pose=0&art=handbook&artItem=0&artSet=all) | 1 张 / 车型视角 | 1176∶508 | 按原比例 · 建议宽 1440 px | 完整显示 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xt&pose=0&art=drive-report&artItem=0&artSet=all) | 1 张 / 独立场景 | 按原图 | 按原比例 · 建议宽 1440 px | 完整显示 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xt&pose=0&art=drive-feature&artItem=0&artSet=all) | 1 张 / 独立卖点 | 1:1 | 640 × 640 px | 完整显示 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xt&pose=0&art=digest&artItem=0&artSet=all) | 1 张 / 独立内容 | 4:3 | 960 × 720 px | 完整显示 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=harmony&model=xt&pose=0&art=shelf-order&artItem=1&artSet=all) | 1 张 / 商品视角 | 1:1 | 640 × 640 px | 完整显示 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=harmony&model=xt&pose=0&art=points&artItem=0&artSet=all) | 1 张 / 积分活动 | 约 2.42:1 | 1744 × 720 px | 完整显示 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=harmony&model=xt&pose=0&art=accessory&artItem=0&artSet=all) | 1 张 / 商品与独立视角 | 1:1 推荐 | 1440 × 1440 px | 完整显示 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=harmony&model=xt&pose=0&art=status-car&artItem=0&artSet=all) | 1 张 / 车型与示意视角 | 车型原比例 | 按原比例 · 建议宽 1600 px | 完整显示 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=harmony&model=xt&pose=0&art=prepare&artItem=0&artSet=all) | 1 张 / 备车示意 | 约 1:1 | 1080 × 1080 px | 完整显示 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=harmony&model=xt&pose=0&art=paint&artItem=0&artSet=all) | 1 张 / 车色与独立视角 | 约 7:6 | 2100 × 1800 px | 完整显示 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=harmony&model=xt&pose=0&art=rims&artItem=0&artSet=all) | 1 张 / 轮毂款式 | 1:1 | 840 × 840 px | 完整显示 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xt&pose=0&art=lesson&artItem=0&artSet=all) | 1 张 / 章节或操作示意 | 原比例，封面建议 16:9 | 按原比例 · 建议宽 1600 px | 完整显示 |
| 章节媒体 · 加载中 | 0 张运营图 | 16:9 预留位置 | 无需固定像素稿 | 组件绘制 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=harmony&model=xt&pose=0&art=landing&artItem=0&artSet=all) | 1 张 / 业务主题 | 约 2.6:1 | 1560 × 600 px | 完整显示 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=harmony&model=xt&pose=0&art=charge-promo&artItem=0&artSet=all) | 1 张 / 家充活动 | 约 2.14:1 | 1540 × 720 px | 完整显示 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xt&pose=0&art=guide&artItem=0&artSet=all) | 1 张 / 服务主题 | 16:9 | 1600 × 900 px | 完整显示 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=harmony&model=xt&pose=0&art=parking&artItem=0&artSet=all) | 1 张 / 独立说明 | 原图比例 | 按原比例 · 建议宽 1800 px | 完整显示 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=harmony&model=xt&pose=0&art=topics&artItem=0&artSet=all) | 1 张 / 话题主题 | 原图比例 | 按原比例 · 建议宽 1560 px | 完整显示 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xt&pose=0&art=deals&artItem=0&artSet=all) | 1 张 / 独立活动 | 约 1:1 | 按原比例 · 建议宽 1440 px | 完整显示 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xt&pose=0&art=specials&artItem=0&artSet=all) | 1 张 / 商品与视角 | 约 6:5 | 1200 × 1000 px | 完整显示 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=harmony&model=xt&pose=0&art=album&artItem=0&artSet=all) | 1 张 / 照片或独立视频 | 原比例，视频建议 16:9 | 按原比例 · 建议宽 1920 px | 完整显示 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=harmony&model=xt&pose=0&art=empty&artItem=0&artSet=all) | 1 张 / 空状态语义 | 原比例 | 按原比例 · 建议宽 360 px | 完整显示 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=xt&pose=0&art=marque&artItem=0&artSet=all) | 1 张 / 品牌 | 1:1 | 216 × 216 px | 完整显示 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xt&pose=0&art=brand&artItem=4&artSet=all) | 1 张 / 品牌或攻略入口 | 3:4 | 720 × 960 px | 完整显示 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=exclusive&artItem=0&artSet=all) | 1 张 / 独立车型 | 1:1 | 720 × 720 px | 完整显示 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=quick&artItem=0&artSet=all) | 1 张 / 入口 | 1:1 | 360 × 360 px | 完整显示 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=mini&artItem=0&artSet=all) | 1 张 / 入口 | 近 1:1 | 900 × 900 px | 完整显示 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=strip&artItem=1&artSet=all) | 1 张 / 入口 | 约 2.3:1 | 920 × 400 px | 完整显示 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=vehicle&artItem=0&artSet=all) | 1 张 / 车型、视角与车色组合 | 约 2.2:1 | 2200 × 1000 px | 完整显示 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=0&art=benefits&artItem=0&artSet=all) | 1 张 / 独立图文 | 原比例长图 | 按原比例 · 建议宽 1440 px | 按原比例 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=harmony&model=xt&pose=0&art=variant&artItem=0&artSet=all) | 1 张 / 独立车型外观 | 2:1 | 840 × 420 px | 完整显示 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=harmony&model=xt&pose=0&art=cockpit&artItem=0&artSet=all) | 1 张 / 内饰视角 | 约 2.57:1 | 1800 × 702 px | 完整显示 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=harmony&model=xt&pose=0&art=seating&artItem=0&artSet=all) | 1 张 / 座位布局 | M8 1176:1750，M6 1176:1640 | 按原比例 · 建议宽 1176 px | 完整显示 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=harmony&model=xt&pose=0&art=tyres&artItem=0&artSet=all) | 1 张 / 轮位布局 | 494:1080 | 494 × 1080 px | 完整显示 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=harmony&model=xt&pose=0&art=cooler&artItem=0&artSet=all) | 1 张 / 设备视角 | 1176:1294 | 1176 × 1294 px | 完整显示 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=store&artItem=0&artSet=all) | 1 张 / 门店外景 | 约 2:1 | 1800 × 900 px | 完整显示 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=harmony&model=xt&pose=0&art=gallery&artItem=0&artSet=all) | 1 张 / 独立视角 | 1:1 画框 | 1440 × 1440 px | 完整显示 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=harmony&model=xt&pose=0&art=order-car&artItem=21&artSet=all) | 1 张 / 车色、轮毂及视角 | 2:1 | 720 × 360 px | 完整显示 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=product&artItem=0&artSet=all) | 1 张 / SKU 与独立视角 | 1:1 | 1440 × 1440 px | 完整显示 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xt&pose=0&art=event&artItem=0&artSet=all) | 1 张 / 活动 | 4:3 | 1200 × 900 px | 完整显示 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=harmony&model=xt&pose=0&art=event-banner&artItem=0&artSet=all) | 1 张 / 活动主视觉 | 约 1.88:1 | 1880 × 1000 px | 完整显示 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=0&art=purchase-guide&artItem=0&artSet=all) | 1 张 / 独立指南 | 26:11 | 1040 × 440 px | 完整显示 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=harmony&model=xt&pose=0&art=bulletins&artItem=0&artSet=all) | 1 张 / 专题或独立条目 | 4:3 | 1440 × 1080 px | 完整显示 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=feed&artItem=6&artSet=all) | 1 张 / 独立内容图片 | 原比例 | 按原比例 · 建议宽 1440 px | 按原比例 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=harmony&model=xt&pose=0&art=avatar&artItem=0&artSet=all) | 1 张 / 用户头像 | 1:1 | 240 × 240 px | 焦点裁切 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=harmony&model=xt&pose=0&art=diagram&artItem=0&artSet=all) | 1 张 / 独立示意图 | 1076:514 | 1076 × 514 px | 完整显示 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=harmony&model=xt&pose=0&art=reader&artItem=0&artSet=all) | 1 张 / 正文图片 | 原比例 | 按原比例 · 建议宽 1440 px | 按原比例 |
| 充电地图与定位 | 0 张运营图 | 实时绘制 | 无需固定像素稿 | 组件绘制 |
| 导航、图标与表单 | 0 张运营图 | 矢量和实时控件 | 无需固定像素稿 | 组件绘制 |
| 其他内容图片 | 1 张 / 独立内容 | 原比例 | 无需固定像素稿 | 按原比例 |

## 用实际窗口核对母图

本轮用 Chromium 和 WebKit 分别检查 265 个页面场景，每个场景 76 组窗口，含 25 个常规姿态和 24 个换向窗口。下表列 57 类有样图的代表框，尺寸来自网页渲染的 img 元素。表内用各姿态的原始窗口尺寸，换向、半折和断点试验单列在「全窗口检查」。每格按 Chromium / WebKit 排列，一致时合并。破折号表示这个窗口未展示该素材。横向滚动区只测图框本身。

原比例长图的高度由原图决定。槽位尺寸用于核对布局。画框保持原始比例时建议从最大绘制宽度乘以目标倍率倒推所需像素，并按实际网络条件派生缩略图。把 2× 调成 3× 会提高资源分辨率，不会增加设计构图数量。

### 鸿蒙 · Mate XT 单屏 / 双屏 / 三屏

| 位置 | Mate XT · 单屏 350×776 vp | Mate XT · 双屏 712×776 vp | Mate XT · 三屏 1107×776 vp |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=discover&artItem=0&artSet=harmony) | 318×178.9 | 385.1×216.6 | 552×310.5 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=charge&artItem=0&artSet=harmony) | 318×178.8 | 326×183.3 | 337×189.5 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=1&art=shopping&artItem=0&artSet=harmony) | — | 192.6×145.1 | 290.5×218.8 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=harmony&model=xt&pose=2&art=campaign&artItem=0&artSet=harmony) | 304.8×416 | 326×444.9 | 371.5×507 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=2&art=showroom&artItem=0&artSet=harmony) | 350×455.3 | 334.6×435.3 | 368×478.7 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=harmony&model=xt&pose=2&art=trial&artItem=0&artSet=harmony) | 350×357.1 | 346×353 | 543.5×554.6 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=harmony&model=xt&pose=2&art=poster&artItem=0&artSet=harmony) | 326.9×455.8 | 322×449 | 410.2×572 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=harmony&model=xt&pose=2&art=installation&artItem=0&artSet=harmony) | 326.9×455.8 | 322×449 | 410.2×572 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=harmony&model=xt&pose=2&art=subscription&artItem=0&artSet=harmony) | 350×321.4 | 322×295.7 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=harmony&model=xt&pose=2&art=model-poster&artItem=0&artSet=harmony) | 347.4×578.2 | 322×535.8 | 331.4×551.5 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=harmony&model=xt&pose=2&art=digital-key&artItem=0&artSet=harmony) | 124×159.9 | 125.6×161.9 | 183.3×236.3 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xt&pose=2&art=handbook&artItem=0&artSet=harmony) | 350×151.2 | 322×139.1 | 470×203 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xt&pose=2&art=drive-report&artItem=0&artSet=harmony) | 350×375 | 322×345 | 332×355.7 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xt&pose=2&art=drive-feature&artItem=0&artSet=harmony) | 122.8×122.8 | 128×128 | 150×150 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xt&pose=2&art=digest&artItem=0&artSet=harmony) | 117.7×87.8 | 131×97.8 | 191.3×142.7 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=harmony&model=xt&pose=2&art=shelf-order&artItem=1&artSet=harmony) | 65.3×65.3 | 66.1×66.1 | 62.7×62.7 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=harmony&model=xt&pose=2&art=points&artItem=0&artSet=harmony) | 318×131.3 | 322×132.9 | 470×194 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=harmony&model=xt&pose=2&art=accessory&artItem=0&artSet=harmony) | 142.5×142.5 | 201.3×201.3 | 232.7×232.7 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=harmony&model=xt&pose=2&art=status-car&artItem=0&artSet=harmony) | 318×177.3 | 322×179.6 | 470×256 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=harmony&model=xt&pose=2&art=prepare&artItem=0&artSet=harmony) | 318×321.3 | 322×325.3 | 470×376 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=harmony&model=xt&pose=2&art=paint&artItem=0&artSet=harmony) | 350×300.6 | 380.8×327.1 | 592.1×508.5 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=harmony&model=xt&pose=2&art=rims&artItem=0&artSet=harmony) | 153×153 | 143.6×143.6 | 181.5×181.5 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xt&pose=2&art=lesson&artItem=0&artSet=harmony) | 142×79.9 | 140×78.8 | 214×120.4 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=harmony&model=xt&pose=2&art=landing&artItem=0&artSet=harmony) | 318×122.7 | 322×124.2 | 470×181.3 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=harmony&model=xt&pose=2&art=charge-promo&artItem=0&artSet=harmony) | 318×148.7 | 322×150.6 | 470×219.8 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xt&pose=2&art=guide&artItem=0&artSet=harmony) | 318×185.2 | 289.8×168.8 | 423×246.4 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=harmony&model=xt&pose=2&art=parking&artItem=0&artSet=harmony) | 350×306.5 | 712×623.6 | 1107×652 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=harmony&model=xt&pose=2&art=topics&artItem=0&artSet=harmony) | 318×201.2 | 322×203.7 | 470×297.3 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xt&pose=2&art=deals&artItem=0&artSet=harmony) | 273.1×261.2 | 302.3×289.1 | 441.3×422 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xt&pose=2&art=specials&artItem=0&artSet=harmony) | 141.2×116.6 | 149.8×123.7 | 228.3×188.5 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=harmony&model=xt&pose=2&art=album&artItem=0&artSet=harmony) | 318×172.3 | 512×277.3 | 496×268.7 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=harmony&model=xt&pose=2&art=empty&artItem=0&artSet=harmony) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=xt&pose=2&art=marque&artItem=0&artSet=harmony) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xt&pose=2&art=brand&artItem=4&artSet=harmony) | 100.7×134.2 | 100.7×134.2 | 157.3×209.8 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=1&art=exclusive&artItem=0&artSet=harmony) | — | 145.1×145.1 | 218.8×218.8 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=quick&artItem=0&artSet=harmony) | 80×80 | 60.5×60.5 | 90×90 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=mini&artItem=0&artSet=harmony) | 153×145.3 | 157×149.1 | 182.6×173.4 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=strip&artItem=1&artSet=harmony) | 153×66.8 | 157×68.5 | 182.6×79.7 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=vehicle&artItem=0&artSet=harmony) | 350×158.9 | 326×148 | 381.2×173.1 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=2&art=benefits&artItem=0&artSet=harmony) | 318×452.2 | 345.4×491.1 | 352.6×501.3 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=harmony&model=xt&pose=2&art=variant&artItem=0&artSet=harmony) | 108×52.1 | 107.3×51.8 | 158×76.3 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=harmony&model=xt&pose=2&art=cockpit&artItem=0&artSet=harmony) | 350×136.3 | 322×125.4 | 470×183 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=harmony&model=xt&pose=2&art=seating&artItem=0&artSet=harmony) | 328.3×488.5 | 384×571.4 | 385.9×574.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=harmony&model=xt&pose=2&art=tyres&artItem=0&artSet=harmony) | 146.3×319.8 | 213×465.7 | 213×465.7 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=harmony&model=xt&pose=2&art=cooler&artItem=0&artSet=harmony) | 318×349.9 | 322×354.3 | 470×517.2 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=store&artItem=0&artSet=harmony) | 318×152.8 | 326×156.6 | 337×161.9 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=harmony&model=xt&pose=2&art=gallery&artItem=0&artSet=harmony) | 322×304.5 | 327.5×309.7 | 496.8×469.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=harmony&model=xt&pose=2&art=order-car&artItem=21&artSet=harmony) | 94.5×47.3 | 95.9×47.9 | 90.7×45.3 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=product&artItem=0&artSet=harmony) | 155×155 | 157×157 | 236.8×236.8 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xt&pose=2&art=event&artItem=0&artSet=harmony) | 113.8×85.3 | 104.3×78.2 | 164.3×123.2 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=harmony&model=xt&pose=2&art=event-banner&artItem=0&artSet=harmony) | 318×169 | 329.8×175.3 | 481.5×255.9 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xt&pose=2&art=purchase-guide&artItem=0&artSet=harmony) | 154.5×65.4 | 168.2×71.2 | 158.2×66.9 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=harmony&model=xt&pose=2&art=bulletins&artItem=0&artSet=harmony) | 350×262.5 | 276.9×207.7 | 404.2×303.1 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=feed&artItem=6&artSet=harmony) | 160×121.3 | 213.3×161.8 | 195.8×148.5 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=harmony&model=xt&pose=2&art=avatar&artItem=0&artSet=harmony) | 50×50 | 50×50 | 56×56 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=harmony&model=xt&pose=2&art=diagram&artItem=0&artSet=harmony) | 320.3×153 | 308.5×147.4 | 466.9×223 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=harmony&model=xt&pose=2&art=reader&artItem=0&artSet=harmony) | 320.3×201.6 | 339.6×213.7 | 512.5×322.6 |

### 鸿蒙 · Pura X Max 外屏 / 内屏竖向 / 内屏横向

| 位置 | Pura X Max · 外屏 459×672 vp | Pura X Max · 内屏竖向 664×939 vp | Pura X Max · 内屏横向 939×664 vp |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=discover&artItem=0&artSet=xmax) | 302×169.9 | 357.3×201 | 465×261.6 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=charge&artItem=0&artSet=xmax) | 427×240.1 | 302×169.8 | 281×158 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xmax&pose=1&art=shopping&artItem=0&artSet=xmax) | — | 177.9×134 | 219.3×165.2 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=harmony&model=xmax&pose=2&art=campaign&artItem=0&artSet=xmax) | 228.6×312 | 302×412.2 | 289.4×395 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xmax&pose=2&art=showroom&artItem=0&artSet=xmax) | 459×597.2 | 312.1×406 | 308.3×401 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=harmony&model=xmax&pose=2&art=trial&artItem=0&artSet=xmax) | 459×468.4 | 322×328.6 | 459.5×468.9 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=harmony&model=xmax&pose=2&art=poster&artItem=0&artSet=xmax) | 252.3×351.9 | 443.7×618.7 | 329.8×460 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=harmony&model=xmax&pose=2&art=installation&artItem=0&artSet=xmax) | 252.3×351.9 | 443.7×618.7 | 329.9×460 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=harmony&model=xmax&pose=2&art=subscription&artItem=0&artSet=xmax) | 459×405 | 664×405 | 427.5×392.6 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=harmony&model=xmax&pose=2&art=model-poster&artItem=0&artSet=xmax) | 287.3×478.1 | 440×732.2 | 266.7×443.7 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=harmony&model=xmax&pose=2&art=digital-key&artItem=0&artSet=xmax) | 166.5×214.7 | 199.7×257.5 | 166.7×215 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xmax&pose=2&art=handbook&artItem=0&artSet=xmax) | 459×198.3 | 560×241.9 | 427.5×184.7 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xmax&pose=2&art=drive-report&artItem=0&artSet=xmax) | 459×491.8 | 664×711.4 | 427.5×458 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=xmax&pose=2&art=drive-feature&artItem=0&artSet=xmax) | 144×144 / 132×132 | 132×132 | 128×128 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xmax&pose=2&art=digest&artItem=0&artSet=xmax) | 158×117.9 | 189.4×141.3 | 174×129.8 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=harmony&model=xmax&pose=2&art=shelf-order&artItem=1&artSet=xmax) | 89.8×89.8 | 108.9×108.9 | 56.3×56.3 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=harmony&model=xmax&pose=2&art=points&artItem=0&artSet=xmax) | 427×176.3 | 512×211.4 | 427.5×176.5 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=harmony&model=xmax&pose=2&art=accessory&artItem=0&artSet=xmax) | 197×197 | 239.5×239.5 | 182.7×182.7 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=harmony&model=xmax&pose=2&art=status-car&artItem=0&artSet=xmax) | 427×200 | 512×200 | 427.5×228 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=harmony&model=xmax&pose=2&art=prepare&artItem=0&artSet=xmax) | 427×340 | 512×340 | 427.5×376 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=harmony&model=xmax&pose=2&art=paint&artItem=0&artSet=xmax) | 459×394.2 | 355.1×305 / 355.2×305 | 502.2×431.3 / 502.3×431.3 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=harmony&model=xmax&pose=2&art=rims&artItem=0&artSet=xmax) | 207.5×207.5 | 132.4×132.4 | 128×128 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=xmax&pose=2&art=lesson&artItem=0&artSet=xmax) | 196.5×110.5 | 239×134.4 | 192.8×108.4 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=harmony&model=xmax&pose=2&art=landing&artItem=0&artSet=xmax) | 427×164.7 | 512×197.5 | 427.5×164.9 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=harmony&model=xmax&pose=2&art=charge-promo&artItem=0&artSet=xmax) | 427×199.7 | 512×239.4 | 427.5×199.9 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=xmax&pose=2&art=guide&artItem=0&artSet=xmax) | 427×248.7 | 512×298.2 | 384.8×224.1 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=harmony&model=xmax&pose=2&art=parking&artItem=0&artSet=xmax) | 459×402 | 664×581.6 | 939×540 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=harmony&model=xmax&pose=2&art=topics&artItem=0&artSet=xmax) | 427×270.1 | 512×323.9 | 427.5×270.5 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xmax&pose=2&art=deals&artItem=0&artSet=xmax) | 236.3×226 | 350.6×335.3 | 401.4×383.9 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=xmax&pose=2&art=specials&artItem=0&artSet=xmax) | 131×108.2 | 182.1×150.3 | 205.8×169.9 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=harmony&model=xmax&pose=2&art=album&artItem=0&artSet=xmax) | 427×231.3 | 512×277.3 | 496×268.7 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=harmony&model=xmax&pose=2&art=empty&artItem=0&artSet=xmax) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=xmax&pose=2&art=marque&artItem=0&artSet=xmax) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xmax&pose=2&art=brand&artItem=4&artSet=xmax) | 137×182.7 | 92.7×123.5 | 132.5×176.7 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xmax&pose=1&art=exclusive&artItem=0&artSet=xmax) | — | 134×134 | 165.2×165.2 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=quick&artItem=0&artSet=xmax) | 48×48 | 56.4×56.4 | 79.8×79.8 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=mini&artItem=0&artSet=xmax) | 207.5×197.1 | 145×137.7 | 133.1×126.4 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=strip&artItem=1&artSet=xmax) | 207.5×90.5 | 145×63.3 | 133.1×58.1 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=vehicle&artItem=0&artSet=xmax) | 459×208.4 | 302×137.1 | 312.7×142 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xmax&pose=2&art=benefits&artItem=0&artSet=xmax) | 427×607.2 | 319.9×454.9 | 528×750.8 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=harmony&model=xmax&pose=2&art=variant&artItem=0&artSet=xmax) | 147.2×71.1 | 98.6×47.6 | 145×70 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=harmony&model=xmax&pose=2&art=cockpit&artItem=0&artSet=xmax) | 459×178.8 | 560×218.1 | 427.5×166.5 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=harmony&model=xmax&pose=2&art=seating&artItem=0&artSet=xmax) | 260×386.9 | 392×583.3 | 310.9×462.6 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=harmony&model=xmax&pose=2&art=tyres&artItem=0&artSet=xmax) | 174.8×382.1 | 174.8×382.1 | 187.5×410 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=harmony&model=xmax&pose=2&art=cooler&artItem=0&artSet=xmax) | 427×469.8 | 512×563.4 | 427.5×470.4 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=store&artItem=0&artSet=xmax) | 427×205.1 | 302×145.1 | 281×135 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=harmony&model=xmax&pose=2&art=gallery&artItem=0&artSet=xmax) | 422.3×399.3 | 305.5×288.9 | 428.8×405.4 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=harmony&model=xmax&pose=2&art=order-car&artItem=21&artSet=xmax) | 112×56 | 112×56 | 81×40.5 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=product&artItem=0&artSet=xmax) | 209.5×209.5 | 145×145 | 178.8×178.8 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=xmax&pose=2&art=event&artItem=0&artSet=xmax) | 131×98.3 | 96.6×72.5 | 137.4×103.1 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=harmony&model=xmax&pose=2&art=event-banner&artItem=0&artSet=xmax) | 427×226.9 | 512×272.1 | 437.9×232.7 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=xmax&pose=2&art=purchase-guide&artItem=0&artSet=xmax) | 209×88.4 | 155.5×65.8 | 259.5×109.8 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=harmony&model=xmax&pose=2&art=bulletins&artItem=0&artSet=xmax) | 459×344.3 | 664×498 | 367.6×275.7 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=feed&artItem=6&artSet=xmax) | 209.5×158.8 | 197.3×149.6 | 162.2×123 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=harmony&model=xmax&pose=2&art=avatar&artItem=0&artSet=xmax) | 50×50 | 50×50 | 56×56 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=harmony&model=xmax&pose=2&art=diagram&artItem=0&artSet=xmax) | 420×200.6 | 512.4×244.8 | 421.4×201.3 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=harmony&model=xmax&pose=2&art=reader&artItem=0&artSet=xmax) | 420×264.3 | 512.4×322.5 | 450.8×283.8 |

### 鸿蒙 · 方形外屏 / 阔屏 / 阔直板

| 位置 | Pura X · 外屏 326×326 vp | Pura X · 内屏 440×707 vp | Pura X View · 阔直板 440×744 vp |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=discover&artItem=0&artSet=covers) | 144×81 | 320×180 | 338×190.1 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=charge&artItem=0&artSet=covers) | 135.2×76 | 408×229.4 | 408×229.4 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=shopping&artItem=0&artSet=all) | — | — | — |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=harmony&model=purax&pose=1&art=campaign&artItem=0&artSet=covers) | 99.6×136 | 254.3×347 | 281.4×384 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=purax&pose=1&art=showroom&artItem=0&artSet=covers) | 135.9×176.8 | 440×572.4 | 440×572.4 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=harmony&model=purax&pose=1&art=trial&artItem=0&artSet=covers) | 152.9×156 | 440×449 | 440×449 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=harmony&model=purax&pose=1&art=poster&artItem=0&artSet=covers) | 144.8×202 | 277.4×386.8 | 303.9×423.8 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=harmony&model=purax&pose=1&art=installation&artItem=0&artSet=covers) | 144.8×202 | 277.4×386.8 | 303.9×423.8 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=harmony&model=purax&pose=1&art=subscription&artItem=0&artSet=covers) | 121.8×111.9 | 440×404.1 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=harmony&model=purax&pose=1&art=model-poster&artItem=0&artSet=covers) | 111.2×185 | 307.5×511.8 | 328.9×547.4 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=harmony&model=purax&pose=1&art=digital-key&artItem=0&artSet=covers) | 79.4×84 | 159.1×205.2 | 159.1×205.2 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=purax&pose=1&art=handbook&artItem=0&artSet=covers) | 326×140.8 | 440×190.1 | 440×190.1 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=purax&pose=1&art=drive-report&artItem=0&artSet=covers) | 326×349.3 | 440×471.4 | 440×471.4 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=purax&pose=1&art=drive-feature&artItem=0&artSet=covers) | 121.6×121.6 | 144.9×144.9 / 144.3×144.3 | 144.9×144.9 / 144.3×144.3 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=purax&pose=1&art=digest&artItem=0&artSet=covers) | 108.8×81.2 | 151×112.6 | 151×112.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=harmony&model=purax&pose=1&art=shelf-order&artItem=1&artSet=covers) | 59.8×59.8 | 85.5×85.5 | 85.5×85.5 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=harmony&model=purax&pose=1&art=points&artItem=0&artSet=covers) | 294×121.4 | 408×168.4 | 408×168.4 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=harmony&model=purax&pose=1&art=accessory&artItem=0&artSet=covers) | 130.5×130.5 | 187.5×187.5 | 187.5×187.5 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=harmony&model=purax&pose=1&art=status-car&artItem=0&artSet=covers) | 172.4×96 | 408×200 | 408×200 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=harmony&model=purax&pose=1&art=prepare&artItem=0&artSet=covers) | 122.7×124 | 408×340 | 408×340 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=harmony&model=purax&pose=1&art=paint&artItem=0&artSet=covers) | 88.5×76 | 440×377.9 | 440×377.9 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=harmony&model=purax&pose=1&art=rims&artItem=0&artSet=covers) | 62.9×62.9 | 198×198 | 198×198 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=purax&pose=1&art=lesson&artItem=0&artSet=covers) | 130×73.1 | 187×105.2 | 187×105.2 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=harmony&model=purax&pose=1&art=landing&artItem=0&artSet=covers) | 294×113.4 | 408×157.4 | 408×157.4 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=harmony&model=purax&pose=1&art=charge-promo&artItem=0&artSet=covers) | 294×137.5 | 408×190.8 | 408×190.8 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=purax&pose=1&art=guide&artItem=0&artSet=covers) | 294×171.3 | 408×237.6 | 408×237.6 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=harmony&model=purax&pose=1&art=parking&artItem=0&artSet=covers) | 326×202 | 440×385.4 | 440×385.4 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=harmony&model=purax&pose=1&art=topics&artItem=0&artSet=covers) | 195.9×123.9 | 408×258.1 | 408×258.1 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=purax&pose=1&art=deals&artItem=0&artSet=covers) | 236.3×226 | 240.3×229.8 | 257.9×246.6 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=purax&pose=1&art=specials&artItem=0&artSet=covers) | 131×108.2 | 131×108.2 | 131.6×108.6 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=harmony&model=purax&pose=1&art=album&artItem=0&artSet=covers) | 294×159.3 | 408×221 | 408×221 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=harmony&model=purax&pose=1&art=empty&artItem=0&artSet=covers) | 48×41.3 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=purax&pose=1&art=marque&artItem=0&artSet=covers) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=purax&pose=1&art=brand&artItem=4&artSet=covers) | 92.7×123.5 | 130.7×174.2 | 130.7×174.2 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=exclusive&artItem=0&artSet=all) | — | — | — |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=quick&artItem=0&artSet=covers) | 48×48 | 48×48 | 48×48 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=mini&artItem=0&artSet=covers) | 141×133.9 | 198×188 | 198×188 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=strip&artItem=1&artSet=covers) | 141×61.5 | 198×86.4 | 198×86.4 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=vehicle&artItem=0&artSet=covers) | 198.8×90.3 / 198.9×90.3 | 440×199.8 | 440×199.8 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=purax&pose=1&art=benefits&artItem=0&artSet=covers) | 294×418 | 408×580.1 | 408×580.1 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=harmony&model=purax&pose=1&art=variant&artItem=0&artSet=covers) | 101.5×49 | 140.4×67.8 | 140.4×67.8 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=harmony&model=purax&pose=1&art=cockpit&artItem=0&artSet=covers) | 326×114 | 440×171.4 | 440×171.4 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=harmony&model=purax&pose=1&art=seating&artItem=0&artSet=covers) | 260×386.9 | 282.1×419.7 | 306.9×456.6 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=harmony&model=purax&pose=1&art=tyres&artItem=0&artSet=covers) | 61.8×135 | 174.8×382.1 | 174.8×382.1 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=harmony&model=purax&pose=1&art=cooler&artItem=0&artSet=covers) | 159.9×176 | 408×448.9 | 408×448.9 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=store&artItem=0&artSet=covers) | 294×141.3 | 408×196 | 408×196 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=harmony&model=purax&pose=1&art=gallery&artItem=0&artSet=covers) | 299.9×283.6 | 404.8×382.8 | 404.8×382.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=harmony&model=purax&pose=1&art=order-car&artItem=21&artSet=covers) | 86.4×43.2 | 112×56 | 112×56 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=product&artItem=0&artSet=covers) | 76×76 | 200×200 | 200×200 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=purax&pose=1&art=event&artItem=0&artSet=covers) | 105.1×78.8 | 131×98.3 | 131×98.3 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=harmony&model=purax&pose=1&art=event-banner&artItem=0&artSet=covers) | 233.3×124 | 408×216.8 | 408×216.8 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=purax&pose=1&art=purchase-guide&artItem=0&artSet=covers) | 142.5×60.3 | 199.5×84.4 | 199.5×84.4 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=harmony&model=purax&pose=1&art=bulletins&artItem=0&artSet=covers) | 326×244.5 | 440×330 | 440×330 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=feed&artItem=6&artSet=covers) | 294×222.9 | 200×151.6 | 200×151.6 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=harmony&model=purax&pose=1&art=avatar&artItem=0&artSet=covers) | 50×50 | 50×50 | 50×50 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=harmony&model=purax&pose=1&art=diagram&artItem=0&artSet=covers) | 298.3×142.5 | 402.6×192.3 | 402.6×192.3 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=harmony&model=purax&pose=1&art=reader&artItem=0&artSet=covers) | 298.3×187.7 | 402.6×253.4 | 402.6×253.4 |

### 鸿蒙 · 直板 / Mate X5 外屏 / 内屏

| 位置 | Pura 70 · 直板 372×818 vp | Mate X5 · 外屏 345×801 vp | Mate X5 · 内屏 711×798 vp |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=discover&artItem=0&artSet=book) | 340×191.3 | 313×176.1 | 384.5×216.3 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=charge&artItem=0&artSet=book) | 340×191.2 | 313×176 | 325.5×183 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=shopping&artItem=0&artSet=book) | — | — | 192.3×144.9 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=harmony&model=pura70&pose=0&art=campaign&artItem=0&artSet=book) | 335.6×458 | 313×427.2 | 325.5×444.2 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=pura70&pose=0&art=showroom&artItem=0&artSet=book) | 372×484 | 345×448.8 | 334.2×434.7 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=harmony&model=pura70&pose=0&art=trial&artItem=0&artSet=book) | 372×379.6 | 345×352 | 345.5×352.5 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=harmony&model=pura70&pose=0&art=poster&artItem=0&artSet=book) | 357×497.8 | 344.8×480.8 | 321.5×448.3 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=harmony&model=pura70&pose=0&art=installation&artItem=0&artSet=book) | 357×497.8 | 344.8×480.8 | 321.5×448.3 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=harmony&model=pura70&pose=0&art=subscription&artItem=0&artSet=book) | 372×341.6 | 345×316.8 | 321.5×295.3 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=harmony&model=pura70&pose=0&art=model-poster&artItem=0&artSet=book) | 371.7×618.6 | 345×574.1 | 321.5×535 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=harmony&model=pura70&pose=0&art=digital-key&artItem=0&artSet=book) | 132.6×171 | 122.1×157.4 | 125.4×161.7 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=pura70&pose=0&art=handbook&artItem=0&artSet=book) | 372×160.7 | 345×149 | 321.5×138.9 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=pura70&pose=0&art=drive-report&artItem=0&artSet=book) | 372×398.6 | 345×369.6 | 321.5×344.5 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=harmony&model=pura70&pose=0&art=drive-feature&artItem=0&artSet=book) | 130.8×130.8 | 120.9×120.9 | 128×128 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=pura70&pose=0&art=digest&artItem=0&artSet=book) | 125.8×93.9 | 115.8×86.4 | 130.8×97.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=harmony&model=pura70&pose=0&art=shelf-order&artItem=1&artSet=book) | 70.2×70.2 | 64.1×64.1 | 66×66 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=harmony&model=pura70&pose=0&art=points&artItem=0&artSet=book) | 340×140.4 | 313×129.2 | 321.5×132.7 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=harmony&model=pura70&pose=0&art=accessory&artItem=0&artSet=book) | 153.5×153.5 | 140×140 | 201×201 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=harmony&model=pura70&pose=0&art=status-car&artItem=0&artSet=book) | 340×189.6 | 313×174.5 | 321.5×179.3 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=harmony&model=pura70&pose=0&art=prepare&artItem=0&artSet=book) | 340×340 | 313×316.2 | 321.5×324.8 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=harmony&model=pura70&pose=0&art=paint&artItem=0&artSet=book) | 372×319.5 | 345×296.3 | 380.3×326.6 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=harmony&model=pura70&pose=0&art=rims&artItem=0&artSet=book) | 164×164 | 150.5×150.5 | 143.3×143.3 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=harmony&model=pura70&pose=0&art=lesson&artItem=0&artSet=book) | 153×86.1 | 139.5×78.5 | 139.8×78.6 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=harmony&model=pura70&pose=0&art=landing&artItem=0&artSet=book) | 340×131.1 | 313×120.7 | 321.5×124 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=harmony&model=pura70&pose=0&art=charge-promo&artItem=0&artSet=book) | 340×159 | 313×146.3 | 321.5×150.3 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=harmony&model=pura70&pose=0&art=guide&artItem=0&artSet=book) | 340×198 | 313×182.3 | 289.3×168.5 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=harmony&model=pura70&pose=0&art=parking&artItem=0&artSet=book) | 372×325.8 | 345×302.2 | 711×622.7 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=harmony&model=pura70&pose=0&art=topics&artItem=0&artSet=book) | 340×215.1 | 313×198 | 321.5×203.4 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=pura70&pose=0&art=deals&artItem=0&artSet=book) | 293.1×280.3 | 285×272.5 | 301.9×288.7 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=harmony&model=pura70&pose=0&art=specials&artItem=0&artSet=book) | 153.8×127 | 141.5×116.8 | 149.6×123.5 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=harmony&model=pura70&pose=0&art=album&artItem=0&artSet=book) | 340×184.2 | 313×169.5 | 512×277.3 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=harmony&model=pura70&pose=0&art=empty&artItem=0&artSet=book) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=harmony&model=pura70&pose=0&art=marque&artItem=0&artSet=book) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=pura70&pose=0&art=brand&artItem=4&artSet=book) | 108×144 | 99×132 | 100.5×134 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=exclusive&artItem=0&artSet=book) | — | — | 144.9×144.9 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=quick&artItem=0&artSet=book) | 80×80 | 80×80 | 60.4×60.4 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=mini&artItem=0&artSet=book) | 164×155.8 | 150.5×142.9 | 156.8×148.9 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=strip&artItem=1&artSet=book) | 164×71.5 | 150.5×65.7 | 156.8×68.4 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=vehicle&artItem=0&artSet=book) | 372×168.9 | 345×156.7 | 325.5×147.8 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=pura70&pose=0&art=benefits&artItem=0&artSet=book) | 340×483.5 | 313×445.1 | 344.8×490.3 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=harmony&model=pura70&pose=0&art=variant&artItem=0&artSet=book) | 115.9×56 | 106.2×51.3 | 107.1×51.7 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=harmony&model=pura70&pose=0&art=cockpit&artItem=0&artSet=book) | 372×144.9 | 345×134.4 | 321.5×125.2 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=harmony&model=pura70&pose=0&art=seating&artItem=0&artSet=book) | 356.4×530.4 | 345×513.4 | 383×569.9 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=harmony&model=pura70&pose=0&art=tyres&artItem=0&artSet=book) | 156.4×341.9 | 144×314.7 | 213×465.7 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=harmony&model=pura70&pose=0&art=cooler&artItem=0&artSet=book) | 340×374.1 | 313×344.4 | 321.5×353.8 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=store&artItem=0&artSet=book) | 340×163.3 | 313×150.4 | 325.5×156.4 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=harmony&model=pura70&pose=0&art=gallery&artItem=0&artSet=book) | 342.3×323.7 | 317.4×300.2 | 327.1×309.3 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=harmony&model=pura70&pose=0&art=order-car&artItem=21&artSet=book) | 102×51 | 92.8×46.4 | 95.7×47.8 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=product&artItem=0&artSet=book) | 166×166 | 152.5×152.5 | 156.8×156.8 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=harmony&model=pura70&pose=0&art=event&artItem=0&artSet=book) | 131×98.3 | 112×84 | 104.2×78.1 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=harmony&model=pura70&pose=0&art=event-banner&artItem=0&artSet=book) | 340×180.7 | 313×166.3 | 329.3×175 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=harmony&model=pura70&pose=0&art=purchase-guide&artItem=0&artSet=book) | 165.5×70 | 152×64.3 | 167.9×71 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=harmony&model=pura70&pose=0&art=bulletins&artItem=0&artSet=book) | 372×279 | 345×258.8 | 276.5×207.4 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=feed&artItem=6&artSet=book) | 166×125.9 | 160.5×121.7 | 213×161.5 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=harmony&model=pura70&pose=0&art=avatar&artItem=0&artSet=book) | 50×50 | 50×50 | 50×50 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=harmony&model=pura70&pose=0&art=diagram&artItem=0&artSet=book) | 340.4×162.6 | 315.7×150.8 | 308×147.1 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=harmony&model=pura70&pose=0&art=reader&artItem=0&artSet=book) | 340.4×214.2 | 315.7×198.7 | 339×213.4 |

### Android · Fold7 外屏 / 内屏 / 三折

| 位置 | Galaxy Z Fold7 · 外屏 360×840 dp | Galaxy Z Fold7 · 内屏 720×799 dp | Galaxy Z TriFold · 内屏 1080×792 dp |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=discover&artItem=0&artSet=android) | 328×184.5 | 352.6×198.4 | 561.4×315.8 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=charge&artItem=0&artSet=android) | 328×184.4 | 298×167.5 | 314.7×176.9 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=fold7&pose=0&art=shopping&artItem=0&artSet=android) | — | 175.4×132.2 | 285.9×215.4 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=android&model=fold7&pose=1&art=campaign&artItem=0&artSet=android) | 328×447.6 | 298×406.7 | 392×535 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=fold7&pose=1&art=showroom&artItem=0&artSet=android) | 360×468.4 | 338.4×440.3 | 375.6×488.6 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=android&model=fold7&pose=1&art=trial&artItem=0&artSet=android) | 360×367.3 | 350×357.1 | 530×540.8 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=android&model=fold7&pose=1&art=poster&artItem=0&artSet=android) | 360×502 | 334×465.8 | 427.4×596 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=android&model=fold7&pose=1&art=installation&artItem=0&artSet=android) | 360×502 | 334×465.8 | 427.4×596 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=android&model=fold7&pose=1&art=subscription&artItem=0&artSet=android) | 360×330.6 | 334×306.7 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=android&model=fold7&pose=1&art=model-poster&artItem=0&artSet=android) | 360×599.1 | 334×555.8 | 345.5×574.9 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=android&model=fold7&pose=1&art=digital-key&artItem=0&artSet=android) | 127.9×164.9 | 130.3×168 | 189.5×244.4 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=fold7&pose=1&art=handbook&artItem=0&artSet=android) | 360×155.5 | 334×144.3 | 486×209.9 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=fold7&pose=1&art=drive-report&artItem=0&artSet=android) | 360×385.7 | 334×357.8 | 336×360 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=fold7&pose=1&art=drive-feature&artItem=0&artSet=android) | 126.4×126.4 | 128×128 | 152×152 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=fold7&pose=1&art=digest&artItem=0&artSet=android) | 121.4×90.5 | 135.9×101.4 | 197.8×147.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=android&model=fold7&pose=1&art=shelf-order&artItem=1&artSet=android) | 67.5×67.5 | 68.8×68.8 | 65.1×65.1 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=android&model=fold7&pose=1&art=points&artItem=0&artSet=android) | 328×135.4 | 334×137.9 | 486×200.6 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=android&model=fold7&pose=1&art=accessory&artItem=0&artSet=android) | 147.5×147.5 | 209.3×209.3 | 256×256 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=android&model=fold7&pose=1&art=status-car&artItem=0&artSet=android) | 328×182.9 | 334×186.3 | 486×262 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=android&model=fold7&pose=1&art=prepare&artItem=0&artSet=android) | 328×331.4 | 334×337.4 | 486×376 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=android&model=fold7&pose=1&art=paint&artItem=0&artSet=android) | 360×309.2 | 385.1×330.7 | 577.7×496.1 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=android&model=fold7&pose=1&art=rims&artItem=0&artSet=android) | 158×158 | 145.4×145.4 | 193.5×193.5 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=fold7&pose=1&art=lesson&artItem=0&artSet=android) | 147×82.7 | 146×82.1 | 222×124.9 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=android&model=fold7&pose=1&art=landing&artItem=0&artSet=android) | 328×126.5 | 334×128.8 | 486×187.5 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=android&model=fold7&pose=1&art=charge-promo&artItem=0&artSet=android) | 328×153.4 | 334×156.2 | 486×227.3 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=fold7&pose=1&art=guide&artItem=0&artSet=android) | 328×191 | 300.6×175.1 | 437.4×254.8 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=android&model=fold7&pose=1&art=parking&artItem=0&artSet=android) | 360×315.3 | 720×630.6 | 1080×680 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=android&model=fold7&pose=1&art=topics&artItem=0&artSet=android) | 328×207.5 | 334×211.3 | 486×307.5 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=fold7&pose=1&art=deals&artItem=0&artSet=android) | 307.3×293.9 | 313.6×299.9 | 456.3×436.4 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=fold7&pose=1&art=specials&artItem=0&artSet=android) | 149×123 | 156.2×129 | 236.8×195.5 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=android&model=fold7&pose=1&art=album&artItem=0&artSet=android) | 328×177.7 | 528×286 | 528×286 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=android&model=fold7&pose=1&art=empty&artItem=0&artSet=android) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=android&model=fold7&pose=1&art=marque&artItem=0&artSet=android) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=fold7&pose=1&art=brand&artItem=4&artSet=android) | 104×138.7 | 91.3×121.8 | 151.3×201.8 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=fold7&pose=0&art=exclusive&artItem=0&artSet=android) | — | 132.2×132.2 | 215.4×215.4 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=quick&artItem=0&artSet=android) | 80×80 | 56×56 | 85×85 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=mini&artItem=0&artSet=android) | 158×150.1 | 143×135.8 | 172×163.3 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=strip&artItem=1&artSet=android) | 158×68.9 | 143×62.4 | 172×75 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=vehicle&artItem=0&artSet=android) | 360×163.5 | 298×135.3 | 355.9×161.6 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=fold7&pose=1&art=benefits&artItem=0&artSet=android) | 328×466.4 | 349.6×497.1 | 334.6×475.8 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=android&model=fold7&pose=1&art=variant&artItem=0&artSet=android) | 111.6×53.9 | 108.7×52.5 | 158×76.3 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=android&model=fold7&pose=1&art=cockpit&artItem=0&artSet=android) | 360×140.2 | 334×130.1 | 486×189.3 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=android&model=fold7&pose=1&art=seating&artItem=0&artSet=android) | 360×535.7 | 392×583.3 | 392×583.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=android&model=fold7&pose=1&art=tyres&artItem=0&artSet=android) | 150.9×329.8 | 213×465.7 | 213×465.7 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=android&model=fold7&pose=1&art=cooler&artItem=0&artSet=android) | 328×360.9 | 334×367.5 | 486×534.8 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=store&artItem=0&artSet=android) | 328×157.6 | 298×143.2 | 314.7×151.2 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=android&model=fold7&pose=1&art=gallery&artItem=0&artSet=android) | 331.2×313.2 | 331.2×313.2 | 496.8×469.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=android&model=fold7&pose=1&art=order-car&artItem=21&artSet=android) | 97.9×49 | 100×50 | 94.3×47.1 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=product&artItem=0&artSet=android) | 158×158 | 143×143 | 233×233 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=fold7&pose=1&art=event&artItem=0&artSet=android) | 131×98.3 | 95.4×71.5 | 153×114.7 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=android&model=fold7&pose=1&art=event-banner&artItem=0&artSet=android) | 328×174.3 | 342.1×181.8 | 497.8×264.6 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=fold7&pose=1&art=purchase-guide&artItem=0&artSet=android) | 159.5×67.5 | 170.3×72 | 149.9×63.4 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=android&model=fold7&pose=1&art=bulletins&artItem=0&artSet=android) | 360×270 | 287.2×215.4 | 418×313.5 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=feed&artItem=6&artSet=android) | 160×121.3 | 194.7×147.6 | 184×139.5 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=android&model=fold7&pose=1&art=avatar&artItem=0&artSet=android) | 50×50 | 50×50 | 56×56 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=android&model=fold7&pose=1&art=diagram&artItem=0&artSet=android) | 329.4×157.3 | 321.4×153.5 | 484×231.2 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=android&model=fold7&pose=1&art=reader&artItem=0&artSet=android) | 329.4×207.3 | 352.2×221.7 | 529.4×333.2 |

### Android · TriFold 外屏 / 内屏

| 位置 | Galaxy Z TriFold · 外屏 360×840 dp | Galaxy Z TriFold · 内屏 1080×792 dp |
|---|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=tri&pose=1&art=discover&artItem=0&artSet=trifold) | 328×184.5 | 561.4×315.8 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=tri&pose=1&art=charge&artItem=0&artSet=trifold) | 328×184.4 | 314.7×176.9 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=tri&pose=0&art=shopping&artItem=0&artSet=trifold) | — | 285.9×215.4 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=android&model=tri&pose=1&art=campaign&artItem=0&artSet=trifold) | 328×447.6 | 392×535 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=tri&pose=1&art=showroom&artItem=0&artSet=trifold) | 360×468.4 | 375.6×488.6 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=android&model=tri&pose=1&art=trial&artItem=0&artSet=trifold) | 360×367.3 | 530×540.8 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=android&model=tri&pose=1&art=poster&artItem=0&artSet=trifold) | 360×502 | 427.4×596 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=android&model=tri&pose=1&art=installation&artItem=0&artSet=trifold) | 360×502 | 427.4×596 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=android&model=tri&pose=1&art=subscription&artItem=0&artSet=trifold) | 360×330.6 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=android&model=tri&pose=1&art=model-poster&artItem=0&artSet=trifold) | 360×599.1 | 345.5×574.9 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=android&model=tri&pose=1&art=digital-key&artItem=0&artSet=trifold) | 127.9×164.9 | 189.5×244.4 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=tri&pose=1&art=handbook&artItem=0&artSet=trifold) | 360×155.5 | 486×209.9 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=tri&pose=1&art=drive-report&artItem=0&artSet=trifold) | 360×385.7 | 336×360 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=tri&pose=1&art=drive-feature&artItem=0&artSet=trifold) | 126.4×126.4 | 152×152 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=tri&pose=1&art=digest&artItem=0&artSet=trifold) | 121.4×90.5 | 197.8×147.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=android&model=tri&pose=1&art=shelf-order&artItem=1&artSet=trifold) | 67.5×67.5 | 65.1×65.1 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=android&model=tri&pose=1&art=points&artItem=0&artSet=trifold) | 328×135.4 | 486×200.6 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=android&model=tri&pose=1&art=accessory&artItem=0&artSet=trifold) | 147.5×147.5 | 256×256 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=android&model=tri&pose=1&art=status-car&artItem=0&artSet=trifold) | 328×182.9 | 486×262 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=android&model=tri&pose=1&art=prepare&artItem=0&artSet=trifold) | 328×331.4 | 486×376 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=android&model=tri&pose=1&art=paint&artItem=0&artSet=trifold) | 360×309.2 | 577.7×496.1 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=android&model=tri&pose=1&art=rims&artItem=0&artSet=trifold) | 158×158 | 193.5×193.5 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=tri&pose=1&art=lesson&artItem=0&artSet=trifold) | 147×82.7 | 222×124.9 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=android&model=tri&pose=1&art=landing&artItem=0&artSet=trifold) | 328×126.5 | 486×187.5 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=android&model=tri&pose=1&art=charge-promo&artItem=0&artSet=trifold) | 328×153.4 | 486×227.3 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=tri&pose=1&art=guide&artItem=0&artSet=trifold) | 328×191 | 437.4×254.8 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=android&model=tri&pose=1&art=parking&artItem=0&artSet=trifold) | 360×315.3 | 1080×680 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=android&model=tri&pose=1&art=topics&artItem=0&artSet=trifold) | 328×207.5 | 486×307.5 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=tri&pose=1&art=deals&artItem=0&artSet=trifold) | 307.3×293.9 | 456.3×436.4 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=tri&pose=1&art=specials&artItem=0&artSet=trifold) | 149×123 | 236.8×195.5 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=android&model=tri&pose=1&art=album&artItem=0&artSet=trifold) | 328×177.7 | 528×286 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=android&model=tri&pose=1&art=empty&artItem=0&artSet=trifold) | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=android&model=tri&pose=1&art=marque&artItem=0&artSet=trifold) | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=tri&pose=1&art=brand&artItem=4&artSet=trifold) | 104×138.7 | 151.3×201.8 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=tri&pose=0&art=exclusive&artItem=0&artSet=trifold) | — | 215.4×215.4 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=tri&pose=1&art=quick&artItem=0&artSet=trifold) | 80×80 | 85×85 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=tri&pose=1&art=mini&artItem=0&artSet=trifold) | 158×150.1 | 172×163.3 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=tri&pose=1&art=strip&artItem=1&artSet=trifold) | 158×68.9 | 172×75 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=tri&pose=1&art=vehicle&artItem=0&artSet=trifold) | 360×163.5 | 355.9×161.6 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=tri&pose=1&art=benefits&artItem=0&artSet=trifold) | 328×466.4 | 334.6×475.8 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=android&model=tri&pose=1&art=variant&artItem=0&artSet=trifold) | 111.6×53.9 | 158×76.3 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=android&model=tri&pose=1&art=cockpit&artItem=0&artSet=trifold) | 360×140.2 | 486×189.3 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=android&model=tri&pose=1&art=seating&artItem=0&artSet=trifold) | 360×535.7 | 392×583.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=android&model=tri&pose=1&art=tyres&artItem=0&artSet=trifold) | 150.9×329.8 | 213×465.7 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=android&model=tri&pose=1&art=cooler&artItem=0&artSet=trifold) | 328×360.9 | 486×534.8 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=tri&pose=1&art=store&artItem=0&artSet=trifold) | 328×157.6 | 314.7×151.2 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=android&model=tri&pose=1&art=gallery&artItem=0&artSet=trifold) | 331.2×313.2 | 496.8×469.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=android&model=tri&pose=1&art=order-car&artItem=21&artSet=trifold) | 97.9×49 | 94.3×47.1 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=tri&pose=1&art=product&artItem=0&artSet=trifold) | 158×158 | 233×233 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=tri&pose=1&art=event&artItem=0&artSet=trifold) | 131×98.3 | 153×114.7 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=android&model=tri&pose=1&art=event-banner&artItem=0&artSet=trifold) | 328×174.3 | 497.8×264.6 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=tri&pose=1&art=purchase-guide&artItem=0&artSet=trifold) | 159.5×67.5 | 149.9×63.4 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=android&model=tri&pose=1&art=bulletins&artItem=0&artSet=trifold) | 360×270 | 418×313.5 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=tri&pose=1&art=feed&artItem=6&artSet=trifold) | 160×121.3 | 184×139.5 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=android&model=tri&pose=1&art=avatar&artItem=0&artSet=trifold) | 50×50 | 56×56 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=android&model=tri&pose=1&art=diagram&artItem=0&artSet=trifold) | 329.4×157.3 | 484×231.2 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=android&model=tri&pose=1&art=reader&artItem=0&artSet=trifold) | 329.4×207.3 | 529.4×333.2 |

### Android · 标准直板 / 宽屏

| 位置 | Android 标准直板 · 普通 360×800 dp | Android 标准直板 · 宽屏 412×915 dp |
|---|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=phone&pose=0&art=discover&artItem=0&artSet=phones) | 328×184.5 | 380×213.8 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=phone&pose=0&art=charge&artItem=0&artSet=phones) | 328×184.4 | 380×213.7 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=shopping&artItem=0&artSet=all) | — | — |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=android&model=phone&pose=0&art=campaign&artItem=0&artSet=phones) | 328×447.6 | 380×518.6 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=phone&pose=0&art=showroom&artItem=0&artSet=phones) | 360×468.4 | 412×536 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=android&model=phone&pose=0&art=trial&artItem=0&artSet=phones) | 360×367.3 | 412×420.4 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=android&model=phone&pose=0&art=poster&artItem=0&artSet=phones) | 341.2×475.8 | 412×574.5 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=android&model=phone&pose=0&art=installation&artItem=0&artSet=phones) | 341.2×475.8 | 412×574.5 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=android&model=phone&pose=0&art=subscription&artItem=0&artSet=phones) | 360×330.6 | 412×378.4 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=android&model=phone&pose=0&art=model-poster&artItem=0&artSet=phones) | 360×599.1 | 412×685.6 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=android&model=phone&pose=0&art=digital-key&artItem=0&artSet=phones) | 127.9×164.9 | 148.2×191.1 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=phone&pose=0&art=handbook&artItem=0&artSet=phones) | 360×155.5 | 412×178 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=phone&pose=0&art=drive-report&artItem=0&artSet=phones) | 360×385.7 | 412×441.4 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=android&model=phone&pose=0&art=drive-feature&artItem=0&artSet=phones) | 126.4×126.4 | 145.6×145.6 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=phone&pose=0&art=digest&artItem=0&artSet=phones) | 121.4×90.5 | 140.6×104.9 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=android&model=phone&pose=0&art=shelf-order&artItem=1&artSet=phones) | 67.5×67.5 | 79.2×79.2 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=android&model=phone&pose=0&art=points&artItem=0&artSet=phones) | 328×135.4 | 380×156.9 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=android&model=phone&pose=0&art=accessory&artItem=0&artSet=phones) | 147.5×147.5 | 173.5×173.5 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=android&model=phone&pose=0&art=status-car&artItem=0&artSet=phones) | 328×182.9 | 380×200 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=android&model=phone&pose=0&art=prepare&artItem=0&artSet=phones) | 328×331.4 | 380×340 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=android&model=phone&pose=0&art=paint&artItem=0&artSet=phones) | 360×309.2 | 412×353.8 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=android&model=phone&pose=0&art=rims&artItem=0&artSet=phones) | 158×158 | 184×184 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=android&model=phone&pose=0&art=lesson&artItem=0&artSet=phones) | 147×82.7 | 173×97.3 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=android&model=phone&pose=0&art=landing&artItem=0&artSet=phones) | 328×126.5 | 380×146.6 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=android&model=phone&pose=0&art=charge-promo&artItem=0&artSet=phones) | 328×153.4 | 380×177.7 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=android&model=phone&pose=0&art=guide&artItem=0&artSet=phones) | 328×191 | 380×221.3 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=android&model=phone&pose=0&art=parking&artItem=0&artSet=phones) | 360×315.3 | 412×360.8 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=android&model=phone&pose=0&art=topics&artItem=0&artSet=phones) | 328×207.5 | 380×240.4 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=phone&pose=0&art=deals&artItem=0&artSet=phones) | 288.3×275.7 | 343×328 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=android&model=phone&pose=0&art=specials&artItem=0&artSet=phones) | 149×123 | 175×144.5 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=android&model=phone&pose=0&art=album&artItem=0&artSet=phones) | 328×177.7 | 380×205.8 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=android&model=phone&pose=0&art=empty&artItem=0&artSet=phones) | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=android&model=phone&pose=0&art=marque&artItem=0&artSet=phones) | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=phone&pose=0&art=brand&artItem=4&artSet=phones) | 104×138.7 | 121.3×161.8 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=exclusive&artItem=0&artSet=all) | — | — |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=phone&pose=0&art=quick&artItem=0&artSet=phones) | 80×80 | 80×80 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=phone&pose=0&art=mini&artItem=0&artSet=phones) | 158×150.1 | 184×174.8 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=phone&pose=0&art=strip&artItem=1&artSet=phones) | 158×68.9 | 184×80.3 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=android&model=phone&pose=0&art=vehicle&artItem=0&artSet=phones) | 360×163.5 | 412×187.1 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=phone&pose=0&art=benefits&artItem=0&artSet=phones) | 328×466.4 | 380×540.3 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=android&model=phone&pose=0&art=variant&artItem=0&artSet=phones) | 111.6×53.9 | 130.3×62.9 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=android&model=phone&pose=0&art=cockpit&artItem=0&artSet=phones) | 360×140.2 | 412×160.5 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=android&model=phone&pose=0&art=seating&artItem=0&artSet=phones) | 352.4×524.4 | 392×583.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=android&model=phone&pose=0&art=tyres&artItem=0&artSet=phones) | 150.9×329.8 | 174.8×382.1 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=android&model=phone&pose=0&art=cooler&artItem=0&artSet=phones) | 328×360.9 | 380×418.1 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=android&model=phone&pose=0&art=store&artItem=0&artSet=phones) | 328×157.6 | 380×182.6 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=android&model=phone&pose=0&art=gallery&artItem=0&artSet=phones) | 331.2×313.2 | 379.1×358.5 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=android&model=phone&pose=0&art=order-car&artItem=21&artSet=phones) | 97.9×49 | 112×56 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=android&model=phone&pose=0&art=product&artItem=0&artSet=phones) | 158×158 | 184×184 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=android&model=phone&pose=0&art=event&artItem=0&artSet=phones) | 131×98.3 | 131×98.3 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=android&model=phone&pose=0&art=event-banner&artItem=0&artSet=phones) | 328×174.3 | 380×202 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=android&model=phone&pose=0&art=purchase-guide&artItem=0&artSet=phones) | 159.5×67.5 | 185.5×78.5 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=android&model=phone&pose=0&art=bulletins&artItem=0&artSet=phones) | 360×270 | 412×309 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=android&model=phone&pose=0&art=feed&artItem=6&artSet=phones) | 160×121.3 | 184×139.5 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=android&model=phone&pose=0&art=avatar&artItem=0&artSet=phones) | 50×50 | 50×50 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=android&model=phone&pose=0&art=diagram&artItem=0&artSet=phones) | 329.4×157.3 | 377×180.1 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=android&model=phone&pose=0&art=reader&artItem=0&artSet=phones) | 329.4×207.3 | 377×237.3 |

### iOS · 直板 / Duo 外屏 / 内屏

| 位置 | iPhone 15 Pro · 直板 393×852 pt | iPhone Duo · 外屏 466×678 pt | iPhone Duo · 内屏 951×669 pt |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=discover&artItem=0&artSet=ios) | 361×203.1 | 333×187.3 | 486.6×273.7 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=charge&artItem=0&artSet=ios) | 361×203 | 354×199 | 271.7×152.7 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=ios&model=duo&pose=0&art=shopping&artItem=0&artSet=ios) | — | — | 246.3×185.5 |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=ios&model=iphone&pose=0&art=campaign&artItem=0&artSet=ios) | 342.9×468 | 271.1×370 | 331.2×452 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=iphone&pose=0&art=showroom&artItem=0&artSet=ios) | 393×511.3 | 386×502.2 | 317.2×412.7 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=ios&model=iphone&pose=0&art=trial&artItem=0&artSet=ios) | 393×401 | 386×393.9 | 425.5×434.2 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=ios&model=iphone&pose=0&art=poster&artItem=0&artSet=ios) | 364.1×507.8 | 293.9×409.8 | 370.7×517 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=ios&model=iphone&pose=0&art=installation&artItem=0&artSet=ios) | 364.1×507.8 | 293.9×409.8 | 370.7×517 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=ios&model=iphone&pose=0&art=subscription&artItem=0&artSet=ios) | 393×360.9 | 386×354.5 | 409.5×376.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=ios&model=iphone&pose=0&art=model-poster&artItem=0&artSet=ios) | 377×627.3 | 322×535.8 | 300.8×500.5 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=ios&model=iphone&pose=0&art=digital-key&artItem=0&artSet=ios) | 140.8×181.5 | 138×178 | 159.7×205.9 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=iphone&pose=0&art=handbook&artItem=0&artSet=ios) | 393×169.8 | 386×166.7 | 409.5×176.9 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=iphone&pose=0&art=drive-report&artItem=0&artSet=ios) | 393×421.1 | 386×413.6 | 409.5×438.8 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=iphone&pose=0&art=drive-feature&artItem=0&artSet=ios) | 138.6×138.6 | 136×136 | 128×128 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=iphone&pose=0&art=digest&artItem=0&artSet=ios) | 133.6×99.7 | 131×97.7 | 166.7×124.3 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=ios&model=iphone&pose=0&art=shelf-order&artItem=1&artSet=ios) | 74.9×74.9 | 73.3×73.3 | 53.6×53.6 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=ios&model=iphone&pose=0&art=points&artItem=0&artSet=ios) | 361×149 | 354×146.1 | 409.5×169 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=ios&model=iphone&pose=0&art=accessory&artItem=0&artSet=ios) | 164×164 | 160.5×160.5 | 208.5×208.5 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=ios&model=iphone&pose=0&art=status-car&artItem=0&artSet=ios) | 361×200 | 354×197.4 | 409.5×228.4 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=ios&model=iphone&pose=0&art=prepare&artItem=0&artSet=ios) | 361×340 | 354×340 | 409.5×376 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=ios&model=iphone&pose=0&art=paint&artItem=0&artSet=ios) | 393×337.5 | 386×331.5 | 465.9×400.1 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=ios&model=iphone&pose=0&art=rims&artItem=0&artSet=ios) | 174.5×174.5 | 171×171 | 154×154 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=iphone&pose=0&art=lesson&artItem=0&artSet=ios) | 163.5×92 | 160×90 | 183.8×103.4 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=ios&model=iphone&pose=0&art=landing&artItem=0&artSet=ios) | 361×139.2 | 354×136.5 | 409.5×157.9 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=ios&model=iphone&pose=0&art=charge-promo&artItem=0&artSet=ios) | 361×168.8 | 354×165.5 | 409.5×191.5 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=iphone&pose=0&art=guide&artItem=0&artSet=ios) | 361×210.3 | 354×206.2 | 368.5×214.7 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=ios&model=iphone&pose=0&art=parking&artItem=0&artSet=ios) | 393×344.2 | 386×338.1 | 871×597 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=ios&model=iphone&pose=0&art=topics&artItem=0&artSet=ios) | 361×228.4 | 354×224 | 409.5×259.1 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=iphone&pose=0&art=deals&artItem=0&artSet=ios) | 297.8×284.8 | 251.2×240.2 | 384.5×367.7 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=iphone&pose=0&art=specials&artItem=0&artSet=ios) | 156.8×129.5 | 131×108.2 | 196.2×162 / 196.3×162 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=ios&model=iphone&pose=0&art=album&artItem=0&artSet=ios) | 361×195.5 | 354×191.8 | 528×286 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=ios&model=iphone&pose=0&art=empty&artItem=0&artSet=ios) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=ios&model=iphone&pose=0&art=marque&artItem=0&artSet=ios) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=iphone&pose=0&art=brand&artItem=4&artSet=ios) | 115×153.3 | 112.7×150.2 | 129.8×173.1 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=ios&model=duo&pose=0&art=exclusive&artItem=0&artSet=ios) | — | — | 185.6×185.6 |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=quick&artItem=0&artSet=ios) | 80×80 | 80×80 | 74×74 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=mini&artItem=0&artSet=ios) | 174.5×165.7 | 171×162.4 | 173.9×165.2 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=strip&artItem=1&artSet=ios) | 174.5×76.1 | 171×74.6 | 173.9×75.9 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=vehicle&artItem=0&artSet=ios) | 393×178.5 | 386×175.3 | 413.5×187.8 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=iphone&pose=0&art=benefits&artItem=0&artSet=ios) | 361×513.3 | 354×503.4 | 521.8×741.9 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=ios&model=iphone&pose=0&art=variant&artItem=0&artSet=ios) | 123.5×59.6 | 121×58.4 | 133.7×64.6 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=ios&model=iphone&pose=0&art=cockpit&artItem=0&artSet=ios) | 393×153 | 386×150.3 | 409.5×159.5 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=ios&model=iphone&pose=0&art=seating&artItem=0&artSet=ios) | 363.1×540.4 | 297.5×442.7 | 349.1×519.4 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=ios&model=iphone&pose=0&art=tyres&artItem=0&artSet=ios) | 166×363 | 162.8×356 | 213×465.7 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=ios&model=iphone&pose=0&art=cooler&artItem=0&artSet=ios) | 361×397.2 | 354×389.5 | 409.5×450.6 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=store&artItem=0&artSet=ios) | 361×173.4 | 354×170.1 | 271.7×130.5 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=ios&model=iphone&pose=0&art=gallery&artItem=0&artSet=ios) | 361.6×341.9 | 355.1×335.8 | 400.7×378.9 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=ios&model=iphone&pose=0&art=order-car&artItem=21&artSet=ios) | 109.1×54.6 | 106.8×53.4 | 76.9×38.5 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=product&artItem=0&artSet=ios) | 174.5×174.5 | 171×171 | 200.8×200.8 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=iphone&pose=0&art=event&artItem=0&artSet=ios) | 131×98.3 | 131×98.3 | 132.3×99.2 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=ios&model=iphone&pose=0&art=event-banner&artItem=0&artSet=ios) | 361×191.8 | 354×188.1 | 419.5×222.9 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=iphone&pose=0&art=purchase-guide&artItem=0&artSet=ios) | 176×74.5 | 172.5×73 | 256.4×108.5 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=ios&model=iphone&pose=0&art=bulletins&artItem=0&artSet=ios) | 393×294.8 | 386×289.5 | 352.2×264.1 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=feed&artItem=6&artSet=ios) | 174.5×132.3 | 171×129.7 | 200.8×152.2 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=ios&model=iphone&pose=0&art=avatar&artItem=0&artSet=ios) | 50×50 | 50×50 | 56×56 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=ios&model=iphone&pose=0&art=diagram&artItem=0&artSet=ios) | 359.6×171.8 | 353.2×168.7 | 402.2×192.1 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=ios&model=iphone&pose=0&art=reader&artItem=0&artSet=ios) | 359.6×226.3 | 353.2×222.3 | 431.8×271.8 |

### iOS · SE / 15 Pro / 17 Pro Max

| 位置 | iPhone SE (第 3 代) · 直板 375×667 pt | iPhone 15 Pro · 直板 393×852 pt | iPhone 17 Pro Max · 直板 440×956 pt |
|---|---:|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=se&pose=0&art=discover&artItem=0&artSet=compact) | 324×182.3 | 361×203.1 | 408×229.5 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=se&pose=0&art=charge&artItem=0&artSet=compact) | 343×192.8 | 361×203 | 408×229.4 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=shopping&artItem=0&artSet=all) | — | — | — |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=ios&model=se&pose=0&art=campaign&artItem=0&artSet=compact) | 257.2×351 | 342.9×468 | 408×556.8 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=se&pose=0&art=showroom&artItem=0&artSet=compact) | 375×487.9 | 393×511.3 | 440×572.4 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=ios&model=se&pose=0&art=trial&artItem=0&artSet=compact) | 375×382.6 | 393×401 | 440×449 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=ios&model=se&pose=0&art=poster&artItem=0&artSet=compact) | 280.3×390.8 | 364.1×507.8 | 438.7×611.8 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=ios&model=se&pose=0&art=installation&artItem=0&artSet=compact) | 280.3×390.8 | 364.1×507.8 | 438.7×611.8 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=ios&model=se&pose=0&art=subscription&artItem=0&artSet=compact) | 375×344.4 | 393×360.9 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=ios&model=se&pose=0&art=model-poster&artItem=0&artSet=compact) | 310.8×517.2 | 377×627.3 | 438.6×729.9 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=ios&model=se&pose=0&art=digital-key&artItem=0&artSet=compact) | 133.8×172.5 | 140.8×181.5 | 159.1×205.2 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=se&pose=0&art=handbook&artItem=0&artSet=compact) | 375×162 | 393×169.8 | 440×190.1 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=se&pose=0&art=drive-report&artItem=0&artSet=compact) | 375×401.8 | 393×421.1 | 440×471.4 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=se&pose=0&art=drive-feature&artItem=0&artSet=compact) | 132×132 | 138.6×138.6 | 144.9×144.9 / 144.6×144.6 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=se&pose=0&art=digest&artItem=0&artSet=compact) | 126.9×94.7 | 133.6×99.7 | 151×112.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=ios&model=se&pose=0&art=shelf-order&artItem=1&artSet=compact) | 70.9×70.9 | 74.9×74.9 | 85.5×85.5 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=ios&model=se&pose=0&art=points&artItem=0&artSet=compact) | 343×141.6 | 361×149 | 408×168.4 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=ios&model=se&pose=0&art=accessory&artItem=0&artSet=compact) | 155×155 | 164×164 | 187.5×187.5 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=ios&model=se&pose=0&art=status-car&artItem=0&artSet=compact) | 343×191.3 | 361×200 | 408×200 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=ios&model=se&pose=0&art=prepare&artItem=0&artSet=compact) | 343×340 | 361×340 | 408×340 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=ios&model=se&pose=0&art=paint&artItem=0&artSet=compact) | 375×322.1 | 393×337.5 | 440×377.9 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=ios&model=se&pose=0&art=rims&artItem=0&artSet=compact) | 165.5×165.5 | 174.5×174.5 | 198×198 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=se&pose=0&art=lesson&artItem=0&artSet=compact) | 154.5×86.9 | 163.5×92 | 187×105.2 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=ios&model=se&pose=0&art=landing&artItem=0&artSet=compact) | 343×132.3 | 361×139.2 | 408×157.4 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=ios&model=se&pose=0&art=charge-promo&artItem=0&artSet=compact) | 343×160.4 | 361×168.8 | 408×190.8 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=se&pose=0&art=guide&artItem=0&artSet=compact) | 343×199.8 | 361×210.3 | 408×237.6 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=ios&model=se&pose=0&art=parking&artItem=0&artSet=compact) | 375×328.4 | 393×344.2 | 440×385.4 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=ios&model=se&pose=0&art=topics&artItem=0&artSet=compact) | 343×217 | 361×228.4 | 408×258.1 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=se&pose=0&art=deals&artItem=0&artSet=compact) | 242.2×231.6 | 297.8×284.8 | 347.3×332.1 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=se&pose=0&art=specials&artItem=0&artSet=compact) | 131×108.2 | 156.8×129.5 | 188×155.2 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=ios&model=se&pose=0&art=album&artItem=0&artSet=compact) | 343×185.8 | 361×195.5 | 408×221 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=ios&model=se&pose=0&art=empty&artItem=0&artSet=compact) | 102×87.8 | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=ios&model=se&pose=0&art=marque&artItem=0&artSet=compact) | 72×72 | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=se&pose=0&art=brand&artItem=4&artSet=compact) | 109×145.3 | 115×153.3 | 130.7×174.2 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=exclusive&artItem=0&artSet=all) | — | — | — |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=se&pose=0&art=quick&artItem=0&artSet=compact) | 80×80 | 80×80 | 48×48 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=se&pose=0&art=mini&artItem=0&artSet=compact) | 165.5×157.2 | 174.5×165.7 | 198×188 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=se&pose=0&art=strip&artItem=1&artSet=compact) | 165.5×72.2 | 174.5×76.1 | 198×86.4 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=se&pose=0&art=vehicle&artItem=0&artSet=compact) | 375×170.3 | 393×178.5 | 440×199.8 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=se&pose=0&art=benefits&artItem=0&artSet=compact) | 343×487.7 | 361×513.3 | 408×580.1 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=ios&model=se&pose=0&art=variant&artItem=0&artSet=compact) | 117×56.5 | 123.5×59.6 | 140.4×67.8 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=ios&model=se&pose=0&art=cockpit&artItem=0&artSet=compact) | 375×146 | 393×153 | 440×171.4 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=ios&model=se&pose=0&art=seating&artItem=0&artSet=compact) | 284.8×423.7 | 363.1×540.4 | 392×583.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=ios&model=se&pose=0&art=tyres&artItem=0&artSet=compact) | 157.8×344.9 | 166×363 | 174.8×382.1 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=ios&model=se&pose=0&art=cooler&artItem=0&artSet=compact) | 343×377.4 | 361×397.2 | 408×448.9 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=se&pose=0&art=store&artItem=0&artSet=compact) | 343×164.8 | 361×173.4 | 408×196 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=ios&model=se&pose=0&art=gallery&artItem=0&artSet=compact) | 345×326.3 | 361.6×341.9 | 404.8×382.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=ios&model=se&pose=0&art=order-car&artItem=21&artSet=compact) | 103×51.5 | 109.1×54.6 | 112×56 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=ios&model=se&pose=0&art=product&artItem=0&artSet=compact) | 165.5×165.5 | 174.5×174.5 | 198×198 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=se&pose=0&art=event&artItem=0&artSet=compact) | 131×98.3 | 131×98.3 | 131×98.3 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=ios&model=se&pose=0&art=event-banner&artItem=0&artSet=compact) | 343×182.3 | 361×191.8 | 408×216.8 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=se&pose=0&art=purchase-guide&artItem=0&artSet=compact) | 167×70.6 | 176×74.5 | 199.5×84.4 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=ios&model=se&pose=0&art=bulletins&artItem=0&artSet=compact) | 375×281.3 | 393×294.8 | 440×330 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=se&pose=0&art=feed&artItem=6&artSet=compact) | 165.5×125.5 | 174.5×132.3 | 198×150.1 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=ios&model=se&pose=0&art=avatar&artItem=0&artSet=compact) | 50×50 | 50×50 | 50×50 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=ios&model=se&pose=0&art=diagram&artItem=0&artSet=compact) | 343.1×163.9 | 359.6×171.8 | 402.6×192.3 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=ios&model=se&pose=0&art=reader&artItem=0&artSet=compact) | 343.1×216 | 359.6×226.3 | 402.6×253.4 |

### iOS · 18 Pro / 18 Pro Max

| 位置 | iPhone 18 Pro · 直板 402×874 pt | iPhone 18 Pro Max · 直板 440×956 pt |
|---|---:|---:|
| [发现轮播](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=discover&artItem=0&artSet=large) | 370×208.1 | 408×229.5 |
| [服务 · 充电横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=charge&artItem=0&artSet=large) | 370×208 | 408×229.4 |
| [精选活动头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=shopping&artItem=0&artSet=all) | — | — |
| [车型频道长海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=3&os=ios&model=p18&pose=0&art=campaign&artItem=0&artSet=large) | 353.2×482 | 408×556.8 |
| [智选购车主视觉](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=p18&pose=0&art=showroom&artItem=0&artSet=large) | 402×523 | 440×572.4 |
| [预约试驾海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=drive&stateId=r7&os=ios&model=p18&pose=0&art=trial&artItem=0&artSet=large) | 402×410.2 | 440×449 |
| [家充桩 · 产品海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=home&stateId=default&os=ios&model=p18&pose=0&art=poster&artItem=0&artSet=large) | 374.2×521.8 | 432.9×603.8 |
| [家充桩 · 安装流程](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=install&stateId=default&os=ios&model=p18&pose=0&art=installation&artItem=0&artSet=large) | 374.2×521.8 | 432.9×603.8 |
| [ADS 订阅与缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=ads&stateId=default&os=ios&model=p18&pose=0&art=subscription&artItem=0&artSet=large) | 402×369.2 | 440×404.1 |
| [M8 产品详情 · 整车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=m8Detail&stateId=default&os=ios&model=p18&pose=0&art=model-poster&artItem=0&artSet=large) | 384.9×640.5 | 433.8×721.9 |
| [手机和穿戴钥匙 · 共享标识](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=key&stateId=default&os=ios&model=p18&pose=0&art=digital-key&artItem=0&artSet=large) | 144.3×186.1 | 159.1×205.2 |
| [车主手册 · 车型封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=p18&pose=0&art=handbook&artItem=0&artSet=large) | 402×173.6 | 440×190.1 |
| [试驾报告 · 旅程背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=p18&pose=0&art=drive-report&artItem=0&artSet=large) | 402×430.7 | 440×471.4 |
| [试驾报告 · 车型配置](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=s9t&stateId=default&os=ios&model=p18&pose=0&art=drive-feature&artItem=0&artSet=large) | 141.9×141.9 | 144.9×144.9 / 144.6×144.6 |
| [指南和活动 · 目录图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=p18&pose=0&art=digest&artItem=0&artSet=large) | 136.9×102.1 | 151×112.6 |
| [精选订单 · 商品缩图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=mall&stateId=default&os=ios&model=p18&pose=0&art=shelf-order&artItem=1&artSet=large) | 76.9×76.9 | 85.5×85.5 |
| [积分 · 活动横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=points&stateId=default&os=ios&model=p18&pose=0&art=points&artItem=0&artSet=large) | 370×152.8 | 408×168.4 |
| [好物与积分商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=moreGoods&stateId=default&os=ios&model=p18&pose=0&art=accessory&artItem=0&artSet=large) | 168.5×168.5 | 187.5×187.5 |
| [充电管理与哨兵示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=battery&stateId=default&os=ios&model=p18&pose=0&art=status-car&artItem=0&artSet=large) | 370×200 | 408×200 |
| [一键备车示意](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=prepare&stateId=default&os=ios&model=p18&pose=0&art=prepare&artItem=0&artSet=large) | 370×340 | 408×340 |
| [选配 · 车漆预览](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=default&os=ios&model=p18&pose=0&art=paint&artItem=0&artSet=large) | 402×345.3 | 440×377.9 |
| [选配 · 轮毂](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=config&stateId=rims&os=ios&model=p18&pose=0&art=rims&artItem=0&artSet=large) | 179×179 | 198×198 |
| [车主手册 · 章节图解](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=manual&stateId=default&os=ios&model=p18&pose=0&art=lesson&artItem=0&artSet=large) | 168×94.5 | 187×105.2 |
| [认证二手车与考试横幅](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=used&stateId=default&os=ios&model=p18&pose=0&art=landing&artItem=0&artSet=large) | 370×142.7 | 408×157.4 |
| [充电服务 · 家充活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=charging&stateId=default&os=ios&model=p18&pose=0&art=charge-promo&artItem=0&artSet=large) | 370×173 | 408×190.8 |
| [充电指南与专享出行](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=chargeGuide&stateId=default&os=ios&model=p18&pose=0&art=guide&artItem=0&artSet=large) | 370×215.5 | 408×237.6 |
| [站点与降地锁说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=parkingSteps&stateId=default&os=ios&model=p18&pose=0&art=parking&artItem=0&artSet=large) | 402×352.1 | 440×385.4 |
| [话题与热门活动](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=topic&stateId=default&os=ios&model=p18&pose=0&art=topics&artItem=0&artSet=large) | 370×234.1 | 408×258.1 |
| [双 12 · 奖励海报](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=p18&pose=0&art=deals&artItem=0&artSet=large) | 304.5×291.2 | 343.5×328.5 |
| [双 12 · 活动商品](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&sample=offers&stateId=default&os=ios&model=p18&pose=0&art=specials&artItem=0&artSet=large) | 161×132.9 | 185.6×153.2 |
| [相册与视频封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=film&stateId=default&os=ios&model=p18&pose=0&art=album&artItem=0&artSet=large) | 370×200.4 | 408×221 |
| [空状态插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=serviceOrders&stateId=default&os=ios&model=p18&pose=0&art=empty&artItem=0&artSet=large) | 102×87.8 | 102×87.8 |
| [车辆管理 · 品牌标志](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=brands&stateId=default&os=ios&model=p18&pose=0&art=marque&artItem=0&artSet=large) | 72×72 | 72×72 |
| [广场 · 品牌卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=p18&pose=0&art=brand&artItem=4&artSet=large) | 118×157.3 | 130.7×174.2 |
| [精选 · 车型专属入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=harmony&model=x5&pose=0&art=exclusive&artItem=0&artSet=all) | — | — |
| [发现 · 快捷入口](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=quick&artItem=0&artSet=large) | 80×80 | 48×48 |
| [爱车 · 了解新车](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=mini&artItem=0&artSet=large) | 179×170 | 198×188 |
| [爱车 · 充电与邀请](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=strip&artItem=1&artSet=large) | 179×78.1 | 198×86.4 |
| [爱车 · 整车场景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=vehicle&artItem=0&artSet=large) | 402×182.5 | 440×199.8 |
| [购车权益与配置说明](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=p18&pose=0&art=benefits&artItem=0&artSet=large) | 370×526.1 | 408×580.1 |
| [选车与年款缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=models&stateId=r7&os=ios&model=p18&pose=0&art=variant&artItem=0&artSet=large) | 126.7×61.2 | 140.4×67.8 |
| [空调 · 座舱背景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=air&stateId=default&os=ios&model=p18&pose=0&art=cockpit&artItem=0&artSet=large) | 402×156.5 | 440×171.4 |
| [座椅 · 前后排热区](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=seat&stateId=default&os=ios&model=p18&pose=0&art=seating&artItem=0&artSet=large) | 372.5×554.3 | 392×583.3 |
| [胎压 · 轮位图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=tires&stateId=default&os=ios&model=p18&pose=0&art=tyres&artItem=0&artSet=large) | 170.2×372.1 | 174.8×382.1 |
| [冷暖箱 · 设备图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=car&motion=reduce&sample=cooler&stateId=default&os=ios&model=p18&pose=0&art=cooler&artItem=0&artSet=large) | 370×407.1 | 408×448.9 |
| [服务 · 门店实景](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=store&artItem=0&artSet=large) | 370×177.8 | 408×196 |
| [商品详情图集](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&route=product&item=mate-x8&os=ios&model=p18&pose=0&art=gallery&artItem=0&artSet=large) | 369.8×349.8 | 404.8×382.8 |
| [购车订单 · 车型缩略图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&sample=purchase&stateId=default&os=ios&model=p18&pose=0&art=order-car&artItem=21&artSet=large) | 112×56 | 112×56 |
| [商品卡与规格图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=select&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=product&artItem=0&artSet=large) | 179×179 | 198×198 |
| [活动列表封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=2&os=ios&model=p18&pose=0&art=event&artItem=0&artSet=large) | 131×98.3 | 131×98.3 |
| [活动详情 · 头图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=event&stateId=default&os=ios&model=p18&pose=0&art=event-banner&artItem=0&artSet=large) | 370×196.6 | 408×216.8 |
| [智选购车 · 指南卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=service&motion=reduce&sample=showroom&stateId=v8&os=ios&model=p18&pose=0&art=purchase-guide&artItem=0&artSet=large) | 180.5×76.4 | 199.5×84.4 |
| [官方公告 · 专题和条目](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=announcements&stateId=default&os=ios&model=p18&pose=0&art=bulletins&artItem=0&artSet=large) | 402×301.5 | 440×330 |
| [社区图文与封面](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=feed&artItem=6&artSet=large) | 179×135.7 | 198×150.1 |
| [头像](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=mine&motion=reduce&channel=0&os=ios&model=p18&pose=0&art=avatar&artItem=0&artSet=large) | 50×50 | 50×50 |
| [文章 · 导航与充电插图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=ota&stateId=default&os=ios&model=p18&pose=0&art=diagram&artItem=0&artSet=large) | 367.8×175.7 | 402.6×192.3 |
| [文章正文与长图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&motion=reduce&sample=storage&stateId=default&os=ios&model=p18&pose=0&art=reader&artItem=0&artSet=large) | 367.8×231.5 | 402.6×253.4 |

## 复用条件与例外

| 规则 | 复用方式 | 回退与限制 | 对照依据 |
|---|---|---|---|
| art.discover · 发现轮播 | 同一张图按 16∶9 等比展示。窄屏满内容栏，展开后左图右入口。短横窗按实图分配宽度，避免两侧空白挤掉入口。每项活动一张。翻转与取消时保留当前活动，姿态稳定后重新计时。 | 缺宽图时保留比例，使用同色底。新稿把按钮、文案、分页点放到图外的真实控件层。 | D19-E220、D19-E968 |
| art.charge · 服务 · 充电横幅 | 同一张 16∶9 母图。双屏与三屏之间按两端的实测图框等比过渡，翻转不增加配图。两栏与门店卡顶底对齐，差额由操作和文案区域吸收。正文宽从 840 起且可用高至少 480 时三栏留出工具区，扫码、最优站点、我的充电各自保留热区。 | 短横窗与方形外屏将完整横幅放在左边，右边三等分操作，不能把图上的字当作唯一入口。 | D19-E45 |
| art.shopping · 精选活动头图 | D19-E192 从商品开始。展开后的头图和三张车型方卡为历史素材的项目适配示例，四图等高。当前素材为 1176 × 886，以实际比例 r 计算行高 (净宽 − 3 道沟槽) ÷ (r + 3)。四列时从可用高扣除标题栏、底栏、组标题与价签，反算净宽，居中摆放。新稿建议 4∶3。 | 没有活动图时收起整组，直接从商品开始。 | D19-E192 的首屏为商品，头图为项目扩展 |
| art.campaign · 车型频道长海报 | 整车、标题和权益保持完整。宽屏将说明与操作放到右栏，短横窗和方形外屏把搜索并入右栏。现有 1176 × 1605 截图末端误带下节标题，适配版仅屏蔽底部 6.17%。正式海报无需这道蒙版。 | 没有横稿就缩短视觉宽度，导航和价格不压图。只有必须横向铺满且安全区无法保留时，追加 1 张 16∶9 横稿。 | 频道缺当前态直采，布局为项目建议 |
| art.showroom · 智选购车主视觉 | 每个车型独立构图 1 张，单双三屏共用。天幕和底色可延展，页签与 CTA 独立。车图宽度随两端实测值连续变化，不按临时余宽重裁。容器宽达 640 时权益移到右侧，下滑提示随之收起。宽达 960 且有独立权益时，工具与门店再移到第三栏。可用高不足 480 时选车与操作移至车图旁，保留完整竖图，不增加横稿。 | 沿用竖版，不够宽就把权益放在下方。截图复刻有天幕、车身、地面三个切片，交付以一幅构图计。仅在必须做通栏风景且车身安全区装不下时补 1 张横稿。 | E1900、E1968、E1970 |
| art.trial · 预约试驾海报 | 同一车型、年款一张。V8 和 R7 样本为 1176 × 1200，新 M7 和 M6 为 1176 × 1350。整张等比放入。矮窗单列时右图限宽 54%，双栏时左图按净高限宽，避开返回键并保留标题上沿。时钟与信号分别看底色，居中时钟不横跨双色。 | 没配该年款海报就显示名称和已核实的车型缩略图，不借用其他车型。 | D19-E17、D19-E21、D19-E870、D19-E875 |
| art.poster · 家充桩 · 产品海报 | 首张产品图按净高等比限宽。单列短窗操作在右，展开宽度达阅读双栏时，产品和流程两图并排。复用两幅原图，不追加横版。 | 短窗允许纵向滚动，实装将权益与操作做成文本和按钮。 | E1806 |
| art.installation · 家充桩 · 安装流程 | 复刻使用 1 张独立步骤原图，按钮在画外。研发拆成实时步骤后可沿用家充背景，运营新增 0 张。 | 并排时作为第二张，折回只保留选中页。短窗操作区独立，允许纵向滚动至末步。 | E1807 |
| art.subscription · ADS 订阅与缩略图 | 一张母图派生主图和方形缩略图。宽屏左图右方案。矮单栏为方案价格留出空间，缩小整幅主图。网页封面取 E1784，价格卡与精选缩略图取 E1778，正式交付使用无控件、无遮罩原图。 | 不可将协议、价格和选中状态烘进图内，缺图时直接显示方案。 | E1778、E1784 |
| art.model-poster · M8 产品详情 · 整车 | 主视觉 1 张，购车权益单独核算。正文宽 ≥ 680 后两图并排，短窗将操作移到右侧，长权益可继续向下读。整车图宽不超过滚动区净高的 60%，保留车头、车轮与倒影。 | 窄屏纵向阅读，两项 CTA 在图片外单独占位。 | E58 |
| art.digital-key · 手机和穿戴钥匙 · 共享标识 | 手机与穿戴两种钥匙共用 1 份车系标识，优先使用矢量。原版保留两帧图卡，适配版将开通状态与说明改为文字。矮窗压缩卡片留白，宽窗左卡右说明。 | 无图时保留开通状态、能力说明与申请入口。大字允许换行、纵向滚动。 | E2263、E1486 |
| art.handbook · 车主手册 · 车型封面 | 每个车型视角 1 张，M6 和 V8 分别取 E1600、E571。整车按原比例保留，分栏时只延展天空和地面的底色来对齐目录。图片按所在栏宽等比居中，不给双屏、三屏单独供图。上方车型切换与搜索、下方页签由组件绘制。增程与纯电、章节、折叠姿态均不用另出图。 | 无图保留车型和章节。宽屏左封面右章节，菜单跟随车型按钮，短窗在安全区内滚动。 | E1600、E571、E755 |
| art.drive-report · 试驾报告 · 旅程背景 | 问候、试驾车色与座舱为三个不同构图，各 1 张，优先复用车系图库。时间、门店、试驾统计由组件绘制，不为每个用户或屏幕出图。分栏时问候图下方保留 10 个逻辑单位，避免贴住末行指引。 | 短窗保留可读大小，允许整段滚动。数据缺失时保持占位，不推算里程。 | E1551、E1552、E1553 |
| art.drive-feature · 试驾报告 · 车型配置 | 六项分别使用一幅方图，优先复用车型配置图库。窄屏或双栏两列三行，三栏时横跨正文一排六项。截图中的字随图复刻，生产稿将标签独立排版。 | 小窗口不能按整组六张缩小。未采集落地页，仅展示选中反馈。 | E1554 |
| art.digest · 指南和活动 · 目录图 | 按每篇 1 张计算，双屏与三屏沿用。与横幅构图一致且主体安全时可派生，否则需独立内容图。标题、来源和浏览数独立绘制。当前有 8 张指南缩图和 3 张活动缩图。 | 只出现文字或局部图时保留已知文字。充电指南第 4 条和本周活动第 4 条未取得完整缩图。 | D19-E102、D19-E103、E81 |
| art.shelf-order · 精选订单 · 商品缩图 | 复用商品主图，新增 0 张。双屏、三屏只改变同排订单数，不放大缩图填满卡片。当前 7 行有 6 幅不同照片，Mate 80 两条记录在截图中为同一视角。 | 没有商品图时让名称占剩余空间。数量、金额与状态不入图。 | D19-E163、D19-E164、D19-E165 |
| art.points · 积分 · 活动横幅 | 窄屏放在积分卡与兑换区之间，宽屏与积分摘要同栏，商品另起一栏。短窗先留出积分行的高度，再按 1090∶450 等比限宽。保持图上权益完整。 | 只有素材完全相同时才和其他活动复用。缺图时以文字入口替代。 | E1675 |
| art.accessory · 好物与积分商品 | 好物及积分商品各 6 件，由两列变三列。E430 复刻图为 525 × 525，名称与价格独立排在图下。E1675 三条精选复用同一张家充桩图，其余两件各一幅。列表与详情为同一商品同一视角时共用 1 张。真实交付去除截图返回键。 | 缺图保留商品名与价格，不能将不同型号的图片共用。 | E2208、E1675、E430、E642 |
| art.status-car · 充电管理与哨兵示意 | 充电透视按车型各 1 张，哨兵外观独立 1 张。样本为 M8、M6 两张透视与 M6 哨兵，共 3 张。浅深共用透明底，网页按对应轮廓处理样图。电量、时间和开关属于独立控件，矮窗电量挪到车图左侧，操作另起一行。双屏起，左栏稳定显示整车，右栏集中设置。 | 无车图保留电量与可读状态，不能用另一车型替代。 | E1469、E1533、E2272 |
| art.prepare · 一键备车示意 | 浅深共用环形图案，深色样图处理底色和图标对比。展开后和设置并排，主操作仍在底部。原生方案复用车图与矢量图标时，运营新增 0 张。 | 插图不可用时仍可读立即备车与预约备车状态。 | E2281 |
| art.paint · 选配 · 车漆预览 | 默认色与另一车漆各有独立样张。双屏、三屏都复用所选色图，车价和色卡在图外。矮单栏按总价上方滚动区的 53% 限高，最小 76，双栏完整容纳整车。使用可换材质的模型时只交付模型与材质。 | 缺图显示车色名称和色板，不将默认车图着色冒充对应实拍。 | E1986、E1993 |
| art.rims · 选配 · 轮毂 | 每种款式 1 张正视图，四款共 4 张。用等大的方框完整显示，展开时先留出两排名称、价格和顶部选项，再按右栏宽度及可用高度定边长。短窗保留两列，把图和名称、价格并排。选中描边由组件绘制。 | 无图显示尺寸和款式，不能用车身预览代替款式确认。 | E1993、E1997 |
| art.lesson · 车主手册 · 章节图解 | 首次用车目录与正文复用 1 张，M6 山景和 V8 蓝色中控屏目录图各 1 张。升级 1 张。后备箱按键和储物分 2 张，车窗按键、控制和离车设置分 3 张。共 9 个构图，三端共用，编号与标线不裁。 | 窄屏保留图文顺序，横向空间充足时图与说明相邻。没有图时显示章节名与正文。 | E1600、E571、E570、E1247、E1612、E1616、E1620、E1622、E1623 |
| art.loading · 章节媒体 · 加载中 | 占位区域由系统组件绘制，保留 16:9 空间。真机截图只记录媒体加载中，未取得播放完成画面。 | 保留可读的章节文字，不拿其他车型的封面填充。 | E573 |
| art.landing · 认证二手车与考试横幅 | 二手车、考试为两个独立主题，各 1 张。宽屏保持窄横幅比例，查询或考试项目排在右侧，不把横幅拉满三屏。 | 用标题和独立控件代替横幅，保留查询或考试状态。 | E712、E1586 |
| art.charge-promo · 充电服务 · 家充活动 | 约 2.14∶1 的独立活动横幅随服务入口列缩放。若与首页 16∶9 同主题，先复用无字背景，图文另排。 | 标语由组件显示。缺横幅时保留家充入口。 | E2387 |
| art.guide · 充电指南与专享出行 | 车桩与专享出行属于不同场景，各 1 张。展开后左图右侧为指南或选项。尊出行短窗的 1000 × 560 图紧跟租包车切换，单栏图在右，双栏图在下，保留 7 座标识。指南截图末端带相邻白卡的圆角，适配时仅遮住该边缘。 | 没有封面让正文或选项前移。定位、日期与车型保持可读。 | E2473、E2196 |
| art.parking · 站点与降地锁说明 | 整图等比放在标题栏与底部系统区之间，空余用深底。已采站点图片是充电服务说明图，不能当成停车位现场照片。 | 没有实景时标明暂无现场照片。正式图文步骤应拆出可读文本并允许滚动。 | E617、E620 |
| art.topics · 话题与热门活动 | 双屏起左图右文，保留标题、车身和活动标识。短窗扣标题、系统区和报名栏后再等比缩图。话题样张上的返回和分享由网页遮去，交付母图不要包含系统控件。 | 没有海报时保留话题名、排序及参与入口。 | E1757、E81 |
| art.deals · 双 12 · 奖励海报 | 左侧奖品总览保留文字与权益。双屏、三屏复用相同构图。小窗保留可读宽度，滚动查看下半段，底部报名栏单独留位。 | 缺说明图时仅展示已核实的商品和活动规则。 | E1751 |
| art.specials · 双 12 · 活动商品 | 两件商品各一图，原图可复用时不追加。价格与直降角标在图片外独立绘制，保留等宽商品卡，不按展开级别出图。 | 缺图时保留品名和金额，不能借同类商品照片。 | E1751 |
| art.album · 相册与视频封面 | 同一条视频封面由首帧派生，运营新增 0 张。当前图集为两幅复刻切片，展开后视频、照片分别成栏。短窗先为说明与系统安全区留高，再按可用宽高容纳整帧。播放控件由播放器绘制。 | 未采到视频文件时只展示封面及说明，不模拟播放。 | E2021、E2024、E1589 |
| art.empty · 空状态插图 | 报告、订单按不同含义各 1 份插图。同类列表、浅深和窗口共用，深色避免亮色底板。插图不随折叠倍数放大，标题与重试独立。短窗图宽不超过 48，直流空态横排在信用付上方。 | 优先使用已有矢量图标。没有插图也要保留空状态原因。 | E1374、E1443 |
| art.marque · 车辆管理 · 品牌标志 | E1652 五个品牌各 1 份，合计 5 份。优先品牌矢量源，位图按 72 × 72 逻辑单位的三倍准备。沿用同一圆底与标志，横竖、单至三屏和深色共用。标志完整放入，名称与启用状态独立排版。 | 品牌图不可用时保留名称与启用状态。短窗滚动列表，不将标志改成广场宣传卡。 | E1652 |
| art.brand · 广场 · 品牌卡 | 六个入口各一幅。窄屏三列两行，宽屏六列一行。换宽后按（容器宽 − 总列隙）÷ 列数 × 4/3 重排行高，保留图底品牌名。三端共用。 | 保证可读的品牌名，缺图显示独立文字入口。 | D19-E221 |
| art.exclusive · 精选 · 车型专属入口 | 每种车型入口一幅。窄屏保留商品优先顺序，宽屏复用同一批入口与活动并列。 | 可用同视角整车素材时不必为按钮重做车图。缺图用车系名称。 | 历史素材，宽屏为适配建议 |
| art.quick · 发现 · 快捷入口 | 同一方图服务横滑和三列两行。短横窗保留 48 方图，入口宽度不足时横滑。名称独立放在图下。 | 图标优先矢量，图缺失时仍保留名称和热区。 | D19-E220 |
| art.mini · 爱车 · 了解新车 | 左侧大卡跨两行，右侧两张小卡按同一行间距对齐。双栏内按去掉标题和导航后的高度限制整组宽度，不拉宽方图。 | 生产素材文字分层，车辆完整置于可视区域。 | D19-E623 |
| art.strip · 爱车 · 充电与邀请 | 两个不同主题各一张。标题放左上，插画向右，沿用同一个横卡模板。 | 内容过长改为文字入口，避免把大卡拉宽。 | D19-E623 |
| art.vehicle · 爱车 · 整车场景 | 每个车型、视角与车色组合用 1 张，浅色与深色共用。显示宽取图框净宽与净高 × 原图宽高比中的较小值，按原比例在两轴居中。仅在天空、地面和侧边过渡背景，车身与车轮保留。双栏时先给状态文字、快捷栏与设置留高，整车等比缩入剩余空间，三栏后设置独占右侧。展开第三屏时按两端的实测尺寸衔接，车身不单独放大，也不换图。短横窗在左侧与续航并排，右侧留给快捷控制。里程、电量、告警、开关单独渲染，状态变化不增加整图。 | 验收时检查图像四边均在父框内，不能只查 contain。缺资源显示占位与加载提示。车色改变要有对应授权素材或可用的渲染模型。 | D19-E1、D19-E340、D19-E621。M8 Ultra 离线样本仅有背景 |
| art.benefits · 购车权益与配置说明 | 优先把权益与配置拆成可换行文字，配图可减为 0 张。现有带字图在中栏按比例缩放，双屏到三屏只在两个实测列宽间缩放。工具与门店独立排，M7 无独立权益图时合并为两栏。中途回折要能读到原来的段落，停在末尾则保持末尾。 | 缺权益物料时仅展示已核实内容。改成原生规格表时可少出一张图。 | E1900–E1903，切片用于复刻 |
| art.variant · 选车与年款缩略图 | 相同车型、车色与角度复用 1 张透明车图。浅深共用，正式透明图保留反光和轮胎，不套用截屏去白滤镜。维保预约与选车面板复用同车型同角度的透明车图，维保车辆卡在双栏时图宽不超过 308。双栏矮窗改为图文横排，图宽取卡内 43% 与 164 中的较小值。始终完整展示车轮和车头。年款与选中态由组件绘制。车系列表按首图 425 × 263 等宽留槽，其他车型居中等比放入。G9 在 E1908 下沿已缺部分前轮，需替换完整车图。E1973 两版 M8 侧视图同宽，按轮胎落点对齐。E1908 车系小图与年款图在深色预览中按轮廓隐去白底，保留车漆反光。矮窗让图和车型名左右并排。 | 可复用整车透明母图时新增 0 张，无图显示车型文字。 | D19-E18–D19-E20、D19-E872–D19-E874、E1908、E1973、E1409、E1497 |
| art.cockpit · 空调 · 座舱背景 | M6 和 M8 内饰各 1 张。上方留白和温度读数由布局绘制。矮窗将温度和标签同排，保留完整仪表台。双屏起把内饰与温度放在同一栏，更多模式只扩展控制栏。 | 无图保留温度读数与文字模式，禁止用另一车型的内饰填充。 | E1464、E1539、E2258 |
| art.seating · 座椅 · 前后排热区 | M6 五座和 M8 六座各 1 张俯视图。按显示图宽定位左右座位，第二排分别在图高的 68% 和 64%。浅深共用，深色只渐隐舱外底色。热区和状态单独绘制，不能额外裁边。矮窗保留点击尺寸与纵向滚动。 | 无底图改用按排和位置分组的功能列表，不更换座位数。 | E1466、E1540 |
| art.tyres · 胎压 · 轮位图 | 两车浅深共用 1 张透明底四轮示意。以两侧后视镜为安全边界，左右四组读数围绕居中车辆，数值、单位和异常信息使用可读文字。矮窗先扣除系统栏、页签和更新时间，再按 494∶1080 等比缩小车身。压强和温度各一行，保留四组读数。内外屏复用同一轮位逻辑。 | 无图时按左前、右前、左后、右后列出四组读数。 | E1401、E1370 |
| art.cooler · 冷暖箱 · 设备图 | 相同设备角度共用 1 张。保持完整结构，温度模式与开关单独排版，各端无需按控件状态补图。 | 无图保留模式、当前温度与状态说明。 | E2269 |
| art.store · 服务 · 门店实景 | 门头与入口完整显示。与充电横幅同排时按原比例放图，通过下方地址和导航区域平衡高度。 | 焦点越界则退回完整显示。不同门店不可共用一张伪装实景。 | D19-E8 服务门店 1074 × 516，购车页 E1900–E1903 门店 1076 × 507 |
| art.gallery · 商品详情图集 | 相同视角复用列表主图，新增 0 张。不同视角或独立使用场景才增加原图。大屏图集与购买信息分栏。 | 完整显示商品，图注与分页点单独排版。切换屏幕保留图序。 | D19-E193、D19-E199、D19-E201、D19-E203、D19-E205、D19-E919、D19-E931、D19-E935 |
| art.order-car · 购车订单 · 车型缩略图 | 订单列表与详情复用同一车图。图框宽取卡内三分之一，最多 112，三列时先缩小图框，价格与配置单独排版。矮窗详情与配置顶端对齐，防止居中后落入底栏。 | 缺图保留配置和报价。相同配置复用，车色与轮毂不同不能互相代替。 | D19-E784、D19-E788、D19-E794、D19-E795 |
| art.product · 商品卡与规格图 | 列表缩略图由高清主图派生。精选子频道四列时扣除标题、底栏和两排价签后反算方图边长。短窗一至两列，左图右价，价格和适配范围由组件排版。 | 只有确实展示其他视角才增加原图。缺图不借用相似商品。 | D19-E192、D19-E198、D19-E909、D19-E918、D19-E926 |
| art.event · 活动列表封面 | 预留 4∶3 封面框，右侧标题与报名按钮独立布局。小卡可复用无字活动背景。 | 含字素材改完整显示，活动名称不得重复烘焙。 | D19-E221 |
| art.event-banner · 活动详情 · 头图 | 详情实图 1176 × 625。先复用同一活动母图，把列表的 4∶3 画框与此处宽幅分别检查。短窗按减去标题、安全区和报名按钮后的可用高度等比限宽。短窗双栏时横幅与信息顶端对齐。保留完整主标题，正文与报名入口独立。 | 主体无法兼顾两种比例时保留完整显示，余量沿用主题底色。列表和详情不重复计同一张母图。 | E1750 |
| art.purchase-guide · 智选购车 · 指南卡 | V8 两篇不同主题各 1 张，图上不放标题。现有图片各 520 × 220。卡片等分一行，图片与卡片同宽，标题另排。展开时沿用这两张图，整组随工具移至第三栏。 | 仅一个主题时保留原比例，缺图时只显示真实标题。不按折叠姿态增加设计稿。 | E1900–E1903 的享界购车指南 |
| art.bulletins · 官方公告 · 专题和条目 | 专题头图一张，每条独立公告一张，可从相应正文的 4∶3 封面派生。展开后图文并排，原图不拉伸。三屏无需加图。 | 标题、来源、时间等置于图外。无封面时保留文字，不拿其他条目补位。 | E1721 |
| art.feed · 社区图文与封面 | 瀑布流先按素材宽高预留位置，解码后按实际卡高复核行跨度。置顶内容在宽屏横跨两列。列表按原比例复用，详情保留完整图。低窗文章扣除标题与操作栏后，按可用高度容纳 4∶3 封面。封面与标题可以并排，评论仍随正文。个人主页、我的发布复用 D19-E152 同一张 4∶3 街景，去掉截图卡片留白，图宽取正文的 75% 且不超过 372，宽窗不重复追加图片。 | 极长图先预览，再进入原图。不因列数改变重复出图。 | D19-E1046、D19-E152、E1693、E1697 |
| art.avatar · 头像 | 按焦点居中放入圆形容器，列表和个人页共用同一来源。由用户提供，运营新增 0 张。我的首页单栏与双栏头像直径 50，三栏放至 56，车辆与订单复用双色矢量图标。大图避开系统区后四边留 8，最大直径 560，优先取授权高清原图。本演示只有现成低清缩略图。 | 未设置头像时共用默认头像，不能借用其他用户照片。 | 个人页样本 D19-E151、E152、E157 / E5、E1721 |
| art.diagram · 文章 · 导航与充电插图 | E1745 两幅导航示意各一张，E2477 充电覆盖图一张。保留完整地图，标题、图注和按钮另排。分栏时按右栏实宽放图，净高有限时仅充电覆盖图与查询按钮同排。 | 单栏时查询移回图片上面。图像不足以支撑当前倍率时需原稿，不能用重复截屏补分辨率。 | E1745、E2477 |
| art.reader · 文章正文与长图 | 图片随阅读列等比缩放。图注与正文保留顺序，长图按需加载。 | 不要拉伸到整屏宽，不用长图代替可访问正文。 | D19-E214 至 E218、E1721、E1745、E2477、DET-01 |
| art.map · 充电地图与定位 | 运营配图 0 张。原生地图组件绘制瓦片和标记。网页浅色窄窗展示历史画面。深色各档和浅色宽窗按历史截图分层绘制离线示意，地名、车标和站点不随底图放大。地名遇边界、站点、车辆、工具或抽屉时隐藏，移出遮挡后恢复。停车地图保留整幅视野并避让左下卡片，充电地图按站点列表实宽调整边距。展开后左侧列表按内容收高，窄窗恢复抽屉，缩放与站点联动。 | 地图不可用时使用站点列表。当前网页不提供真实位置或导航。 | E602、E220、E1474，分层示意与标注避让为项目策略 |
| art.chrome · 导航、图标与表单 | 优先系统图标与文字，独有符号交付一份矢量源。阴影、玻璃、选中态和深浅色不出截图。 | 材质不可用或对比不足时回退实体色。操作结果始终由状态与文字表达。 | 三端组件建议 |
| art.other · 其他内容图片 | 按当前内容图原比例展示，复用已有母图。未归类图片需设计确认。 | 不得将通用估计作为已签收的出图规格。 | 待逐图归类 |

## 原生实现建议

三端的缩放和裁切能力分别见 [ArkUI Image](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-references/ts-basic-components-image/)、[SwiftUI Image](https://developer.apple.com/documentation/swiftui/fitting-images-into-available-space)、[Compose Image](https://developer.android.com/develop/ui/compose/graphics/images/customize)。焦点与保护区由业务描述，各端按图片实际绘制矩形换算坐标。使用原比例内容时先确定宽度，再推算高度。

| 目标 | HarmonyOS | iOS | Android |
|---|---|---|---|
| 按原比例 | Image 按原始宽高比布局 | Image.resizable().scaledToFit() | Image · aspectRatio + ContentScale.Fit |
| 完整显示 | Image.objectFit(ImageFit.Contain) | Image.resizable().scaledToFit() | Image · ContentScale.Fit |
| 焦点裁切 | Image.objectFit(ImageFit.Cover) | Image.resizable().scaledToFill().clipped() | Image · ContentScale.Crop |
| 组件绘制 | ArkUI 布局与语义控件 | SwiftUI 原生控件 | Compose 原生控件 |

升级说明和充电指南分别使用两幅、一幅独立示意图。样本 E1745 和 E2477 的三幅插图均为 1076 × 514。保留完整路线与标记，图注、查询按钮和操作单独放置。这个数值是截屏中的图区实测值。交付时按最大显示宽度和目标倍率核对清晰度，避免放大截图补像素。

同一母图记录素材 ID、原始宽高、内容版本、保护矩形、焦点、文案层和授权范围。消息、操作按钮、分页指示、价格和车辆状态由原生组件绘制。活动素材可以通过服务端生成不同宽度，不要只把大图压成低清后再放大。地图瓦片、操作图标与数据状态单独走平台资源路径。

本表由 [配图规则](./media-rules.js)、[测量结果](./artwork-sizes.js) 和 [生成脚本](./scripts/record-artwork.cjs) 生成。运行方法见 [研发验收说明](./FOLD_ADAPTATION.md#复验命令)。原生真机仍需复核解码、色彩、对比度与焦点位置。
