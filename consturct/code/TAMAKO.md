# TAMAKO · 好奇心万事屋

当前站点使用基于第四版的 TAMAKO 社区内测版。见[产品背景](../../TAMAKO-CONTEXT.md)和[商业思考](../../TAMAKO-BUSINESS.md)。Hugo 在构建时将原图转换成 WebP，按顺序组合样式和脚本。短片通过独立文件按需加载。

在 my_website 根目录执行以下命令即可预览。

    hugo server -s consturct/code --bind 127.0.0.1 --port 1313 --disableFastRender --renderToMemory

构建时执行 `hugo -s consturct/code --minify`。发布目录仍为 `consturct/code/public/`。不要把备份放回 public。

## 内容入口

- `content/_index.md` 和 `hugo.toml` 设置首页标题、域名与摘要。`layouts/home.html` 是应用入口。
- `assets/js/questions.js` 保存示例问题、参与记录与状态。`assets/js/fieldart.js` 关联媒体。`assets/js/show.js` 设置首屏推荐、问题卡片和时间点互动。
- `assets/js/stories.js` 设置人物、兴趣和作品章节。`assets/js/cases.js` 设置作品与社区约定。`assets/photos/` 存放原图，`static/tamako/` 存放短片和标识。
- `assets/js/ask.js`、`pencil.js` 负责提问，`studio.js` 和 `assets/templates/submission.md` 用于作品编辑、AI 稿件导入。
- `static/_redirects` 对旧中英文博客路径做临时跳转。本机预览用 hugo.toml 中的规则。博客迁移完成后，可在这两处更新跳转目标。`layouts/404.html` 提供兜底页面。
- 独立的 `/trip/`、`/experiment/` 和 `_worker.js` 保留原路径。原来的 `/api/records` 仅服务实验工具。

## 数据范围

页面内置人物和讨论是示例。仅运行 Hugo 时使用本机预览。连接 Pages Worker 和 TAMAKO_DB 后，社区账号、已发布的问题与作品、回应、关注和收藏存入 D1，登录后可跨设备访问。草稿留在当前浏览器。个人导出包的 site 目录适合独立发布，private 目录只供本人保存。详见[社区维护说明](../../scripts/tamako/README.md)。

本地迁移备份在仓库根目录的 `output/blog_before_tamako/`，不进入网站或 Git。原项目说明中的博客栏目和模板说明属于迁移前版本。
