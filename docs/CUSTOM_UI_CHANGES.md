# 本地 UI 定制修改说明

日期：2026-12-03。基线：`04dfcbb7128982d78b63a2ecb15f6d20c7305f44`。

本次同步 87 个已有工作区变更文件（61 个修改、26 个新增），另新增本说明文件。说明按最终文件内容整理，包含 AI 辅助修改。

## 主要变化

- 控制台布局、侧栏菜单、底部账户菜单、表格分页、卡片间距与主题统一。
- 登录、注册、找回密码和公共页面外观调整，并补充七种语言。
- 模型广场、模型详情、搜索筛选、倍率展示及计费说明调整。
- 首页场景演示、真实报价、厂商展示和响应式模型卡片/表格。
- 新增无限画布入口及对应 iframe 页面。

## 验证记录与范围

此前首页版本完成过类型检查、lint、构建及桌面/手机浏览器检查；后续按用户要求直接修改，未逐次运行测试。本次仅汇总和同步，未重新运行测试或构建，因此不将此前结果视为本次提交的完整验证。

列入的文件均在 web/，未包含数据库、密钥、环境配置、node_modules、构建产物或本地运行环境。站点运行时配置与数据库中的模型价格并不随源码提交。

## 逐文件说明

| 状态 | 文件 | 修改内容 |
| --- | --- | --- |
| 修改 | [web/bun.lock](../web/bun.lock) | 锁定新增的 Lato 与 Geist Mono 字体依赖版本。 |
| 修改 | [web/package.json](../web/package.json) | 增加模型广场和首页使用的字体依赖。 |
| 修改 | [web/src/components/config-drawer.tsx](../web/src/components/config-drawer.tsx) | 精简外观设置面板，保留主题切换，移除与定制布局冲突的外观选项。 |
| 修改 | [web/src/components/data-table/layout/card-grid.tsx](../web/src/components/data-table/layout/card-grid.tsx) | 统一卡片网格间距。 |
| 修改 | [web/src/components/data-table/layout/data-table-page.tsx](../web/src/components/data-table/layout/data-table-page.tsx) | 调整表格容器、滚动区域与分页，分页和表格连接展示。 |
| 修改 | [web/src/components/data-table/toolbar/__tests__/mobile-filter.test.tsx](../web/src/components/data-table/toolbar/__tests__/mobile-filter.test.tsx) | 更新移动筛选工具栏的布局回归用例。 |
| 修改 | [web/src/components/data-table/toolbar/toolbar.tsx](../web/src/components/data-table/toolbar/toolbar.tsx) | 调整表格工具栏和移动筛选区域布局。 |
| 修改 | [web/src/components/layout/components/app-header.tsx](../web/src/components/layout/components/app-header.tsx) | 重排控制台顶部品牌、导航、折叠按钮与操作入口。 |
| 修改 | [web/src/components/layout/components/app-sidebar.tsx](../web/src/components/layout/components/app-sidebar.tsx) | 定制侧栏分组、移动端品牌区域及底部账户入口。 |
| 修改 | [web/src/components/layout/components/authenticated-layout.tsx](../web/src/components/layout/components/authenticated-layout.tsx) | 接入工作区样式，设置侧栏展开宽度 16rem、折叠宽度 4.5rem。 |
| 修改 | [web/src/components/layout/components/header.tsx](../web/src/components/layout/components/header.tsx) | 调整公共控制台页头的布局与间距。 |
| 修改 | [web/src/components/layout/components/nav-group.tsx](../web/src/components/layout/components/nav-group.tsx) | 调整侧栏分组、折叠菜单与交互样式。 |
| 修改 | [web/src/components/layout/components/public-header.tsx](../web/src/components/layout/components/public-header.tsx) | 支持公共页面关闭滚动收缩；首页收缩导航外观标记；统一指定页面 LOGO 和文字尺寸。 |
| 修改 | [web/src/components/layout/components/section-page-layout.tsx](../web/src/components/layout/components/section-page-layout.tsx) | 统一功能页 25px 间距、页面滚动和分页容器。 |
| 修改 | [web/src/components/layout/components/system-brand.tsx](../web/src/components/layout/components/system-brand.tsx) | 调整品牌链接与悬停样式，配合工作区品牌区域。 |
| 修改 | [web/src/components/page-transition.tsx](../web/src/components/page-transition.tsx) | 增加 SuspenseFadeIn，使异步内容加载完成后再执行入场动画，修复空白显示。 |
| 修改 | [web/src/components/profile-dropdown.tsx](../web/src/components/profile-dropdown.tsx) | 支持侧栏底部账户菜单、折叠状态及导航回调。 |
| 修改 | [web/src/components/ui/sidebar.tsx](../web/src/components/ui/sidebar.tsx) | 调整侧栏响应式、展开与折叠行为，修复缩放布局。 |
| 修改 | [web/src/features/about/index.tsx](../web/src/features/about/index.tsx) | 统一关于页背景、导航和内容容器。 |
| 修改 | [web/src/features/auth/auth-layout.tsx](../web/src/features/auth/auth-layout.tsx) | 重构登录注册找回密码的共用外观，增加语言、主题及页面间导航。 |
| 修改 | [web/src/features/auth/forgot-password/components/forgot-password-form.tsx](../web/src/features/auth/forgot-password/components/forgot-password-form.tsx) | 邮箱字段标签接入翻译。 |
| 修改 | [web/src/features/auth/forgot-password/index.tsx](../web/src/features/auth/forgot-password/index.tsx) | 适配找回密码页共用外观与导航。 |
| 修改 | [web/src/features/auth/sign-in/index.tsx](../web/src/features/auth/sign-in/index.tsx) | 适配登录页外观、导航和界面语言保持逻辑。 |
| 修改 | [web/src/features/auth/sign-up/index.tsx](../web/src/features/auth/sign-up/index.tsx) | 适配注册页共用外观与导航。 |
| 修改 | [web/src/features/dashboard/components/flow/flow-charts.tsx](../web/src/features/dashboard/components/flow/flow-charts.tsx) | 调整流量图表区域间距。 |
| 修改 | [web/src/features/dashboard/components/overview/__tests__/setup-guide.test.tsx](../web/src/features/dashboard/components/overview/__tests__/setup-guide.test.tsx) | 更新概览引导区的回归用例。 |
| 修改 | [web/src/features/dashboard/components/overview/overview-dashboard.tsx](../web/src/features/dashboard/components/overview/overview-dashboard.tsx) | 调整概览卡片布局与间距。 |
| 修改 | [web/src/features/dashboard/components/users/user-charts.tsx](../web/src/features/dashboard/components/users/user-charts.tsx) | 调整用户图表区域间距。 |
| 修改 | [web/src/features/dashboard/index.tsx](../web/src/features/dashboard/index.tsx) | 使用 SuspenseFadeIn 处理异步图表，调整看板布局与间距。 |
| 修改 | [web/src/features/home/index.tsx](../web/src/features/home/index.tsx) | 接入定制首页，保留已有自定义首页入口及 Footer。 |
| 修改 | [web/src/features/playground/components/input/playground-input.tsx](../web/src/features/playground/components/input/playground-input.tsx) | 调整游乐场输入区外观。 |
| 修改 | [web/src/features/pricing/__tests__/model-cards.test.tsx](../web/src/features/pricing/__tests__/model-cards.test.tsx) | 更新模型卡片展示、价格与分组相关回归用例。 |
| 修改 | [web/src/features/pricing/__tests__/pricing-controls.test.tsx](../web/src/features/pricing/__tests__/pricing-controls.test.tsx) | 补充模型广场筛选、价格显示及倍率开关相关用例。 |
| 修改 | [web/src/features/pricing/components/model-card-grid.tsx](../web/src/features/pricing/components/model-card-grid.tsx) | 增加倍率展示透传和自定义网格样式入口，供首页复用模型卡片。 |
| 修改 | [web/src/features/pricing/components/model-card.tsx](../web/src/features/pricing/components/model-card.tsx) | 增加模型广场卡片样式标记，支持切换倍率展示。 |
| 修改 | [web/src/features/pricing/components/model-details-api.tsx](../web/src/features/pricing/components/model-details-api.tsx) | 调整模型详情 API 区域容器与边框。 |
| 修改 | [web/src/features/pricing/components/model-details.tsx](../web/src/features/pricing/components/model-details.tsx) | 调整模型详情页布局、内容边框与响应式外观。 |
| 修改 | [web/src/features/pricing/components/pricing-columns.tsx](../web/src/features/pricing/components/pricing-columns.tsx) | 表格价格列支持倍率模式，切换对应标题与缓存列显示。 |
| 修改 | [web/src/features/pricing/components/pricing-sidebar.tsx](../web/src/features/pricing/components/pricing-sidebar.tsx) | 重构模型广场侧栏筛选、厂商顺序、双列按钮和窄屏展示。 |
| 修改 | [web/src/features/pricing/components/pricing-table.tsx](../web/src/features/pricing/components/pricing-table.tsx) | 传递倍率显示选项。 |
| 修改 | [web/src/features/pricing/components/pricing-toolbar.tsx](../web/src/features/pricing/components/pricing-toolbar.tsx) | 重排搜索、排序、筛选、显示方式及倍率切换控件。 |
| 修改 | [web/src/features/pricing/components/search-bar.tsx](../web/src/features/pricing/components/search-bar.tsx) | 调整模型搜索框样式。 |
| 修改 | [web/src/features/pricing/index.tsx](../web/src/features/pricing/index.tsx) | 重构模型广场布局，加入顶部简介和计费说明，接入倍率开关。 |
| 修改 | [web/src/features/pricing/lib/filters.ts](../web/src/features/pricing/lib/filters.ts) | 搜索去除首尾空格，并支持按端点类型匹配。 |
| 修改 | [web/src/features/profile/index.tsx](../web/src/features/profile/index.tsx) | 统一个人资料页间距。 |
| 修改 | [web/src/features/rankings/components/rankings-hero.tsx](../web/src/features/rankings/components/rankings-hero.tsx) | 移除排行榜顶部标题与说明区。 |
| 修改 | [web/src/features/rankings/index.tsx](../web/src/features/rankings/index.tsx) | 统一排行榜背景、固定导航和内容布局。 |
| 修改 | [web/src/features/security/index.tsx](../web/src/features/security/index.tsx) | 调整安全与访问页布局、内容和间距。 |
| 修改 | [web/src/features/usage-logs/audit/components/audit-log-viewer.tsx](../web/src/features/usage-logs/audit/components/audit-log-viewer.tsx) | 去掉与统一页面布局重复的局部间距。 |
| 修改 | [web/src/features/wallet/index.tsx](../web/src/features/wallet/index.tsx) | 统一钱包页面布局和间距。 |
| 修改 | [web/src/hooks/use-sidebar-data.ts](../web/src/hooks/use-sidebar-data.ts) | 新增接入与调用分组；重排 API 密钥、日志与安全入口；更名在线工作区、账户与资金，增加无限画布。 |
| 修改 | [web/src/i18n/locales/en.json](../web/src/i18n/locales/en.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（en）。 |
| 修改 | [web/src/i18n/locales/fr.json](../web/src/i18n/locales/fr.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（fr）。 |
| 修改 | [web/src/i18n/locales/ja.json](../web/src/i18n/locales/ja.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（ja）。 |
| 修改 | [web/src/i18n/locales/ru.json](../web/src/i18n/locales/ru.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（ru）。 |
| 修改 | [web/src/i18n/locales/vi.json](../web/src/i18n/locales/vi.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（vi）。 |
| 修改 | [web/src/i18n/locales/zh-TW.json](../web/src/i18n/locales/zh-TW.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（zh-TW）。 |
| 修改 | [web/src/i18n/locales/zh.json](../web/src/i18n/locales/zh.json) | 补充菜单、认证、首页、模型广场及计费说明的界面翻译（zh）。 |
| 修改 | [web/src/routeTree.gen.ts](../web/src/routeTree.gen.ts) | 更新生成的路由树，注册无限画布页面。 |
| 修改 | [web/src/routes/__root.tsx](../web/src/routes/__root.tsx) | 首页隐藏开发调试浮层，保留其他路由开发工具。 |
| 修改 | [web/src/styles/index.css](../web/src/styles/index.css) | 引入工作区、认证页和模型广场定制样式。 |
| 新增 | [web/public/home-scenes/bg-code.webp](../web/public/home-scenes/bg-code.webp) | 首页编程场景背景素材。 |
| 新增 | [web/public/home-scenes/bg-image.webp](../web/public/home-scenes/bg-image.webp) | 首页生图场景背景素材。 |
| 新增 | [web/public/home-scenes/bg-video.mp4](../web/public/home-scenes/bg-video.mp4) | 首页视频场景和动态背景使用的本地视频。 |
| 新增 | [web/public/home-scenes/bg-video.webp](../web/public/home-scenes/bg-video.webp) | 首页视频封面及自动播放不可用时的静态背景。 |
| 新增 | [web/public/home-scenes/image-1.webp](../web/public/home-scenes/image-1.webp) | 首页生图四宫格本地演示素材。 |
| 新增 | [web/public/home-scenes/image-2.webp](../web/public/home-scenes/image-2.webp) | 首页生图四宫格本地演示素材。 |
| 新增 | [web/public/home-scenes/image-3.webp](../web/public/home-scenes/image-3.webp) | 首页生图四宫格本地演示素材。 |
| 新增 | [web/public/home-scenes/image-4.webp](../web/public/home-scenes/image-4.webp) | 首页生图四宫格本地演示素材。 |
| 新增 | [web/src/components/__tests__/page-transition.test.tsx](../web/src/components/__tests__/page-transition.test.tsx) | 新增异步加载与页面入场动画回归用例。 |
| 新增 | [web/src/components/data-table/layout/__tests__/pagination-layout.test.tsx](../web/src/components/data-table/layout/__tests__/pagination-layout.test.tsx) | 新增分页与表格布局回归用例。 |
| 新增 | [web/src/components/layout/__tests__/navigation.test.tsx](../web/src/components/layout/__tests__/navigation.test.tsx) | 新增定制导航行为回归用例。 |
| 新增 | [web/src/components/layout/__tests__/workspace-layout.test.tsx](../web/src/components/layout/__tests__/workspace-layout.test.tsx) | 新增工作区布局回归用例。 |
| 新增 | [web/src/components/layout/__tests__/workspace-spacing.browser.js](../web/src/components/layout/__tests__/workspace-spacing.browser.js) | 新增可在浏览器控制台执行的工作区间距检查脚本。 |
| 新增 | [web/src/features/auth/__tests__/auth-layout.test.tsx](../web/src/features/auth/__tests__/auth-layout.test.tsx) | 新增认证页面外观和导航相关回归用例。 |
| 新增 | [web/src/features/home/components/gateway-backdrop.tsx](../web/src/features/home/components/gateway-backdrop.tsx) | 新增场景背景、ASCII 动画、动态视频及可见性/减少动画处理。 |
| 新增 | [web/src/features/home/components/gateway-home.tsx](../web/src/features/home/components/gateway-home.tsx) | 新增首页主内容；真实模型价格、5 秒场景轮播、导航收缩时隐藏报价；厂商过滤排序；五家厂商每家最多 3 个，模型按整排取 12/8/4 个，宽屏卡片与窄屏表格。 |
| 新增 | [web/src/features/home/components/gateway-quickstart-preview.tsx](../web/src/features/home/components/gateway-quickstart-preview.tsx) | 新增模型、密钥、客户端和接入配置的演示卡片。 |
| 新增 | [web/src/features/home/components/gateway-scene.tsx](../web/src/features/home/components/gateway-scene.tsx) | 新增编程、生图、视频场景，切换按钮区域悬停时暂停轮播。 |
| 新增 | [web/src/features/home/gateway-home.css](../web/src/features/home/gateway-home.css) | 首页排版与响应式、透明模型卡片、窄屏表格、区块分隔线、厂商自动换行、动态背景和导航外观。 |
| 新增 | [web/src/features/playground/components/input/__tests__/composer.test.tsx](../web/src/features/playground/components/input/__tests__/composer.test.tsx) | 新增游乐场输入区回归用例。 |
| 新增 | [web/src/features/pricing/__tests__/catalog-search.test.ts](../web/src/features/pricing/__tests__/catalog-search.test.ts) | 新增模型搜索端点匹配和空白处理用例。 |
| 新增 | [web/src/features/pricing/components/model-pricing-ratios.tsx](../web/src/features/pricing/components/model-pricing-ratios.tsx) | 新增模型计费倍率展示组件。 |
| 新增 | [web/src/routes/_authenticated/canvas.tsx](../web/src/routes/_authenticated/canvas.tsx) | 新增无限画布路由，在功能区 iframe 嵌入 img.faxiaoli.com。 |
| 新增 | [web/src/styles/auth-shell.css](../web/src/styles/auth-shell.css) | 新增认证页卡片、导航、背景、多语言和响应式样式。 |
| 新增 | [web/src/styles/pricing-catalog.css](../web/src/styles/pricing-catalog.css) | 新增模型广场、筛选、详情、计费说明及相关公共页面的明暗主题样式。 |
| 新增 | [web/src/styles/workspace-shell.css](../web/src/styles/workspace-shell.css) | 新增控制台格子背景、不透明卡片、表格分页、25px 间距、侧栏与账户区域样式。 |
| 新增 | [docs/CUSTOM_UI_CHANGES.md](CUSTOM_UI_CHANGES.md) | 本次同步的功能概览、验证范围与逐文件修改说明。 |
