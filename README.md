# 小明的博客（myblog）

基于 **Hugo Extended** + **Congo v2** 打造的个人静态博客，集成 **Giscus 评论**、**Sveltia CMS 5.x 无头后台**、**Cloudflare Workers OAuth 认证网关**与 **GitHub Actions + GitHub Pages** 全自动发布流水线。

- **在线博客**：<https://blog.myzhenming.com/>
- **无头后台（Sveltia CMS）**：<https://blog.myzhenming.com/admin/>
- **完整架构与目录文档**：[📘 项目结构说明书（PROJECT_STRUCTURE.md）](PROJECT_STRUCTURE.md)

---

## 核心特性

- **极速静态构建**：Hugo Extended `v0.172.2` + Go Modules（零 Fork 引入 `congo/v2`），单次全量构建 < 0.5s，原生支持 WebP 图像管线与 KaTeX 数学公式。
- **双端自适应排版**：融合 `immmmm.com` 中文阅读韵律与 `blog.huan666.de` 宽屏与移动端细节，内置编译期响应式表格、语义化四色提示框、Mermaid 流程图自适应、原生零依赖图片灯箱与悬浮抽屉式可折叠目录（含 Scroll-Spy 与阅读进度条）。
- **数据驱动扩展组件**：支持近 52 周写作热力图（`{{< heatmap >}}`）、站内文章推荐卡片（`{{< link >}}`）、友链/工具卡片网格（`data/friends.yaml` / `data/tools.yaml`）、B 站视频嵌入（`{{< bilibili >}}`）与随机漫游（`{{< random >}}`）。
- **无头可视化管理**：Sveltia CMS 5.x 已与仓库 `content/posts/`（Leaf Bundle）、独立页面及 `data/*.yaml` 完成双向同步，经 Cloudflare Workers（`https://cms-auth.myzhenming.com`）完成 GitHub 登录鉴权。
- **全自动 CI/CD**：推送至 `main` 分支自动触发 GitHub Actions 构建并发布至 GitHub Pages，零服务器运维成本。

---

## 快速开始

### 环境要求

- Go `1.26+`
- Hugo Extended `v0.172.2+`（需 Extended 版本以支持 WebP/AVIF 与 SCSS/Pipes）

### 常用命令

```powershell
# 克隆仓库
git clone https://github.com/yangzhen1317/myblog.git
cd myblog

# 本地热更新预览（推荐内存模式，避免与 public/ 产物互写冲突）
hugo server --port 1313 --bind 127.0.0.1 --baseURL http://localhost:1313/ --renderToMemory --disableFastRender

# 生产环境构建校验
hugo --gc --minify

# 新建一篇 Leaf Bundle 文章
hugo new content/posts/my-new-post/index.md

# 升级 Congo v2 主题模块
hugo mod get -u
hugo mod tidy
```

---

## 项目文档与目录导航

完整的目录树、模块分层约束、Front Matter 与 YAML 数据契约、Sveltia CMS 映射表、CI/CD 流水线、架构决策记录（ADR）及故障排查指南，请查阅：

👉 **[PROJECT_STRUCTURE.md — 小明的博客项目结构说明书](PROJECT_STRUCTURE.md)**

| 关键目录 | 用途 |
| --- | --- |
| `config/_default/` | 站点域名、多语言、菜单、Markdown 与 Congo 主题配置 |
| `content/` | 全站 Markdown 内容（文章统一位于 `content/posts/<slug>/index.md`） |
| `data/` | 友链（`friends.yaml`）与工具栈（`tools.yaml`）结构化数据 |
| `layouts/` | 渲染钩子（`_markup/`）、主题扩展点（`_partials/`）与自定义短代码（`_shortcodes/`） |
| `assets/` | Hugo Pipes 样式（`css/custom.css`）、目录脚本（`js/toc-drawer.js`）、头像与自定义图标 |
| `static/admin/` | Sveltia CMS 后台入口与集合配置文件 |
| `.github/workflows/` | GitHub Actions 自动构建部署流水线 |
