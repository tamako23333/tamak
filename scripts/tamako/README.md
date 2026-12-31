# TAMAKO 内测维护

线上项目为 Cloudflare Pages 的 tamak，生产分支为 master。社区使用独立的 TAMAKO_DB，库名 tamako-community。原实验站保留 tamak-coil-eff 和云端的 WRITE_KEY，密钥不要写入仓库。高级模式 Worker 在 consturct/code/static/_worker.js，路由只包含 /api/*。

## 发布

从项目根目录执行。先核对 Cloudflare 当前的生产配置，若绑定或环境变量有改动，同步到这里的 wrangler.toml。公开发布前按项目约定确认。只发布构建目录，不要打包工作区、邀请文件和本地数据。

```powershell
hugo -s consturct/code --minify
npx wrangler pages deploy consturct/code/public --project-name tamak --branch master
```

上面的直接上传命令沿用现有绑定。这里的 wrangler.toml 是生产配置模板，路径以项目根目录为基准。如需更新绑定，请核对后把模板放在一个独立发布目录的根部，并将 Hugo 站点构建到该目录下的 consturct/code/public，再在发布目录执行 npx wrangler pages deploy --project-name tamak --branch master。确保目标准确，不上传任何私有资料。

首次建库和升级时执行 schema.sql。账号用邮箱和密码登录；注册必须验证邮箱，可选填邀请码。已绑定邮箱的老用户可在「忘记密码 / 首次设置」设置密码。重置密码会退出所有设备。未绑定的账号须从已有会话进入「设置 → 邮箱、密码与分享权限」完成绑定后再退出。上线前确认这类账号的迁移安排。旧库 members.login 仅作为兼容占位列，不再用于认证。

先创建 member_passwords 表，并为每个环境单独生成至少 32 个随机字节作为 Pages Secret TAMAKO_PASSWORD_SECRET。不要随部署重新生成或与 Resend 密钥共用；丢失或轮换后须通过邮件重设密码。浏览器用 Web Crypto PBKDF2-SHA256（600000 次，按规范化邮箱区分）派生凭据，服务端用独立密钥做 HMAC-SHA256，数据库只保存验证值。派生凭据等同密码，仅通过 HTTPS 传输，不记录请求体。回归测试：node scripts/tamako/test_registration.mjs（Node 24，内存 SQLite 和模拟发信）。

### 邮箱服务

在部署新 Worker 前，先给对应 D1 执行幂等 schema.sql，创建 member_emails 和 mail_codes。无需迁移既有账号。请先在 Resend 验证发信域名，创建只允许该域名发送的 API key。在 Cloudflare Pages 项目 tamak 的生产环境中设置密钥 RESEND_API_KEY，以及变量 TAMAKO_MAIL_FROM（例如验证 mail.tamak.xyz 后可用 TAMAKO <hello@mail.tamak.xyz>）。密钥不得写入仓库、构建产物或日志。开发环境使用隔离的测试凭据。未配置时不可注册。

验证码按注册、重设密码和绑定分开，绑定还校验当前账号。每次验证码有效期 10 分钟，最多尝试 5 次，同一用途 60 秒后可重发。每个邮箱每小时最多申请 5 次，每 IP 每小时最多 12 次，全站每日最多申请 90 次。

名片和邮箱独立授权。账号设置中仅可对已关注的作者逐个授权。用户取消关注时同时撤销邮箱授权。打包时按当前有效授权重新读取，邮箱默认不导出，不能写入公开主页、站点或项目 ZIP。

## 数据和容量

- 内测上限为 1 位管理员和 50 位成员，每人至多 40 篇可见发布和 240 条可见回应。当前首页一次加载内容和回应，扩容前要做分页。静态示例不写入 D1。
- 没有 TAMAKO_MEDIA 时，D1 存压缩图片，每张最多 480000 字节、每人 6 MB、全站 100 MB。视频和录音可保存在本地问题草稿。图片、内容和读取次数都占用 Cloudflare 额度，请在控制台查看用量。没有设置付费升级或账单上限。
- 可选 R2 需账户所有者在控制台启用，确认费用后再建私有桶并在生产配置中添加 TAMAKO_MEDIA。Worker 会自动识别绑定。此前的 D1 图片仍可读取。R2 应用内限制为每人 150 MB 和全站 7 GB，不包含请求次数。客户端限制上传短片在 60 秒内，服务端限制 30 MB。
- 数据可携带功能在 assets/js/portable.js。本人主页可下载 ZIP，site 是可独立托管的静态网页和已发布版本的媒体，private 是含原始结构化内容、协作出处、公开讨论、个人收藏、关注和授权名片的私有记录。只发布 site。草稿、撤回和下架的记录不包含在个人导出中。撤回是取消公开展示，非立即清除数据库。没有自动迁移订阅、接管外部数据库或自动分账。
- 新版本发布后检查生产域名首页、/api/community/state、/api/records 未认证返回 401、/trip/、/experiment/rac.html 和旧博客链接跳转。回退可通过 Pages 的历史生产部署，回退前先保护 D1 数据，旧站不会使用社区数据库。

## 街区云端版

- 首页与 /community 共用 TAMAKO_DB 和 HttpOnly 登录会话。昵称保存成功后 30 天内不能再次修改。profile_images 每位成员最多各保留一份压缩后的头像与壁纸，不使用 R2。
- /local 是旧体验版入口，仅访问同源浏览器内的旧版数据。新账号不会自动接收本地草稿。在线回复草稿按会员 ID 和帖子 ID 存放在浏览器。
- /api/community/town 在原 state 上附加按回复聚合的表情和楼主收录标记。town-action 处理引用、回复、表情、关注、情报和结案。回复 target 以 town:类型:父回复ID 表示引用。示例楼号固定，真实回复按数据库 ID 关联。作品与问题复用 save，图片复用 upload。无新表，现有数据库不要重建。昵称、反应和帖子按加载时获取，刷新查看他人最新操作，无后台常驻轮询。
- 构建步骤与原流程一致。若要扩大注册，先改造全量读取、分页、滥用防护和监控。不要自动启用 R2 或收费套餐。
- 在隔离的本地 Pages 及空白 D1 上执行 schema.sql 后，运行 python scripts/tamako/test_town.py http://127.0.0.1:端口。依赖 Playwright 和 Edge。脚本创建两个本机会员，勿对生产环境运行。

## 发言与上下文导出

旅人行囊可选「发言与上下文」。登录后经 /api/community/reflection 读取本人仍公开的回复，附原帖标题、最多 1200 字摘要及直接父回复的有限摘录。样例帖的上下文来自页面示例。隐藏内容和停用账号的发言不作为上下文提供。旧版引用没有父楼 ID 时留空。归档生成 reflection.json 和 我的发言与上下文.md，可供本地模型整理观点。默认关闭，不会自动调用模型或公开引用。第三方内容的权利仍归原作者，导出文件应私密保存。
