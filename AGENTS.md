# TAMAKO 开发入口

新对话先读 [交接说明](START-HERE.md)。这份文件记录当前产品决定和验证状态。以下旧站说明中的页面、账号和部署记录可能落后。日常修改在此仓库完成，历史设计资料不参与构建。不要批量读取 design-history、.local、.wrangler 或 public。

# AGENTS.md — my_website

个人网站 `tamak.xyz` 的入口。Hugo 源码在 `consturct/code/`，发布到 Cloudflare Pages 项目 `tamak`。

## 先读

接手 TAMAKO 前先读 [产品背景与版本地图](TAMAKO-CONTEXT.md) 和 [商业思考与待验证假设](TAMAKO-BUSINESS.md)。旧博客资料只用于历史追溯。

- `consturct/PROJECT_BRIEF.md` — 网站目标、技术栈、结构
- `consturct/IMPLEMENTATION_LOG.md` — 关键决策、Cloudflare Pages 部署（§8）、DNS（§9）、踩坑记录
- `consturct/code/hugo.toml` — `baseURL`、语言、菜单

## 构建

```bash
hugo -s consturct/code --minify
# 产物：consturct/code/public/
```

## 发布

Cloudflare Pages 项目是**直接上传模式**，没有接 GitHub，push 不会触发部署。

### 方式 A：已登录 wrangler

```bash
npx wrangler pages deploy consturct/code/public --project-name tamak
```

### 方式 B：API token

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=0145e6cfbe8e0730f0a2a2b244813e59 \
  npx wrangler pages deploy consturct/code/public --project-name tamak
```

### 一键脚本

```bash
bash scripts/deploy_site.sh
```

脚本会先构建，再读取 `.env` / 环境变量发布。没有 token 时会提示先登录。

## 凭证

- `account_id` 在 `.wrangler/cache/pages.json`（`0145e6cfbe8e0730f0a2a2b244813e59`）
- API token **不入库**。放 `.env`（已 gitignore）或环境变量。
- 没登录时先执行：`npx wrangler login`
- 不要把 token 写进本文件、代码或提交记录。

## 目录

| 路径 | 是什么 |
|---|---|
| `consturct/code/content/` | 页面内容 |
| `consturct/code/layouts/` | Hugo 模板 |
| `consturct/code/static/` | 静态文件，构建后按同名路径发布（`static/trip/` → `/trip/`） |
| `consturct/code/public/` | 构建产物，不手工改 |
| `capital-nomad/` | 同仓库 worktree，不是发布源 |
| `名画智能/`、`opc_project/` | 其他项目，不是网站 |

## 新增独立页面

放 `consturct/code/static/<name>/index.html`，同目录放 `data.js`、`images/`，构建后即 `/<name>/`。现有例子：

- `/experiment/rac.html`
- `/trip/` — 东北旅行体验选择器（2026-12）

## D1 数据记录后端

- `consturct/code/static/_worker.js`：Pages advanced mode worker；`/api/records` 的 POST/GET，其余路径走 `env.ASSETS`。
- `scripts/d1_schema.sql`：D1 建表 SQL。
- Pages 项目 `tamak` 需要：D1 绑定变量 `DB`；环境变量 `WRITE_KEY`（secret）。未绑定/未设 key 时 API 返回 401/500。
- 页面 `static/experiment/efficiency-record.html`：本机 localStorage + “保存并上传” + “云端导出 CSV”。
- 直接上传模式，Git push 不部署；改完执行 `hugo -s consturct/code --minify` 后 `npx wrangler pages deploy consturct/code/public --project-name tamak`。
- 安全：`WRITE_KEY` 存在浏览器 localStorage，适合个人实验记录；要更强保护，在 Cloudflare Access 里把 `/api/*` 设为需登录。
