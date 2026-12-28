# TAMAKO · 好奇心万事屋

当前站点使用中文 TAMAKO 第四版。Hugo 在构建时将原图转换成 WebP，按顺序组合样式和脚本。短片通过独立文件按需加载。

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

人物和对话是示例。提问、投稿、草稿、收藏和本地身份保存在各自浏览器中。不同域名、端口和设备不会同步。导出邀请页默认只带问题文字，勾选媒体后会嵌入对应文件。请通过 HTTP 本地预览或 HTTPS 访问，直接双击 HTML 可能受浏览器文件访问限制。

本地迁移备份在仓库根目录的 `output/blog_before_tamako/`，不进入网站或 Git。原项目说明中的博客栏目和模板说明属于迁移前版本。
