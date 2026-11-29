# 栖河里试玩内容

这里保存本轮中文版的两场虚构推演、八种物资、家庭约定、独立书架和参考资料。两份 Gemini 中英文素材库提供了高层失压、储物占用、通信和邻里互助等选题。试玩文字、书籍、数值设定和插图均为本轮重新制作。

| 文件 | 用途 |
| --- | --- |
| [pack.ts](pack.ts) | 实现 v0.2 ContentPack 的试玩数据、默认家庭与起始物资 |
| [catalog.ts](catalog.ts) | 参考资料和书架的独立目录，按稳定 ID 查找 |
| [中文界面词条](../../frontend/src/locales/zh-CN.ts) | 按键、系统、结果、事件与场景叙事文本 |
| [Apartment.tsx](../../frontend/src/Apartment.tsx) | 原创 Canvas 公寓剖面图，使用游戏内家庭楼层与房间几何绘制 |

## 参考资料

| 分类 | 作者与来源 | 文章与对应情景 |
| --- | --- | --- |
| 作者观点 | BDN · Future Sonder · 2026-07-25 | [When Is It Worth Personally Preparing for AI Disasters?](https://futuresonder.substack.com/p/when-is-it-worth-personally-preparing) · 两个情景 |
| 作者观点 | jefftk · LessWrong · 2026-09-03 | [Personal Effort to Reduce Biorisk](https://www.lesswrong.com/posts/ksdewBFC5vtCDM4tx/personal-effort-to-reduce-biorisk) · 两个情景 |
| 官方应急资料 | 加拿大政府 · Canada.ca | [Power outages – Get prepared](https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/hazards-emergencies/power-outages/how-prepare.html) · 街区停电 |
| 官方应急资料 | 加拿大政府 · Canada.ca | [Emergency kits](https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/emergency-kits.html) · 两个情景 |
| 游戏虚构设定 | Warning Shots 制作组 | 栖河里的住户、场景时间线、点数与判定，详见 [模型说明](../../engine/README.md) |

原文链接和书目信息于 2026-11-29 核对。官方页面用于对照民用物资类别。模型采用仓库已标示为示例的资源单位与本轮平衡参数。游戏不提供当地实价或现实风险概率。

## 扩展与署名

新增参考文献时填写稳定 ID、分类、显示标题、作者、发布日期、出版方、链接与对应情景 ID。新增书架条目时填写稳定 ID 和媒介 `paper`、`ebook` 或 `web`。每种语言在 `contents` 里给出语言标记、标题、作者、简介，以及获准使用的分段正文或 HTTPS 原文链接。阅读器通过文本节点呈现文章，网页链接在新窗口打开。

纸书《楼梯间的留言簿》署名沈禾，电子书《末班播音室》署名林舟，均为本轮原创的虚构居民作品，两者可离线阅读。插图、书封和界面图形由代码绘制，字体取自设备。外部文章和指南仅链接原始站点。离线 HTML 包含 React、React DOM 和 Scheduler 的 MIT 许可与版权声明。
