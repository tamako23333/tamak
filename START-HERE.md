# TAMAKO 接手说明

这份项目以 2026 年 12 月 30 日的本地工作区为准。新会话直接打开这个文件所在的根目录。先读本文，再按需要读 [产品决策](PRODUCT.md) 和对应模块。无需重新加载长对话和历史截图。

## 当前版本

默认首页为作品板。聊天板聊兴趣，创作台围绕一个真实需求或有趣的尝试持续共创，作品板接住独立作品和社区共创。三个板都能直接进入。头像进入「我的」，灵感夹、行囊和账号在这里。旧 /community 链接兼容跳转，原本的长文编辑器、个人主页、提问工具已经在同一入口按需加载。/local 只为旧浏览器存档保留。

这是一份有 Git 历史的独立工作副本，远端为 tamako23333/tamak。创建时基于 4375d93，包含多轮迭代。不要用 git checkout 或 reset 覆盖工作树。发布记录请核对 GitHub master 和 Cloudflare Pages 的生产部署。旧目录仅留作备份。不要将这里的功能等同于线上状态。

## 启动预览

在项目根目录打开 PowerShell。依赖 Hugo、Node.js 和 npm。本机验证时使用 Hugo 0.161.1 与 Wrangler 4.172.1。运行下列命令之一。

~~~powershell
.\preview.ps1
.\preview.ps1 -BuildOnly
.\preview.ps1 -Port 19218 -LocalInvite
~~~

第一条在 http://127.0.0.1:19217/ 开启本地站点。若站点已在运行，修改代码后可在第二个终端运行第二条重新构建，再刷新。脚本使用本地 D1，绝不连接生产库。Wrangler 首次运行可能需要下载。也可以把环境变量 TAMAKO_WRANGLER 设为本机 wrangler.cmd 的完整路径。

第三条生成仅本机有效的普通成员邀请码，注册时在 /#register 选填。仍需配置隔离的测试邮箱服务和密码密钥。不要把凭据发到对话或仓库。

新目录没有导入历史登录凭据或真实用户数据库。没有预填展示作品。唯一保留的真实需求是手机桌面快捷下单早餐，见 /#p17。不要把测试贴、设计稿示例或 AI 虚构内容当作真实社区动态。

## 最短代码地图

| 要改什么 | 从哪里开始 |
| --- | --- |
| 根入口、旧链接、按需加载 | consturct/code/layouts/home.html 和 home.community.html |
| 三板导航、作品列表、楼层、情报、行囊 | consturct/code/assets/town/app.js、board.css |
| 频道、轻发帖、表情 | assets/town/clubs.js、emoji.js |
| 创作台、我的、灵感夹、早餐原帖 | assets/town/desk.js、field-notes.js |
| 发起创作（在社区包内，沿用三板页头与样式） | assets/town/ask.js |
| 读取云端、账号与授权 | assets/town/network.js、shared.css |
| 项目 ZIP 与私人观点整理 | assets/town/intel-export.js、reflection.js |
| 长篇编辑、作品展示、公开主页 | assets/js/studio.js、network.js、router.js、cloud.js、portable.js 与 assets/styles（town-theme.css 统一到三板配色） |
| API 和数据库 | consturct/code/static/_worker.js、scripts/tamako/schema.sql |

表中 assets 相对 consturct/code。目录名 consturct 是历史拼写。两个前端脚本包共享 Worker 和登录态，跨包会重新载入文档。编辑器继续使用旧 IndexedDB，所以用户草稿不需要转换。聊天板临时草稿仅存在内存，刷新或离开到跨包页面会清空。

## 本轮验收

用隔离的本机测试库和浏览器完成独立发布、收藏、从参与过的早餐原帖发布共创作品、作品回到原帖、草稿续写、旧链接跳转和打开行囊。检查了 320 至 1366 像素的主界面。新目录已实际启动并检查首页、两板、原帖、我的和注册。查看 [当前截图](design-history/current)。旧 test_town.py 依赖更早的注册页与选择器，不代表本轮验证。

## 上线前

1. 阅读 [内测维护说明](scripts/tamako/README.md)。邮箱和密码为主登录方式，验证码用于注册、首次绑定、首次设密或重置。生产 D1 已增加 member_passwords。部署时保留 TAMAKO_PASSWORD_SECRET、RESEND_API_KEY 与 TAMAKO_MAIL_FROM，不要重新生成密码密钥或记录凭据。旧账号从「忘记密码 / 首次设置」设密，未绑定邮箱的用户应在已有会话内完成绑定后再退出。昵称修改间隔 30 天，部署前须应用最新 schema.sql。
2. 继续使用免费额度。原来的 50 人普通成员限制仍在。没有绑定 R2 时，云端只支持图片，视频可保留在草稿。不擅自开付费套餐。
3. 每次更新依照 AGENTS.md 的发布流程同步本地、GitHub master 和 Cloudflare Pages 生产项目 tamak（tamak.xyz）。从同一提交在全新空目录构建，仅部署 Hugo 产物，保留 TAMAKO_DB 以及原实验站绑定。不要上传整个工作区和本地数据库。
4. 上线回归优先检查登录、普通用户权限、投稿和撤回、共创来源、公开情报与私人导出隔离。生产上不插入测试内容。

## 资料索引

- [对话决策摘要](PRODUCT.md) 记录愿景、取舍和未定问题，非逐字聊天记录。
- [历史产品背景](TAMAKO-CONTEXT.md)、[商业思考](TAMAKO-BUSINESS.md)、[数据迁移](TAMAKO-portability.md)、[独立发布](TAMAKO-publishing.md)。
- [早期设计决策](design-history/docs/decisions.md)、[历次原型](design-history/prototypes)、[视觉资产](design-history/brand)、[AI 投稿示例](design-history/ai)、[动画素材](design-history/animation)、[历史截屏](design-history/screens)。部分旧原型依赖旧资源，仅作参考。design-history 随本次 Git 快照归档，不参与网页构建。新增资料默认忽略，需审核后再归档。
- 当前品牌源文件在 consturct/code/static/tamako/。旧版设计与近期用户决定冲突时，以近期决定为准。
