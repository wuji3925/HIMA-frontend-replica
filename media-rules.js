// HIMA editorial choices. Count authored compositions per unique subject, not
// file resolutions, CDN transformations, localized strings or OS asset variants.
(() => {
  'use strict';
  const layout = typeof module !== 'undefined' ? require('./layout-rules.js') : window.HimaLayout;
  const sources = {
    harmony: 'https://developer.huawei.com/consumer/cn/doc/HarmonyOS-references/ts-basic-components-image/',
    ios: 'https://developer.apple.com/documentation/swiftui/fitting-images-into-available-space',
    android: 'https://developer.android.com/develop/ui/compose/graphics/images/customize',
  };
  const api = {
    contain: { harmony:'Image.objectFit(ImageFit.Contain)', ios:'Image.resizable().scaledToFit()', android:'Image · ContentScale.Fit' },
    cover: { harmony:'Image.objectFit(ImageFit.Cover)', ios:'Image.resizable().scaledToFill().clipped()', android:'Image · ContentScale.Crop' },
    free: { harmony:'Image 按原始宽高比布局', ios:'Image.resizable().scaledToFit()', android:'Image · aspectRatio + ContentScale.Fit' },
    none: { harmony:'ArkUI 布局与语义控件', ios:'SwiftUI 原生控件', android:'Compose 原生控件' },
  };
  const d19 = './assets/d19/', journey = './assets/journeys/', original = './assets/original/';
  const art = [];
  function add(id, title, group, selector, sample, ratio, pixels, fit, unit, strategy, fallback, evidence, extra = '') {
    const count = fit === 'none' ? 0 : 1;
    art.push({id:'art.'+id,title,group,selector,sample,ratio,pixels,fit,unit,count,
      advice:count ? '1 张 / '+unit : '0 张运营图',strategy,fallback,evidence,second:extra || null,
      api:api[fit], sources:fit === 'none' ? {} : sources});
  }
  add('discover','发现轮播','横幅','.banner-carousel',d19+'storage.webp','16:9',[1920,1080],'contain','活动',
    '同一张图按 16∶9 等比展示。窄屏满内容栏，展开后左图右入口。短横窗按实图分配宽度，避免两侧空白挤掉入口。每项活动一张。翻转与取消时保留当前活动，姿态稳定后重新计时。',
    '缺宽图时保留比例，使用同色底。新稿把按钮、文案、分页点放到图外的真实控件层。','D19-E220、D19-E968');
  add('charge','服务 · 充电横幅','横幅','.charging-card', './assets/device-20261102/service-banner.png',
    '16:9',[1920,1080],'contain','活动','同一张 16∶9 母图。双屏与三屏之间按两端的实测图框等比过渡，翻转不增加配图。两栏与门店卡顶底对齐，差额由操作和文案区域吸收。正文宽从 '+layout.limits.content.width.at(-1)+' 起且可用高至少 '+layout.limits.content.height[0]+' 时三栏留出工具区，扫码、最优站点、我的充电各自保留热区。',
    '短横窗与方形外屏将完整横幅放在左边，右边三等分操作，不能把图上的字当作唯一入口。','D19-E45');
  add('shopping','精选活动头图','横幅','.shop-banner','./assets/device-20261102/select-banner.png',
    '4:3',[1600,1200],'contain','活动','D19-E192 从商品开始。展开后的头图和三张车型方卡为历史素材的项目适配示例，四图等高。当前素材为 1176 × 886，以实际比例 r 计算行高 (净宽 − 3 道沟槽) ÷ (r + 3)。四列时从可用高扣除标题栏、底栏、组标题与价签，反算净宽，居中摆放。新稿建议 4∶3。',
    '没有活动图时收起整组，直接从商品开始。','D19-E192 的首屏为商品，头图为项目扩展');
  add('campaign','车型频道长海报','海报','.device-campaign-hero,.collection-content,.device-campaign', './research/20261102/assets/campaign-hero.png',
    '3:4',[1440,1920],'contain','车型活动','整车、标题和权益保持完整。宽屏将说明与操作放到右栏，短横窗和方形外屏把搜索并入右栏。现有 1176 × 1605 截图末端误带下节标题，适配版仅屏蔽底部 6.17%。正式海报无需这道蒙版。',
    '没有横稿就缩短视觉宽度，导航和价格不压图。','频道缺当前态直采，布局为项目建议',
    '只有必须横向铺满且安全区无法保留时，追加 1 张 16∶9 横稿。');
  add('showroom','智选购车主视觉','海报','.o-hero,.o-car,.o-sky',original+'car-1900.webp',
    '3:4',[1440,1920],'contain','车型与独立画面','每个车型独立构图 1 张，单双三屏共用。天幕和底色可延展，页签与 CTA 独立。车图宽度随两端实测值连续变化，不按临时余宽重裁。容器宽达 '+layout.limits.showroom.width+' 时权益移到右侧，下滑提示随之收起。宽达 '+layout.limits.content.spread+' 且有独立权益时，工具与门店再移到第三栏。可用高不足 '+layout.limits.content.height[0]+' 时选车与操作移至车图旁，保留完整竖图，不增加横稿。',
    '沿用竖版，不够宽就把权益放在下方。截图复刻有天幕、车身、地面三个切片，交付以一幅构图计。','E1900、E1968、E1970',
    '仅在必须做通栏风景且车身安全区装不下时补 1 张横稿。');
  add('trial','预约试驾海报','海报','[data-journey=drive] .j-pair>div:first-child',journey+'drive-r7.webp',
    '沿用原比例',[1600,0],'contain','车型与年款','同一车型、年款一张。V8 和 R7 样本为 1176 × 1200，新 M7 和 M6 为 1176 × 1350。整张等比放入。矮窗单列时右图限宽 54%，双栏时左图按净高限宽，避开返回键并保留标题上沿。时钟与信号分别看底色，居中时钟不横跨双色。',
    '没配该年款海报就显示名称和已核实的车型缩略图，不借用其他车型。','D19-E17、D19-E21、D19-E870、D19-E875');
  add('poster','家充桩 · 产品海报','海报','.cc-page[data-go="chargerPage:home"] img',journey+'charger.webp',
    '原比例竖图',[1440,2016],'free','产品画面','首张产品图按净高等比限宽。单列短窗操作在右，展开宽度达阅读双栏时，产品和流程两图并排。复用两幅原图，不追加横版。',
    '短窗允许纵向滚动，实装将权益与操作做成文本和按钮。','E1806');
  add('installation','家充桩 · 安装流程','海报','.cc-page[data-go="chargerPage:install"] img',journey+'install.webp',
    '原比例竖图',[1440,2016],'free','独立说明图','复刻使用 1 张独立步骤原图，按钮在画外。研发拆成实时步骤后可沿用家充背景，运营新增 0 张。',
    '并排时作为第二张，折回只保留选中页。短窗操作区独立，允许纵向滚动至末步。','E1807');
  add('subscription','ADS 订阅与缩略图','海报','[data-journey=ads] .j-banner',journey+'ads.webp',
    '原比例',[1440,0],'contain','功能包','一张母图派生主图和方形缩略图。宽屏左图右方案。矮单栏为方案价格留出空间，缩小整幅主图。网页封面取 E1784，价格卡与精选缩略图取 E1778，正式交付使用无控件、无遮罩原图。',
    '不可将协议、价格和选中状态烘进图内，缺图时直接显示方案。','E1778、E1784');
  add('model-poster','M8 产品详情 · 整车','车辆','.o-product>img:first-child',original+'m8-product.webp',
    '约 3:5',[1440,2400],'contain','车型构图','主视觉 1 张，购车权益单独核算。正文宽 ≥ '+layout.limits.detail.width+' 后两图并排，短窗将操作移到右侧，长权益可继续向下读。整车图宽不超过滚动区净高的 60%，保留车头、车轮与倒影。',
    '窄屏纵向阅读，两项 CTA 在图片外单独占位。','E58');
  add('digital-key','手机和穿戴钥匙 · 共享标识','车辆','.key-cover,.key-cover img,[data-journey=key] .j-banner,[data-journey=wear] .j-banner',journey+'key-emblem.jpg',
    '按标识原比例',[512,0],'contain','车系标识','手机与穿戴两种钥匙共用 1 份车系标识，优先使用矢量。原版保留两帧图卡，适配版将开通状态与说明改为文字。矮窗压缩卡片留白，宽窗左卡右说明。',
    '无图时保留开通状态、能力说明与申请入口。大字允许换行、纵向滚动。','E2263、E1486');
  add('handbook','车主手册 · 车型封面','车辆','.hs-manual>img',journey+'manual6.webp',
    '1176∶508',[1440,0],'contain','车型视角','每个车型视角 1 张，M6 和 V8 分别取 E1600、E571。整车按原比例保留，分栏时只延展天空和地面的底色来对齐目录。图片按所在栏宽等比居中，不给双屏、三屏单独供图。上方车型切换与搜索、下方页签由组件绘制。增程与纯电、章节、折叠姿态均不用另出图。',
    '无图保留车型和章节。宽屏左封面右章节，菜单跟随车型按钮，短窗在安全区内滚动。','E1600、E571、E755');
  add('drive-report','试驾报告 · 旅程背景','海报','.report-panel:not(.rp-more) .j-banner',journey+'s9t.webp',
    '按原图',[1440,0],'contain','独立场景','问候、试驾车色与座舱为三个不同构图，各 1 张，优先复用车系图库。时间、门店、试驾统计由组件绘制，不为每个用户或屏幕出图。分栏时问候图下方保留 10 个逻辑单位，避免贴住末行指引。',
    '短窗保留可读大小，允许整段滚动。数据缺失时保持占位，不推算里程。','E1551、E1552、E1553');
  add('drive-feature','试驾报告 · 车型配置','内容','.rp-features button,.rp-features img',journey+'report-feature-0.jpg',
    '1:1',[640,640],'contain','独立卖点','六项分别使用一幅方图，优先复用车型配置图库。窄屏或双栏两列三行，三栏时横跨正文一排六项。截图中的字随图复刻，生产稿将标签独立排版。',
    '小窗口不能按整组六张缩小。未采集落地页，仅展示选中反馈。','E1554');
  add('digest','指南和活动 · 目录图','内容','.cp-story img',journey+'guide-1.jpg',
    '4:3',[960,720],'contain','独立内容','按每篇 1 张计算，双屏与三屏沿用。与横幅构图一致且主体安全时可派生，否则需独立内容图。标题、来源和浏览数独立绘制。当前有 8 张指南缩图和 3 张活动缩图。',
    '只出现文字或局部图时保留已知文字。充电指南第 4 条和本周活动第 4 条未取得完整缩图。','D19-E102、D19-E103、E81');
  add('shelf-order','精选订单 · 商品缩图','卡片','.cp-shipment img',journey+'order-blanket.jpg',
    '1:1',[640,640],'contain','商品视角','复用商品主图，新增 0 张。双屏、三屏只改变同排订单数，不放大缩图填满卡片。当前 7 行有 6 幅不同照片，Mate 80 两条记录在截图中为同一视角。',
    '没有商品图时让名称占剩余空间。数量、金额与状态不入图。','D19-E163、D19-E164、D19-E165');
  add('points','积分 · 活动横幅','横幅','[data-journey=points] img[src*="points.webp"]',journey+'points.webp',
    '约 2.42:1',[1744,720],'contain','积分活动','窄屏放在积分卡与兑换区之间，宽屏与积分摘要同栏，商品另起一栏。短窗先留出积分行的高度，再按 1090∶450 等比限宽。保持图上权益完整。',
    '只有素材完全相同时才和其他活动复用。缺图时以文字入口替代。','E1675');
  add('accessory','好物与积分商品','卡片','[data-journey=moreGoods] .j-parts img,[data-journey=pointsGoods] .j-parts img,.cp-perk img,[data-journey=pointsDetail] .j-banner',journey+'good0.webp',
    '1:1 推荐',[1440,1440],'contain','商品与独立视角','好物及积分商品各 6 件，由两列变三列。E430 复刻图为 525 × 525，名称与价格独立排在图下。E1675 三条精选复用同一张家充桩图，其余两件各一幅。列表与详情为同一商品同一视角时共用 1 张。真实交付去除截图返回键。',
    '缺图保留商品名与价格，不能将不同型号的图片共用。','E2208、E1675、E430、E642');
  add('status-car','充电管理与哨兵示意','车辆','.j-power img,[data-journey=sentry] .j-banner',journey+'power.webp',
    '车型原比例',[1600,0],'contain','车型与示意视角','充电透视按车型各 1 张，哨兵外观独立 1 张。样本为 M8、M6 两张透视与 M6 哨兵，共 3 张。浅深共用透明底，网页按对应轮廓处理样图。电量、时间和开关属于独立控件，矮窗电量挪到车图左侧，操作另起一行。双屏起，左栏稳定显示整车，右栏集中设置。',
    '无车图保留电量与可读状态，不能用另一车型替代。','E1469、E1533、E2272');
  add('prepare','一键备车示意','车辆','[data-journey=prepare] .j-banner',journey+'ready.webp',
    '约 1:1',[1080,1080],'contain','备车示意','浅深共用环形图案，深色样图处理底色和图标对比。展开后和设置并排，主操作仍在底部。原生方案复用车图与矢量图标时，运营新增 0 张。',
    '插图不可用时仍可读立即备车与预约备车状态。','E2281');
  add('paint','选配 · 车漆预览','车辆','.o-preview',original+'cyan.webp',
    '约 7:6',[2100,1800],'contain','车色与独立视角','默认色与另一车漆各有独立样张。双屏、三屏都复用所选色图，车价和色卡在图外。矮单栏按总价上方滚动区的 53% 限高，最小 76，双栏完整容纳整车。使用可换材质的模型时只交付模型与材质。',
    '缺图显示车色名称和色板，不将默认车图着色冒充对应实拍。','E1986、E1993');
  add('rims','选配 · 轮毂','车辆','.o-tiles img',original+'wheel1.webp',
    '1:1',[840,840],'contain','轮毂款式','每种款式 1 张正视图，四款共 4 张。用等大的方框完整显示，展开时先留出两排名称、价格和顶部选项，再按右栏宽度及可用高度定边长。短窗保留两列，把图和名称、价格并排。选中描边由组件绘制。',
    '无图显示尺寸和款式，不能用车身预览代替款式确认。','E1993、E1997');
  add('lesson','车主手册 · 章节图解','内容','[data-journey=manual] button .j-banner,:is([data-journey=intro],[data-journey=manualOTA],[data-journey=trunk],[data-journey=window]) .j-banner',journey+'firstDrive.webp',
    '原比例，封面建议 16:9',[1600,0],'contain','章节或操作示意','首次用车目录与正文复用 1 张，M6 山景和 V8 蓝色中控屏目录图各 1 张。升级 1 张。后备箱按键和储物分 2 张，车窗按键、控制和离车设置分 3 张。共 9 个构图，三端共用，编号与标线不裁。',
    '窄屏保留图文顺序，横向空间充足时图与说明相邻。没有图时显示章节名与正文。','E1600、E571、E570、E1247、E1612、E1616、E1620、E1622、E1623');
  add('loading','章节媒体 · 加载中','系统','.lesson-loading',null,
    '16:9 预留位置',null,'none','加载状态','占位区域由系统组件绘制，保留 16:9 空间。真机截图只记录媒体加载中，未取得播放完成画面。',
    '保留可读的章节文字，不拿其他车型的封面填充。','E573');
  add('landing','认证二手车与考试横幅','横幅',':is([data-journey=used],[data-journey=exam]) .j-banner',journey+'usedHero.webp',
    '约 2.6:1',[1560,600],'contain','业务主题','二手车、考试为两个独立主题，各 1 张。宽屏保持窄横幅比例，查询或考试项目排在右侧，不把横幅拉满三屏。',
    '用标题和独立控件代替横幅，保留查询或考试状态。','E712、E1586');
  add('charge-promo','充电服务 · 家充活动','横幅','[data-journey=charging] .cp-hero',journey+'chargeAd.webp',
    '约 2.14:1',[1540,720],'contain','家充活动','约 2.14∶1 的独立活动横幅随服务入口列缩放。若与首页 16∶9 同主题，先复用无字背景，图文另排。',
    '标语由组件显示。缺横幅时保留家充入口。','E2387');
  add('guide','充电指南与专享出行','横幅','[data-journey=chargeGuide] .j-body>.j-banner,[data-journey=travel] .j-banner',journey+'guideHero.webp',
    '16:9',[1600,900],'contain','服务主题','车桩与专享出行属于不同场景，各 1 张。展开后左图右侧为指南或选项。尊出行短窗的 1000 × 560 图紧跟租包车切换，单栏图在右，双栏图在下，保留 7 座标识。指南截图末端带相邻白卡的圆角，适配时仅遮住该边缘。',
    '没有封面让正文或选项前移。定位、日期与车型保持可读。','E2473、E2196');
  add('parking','站点与降地锁说明','内容',':is([data-journey=parkingSteps],[data-journey=sitePhoto]) .j-banner',journey+'parkingSteps.webp',
    '原图比例',[1800,0],'contain','独立说明','整图等比放在标题栏与底部系统区之间，空余用深底。已采站点图片是充电服务说明图，不能当成停车位现场照片。',
    '没有实景时标明暂无现场照片。正式图文步骤应拆出可读文本并允许滚动。','E617、E620');
  add('topics','话题与热门活动','横幅',':is([data-journey=popular],[data-journey=topic]) .j-body>.j-banner',journey+'topic.webp',
    '原图比例',[1560,0],'contain','话题主题','双屏起左图右文，保留标题、车身和活动标识。短窗扣标题、系统区和报名栏后再等比缩图。话题样张上的返回和分享由网页遮去，交付母图不要包含系统控件。',
    '没有海报时保留话题名、排序及参与入口。','E1757、E81');
  add('deals','双 12 · 奖励海报','海报','[data-journey=offers] .j-body>.j-banner',journey+'deals-prizes.jpg',
    '约 1:1',[1440,0],'contain','独立活动','左侧奖品总览保留文字与权益。双屏、三屏复用相同构图。小窗保留可读宽度，滚动查看下半段，底部报名栏单独留位。',
    '缺说明图时仅展示已核实的商品和活动规则。','E1751');
  add('specials','双 12 · 活动商品','卡片','.cp-specials img',journey+'deals-mirror.jpg',
    '约 6:5',[1200,1000],'contain','商品与视角','两件商品各一图，原图可复用时不追加。价格与直降角标在图片外独立绘制，保留等宽商品卡，不按展开级别出图。',
    '缺图时保留品名和金额，不能借同类商品照片。','E1751');
  add('album','相册与视频封面','内容',':is([data-journey=gallery],[data-journey=film],[data-journey=examVideo]) .j-banner',journey+'film.webp',
    '原比例，视频建议 16:9',[1920,0],'contain','照片或独立视频','同一条视频封面由首帧派生，运营新增 0 张。当前图集为两幅复刻切片，展开后视频、照片分别成栏。短窗先为说明与系统安全区留高，再按可用宽高容纳整帧。播放控件由播放器绘制。',
    '未采到视频文件时只展示封面及说明，不模拟播放。','E2021、E2024、E1589');
  add('empty','空状态插图','入口','.j-empty img',journey+'emptyBox.webp',
    '原比例',[360,0],'contain','空状态语义','报告、订单按不同含义各 1 份插图。同类列表、浅深和窗口共用，深色避免亮色底板。插图不随折叠倍数放大，标题与重试独立。短窗图宽不超过 48，直流空态横排在信用付上方。',
    '优先使用已有矢量图标。没有插图也要保留空状态原因。','E1374、E1443');
  add('marque','车辆管理 · 品牌标志','入口','[data-journey=brands] .j-row img,[data-journey=brands] .j-row',journey+'marque0.webp',
    '1:1',[216,216],'contain','品牌','E1652 五个品牌各 1 份，合计 5 份。优先品牌矢量源，位图按 72 × 72 逻辑单位的三倍准备。沿用同一圆底与标志，横竖、单至三屏和深色共用。标志完整放入，名称与启用状态独立排版。',
    '品牌图不可用时保留名称与启用状态。短窗滚动列表，不将标志改成广场宣传卡。','E1652');
  add('brand','广场 · 品牌卡','入口','.brand-cards button,.brand-cards',d19+'wenjie.webp',
    '3:4',[720,960],'contain','品牌或攻略入口','六个入口各一幅。窄屏三列两行，宽屏六列一行。换宽后按（容器宽 − 总列隙）÷ 列数 × 4/3 重排行高，保留图底品牌名。三端共用。',
    '保证可读的品牌名，缺图显示独立文字入口。','D19-E221');
  add('exclusive','精选 · 车型专属入口','入口','.product-rail button,.product-rail','./assets/device-20261102/exclusive-r7.png',
    '1:1',[720,720],'contain','独立车型','每种车型入口一幅。窄屏保留商品优先顺序，宽屏复用同一批入口与活动并列。',
    '可用同视角整车素材时不必为按钮重做车图。缺图用车系名称。','历史素材，宽屏为适配建议');
  add('quick','发现 · 快捷入口','入口','.quick-action,.quick-rail',original+'quick0.webp',
    '1:1',[360,360],'contain','入口','同一方图服务横滑和三列两行。短横窗保留 48 方图，入口宽度不足时横滑。名称独立放在图下。',
    '图标优先矢量，图缺失时仍保留名称和热区。','D19-E220');
  add('mini','爱车 · 了解新车','入口','.car-more>img:first-child',d19+'new-car.webp',
    '近 1:1',[900,900],'contain','入口','左侧大卡跨两行，右侧两张小卡按同一行间距对齐。双栏内按去掉标题和导航后的高度限制整组宽度，不拉宽方图。',
    '生产素材文字分层，车辆完整置于可视区域。','D19-E623');
  add('strip','爱车 · 充电与邀请','入口','.car-more>img:last-child,.car-more .invite-card',d19+'charge.webp',
    '约 2.3:1',[920,400],'contain','入口','两个不同主题各一张。标题放左上，插画向右，沿用同一个横卡模板。',
    '内容过长改为文字入口，避免把大卡拉宽。','D19-E623');
  add('vehicle','爱车 · 整车场景','车辆','.car-model,.rx-car-hero',d19+'m8-max.webp',
    '约 2.2:1',[2200,1000],'contain','车型、视角与车色组合','每个车型、视角与车色组合用 1 张，浅色与深色共用。显示宽取图框净宽与净高 × 原图宽高比中的较小值，按原比例在两轴居中。仅在天空、地面和侧边过渡背景，车身与车轮保留。双栏时先给状态文字、快捷栏与设置留高，整车等比缩入剩余空间，三栏后设置独占右侧。展开第三屏时按两端的实测尺寸衔接，车身不单独放大，也不换图。短横窗在左侧与续航并排，右侧留给快捷控制。里程、电量、告警、开关单独渲染，状态变化不增加整图。',
    '验收时检查图像四边均在父框内，不能只查 contain。缺资源显示占位与加载提示。车色改变要有对应授权素材或可用的渲染模型。','D19-E1、D19-E340、D19-E621。M8 Ultra 离线样本仅有背景');
  add('benefits','购车权益与配置说明','车辆','.o-details>img,.o-product>img:not(:first-child)',original+'v8-benefits.webp',
    '原比例长图',[1440,0],'free','独立图文','优先把权益与配置拆成可换行文字，配图可减为 0 张。现有带字图在中栏按比例缩放，双屏到三屏只在两个实测列宽间缩放。工具与门店独立排，M7 无独立权益图时合并为两栏。中途回折要能读到原来的段落，停在末尾则保持末尾。',
    '缺权益物料时仅展示已核实内容。改成原生规格表时可少出一张图。','E1900–E1903，切片用于复刻');
  add('variant','选车与年款缩略图','车辆','.hs-trial,.j-car,.j-vehicle,.vehicle-option,.o-series button,.o-editions button',journey+'trial1.webp',
    '2:1',[840,420],'contain','独立车型外观','相同车型、车色与角度复用 1 张透明车图。浅深共用，正式透明图保留反光和轮胎，不套用截屏去白滤镜。维保预约与选车面板复用同车型同角度的透明车图，维保车辆卡在双栏时图宽不超过 308。双栏矮窗改为图文横排，图宽取卡内 43% 与 164 中的较小值。始终完整展示车轮和车头。年款与选中态由组件绘制。车系列表按首图 425 × 263 等宽留槽，其他车型居中等比放入。G9 在 E1908 下沿已缺部分前轮，需替换完整车图。E1973 两版 M8 侧视图同宽，按轮胎落点对齐。E1908 车系小图与年款图在深色预览中按轮廓隐去白底，保留车漆反光。矮窗让图和车型名左右并排。',
    '可复用整车透明母图时新增 0 张，无图显示车型文字。','D19-E18–D19-E20、D19-E872–D19-E874、E1908、E1973、E1409、E1497');
  add('cockpit','空调 · 座舱背景','车辆','.j-cabin,.j-cabin img',journey+'cabin.webp',
    '约 2.57:1',[1800,702],'contain','内饰视角','M6 和 M8 内饰各 1 张。上方留白和温度读数由布局绘制。矮窗将温度和标签同排，保留完整仪表台。双屏起把内饰与温度放在同一栏，更多模式只扩展控制栏。',
    '无图保留温度读数与文字模式，禁止用另一车型的内饰填充。','E1464、E1539、E2258');
  add('seating','座椅 · 前后排热区','车辆','.j-seats,.j-seats .j-banner',journey+'seats.webp',
    'M8 1176:1750，M6 1176:1640',[1176,0],'contain','座位布局','M6 五座和 M8 六座各 1 张俯视图。按显示图宽定位左右座位，第二排分别在图高的 68% 和 64%。浅深共用，深色只渐隐舱外底色。热区和状态单独绘制，不能额外裁边。矮窗保留点击尺寸与纵向滚动。',
    '无底图改用按排和位置分组的功能列表，不更换座位数。','E1466、E1540');
  add('tyres','胎压 · 轮位图','车辆','.j-tires,.j-tires img',journey+'tire.webp',
    '494:1080',[494,1080],'contain','轮位布局','两车浅深共用 1 张透明底四轮示意。以两侧后视镜为安全边界，左右四组读数围绕居中车辆，数值、单位和异常信息使用可读文字。矮窗先扣除系统栏、页签和更新时间，再按 494∶1080 等比缩小车身。压强和温度各一行，保留四组读数。内外屏复用同一轮位逻辑。',
    '无图时按左前、右前、左后、右后列出四组读数。','E1401、E1370');
  add('cooler','冷暖箱 · 设备图','车辆','[data-journey=cooler] .j-banner',journey+'cooler.webp',
    '1176:1294',[1176,1294],'contain','设备视角','相同设备角度共用 1 张。保持完整结构，温度模式与开关单独排版，各端无需按控件状态补图。',
    '无图保留模式、当前温度与状态说明。','E2269');
  add('store','服务 · 门店实景','卡片','.store,.o-details [data-go=stores]',d19+'store.webp',
    '约 2:1',[1800,900],'contain','门店外景','门头与入口完整显示。与充电横幅同排时按原比例放图，通过下方地址和导航区域平衡高度。',
    '焦点越界则退回完整显示。不同门店不可共用一张伪装实景。','D19-E8 服务门店 1074 × 516，购车页 E1900–E1903 门店 1076 × 507');
  add('gallery','商品详情图集','卡片','.replica-gallery,.gallery-frame,.rx-gallery',d19+'mate-x8-open.webp',
    '1:1 画框',[1440,1440],'contain','独立视角','相同视角复用列表主图，新增 0 张。不同视角或独立使用场景才增加原图。大屏图集与购买信息分栏。',
    '完整显示商品，图注与分页点单独排版。切换屏幕保留图序。','D19-E193、D19-E199、D19-E201、D19-E203、D19-E205、D19-E919、D19-E931、D19-E935');
  add('order-car','购车订单 · 车型缩略图','车辆','.cp-auto',journey+'order-s9.jpg',
    '2:1',[720,360],'contain','车色、轮毂及视角','订单列表与详情复用同一车图。图框宽取卡内三分之一，最多 112，三列时先缩小图框，价格与配置单独排版。矮窗详情与配置顶端对齐，防止居中后落入底栏。',
    '缺图保留配置和报价。相同配置复用，车色与轮毂不同不能互相代替。','D19-E784、D19-E788、D19-E794、D19-E795');
  add('product','商品卡与规格图','卡片','.product,.products,.replica-spec-heading,.rx-sheet-product,.cp-item,.cp-offers>div,.j-product',d19+'wallbox.webp',
    '1:1',[1440,1440],'contain','SKU 与独立视角','列表缩略图由高清主图派生。精选子频道四列时扣除标题、底栏和两排价签后反算方图边长。短窗一至两列，左图右价，价格和适配范围由组件排版。',
    '只有确实展示其他视角才增加原图。缺图不借用相似商品。','D19-E192、D19-E198、D19-E909、D19-E918、D19-E926');
  add('event','活动列表封面','卡片','.activity,.j-event,.rx-activity',d19+'activity-z7.webp',
    '4:3',[1200,900],'contain','活动','预留 4∶3 封面框，右侧标题与报名按钮独立布局。小卡可复用无字活动背景。',
    '含字素材改完整显示，活动名称不得重复烘焙。','D19-E221');
  add('event-banner','活动详情 · 头图','横幅','[data-journey=event] .j-banner',journey+'event.webp',
    '约 1.88:1',[1880,1000],'contain','活动主视觉','详情实图 1176 × 625。先复用同一活动母图，把列表的 4∶3 画框与此处宽幅分别检查。短窗按减去标题、安全区和报名按钮后的可用高度等比限宽。短窗双栏时横幅与信息顶端对齐。保留完整主标题，正文与报名入口独立。',
    '主体无法兼顾两种比例时保留完整显示，余量沿用主题底色。列表和详情不重复计同一张母图。','E1750');
  add('purchase-guide','智选购车 · 指南卡','卡片','.o-guides button',original+'guide1.webp',
    '26:11',[1040,440],'contain','独立指南','V8 两篇不同主题各 1 张，图上不放标题。现有图片各 520 × 220。卡片等分一行，图片与卡片同宽，标题另排。展开时沿用这两张图，整组随工具移至第三栏。',
    '仅一个主题时保留原比例，缺图时只显示真实标题。不按折叠姿态增加设计稿。','E1900–E1903 的享界购车指南');
  add('bulletins','官方公告 · 专题和条目','内容','[data-journey=announcements] .o-cover,.o-news>img',original+'1721.webp',
    '4:3',[1440,1080],'contain','专题或独立条目','专题头图一张，每条独立公告一张，可从相应正文的 4∶3 封面派生。展开后图文并排，原图不拉伸。三屏无需加图。',
    '标题、来源、时间等置于图外。无封面时保留文字，不拿其他条目补位。','E1721');
  add('feed','社区图文与封面','内容','.d19-open,.feed-card,.post-gallery,.o-cover:not([data-journey=announcements] .o-cover),.plaza-image,.rx-post,:is([data-journey=profile],[data-journey=favorites],[data-journey=myPosts]) .j-banner', './assets/reference/feed-m8.jpg',
    '原比例',[1440,0],'free','独立内容图片','瀑布流先按素材宽高预留位置，解码后按实际卡高复核行跨度。置顶内容在宽屏横跨两列。列表按原比例复用，详情保留完整图。低窗文章扣除标题与操作栏后，按可用高度容纳 4∶3 封面。封面与标题可以并排，评论仍随正文。个人主页、我的发布复用 D19-E152 同一张 4∶3 街景，去掉截图卡片留白，图宽取正文的 75% 且不超过 372，宽窗不重复追加图片。',
    '极长图先预览，再进入原图。不因列数改变重复出图。','D19-E1046、D19-E152、E1693、E1697');
  add('avatar','头像','内容','.d19-by img,.o-reply>img,.o-author img,.o-thread img,.o-news small img,.profile-top img,.cp-person,.avatar,.rx-avatar','./assets/reference/profile-avatar.jpg',
    '1:1',[240,240],'cover','用户头像','按焦点居中放入圆形容器，列表和个人页共用同一来源。由用户提供，运营新增 0 张。我的首页单栏与双栏头像直径 50，三栏放至 56，车辆与订单复用双色矢量图标。大图避开系统区后四边留 8，最大直径 560，优先取授权高清原图。本演示只有现成低清缩略图。',
    '未设置头像时共用默认头像，不能借用其他用户照片。','个人页样本 D19-E151、E152、E157 / E5、E1721');
  add('diagram','文章 · 导航与充电插图','内容','.o-prose>.o-diagram',journey+'ota-waypoints.jpg',
    '1076:514',[1076,514],'contain','独立示意图','E1745 两幅导航示意各一张，E2477 充电覆盖图一张。保留完整地图，标题、图注和按钮另排。分栏时按右栏实宽放图，净高有限时仅充电覆盖图与查询按钮同排。',
    '单栏时查询移回图片上面。图像不足以支撑当前倍率时需原稿，不能用重复截屏补分辨率。','E1745、E2477');
  add('reader','文章正文与长图','内容','.o-paper .o-copy img,.o-reader:not(:has(.o-bulletins)),.replica-article-body,.rx-article-body,[data-journey=conversation] .j-banner',d19+'storage-setting.webp',
    '原比例',[1440,0],'free','正文图片','图片随阅读列等比缩放。图注与正文保留顺序，长图按需加载。',
    '不要拉伸到整屏宽，不用长图代替可访问正文。','D19-E214 至 E218、E1721、E1745、E2477、DET-01');
  add('map','充电地图与定位','系统','.cp-map,.cp-stage,.cp-tools,.cp-pin,.cp-drawer,.cp-list',null,
    '实时绘制',null,'none','地图','运营配图 0 张。原生地图组件绘制瓦片和标记。网页浅色窄窗展示历史画面。深色各档和浅色宽窗按历史截图分层绘制离线示意，地名、车标和站点不随底图放大。地名遇边界、站点、车辆、工具或抽屉时隐藏，移出遮挡后恢复。停车地图保留整幅视野并避让左下卡片，充电地图按站点列表实宽调整边距。展开后左侧列表按内容收高，窄窗恢复抽屉，缩放与站点联动。',
    '地图不可用时使用站点列表。当前网页不提供真实位置或导航。','E602、E220、E1474，分层示意与标注避让为项目策略');
  add('chrome','导航、图标与表单','系统','.product-menu,.replica-spec,.hs-aito,.hs-store-head,.sku-variants,.product-terms,.hs-alert,.app-header,.bottom-nav,.icon-button,.search-field,.j-row,.j-foot,.j-sheet,.hs-head,.hs-grip,.service-grid,.charging-actions,.settings-item,.control-rail,.rx-form,.o-ctas,.o-ctas button,.o-base,.o-docked,.o-tools,.o-tools button,.o-query,.o-caption,.o-footer',null,
    '矢量和实时控件',null,'none','控件','优先系统图标与文字，独有符号交付一份矢量源。阴影、玻璃、选中态和深浅色不出截图。',
    '材质不可用或对比不足时回退实体色。操作结果始终由状态与文字表达。','三端组件建议');
  add('other','其他内容图片','内容','img',null,'原比例',null,'free','独立内容',
    '按当前内容图原比例展示，复用已有母图。未归类图片需设计确认。',
    '不得将通用估计作为已签收的出图规格。','待逐图归类');

  const round = n => Math.round(n * 10)/10;
  const sizeText = rule => {
    if (!rule.pixels) return '无需固定像素稿';
    const [w,h] = rule.pixels;
    return h ? w + ' × ' + h + ' px' : '按原比例 · 建议宽 ' + w + ' px';
  };
  // All coordinates below are in the ORIGINAL source. position corresponds to
  // CSS object-position (aligned point in source and destination), not a crop origin.
  function project(width, height, slotWidth, slotHeight, fit, position = [.5,.5]) {
    if (![width,height,slotWidth,slotHeight].every(n => Number.isFinite(n) && n > 0)) return null;
    const limit = (n, max) => Math.max(0, Math.min(n,max));
    const rw = slotWidth/width, rh = slotHeight/height;
    const stretched = fit === 'fill' && Math.abs(rw/rh-1) > .02;
    const scale = fit === 'cover' ? Math.max(rw,rh) : fit === 'none' ? 1 :
      fit === 'scale-down' ? Math.min(1,rw,rh) : Math.min(rw,rh);
    const dw = fit === 'fill' ? slotWidth : width*scale;
    const dh = fit === 'fill' ? slotHeight : height*scale;
    const w = width*Math.min(1,slotWidth/dw), h = height*Math.min(1,slotHeight/dh);
    const x = Math.max(0,width-w)*limit(position[0],1);
    const y = Math.max(0,height-h)*limit(position[1],1);
    return {
      slot:[round(slotWidth), round(slotHeight)], source:[width,height],
      draw:[round(dw),round(dh)], fit, stretched,
      sourceRect:[x,y,w,h].map(round),
      croppedPercent:round(100*(1-w*h/(width*height))),
      density:round(Math.min(width/dw,height/dh)),
    };
  }
  // Intersection of the source rectangles is the exact shared safe region
  // under the specified aspect ratios and alignment. No fixed percentage.
  function shared(projections) {
    const frames = projections.filter(Boolean);
    if (!frames.length || frames.some(f=>f.source[0]!==frames[0].source[0] || f.source[1]!==frames[0].source[1])) return null;
    const rects = frames.map(x => x.sourceRect);
    const left = Math.max(...rects.map(x => x[0])), top = Math.max(...rects.map(x => x[1]));
    const right = Math.min(...rects.map(x => x[0]+x[2])), bottom = Math.min(...rects.map(x => x[1]+x[3]));
    const w = Math.max(0,right-left), h = Math.max(0,bottom-top);
    return {rect:[left,top,w,h].map(round), percent: round(w*h/frames[0].source[0]/frames[0].source[1]*100)};
  }
  const matchers = art.filter(a=>a.id!=='art.other');
  const forElement = el => {
    // Prefer a matched cell to the enclosing sheet. E.g. a year thumbnail
    // inside a sheet is a vehicle asset; the sheet's own chrome has no artwork.
    const direct = matchers.find(a=>el.matches(a.selector));
    if (direct) return direct;
    const parent = el.closest(matchers.map(a=>a.selector).join(','));
    if (parent) return matchers.find(a=>parent.matches(a.selector));
    return el.matches('img') ? art.at(-1) : null;
  };
  // Source clipping (e.g. cover) and the part visible inside the current
  // scrollport answer different questions. Compute the latter in painted CSS
  // coordinates so zoom cancels. Ignore overlaid text, shadows and masks.
  // clientWidth/Height round early, which made a 189.5 vp frame appear as
  // 189 in the guide. Read resolved CSS pixels, prior to the stage transform.
  // Bitmap fitting uses the content box. The inspector outlines the border box.
  function imageBox(img,css) {
    const left=parseFloat(css.paddingLeft)+parseFloat(css.borderLeftWidth);
    const top=parseFloat(css.paddingTop)+parseFloat(css.borderTopWidth);
    const dx=left+parseFloat(css.paddingRight)+parseFloat(css.borderRightWidth);
    const dy=top+parseFloat(css.paddingBottom)+parseFloat(css.borderBottomWidth);
    const border=css.boxSizing==='border-box';
    const size=(axis,extra,offset)=>css[axis].endsWith('px')?
      parseFloat(css[axis])-(border?extra:0):offset-extra;
    const w=size('width',dx,img.offsetWidth),h=size('height',dy,img.offsetHeight);
    return {left,top,w,h,width:w+dx,height:h+dy};
  }
  function visibleArea(img,box,position,measurement){
    const frame=img.closest('#frame');
    if (!frame || !img.offsetWidth || !img.offsetHeight) return null;
    const r=img.getBoundingClientRect(),sx=r.width/box.width,sy=r.height/box.height;
    const [sw,sh]=measurement.slot,[dw,dh]=measurement.draw;
    const width=Math.min(dw,sw)*sx,height=Math.min(dh,sh)*sy;
    if(!width || !height)return null;
    const x=r.left+sx*(box.left+Math.max(0,sw-dw)*position[0]);
    const y=r.top+sy*(box.top+Math.max(0,sh-dh)*position[1]);
    let left=x,top=y,right=x+width,bottom=y+height;
    const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
    for(let parent=img.parentElement;parent;parent=parent.parentElement) {
      const style=getComputedStyle(parent);
      if (parent===frame || style.overflowX!=='visible' || style.overflowY!=='visible'){
        const z=parent.getBoundingClientRect();
        if(parent===frame || style.overflowX!=='visible') {
          left=Math.max(left,z.left);right=Math.min(right,z.right);
        }
        if(parent===frame || style.overflowY!=='visible') {
          top=Math.max(top,z.top);bottom=Math.min(bottom,z.bottom);
        }
      }
      if(parent===frame)break;
    }
    const viewportArea=Math.max(0,right-left)*Math.max(0,bottom-top);
    const route=img.closest('.journey,.replica-route');
    // A destination owns its action area. The main pages have navigation
    // instead. Only intersect a visible bar on the same navigation level.
    // Use the enclosing rectangle conservatively, even for translucent tabs.
    const tabs=!route && !img.closest('.rx-route,.rx-sheet-layer') && img.closest('.main-page') &&
      frame.querySelector('#screen > .bottom-nav');
    const bar=tabs || route?.querySelector(':scope > :is(.j-foot,.o-docked,.o-cost,.o-buy,.o-footer,.replica-product-actions)');
    let under=0, occlusion;
    if(bar && viewportArea && !bar.contains(img) && bar.offsetHeight) {
      const css=getComputedStyle(bar);
      if (css.visibility==='visible' && Number(css.opacity)>0) {
        const f=bar.getBoundingClientRect();
        const w=overlap(left,right,f.left,f.right), h=overlap(top,bottom,f.top,f.bottom);
        under=w*h;
        // [left, top, width, height] in % of the image's outer rectangle.
        // Both the zoomed web inspector and the contact sheet can reuse it.
        if(under>0)occlusion=[(Math.max(left,f.left)-r.left)/r.width,
          (Math.max(top,f.top)-r.top)/r.height,w/r.width,h/r.height].map(v=>round(100*v));
      }
    }
    const percent=value=>round(Math.max(0, Math.min(100,100*value/(width*height))));
    return {inScrollport:percent(viewportArea),underAction:tabs?0:percent(under),
      underNavigation:tabs?percent(under):0,exposed:percent(viewportArea-under),occlusion};
  }
  function measureImage(img) {
    const css = getComputedStyle(img);
    const pos = css.objectPosition.split(' ').map(t => t.endsWith('%') ? parseFloat(t)/100 : .5);
    const box=imageBox(img,css);
    const projected=project(img.naturalWidth,img.naturalHeight,box.w,box.h,css.objectFit,pos);
    if(projected){
      projected.viewport=visibleArea(img,box,pos,projected);
      projected.borderBox=[round(box.width),round(box.height)];
    }
    if (projected && img.matches('.o-series img[src$="/type5.webp"]') &&
        img.naturalWidth===425 && img.naturalHeight===215) {
      projected.sourceLimit='E1908 原图下沿已截到 G9 前轮，须换完整车图';
    }
    // Masked screenshot fragments are a property of the demo asset, never
    // an instruction to recrop production artwork or a viewport deduction.
    const mask=[css.maskImage,css.webkitMaskImage].find(v=>v && v!=='none');
    if (projected && (mask || css.getPropertyValue('--sample-treatment') || (css.clipPath && css.clipPath!=='none'))) {
      const sample=img.getAttribute('src')?.split('?')[0].split('/').at(-1);
      const note={
        'ultra.webp':'弱化蓝色样车的白色摄影棚底，保留参考车漆。正式透明图不需要滤镜',
        'maxcard.webp':'弱化红色样车的白色摄影棚底，保留参考车漆。正式透明图不需要滤镜',
        'm6card.webp':'弱化黑色样车的白色摄影棚底，保留参考车漆。正式透明图不需要滤镜',
        'sentry.webp':'仅弱化哨兵模式车图的浅色底。不可据此判断车控已执行',
        'tire.webp':'按原图轮廓去掉浅色底，左右后视镜与四组轮位读数单独核对',
        'power.webp':'按 M8 充电示意的轮廓隐藏底色，电量文字独立保留',
        'power6.webp':'按 M6 充电示意的轮廓隐藏底色，不推算离线电量',
        'seats.webp':'M8 座舱边缘渐隐，第三排热区使用原图坐标',
        'seats6.webp':'M6 座舱边缘渐隐，五座布局使用原图坐标',
        'ready.webp':'备车示意转为深色底，图中文字须由正式组件单独呈现',
        'emptyBox.webp':'空状态图与深色底融合，提示和重试独立呈现',
        'campaign-hero.png':'截图底部 6.17% 含下节残字，单独屏蔽',
        'manual6.webp':'仅将上方天空、下方地面渐隐到封面底色，车型按钮和页签为网页控件',
        'manual-v8.jpg':'上方墙面、下方地面与封面底色衔接，保留完整车身，版本菜单独立定位',
        'ads.webp':'遮去截图上角的旧控件',
        'pointPhone.webp':'遮去截图上角的旧控件',
        'topic.webp':'遮去旧返回、分享和底部白卡边缘',
        'guideHero.webp':'遮去底部白卡边缘',
        'event.webp':'隐去左上角旧返回箭头，保留可操作的返回键',
        '1744.webp':'渐变衔接原有遮挡区，隐去旧分页线',
        '2476.webp':'隐去右侧旧分享图标残片',
        'blue.webp':'选配样张上侧和两侧与展厅底色渐变衔接，保留车身、轮胎和底部指示',
        'cyan.webp':'选配样张上侧和两侧与展厅底色渐变衔接，保留车身、轮胎和底部指示',
        'storage-cover.webp':'弱化旧返回和分享图标',
        'shop-gun10-cable.webp':'隐去右上角旧菜单',
        'shop-music-detail.webp':'隐去右上角旧菜单',
        'shop-gun10-detail.webp':'弱化截图上缘残留背景',
      }[sample] || (img.closest('.o-series,.o-editions') ? '沿原图轮廓弱化外部白底，车身与玻璃保留高光。正式透明车图不使用此遮罩' :
        img.closest('.cc-page,.trial-art') ? '上下边缘渐隐，与背景衔接' :
        img.closest('.report-panel') ? '上缘渐隐，与报告背景衔接' :
        img.closest('.car-ready[data-scenery=horizon] .car-model') ? '边缘渐隐衔接车景，净露出按矩形计' : null);
      if (note) projected.sampleMask={note:'仅样图 · '+note,clipPath:css.clipPath||'none',
        maskImage:mask && !mask.includes('url(') ? mask : 'none'};
    }
    return projected;
  }
  function imageFor(el,rule) {
    if (!el || !rule?.count) return null;
    const target = el.closest(rule.selector) || el;
    return el.matches('img') ? el :
      target.matches('.banner-carousel') ? target.querySelectorAll('img')[+target.dataset.slide || 0] : target.querySelector('img');
  }
  function describe(el) {
    const rule = forElement(el);
    if (!rule) return null;
    const img = imageFor(el,rule);
    return {id:rule.id,title:rule.title,count:rule.count,advice:rule.advice,ratio:rule.ratio,
      spec:sizeText(rule),strategy:rule.strategy,fallback:rule.fallback,second:rule.second,
      measurement:img && img.offsetWidth ? measureImage(img) : null};
  }
  function current() {
    const scope = [...document.querySelectorAll('#screen :is(.rx-sheet-layer,.rx-route,.replica-route,.replica-spec-overlay):not([hidden],.j-leaving)')]
      .filter(el => el.offsetWidth && !el.closest('[hidden],[inert]')).at(-1) ||
      document.querySelector('#screen .main-page:not([hidden]) .tab-panel:not([inert])') ||
      document.querySelector('#screen .main-page:not([hidden])');
    const list = new Map();
    if (!scope) return list;
    for (const el of scope.querySelectorAll('img,.lesson-loading,.cp-map,.j-foot,.service-grid,.hs-head,.replica-spec,.product-menu,.o-query,.o-ctas,.o-tools')) {
      if (!el.offsetWidth || el.closest('[hidden],[inert]') || getComputedStyle(el).visibility === 'hidden') continue;
      const rule = forElement(el);
      if (!rule) continue;
      const img = el.matches('img');
      // Only repository artwork can be exported. Never serialize form data,
      // user photos, object URLs, identifiers or external query parameters.
      const src = img ? el.getAttribute('src')?.match(/^(?:\.\/)?((?:assets\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|svg)|research\/20261102\/assets\/campaign-hero\.png))(?:\?|$)/i)?.[1] : null;
      if (!list.has(rule.id)) list.set(rule.id, []);
      const item={asset:rule.count ? src || null : null,measurement:rule.count && img ? measureImage(el) : null};
      // Used only by the inspector, never serialized, cloned or included in the report.
      Object.defineProperty(item,'element',{value:el});
      list.get(rule.id).push(item);
    }
    return list;
  }
  // Source-space fit check. A single object-position must satisfy all frame
  // inequalities on each axis. Derived bytes/densities are separate from the number of compositions.
  function plan(frames, subject = null, multiplier = 2) {
    if (!frames.length || !Number.isFinite(multiplier) || multiplier <= 0) return null;
    const safe = shared(frames);
    if (!safe || frames.some(f=>!f || f.stretched)) return null;
    const src = frames[0].source;
    const minPixels = src.map((_,axis)=>Math.ceil(multiplier * Math.max(...frames.map(f=>f.draw[axis]))));
    const result={multiplier,minPixels,needsLargerSource:minPixels.some((v,i)=>v>src[i]+1),subject:null};
    if (!subject) return result;
    if (!Array.isArray(subject) || subject.length !== 4 || subject.some(v=>!Number.isFinite(v) || v<0) ||
        [0,1].some(i=>subject[i+2]<=0 || subject[i]+subject[i+2]>src[i]+.01)) return null;
    const ranges=[0,1].map(i=>{
      let min=0,max=1;
      for (const f of frames) {
        const span=f.sourceRect[i+2], spanLoss=src[i]-span;
        if (spanLoss<=.001) continue;
        min=Math.max(min,(subject[i]+subject[i+2]-span)/spanLoss);
        max=Math.min(max,subject[i]/spanLoss);
      }
      return [Math.ceil(min*100-1e-6),Math.floor(max*100+1e-6)];
    });
    const fits=[0,1].every(i=>safe.rect[i]<=subject[i]+.1 &&
      safe.rect[i]+safe.rect[i+2]+.1>=subject[i]+subject[i+2]);
    const alignment = ranges.some(([lo,hi])=>lo>hi) ? null :
      ranges.map(([lo,hi])=>Math.max(lo,Math.min(hi,50)));
    return {...result,subject:subject.map(round),fits,alignment,solution:fits ? 'keep' : alignment ? 'align' : 'contain'};
  }
  // Try to keep the same crop per placement on all platforms before allowing
  // letterboxing. Never introduce a second composition just for another OS.
  function reuse(frames,subject,multiplier=2,position=[.5,.5]) {
    if (!frames.length || !subject || !shared(frames)) return null;
    const placements = [];
    for (const id of new Set(frames.map(frame=>frame.component))) {
      const items=frames.filter(f=>f.component===id);
      const candidate=plan(items,subject,multiplier);
      if (!candidate) return null;
      let align=position;
      let fit=items[0].fit;
      if (candidate.solution==='align') align=candidate.alignment.map(n=>n/100);
      else if (candidate.solution==='contain') {fit='contain';align=[.5,.5];}
      const check=()=>items.map(f=>project(...f.source,...f.slot,fit,align));
      // Replay the recommendation to catch integer alignment/rounding at a boundary.
      if (!plan(check(),subject,multiplier)?.fits) {fit='contain';align=[.5,.5];}
      const final=check();
      placements.push({id,fit,align,
        decision:fit!==items[0].fit?'contain':candidate.solution,
        slots:items.length,sourceArea:shared(final),minPixels:plan(final,subject,multiplier).minPixels,
        risks:items.filter(f=>!plan([f],subject,multiplier)?.fits).length});
    }
    return {masters:1,extraPerPlatform:0,placements,
      minPixels:[0,1].map(i=>Math.max(...placements.map(p=>p.minPixels[i])))};
  }
  // Component counts answer "how many per placement". A source reused
  // across two components counts only once in the page's file inventory.
  function fileBudget(here) {
    const distinct=new Set();
    let references=0;
    for(const group of here.values())for(const item of group){
      if(!item.asset)continue;
      references++;
      distinct.add(item.asset);
    }
    return {references,uniqueFiles:distinct.size};
  }
  function budgetText({references,uniqueFiles}) {
    return '本页 '+references+' 处图片引用，跨组件去重 '+uniqueFiles+' 份。按当前文件路径统计，复刻切片、不同视角和用户内容另核，不能直接当作新设计的构图数。';
  }
  function inventory(here) {
    return [...here].map(([id,items])=>{
      const rule=art.find(a=>a.id===id);
      const names=new Set(items.map(i=>i.asset).filter(Boolean));
      return {id,unit:rule.unit,count:rule.count,slots:items.length,uniqueFiles:names.size,extraPerPlatform:0};
    });
  }
  // Two cards can use the very same asset at different sizes on a single page.
  // Resolve by domain/page/state, rule, repository asset and its occurrence in the DOM.
  function sceneKey(record,product) {
    // Layout exercises (records, stations and form) have no ledger scene.
    const {domain,pageId,stateId}=record || {};
    if (pageId==='product' && product && /^[a-z0-9-]+$/.test(product))return 'select/product/'+product;
    if(!pageId || !stateId || !domain)return null;
    return [domain,pageId===domain?'':pageId,stateId==='default'?'':stateId].filter(Boolean).join('/');
  }
  function currentScene() {
    if (typeof window==='undefined')return null;
    const record=window.HimaBench?.snapshot()?.record;
    const product=document.querySelector('#screen .replica-route[data-item]:not([hidden])')?.dataset.item;
    return sceneKey(record,product);
  }
  function placementKey(id,asset,number) {return [id,asset,number].join('#');}
  function framesFor(sizes,scene,id,asset,number=1) {
    const ref=sizes?.bindings?.[scene]?.[placementKey(id,asset,number)];
    const matrix=sizes?.matrices?.[ref];
    if (!matrix) return null;
    const samples={};
    matrix.forEach((slot,i)=>{
      const key=sizes.cases[i].preset;
      if (!key || !slot || !slot[0] || slot[2]===0) return;
      samples[key]={slot:slot.slice(0,2)};
      if(slot.length>2)samples[key].webkit=slot.slice(2);
    });
    return {scene,asset,number,ref,matrix,samples};
  }
  function handoff() {
    const here=current(),scene=currentScene();
    const sizes=typeof window !== 'undefined' ? window.HimaArtSizes : null;
    for(const [id,items] of here) {
      const counts=new Map();
      for(const item of items) {
        if(!item.asset)continue;
        const n=(counts.get(item.asset)||0)+1;
        counts.set(item.asset,n);
        item.occurrence=n;
        item.matrixIndex=sizes?.bindings?.[scene]?.[placementKey(id,item.asset,n)] ?? null;
      }
    }
    return {
      scene,
      basis:'HIMA 项目建议。按独立主题和构图计算，CDN 缩略图、资源倍率和系统版本不重复计数。',
      scale:'样张来自真机图局部或旧样本。槽位用当前端逻辑单位，图框裁切按图片自身像素计算。窗口净露出以图框内绘制部分为分母，扣除滚动容器以外及与一级页签或详情操作栏相交的矩形。半透明页签也按外接矩形保守估算。sourceLimit 标明原始截屏缺边。sampleMask 记录复刻样图的遮罩，不计入几何裁切或净露出。圆角、其他浮层、系统栏和文字另验。',
      windows:sizes,
      inventory:inventory(here),
      fileBudget:fileBudget(here),
      active:[...here].map(([id,items])=>({id,items})),
      catalog:art.map(({selector,sample,...rule})=>({...rule,spec:sizeText(rule)})),
    };
  }
  function summary(r) {
    if (!r) return '图像解码后测量';
    const view=r.viewport;
    const coverage=view ? ' · 当前窗口内 '+view.exposed+'%'+
      (view.underNavigation||view.underAction ? '（滚动区内 '+view.inScrollport+'%，与'+
        (view.underNavigation?'页签':'操作栏')+'相交 '+(view.underNavigation||view.underAction)+'%）':
        view.inScrollport<99?'（含滚动范围限制）':''):'';
    return (r.borderBox && r.borderBox.join()!==r.slot.join()?'图像净框 ':'')+
      r.slot.join(' × ') + ' · ' + r.fit + ' · ' +
      (r.stretched ? '比例失真，需整改' : r.croppedPercent ? '裁去 ' + r.croppedPercent + '%' : '图框未裁切') +
      ' · ' + r.density + '×' + coverage + (r.sourceLimit ? ' · '+r.sourceLimit : '') + (r.sampleMask ? ' · '+r.sampleMask.note : '');
  }
  function markdown(report) {
    if (!report) return [];
    return [
      '## 组件配图 · ' + report.catalog.length + ' 类',
      report.basis,report.scale,
      '### 配图预算',
      budgetText(report.fileBudget || fileBudget(new Map(report.active.map(a=>[a.id,a.items])))),
      ...(report.inventory||[]).map(r=>'- '+r.id+'　'+(r.count?r.uniqueFiles+' 份图片 / '+r.slots+' 处引用，每个'+r.unit+' '+r.count+' 张':'组件绘制')+'，三端共用，额外机型稿 0 张'),
      '### 当前页实测'+(report.scene?' · '+report.scene:''),
      ...report.active.flatMap(({id,items})=>items.map((m,i)=>'- ' + id + ' / ' + (i+1) + '　' +
        (m.asset ? m.asset+'（第 '+m.occurrence+' 处，'+(m.matrixIndex==null?'无同位置跨窗样本':'跨窗表 '+m.matrixIndex)+'）　' : '') + (m.measurement ? m.measurement.source.join(' × ') + ' px → ' + summary(m.measurement) : '非位图或尚未测量'))),
      ...(report.windows ? [
        '### 同页同态跨窗实测',
        '使用相同页面、状态、组件、图片与引用序号。下列尺寸为内容框，两个引擎不同时按 Chromium / WebKit 顺序列出。未收录的位置只保留当前页实测。',
        ...report.active.flatMap(({id,items})=>items.flatMap(item=>{
          const record=framesFor(report.windows,report.scene,id,item.asset,item.occurrence);
          if(!record)return [];
          return ['#### 表 '+record.ref+' · '+id+' · '+item.asset+' / '+item.occurrence,
            Object.entries(record.samples).map(([key,m])=>key+' '+m.slot.join('×')+
              (m.webkit?' / '+m.webkit.join('×'):'')+' '+report.windows.viewports[key].unit).join('　')];
        })),
        '### 跨端实测图片框 · 代表位置',
        report.windows.method,
        ...Object.entries(report.windows.viewports).map(([id,v])=>'- '+id+'　'+v.label+'　'+v.width+' × '+v.height+' '+v.unit),
        ...Object.entries(report.windows.rules).flatMap(([id,r])=>[
          '#### '+id+' · '+r.scene+'　'+r.asset,
          Object.entries(report.windows.viewports).map(([k,v])=>{
            const sample=r.samples[k];
            return k+' '+(sample? sample.slot.join(' × ')+v.unit+(sample.webkit?'（WebKit '+sample.webkit.join(' × ')+v.unit+'）':''):'未展示');
          }).join(' / '),
        ]),
      ]:[]),
      '### 素材交付建议',
      ...report.catalog.flatMap(rule=>[
        '#### ' + rule.id + ' · ' + rule.title + '　' + rule.advice,
        rule.ratio + ' · ' + rule.spec + '。' + rule.strategy,
        '核对 ' + rule.evidence + '。' + rule.fallback + (rule.second || ''),
        ...Object.entries(rule.api).map(([os,label])=>'- ' + os + '　' + (rule.sources[os] ? '['+label+']('+rule.sources[os]+')' : label)),
      ]),
    ];
  }
  const model = {art,project,shared,plan,reuse,inventory,fileBudget,budgetText,describe,summary,sizeText,measureImage,forElement,imageFor,sceneKey,currentScene,placementKey,framesFor,current,handoff,markdown,sources,api};
  if (typeof module !== 'undefined') module.exports = model;
  else window.HimaArt = model;
})();
