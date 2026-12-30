# 创作资产索引

## 回看四次尝试

| 阶段 | 入口 | 观察 |
| --- | --- | --- |
| 初稿 | [首版 HTML](../prototypes/first-edition.html) | 万事屋的视觉、互动和最初的入口 |
| 第二版 | [独立页面](../prototypes/second-edition.html) | 内容卡片和探索路径 |
| 创作室 | [完整包](../prototypes/TAMAKO-studio.zip) · [单页](../prototypes/TAMAKO.html) | 作者主页、长作品、AI 整理投稿和本地创作 |
| 好奇现场 | [完整包](../prototypes/TAMAKO-v4.zip) · [单页](../prototypes/TAMAKO-v4.html) | 多媒体提问、时间点回应、邀请朋友和验证 |
| 线上内测 | [网页](https://tamak.xyz) · [源码](../website/) · [数据库](../backend/) | 跨设备账号、真实回应、导出与独立主页 |

两个原型 ZIP 都含 source 目录及所需的上层文件。完整解压后，在解压目录执行 python source/edition.py 可以重建该版 TAMAKO.html。早期 [草图脚本](../prototypes/sketches/) 保留当时的实验片段，部分依赖当时的工作目录。邀请页模板和示例可在 [prototypes](../prototypes/) 中找到。

## 品牌和图像

- [第一代](../brand/TAMAKO-logo.zip) 包含概念图、生成提示词、深色变体和初版图标。[当前版本](../brand/TAMAKO-egg-logo.zip) 包含矢量字标、鸡蛋图标和透明 PNG。
- [摄影风格原图](../website/assets/photos/) · [绘图说明](../ai/art-prompts.txt) · [原型制作短片的脚本](../animation/) · [上线短片](../website/static/tamako/)。动画脚本使用 Python、Playwright 及本地 Edge，运行会在旁边生成画面与短片。
- [历次界面与尺寸](../screens/process/) · [线上电脑端](../screens/TAMAKO-live-1390.png) · [线上手机端](../screens/TAMAKO-live-390.png)。早期截图中的模拟账号和本地状态只用于设计验证。
- 示例作品、外部项目和旅行资料的作者及素材出处见站内标注、[案例](../website/assets/js/cases.js)及[旅行页出处](../website/static/trip/credits.json)。

## 问题与创作工具

[示例问题](../website/assets/js/questions.js) · [媒体表达](../website/assets/js/ask.js) · [手绘圈画](../website/assets/js/pencil.js) · [创作室](../website/assets/js/studio.js) · [投稿说明](../website/assets/templates/submission.md) · [跨站导出](../website/assets/js/portable.js)

[AI 本地投稿工具](../ai/) 配合解压后的离线版使用。把 AI.md、submit.py、example.json 和同名媒体放在 TAMAKO.html 旁边。在线版可在创作室点击「AI 投稿」预览整理的稿件。示例稿件中的场景和反馈用于演示。

[完整校验清单](../SHA256SUMS) 列出每份文件相对本目录的路径与 SHA-256。另附的 release-hashes.json 保存本次部署构建输出的逐文件摘要，供重新构建时比对。
