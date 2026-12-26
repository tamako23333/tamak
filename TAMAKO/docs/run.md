# 从空目录运行 TAMAKO

解压完整归档后，进入包含 website 和 backend 的 TAMAKO 目录。线上构建使用 Hugo Extended 0.161.1。开发工具包括 Wrangler 4.172.1、Node.js 与 Python 3.12。

## 构建与本地内测

```powershell
hugo -s website --minify
Copy-Item wrangler.local.toml wrangler.toml
npx wrangler@4.172.1 d1 execute tamako-local --config wrangler.local.toml --local --file backend/schema.sql --yes
npx wrangler@4.172.1 pages dev website/public --port 8798 --ip 127.0.0.1
```

Pages dev 使用当前目录的 wrangler.toml。所有本地数据库命令都在同一目录运行。用浏览器访问 http://127.0.0.1:8798/ 并打开 /api/community/state，空数据库会显示 people 和 posts 为空。内置示例由前端提供。只做静态排版时可用 hugo server -s website --renderToMemory。

## 第一个本地账号

在当前目录执行以下命令。Python 工具会在系统临时目录写入仅包含邀请码摘要的 SQL，终端显示自己刚生成的一次性邀请。只用自己的测试库执行。

```powershell
python backend/local_owner.py
npx wrangler@4.172.1 d1 execute tamako-local --config wrangler.local.toml --local --file "$env:TEMP/tamako-local-owner.sql" --yes
```

从登录入口点「凭邀请加入」。保存注册完成页给出的个人登录密钥。进入自己的主页，打开内测管理，生成一张成员邀请。在另一个浏览器配置文件中加入第二个账号。

## 验证一次共同创作

1. 甲用一张图片提出问题。乙打开同一链接，点「我也有这困扰」，提出一起尝试的建议。甲回到问题下确认合作。
2. 乙从问题页记录尝试，填写试用方法。甲试过后点「帮上忙了」，写下反馈。双方都能看到问题、回应和关联作品。
3. 乙私下关注甲。甲导出时能看到人数。乙重新关注并留名片后，甲的新导出包才包含乙的公开资料。
4. 双方都在主页点「带走我的数据」。离线打开 site/index.html，查看媒体、private/archive.json 和 private/projects/。导入 private/following.opml 订阅关注的人。独立发布只需 site 文件夹。
5. 管理员可以下架和恢复内容。被下架问题的独占附件应同步停止对外提供。

## 部署和维护

生产配置模板见 [wrangler.example.toml](../wrangler.example.toml)。复制为单独部署目录中的 wrangler.toml，填入对应的两个 D1 ID，核对站点名称与输出目录。社区绑定 TAMAKO_DB，实验记录使用独立 D1 和 Cloudflare 上的 WRITE_KEY。实验库结构见 [records.sql](../backend/records.sql)。新建空库时先执行相应 SQL。公开部署只上传 website/public。

内测期 D1 接收每张最多 480000 字节的压缩图片，每人 6 MB、全站 100 MB。接入可选私有 R2 存储桶时使用 TAMAKO_MEDIA 绑定，支持视频和录音。额度由应用和 Cloudflare 分别统计。管理员可以清理一天前未被发布引用的文件。当前首页一次获取全部可见内容和回应，面向小规模内测。

发布后核对首页、社区状态、旧博客地址跳转、/trip/、/experiment/rac.html 和 /api/records 的访问控制。生产社区与实验库各自备份。个人导出只包含个人可携带的资料，数据库备份由运行者另行管理。
