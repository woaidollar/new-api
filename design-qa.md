# 模型广场 · 第一版详情弹窗验收

[第一版设计图](/Users/luomin/.codex/generated_images/01a28274-b231-79c3-b766-ef4b5a1b3b76/exec-811fa5b0-18bd-4866-831d-698f2cd28fa0.png) · [本地页面](http://127.0.0.1:13002/pricing)

## 桌面比对

浏览器视口 1440 × 900，像素比 1，中文浅色模式，打开 claude-sonnet-5 的「价格与说明」，端点收起。参考图 1810 × 869 中的窗口约为 1706 × 768，按实测 1000 CSS 像素宽等比折算约高 450 像素。[实测弹窗](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-wide.jpg) 约高 441 像素，截图含四周各 4 像素余量。以窗口边界对齐比较，参考图未提供设备像素比。

- 头部保留橙色图标、模型 ID、复制和关闭按钮。供应商、动态计费及实际模型说明在同一行。说明沿用后台原文，长度与设计图略有不同。
- 三个标签页以下划线标记选中项。已切换性能、快速开始并返回价格页，确认关闭按钮可用。性能页未提供实测指标。
- 两个分组和灰色基础价格共用一组表头。倍率分别为 1.65×、0.6×、1×，输入价分别为 ¥3.3、¥1.2、¥2。5 分钟和 1 小时缓存写入价格分列展示，保留完整的「缓存写入」列名。
- 底部展示五项能力，可展开查看六个端点。对照[深色模式](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-dark.jpg)，分隔线、选中态和基础价均可辨认。

## 窄屏和特殊档位

- [390 × 844](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-mobile.jpg) 下说明换行，端点移至下一行。表格可视区约 313 像素，内部宽约 636 像素。[向右滑至末列](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-scroll.jpg) 后能看到完整的 1 小时写入价格，窗口边框保持完整。
- [320 × 568](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-small.jpg) 初测标题换行，调整标题与按钮间距后，样例标题保持单行，窗口高度从约 593 降至 531 像素。
- [分时计费](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-time.jpg) 初测时区被省略。允许条件换行后，工作日、两个时段以及 Asia/Shanghai 均可见。
- [长上下文](/Users/luomin/Documents/Codex/2026-12-17/https-github-com-wei-shaw-sub2api-3/outputs/details-context.jpg) 初测第二档缺少明确范围。补全互补条件后，两档分别标注 ≤ 272K 和 > 272K，缓存写入时长按模型显示为 30 分钟和 12 小时。

## 验证范围

以上结论针对本地浏览器的视觉和交互验收。类型、格式、静态检查与 git diff --check 通过。定价套件 221 项通过，26 项失败，与对照版本的 220 项通过、26 项失败对比，失败用例相同。既有问题涉及排序、筛选和旧卡片行为，新增的价格对照与端点展开用例通过。

final result: passed
