# TAMAKO · 好奇心万事屋

[访问社区](https://tamak.xyz) · [创作理念](docs/ideas.md) · [对话与设计演变](docs/decisions.md) · [运行与接手](docs/run.md) · [资产目录](docs/assets.md)

![TAMAKO 字标](brand/TAMAKO-egg-preview.png)

你手里已经有十个顶级程序员，还有五十位不同专业的博士做顾问。明天早上，你会请他们做什么？

TAMAKO 从这个问题开始。有人想知道猫半夜到底在哪儿落地，好把家里唯一一块隔音垫铺对地方。有人正好想试试把声音画成路线。两个人可以在同一个问题下，一起验证猜想。

![TAMAKO 首页](screens/TAMAKO-live-1390.png)

## 从这里开始

- 想看看实际体验，可以下载 [第四版离线包](prototypes/TAMAKO-v4.zip)，解压后用浏览器打开 TAMAKO.html。内置人物和讨论是演示内容。
- 想改网站，从 [Hugo 首页模板](website/layouts/home.html) 开始。前端在 [assets/js](website/assets/js)，社区和实验接口共用 [Pages Worker](website/static/_worker.js)。[数据库结构](backend/schema.sql) 可用于建立空社区。
- 想复用视觉素材，可以下载 [鸡蛋字标与图标](brand/TAMAKO-egg-logo.zip)，或翻看 [历次界面](screens/) 和 [配图提示词](ai/art-prompts.txt)。
- 想了解怎样搬家，查看 [个人导出实现](website/assets/js/portable.js)。静态主页与个人私有记录分目录保存。

本目录是 tamak.xyz 邀请内测版的可重建归档。构建命令以此目录为起点。仓库外层保留原网站的历史文件。
