# 小明的博客（myblog）项目结构说明书

| 文档属性 | 内容 |
| --- | --- |
| **文档名称** | 小明的博客（myblog）项目结构与架构说明书 |
| **文档版本** | `v1.2.0` |
| **代码基线** | `main` 分支（随目录与域名变更持续同步） |
| **项目仓库** | `https://github.com/yangzhen1317/myblog` |
| **线上地址** | 前台：`https://blog.myzhenming.com/` ｜ 后台：`https://blog.myzhenming.com/admin/` |
| **技术基线** | Hugo Extended `v0.172.2` · Go `1.26.1` · Congo `v2.14.0` · Sveltia CMS `5.x` |
| **更新日期** | `2026-12-16` |
| **文档状态** | 已发布（随目录结构演进持续维护） |

---

## 1. 引言

### 1.1 编写目的

本说明书参照软件工程 **Docs-as-Code（文档即代码）** 与架构文档规范编写，用于完整呈现 `myblog` 静态博客工程的**整体架构、目录职责、模块边界、数据契约、构建部署流水线及二次开发规范**。通过建立统一的“目录地图”与“结构约束”，确保后续新增文章、扩展短代码、升级主题或排查故障时有据可依，防止文件散落与文档脱节。

### 1.2 适用对象与阅读指引

| 角色 | 重点关注章节 | 目标任务 |
| --- | --- | --- |
| **内容创作者** | 第 3.3.2 节、第 4.2 节、第 4.3 节、第 7.1 节 | 本地或通过 Sveltia CMS 发布文章、管理友链/工具数据与短代码 |
| **样式与前端维护者** | 第 2.3 节、第 3.3.4 节、第 3.3.5 节 | 在零 Fork 主题的前提下微调响应式样式、交互脚本与布局覆盖 |
| **架构与运维人员** | 第 2 章、第 4.4 节、第 5 章、第 6 章、第 7.3 节 | 管理 Go Modules、CI/CD、Cloudflare DNS/Workers 与故障排查 |

### 1.3 术语与缩写

| 术语 / 缩写 | 含义说明 |
| --- | --- |
| **SSG** | Static Site Generator，静态站点生成器；本项目使用 **Hugo Extended**。 |
| **Leaf Bundle（叶子包）** | Hugo 页面包形态，目录内含 `index.md` 及同级配图资源（如 `content/posts/hugo-blog-guide/`），不嵌套子页面。 |
| **Branch Bundle（分支包）** | Hugo 栏目索引形态，目录内含 `_index.md`（如 `content/_index.md`、`content/posts/_index.md`），可承载子页面列表。 |
| **Front Matter** | Markdown 文件顶部的 YAML 元数据块（`---` 包裹），声明标题、日期、标签与页面开关。 |
| **Hugo Pipes** | Hugo 内置资源管线，对 `assets/` 下的 CSS、JS、图片进行合并、压缩、WebP 转码与哈希指纹处理。 |
| **Headless CMS** | 基于 Git 仓库的无头内容管理系统；本项目使用 **Sveltia CMS 5.x**，通过 GitHub API 直接读写仓库文件。 |
| **OAuth Gateway** | 托管于 Cloudflare Workers 的 GitHub OAuth 鉴权代理服务（`https://cms-auth.myzhenming.com`）。 |
| **ADR** | Architecture Decision Record，架构决策记录，用于留存关键技术选型背后的上下文与权衡。 |

---

## 2. 项目整体架构设计

### 2.1 技术栈选型与运行基线

| 维度 | 选型 | 版本 / 配置 | 选型定位 |
| --- | --- | --- | --- |
| **静态站点引擎** | Hugo Extended | `v0.172.2` | 毫秒级编译、原生支持 WebP/AVIF 图像管线与 Goldmark 渲染钩子 |
| **模块与依赖管理** | Go Modules | Go `1.26.1` | 通过 `go.mod` 引入主题模块，实现与主题源码解耦、一键升级 |
| **主题框架** | Congo v2 | `v2.14.0` | Tailwind CSS 驱动、深浅外观切换、内置搜索/代码复制/Quicklink |
| **样式与交互增强** | 原生 CSS + Vanilla JS | 零第三方运行时依赖 | 基于 Congo CSS 变量 token 实现双端自适应、灯箱、热力图与抽屉目录 |
| **评论系统** | Giscus | GitHub Discussions | 免数据库，依托公开仓库 `yangzhen1317/myblog-comment` 持久化评论 |
| **无头内容后台** | Sveltia CMS | `5.x`（CDN 最新版） | 浏览器在线可视化写作，支持 Leaf Bundle 与顶层 YAML 数组编辑 |
| **鉴权与边缘网络** | Cloudflare DNS + Workers | `sveltia-cms-auth` | 托管域名解析与独立子域 OAuth 认证网关，规避默认域名可达性风险 |
| **CI/CD 与托管** | GitHub Actions + Pages | Official Pages Actions | 推送 `main` 自动构建并发布静态产物，零服务器运维成本 |
| **本地辅助工具** | Python 3 标准库脚本 | `tools/add_frontmatter.py v1.6.0` | 批量为 Markdown 补充标准 Front Matter（零外部 Python 依赖） |

### 2.2 系统全景架构图

```mermaid
flowchart TB
    subgraph Users["用户与创作者端"]
        Reader["读者浏览器 (桌面端 / 平板 / 移动端)"]
        Author["博主 (浏览器 CMS / 本地编辑器)"]
    end

    subgraph Edge["Cloudflare 边缘与域名层"]
        DNS["Cloudflare DNS (myzhenming.com)"]
        Worker["Cloudflare Worker: sveltia-cms-auth (cms-auth.myzhenming.com)"]
    end

    subgraph GitHub["GitHub 平台层"]
        BlogRepo["博客源码仓库 (yangzhen1317/myblog)"]
        Actions["GitHub Actions (hugo.yaml)"]
        Pages["GitHub Pages 静态托管 (blog.myzhenming.com)"]
        GiscusRepo["评论仓库 (yangzhen1317/myblog-comment Discussions)"]
        GHApp["GitHub App: Sveltia-CMS-yangzhen1317"]
    end

    Reader -- "HTTPS 访问" --> DNS
    DNS -- "CNAME (DNS Only)" --> Pages
    Reader -- "加载评论 / 发表留言" --> GiscusRepo

    Author -- "访问 /admin/ 发起登录" --> Worker
    Worker -- "OAuth 鉴权交换 Token" --> GHApp
    Author -- "通过 CMS 或 git push 提交内容" --> BlogRepo

    BlogRepo -- "触发 push: main" --> Actions
    Actions -- "拉取 Congo v2 模块并执行 hugo --gc --minify" --> Pages
```

### 2.3 分层架构与单向依赖约束

本项目遵循**“严禁 Fork 主题、单向分层覆盖、配置与数据分离”**的工程原则，各目录之间保持清晰的单向依赖关系：

```mermaid
flowchart LR
    L1["L1 构建与部署入口层 (.github/workflows, config/_default, go.mod)"]
    L2["L2 页面模板与钩子编排层 (layouts/_partials, layouts/_markup)"]
    L3["L3 业务内容与短代码组件层 (content/, layouts/_shortcodes, static/admin)"]
    L4["L4 静态资源与纯数据原子层 (data/, assets/, static/)"]

    L1 --> L2
    L2 --> L3
    L3 --> L4
```

- **严格单向依赖**：模板与短代码读取 `data/` 与 `assets/`，内容层通过短代码调用表现层能力，底层数据文件与纯静态资源不包含业务逻辑，不反向依赖上层模板。
- **零主题 Fork 原则**：所有视觉与功能扩展仅通过 Hugo 标准的查找优先级覆盖（`assets/css/custom.css`、`layouts/_partials/`、`layouts/_shortcodes/`、`layouts/_markup/`），确保执行 `hugo mod get -u` 即可平滑升级 Congo 主题。

### 2.4 核心业务数据流

#### 链路 A：内容写作与自动发布流

```mermaid
flowchart LR
    Edit["本地写作 / Sveltia CMS 编辑"] --> Commit["提交到 main 分支"]
    Commit --> Trigger["触发 GitHub Actions"]
    Trigger --> GoMod["下载 Go 与 Congo v2 模块"]
    GoMod --> Build["hugo --gc --minify 生成 public/"]
    Build --> Upload["upload-pages-artifact"]
    Upload --> Deploy["deploy-pages 发布至 blog.myzhenming.com"]
```

#### 链路 B：Hugo 编译期资源与内容管线

```mermaid
flowchart LR
    Content["content/ Markdown + 页面资源"] --> Goldmark["Goldmark 解析 + render-table.html 钩子"]
    Data["data/*.yaml (hugo.Data)"] --> Shortcodes["layouts/_shortcodes/*"]
    Assets["assets/css, js, img, icons"] --> Pipes["Hugo Pipes (合并/压缩/WebP/SHA-256 指纹)"]
    Congo["Congo v2 主题基座"] --> Merge["Hugo 模板覆盖合并"]
    Goldmark --> Merge
    Shortcodes --> Merge
    Pipes --> Merge
    Merge --> Public["输出静态站点 public/ (HTML + RSS + JSON)"]
```

---

## 3. 工程目录结构总览与逐层剖析

### 3.1 项目根目录全景树

以下目录树基于当前仓库实际文件全量盘点整理（标注 `[忽略]` 的目录/文件已在 `.gitignore` 中排除，不入 Git 仓库）：

```text
myblog/
├── .github/                              # GitHub CI/CD 工作流目录
│   └── workflows/
│       └── hugo.yaml                     # 自动构建并部署到 GitHub Pages 的核心流水线
├── archetypes/                           # Hugo 内容脚手架模板
│   └── default.md                        # `hugo new` 默认生成的 YAML Front Matter 模板
├── assets/                               # Hugo Pipes 待编译资源目录（支持压缩/指纹/WebP）
│   ├── css/
│   │   └── custom.css                    # 全站响应式样式系统与自定义组件样式（约 1150 行）
│   ├── icons/
│   │   └── linuxdo.svg                   # 补充的自定义单色 SVG 社交图标
│   ├── img/
│   │   └── author.webp                   # 博主头像源文件（供 Congo 自动裁剪多尺寸 WebP）
│   └── js/
│       └── toc-drawer.js                 # 悬浮抽屉式可折叠目录 + Scroll-Spy + 阅读进度脚本
├── config/                               # Hugo 模块化配置根目录
│   └── _default/                         # 默认环境配置集（拆分职责，替代根目录 hugo.toml）
│       ├── hugo.toml                     # 站点域名、语言、时区、Front Matter、CJK 级联与输出格式
│       ├── languages.zh-Hans.toml        # 简体中文站点标题、作者资料与社交链接（主语言）
│       ├── languages.en.toml             # 英文语言占位配置（次语言）
│       ├── markup.toml                   # Goldmark 渲染器、LaTeX 公式定界符、代码高亮与 TOC 层级
│       ├── menus.zh-Hans.toml            # 中文顶部导航栏与页脚菜单配置
│       ├── menus.en.toml                 # 英文顶部导航栏占位配置
│       ├── module.toml                   # Go Modules 主题导入声明（congo/v2）
│       └── params.toml                   # Congo 主题外观、搜索、首页布局、文章与列表开关
├── content/                              # 全站 Markdown 内容目录
│   ├── _index.md                         # 首页（Branch Bundle）欢迎文案
│   ├── about.md                          # 「关于」独立页面（调用 {{< tools >}}）
│   ├── friends.md                        # 「友链」独立页面（调用 {{< friends >}}）
│   ├── random.md                         # 「随便逛逛」随机文章跳转页（调用 {{< random >}}）
│   └── posts/                            # 博客文章栏目目录（统一 Leaf Bundle 规范）
│       ├── _index.md                     # 文章归档页（调用 {{< heatmap >}} 写作热力图）
│       ├── my-first-post/                # 示例文章 Leaf Bundle
│       │   └── index.md                  # 正文（含站内卡片 {{< link >}} 示例）
│       └── hugo-blog-guide/              # 保姆级图文教程 Leaf Bundle
│           ├── index.md                  # 长文正文（含 5 张 Mermaid 流程图与 8 张实拍图）
│           ├── featured.png              # 教程封面图（Congo 自动识别为缩略图/头图）
│           └── images/                   # 文章专属配图资源目录
│               ├── 01-home-light.png     # 首页浅色模式实拍
│               ├── 02-home-dark.png      # 首页深色模式实拍
│               ├── 03-article-toc.png    # 文章页与目录实拍
│               ├── 04-posts-archive.png  # 归档页实拍
│               ├── 05-giscus-config.png  # Giscus 配置实拍
│               ├── 06-github-app-install.png # GitHub App 授权实拍
│               ├── 07-sveltia-cms-login.png  # Sveltia CMS 登录实拍
│               └── 08-github-pages-https.png # GitHub Pages HTTPS 配置实拍
├── data/                                 # 结构化数据目录（模板内通过 hugo.Data 读取）
│   ├── friends.yaml                      # 友情链接顶层 YAML 数组（与 CMS 双向同步）
│   └── tools.yaml                        # 常用工具与建站技术栈数组（与 CMS 双向同步）
├── layouts/                              # 针对 Congo v2 的精准局部覆盖与自定义组件
│   ├── rss.xml                           # 增强版全文 RSS 2.0 订阅源（仅含文章、含封面与全文 CDATA）
│   ├── _markup/                          # Markdown 渲染钩子（Render Hooks）
│   │   ├── render-link.html              # 外链安全新标签页（noopener noreferrer）与轻巧 ↗ 标识
│   │   └── render-table.html             # 编译期响应式表格包裹器（.blog-table-wrap）
│   ├── _partials/                        # 局部模板扩展点（Congo v2 下划线约定）
│   │   ├── article-meta.html             # 文章元数据扩展：内置超 180 天文章时效性提醒横幅
│   │   ├── comments.html                 # Giscus 评论组件（多语言路径归一化 + 深浅主题实时同步）
│   │   ├── extend-head.html              # `<head>` 扩展：相邻文章 `<link rel="prefetch">` 预取
│   │   ├── extend-footer.html            # `<footer>` 扩展：全站字数统计、原生灯箱、Mermaid 与时效增强
│   │   ├── profile.html                  # 首页 Hero 覆盖：头像取消懒加载优化 LCP 首屏呈现
│   │   ├── toc.html                      # 悬浮抽屉式文章目录骨架（挂载 toc-drawer.js）
│   │   └── meta/
│   │       └── edit.html                 # GitHub 一键勘误链接（统一 POSIX 斜杠路径）
│   └── _shortcodes/                      # 正文可复用短代码组件库
│       ├── alert.html                    # 语义化四色提示框（兼容 Congo 原生 {{< alert >}}）
│       ├── bilibili.html                 # 16:9 响应式 B 站视频嵌入短代码
│       ├── friends.html                  # 友链卡片网格渲染器（消费 data/friends.yaml）
│       ├── gallery.html                  # 零 JS Leaf Bundle 多图响应式相册网格（兼容灯箱）
│       ├── heatmap.html                  # 零依赖纯 CSS Grid 近 52 周写作热力图
│       ├── link.html                     # 站内文章带缩略图预览卡片短代码
│       ├── mermaid.html                  # Mermaid 图表卡片容器（.blog-mermaid-wrap）
│       ├── random.html                   # 零额外请求随机文章跳转组件（含防重复记忆）
│       └── tools.html                    # 工具与技术栈卡片网格（消费 data/tools.yaml）
├── static/                               # 原样拷贝到站点根目录的静态资源
│   ├── CNAME                             # GitHub Pages 自定义域名声明（blog.myzhenming.com）
│   └── admin/                            # Sveltia CMS 无头后台入口目录
│       ├── index.html                    # 后台单页入口（引入 @sveltia/cms 最新版）
│       └── config.yml                    # CMS 集合、字段、媒体与 OAuth 网关核心配置
├── tools/                                # 本地离线辅助脚本目录
│   └── add_frontmatter.py                # 批量补全 Markdown Front Matter 工具（v1.6.0）
├── .gitignore                            # Git 忽略清单（含 Hugo 产物、Obsidian 缓存、密钥证书）
├── .pages.yml                            # PagesCMS 历史/备用配置文件（当前未启用）
├── go.mod                                # Go 模块声明与 Congo v2 版本锁定
├── go.sum                                # Go 模块加密校验和
├── netlify.toml                          # Netlify 备用部署配置（当前生产使用 GitHub Pages）
├── PROJECT_STRUCTURE.md                  # 本文档：项目结构与架构说明书
├── README.md                             # 项目门面说明与快速上手入口（链接至本文档）
├── public/                               # [忽略] Hugo 构建生成的最终静态站点产物
├── resources/                            # [忽略] Hugo Pipes 本地图像/资源生成缓存
└── .hugo_build.lock                      # [忽略] Hugo 并发构建锁文件
```

### 3.2 顶层目录职责与治理约束矩阵

| 目录 / 文件 | 架构层级 | 核心职责 | 变更频率 | 治理约束（红线） |
| --- | --- | --- | --- | --- |
| `.github/workflows/` | L1 入口层 | 自动化构建与部署流水线 | 低 | 必须锁定 `HUGO_VERSION` 与本地一致；禁止明文硬编码 Token |
| `config/_default/` | L1 配置层 | 站点元信息、主题参数、多语言与菜单 | 低 | 禁止在项目根目录另建 `hugo.toml`/`config.toml` 导致配置冲突；不接入 CMS 以保护注释与 TOML 内联表 |
| `layouts/` | L2 编排层 / L3 组件层 | 主题扩展钩子、渲染钩子与短代码 | 中 | **严禁复制整个主题模板目录**；优先使用 `_partials/extend-*` 钩子与自定义短代码 |
| `content/` | L3 内容层 | 文章与独立页面 Markdown 内容 | 高 | 所有文章必须放入 `content/posts/<slug>/index.md`（Leaf Bundle）；文章配图就近存放于同目录 |
| `data/` | L4 数据层 | 结构化 YAML 数据源（友链、工具） | 中 | 保持顶层 YAML 数组结构，与 `static/admin/config.yml` 字段名严格一致 |
| `assets/` | L4 资源层 | 经 Hugo Pipes 编译的样式、脚本、图标与头像 | 中 | 自定义样式统一收口至 `assets/css/custom.css`，全部使用 Congo 原生 `--color-*` 变量以兼容深浅模式 |
| `static/` | L4 静态层 | 无需编译、原样发布的静态文件与 CMS 入口 | 低 | **严禁删除 `static/CNAME`**；仅将 `admin/`、Favicon 等必须位于根路径的文件放于此目录，文章配图勿堆放于此 |
| `tools/` | 工具层 | 本地内容整理与自动化辅助脚本 | 低 | 保持零第三方重依赖，备份目录 `add_frontmatter_backups/` 不得入库 |

### 3.3 核心子目录深度拆解

#### 3.3.1 配置中心：`config/_default/`

| 配置文件 | 职责说明 | 关键配置摘要 |
| --- | --- | --- |
| [hugo.toml](config/_default/hugo.toml) | 站点全局核心参数 | `baseURL = "https://blog.myzhenming.com/"`、`locale = "zh-Hans"`、`timeZone = "Asia/Shanghai"`、`frontmatter.format = "yaml"`、现代 `[cascade.target.sites.matrix]` CJK 识别、`outputs.home = ["HTML", "RSS", "JSON"]` |
| [params.toml](config/_default/params.toml) | Congo 主题功能开关 | `colorScheme = "congo"`、`autoSwitchAppearance = true`、`enableSearch`/`enableCodeCopy`/`enableQuicklink`/`enableImageWebp` 全开启、`header.layout = "hybrid"`、`homepage.layout = "profile"`、`article.showTableOfContents = true`、`article.showComments = true` |
| [markup.toml](config/_default/markup.toml) | Markdown 解析与目录规则 | `goldmark.renderer.unsafe = true`（支持内嵌 HTML）、启用 KaTeX 数学公式透传（`$$` / `\[` / `\(`）、`highlight.noClasses = false`、目录层级 `H2–H4` |
| [languages.zh-Hans.toml](config/_default/languages.zh-Hans.toml) | 主语言站点与作者资料 | 站点名「小明的博客」、作者「追梦小明」、头像 `img/author.webp`、座右铭与社交链接 |
| [languages.en.toml](config/_default/languages.en.toml) | 次语言预留配置 | 英文语言包基础框架（`weight = 2`），当前仅作多语言扩展预留 |
| [menus.zh-Hans.toml](config/_default/menus.zh-Hans.toml) | 中文导航菜单 | 顶栏：文章、分类、标签、友链、关于、搜索、语言切换；页脚：随便逛逛、RSS 订阅、站点地图 |
| [menus.en.toml](config/_default/menus.en.toml) | 英文导航菜单 | 英文顶栏基础菜单预留 |
| [module.toml](config/_default/module.toml) | Hugo 模块声明 | 引入 `github.com/jpanther/congo/v2`（版本由 [go.mod](go.mod) 锁定为 `v2.14.0`） |

#### 3.3.2 布局与短代码组件库：`layouts/`

1. **渲染钩子与订阅源（`_markup/`、`rss.xml`）**
   - [render-table.html](layouts/_markup/render-table.html)：编译期自动为所有 Markdown 表格外包 `<div class="blog-table-wrap">`，零 JS 实现桌面端全宽边框美化与移动端横向防挤压滚动。
   - [render-link.html](layouts/_markup/render-link.html)：保留 Congo 站内链接解析，自动识别站外 `http(s)` 链接添加 `target="_blank" rel="noopener noreferrer"` 与轻巧 `↗` 视觉标识。
   - [rss.xml](layouts/rss.xml)：覆写默认 RSS，仅输出 `posts` 正文文章（自动排除 `about`/`friends`/`random` 与 `disable_feed: true`），携带封面图、完整 `<content:encoded>` HTML 与版权尾注。
2. **局部模板覆盖（`_partials/`）**
   - [article-meta.html](layouts/_partials/article-meta.html) 与 [meta/edit.html](layouts/_partials/meta/edit.html)：在文章元信息区开启 GitHub 一键勘误入口（跨平台统一路径斜杠），并针对超过 180 天未更新的文章自动显示时效提醒（支持 Front Matter `hideOutdatedNotice: true` 关闭）。
   - [comments.html](layouts/_partials/comments.html)：集成 Giscus，自动去除路径首斜杠与 `en/` 前缀以实现中英文同文共用评论线程，并通过 `MutationObserver` 监听 `<html class="dark">` 实时同步评论区深浅皮肤。
   - [extend-head.html](layouts/_partials/extend-head.html)：文章详情页自动注入上下篇 `<link rel="prefetch">`，配合 Congo Quicklink 实现近瞬时翻页。
   - [extend-footer.html](layouts/_partials/extend-footer.html)：编译期统计全站文章数/总字数与文学里程碑文案；内置原生零依赖点击图片灯箱；内置宽屏 Mermaid 流程图移动端横向滚动与桌面端竖向限宽自适应增强。
   - [profile.html](layouts/_partials/profile.html)：覆盖首页作者 Hero，将首屏头像设为急加载（`lazy: false`）避免 LCP 首屏空白闪烁。
   - [toc.html](layouts/_partials/toc.html)：替换默认静态侧栏目录为悬浮毛玻璃抽屉目录骨架，加载经压缩与 SHA-256 指纹处理的 [toc-drawer.js](assets/js/toc-drawer.js)。
3. **短代码速查表（`_shortcodes/`）**

| 短代码文件 | 调用语法 | 数据源 / 依赖 | 用途 |
| --- | --- | --- | --- |
| [alert.html](layouts/_shortcodes/alert.html) | `{{< alert "lightbulb" >}}内容{{< /alert >}}` | Congo 图标 | 语义四色提示框（`lightbulb` 技巧绿、`triangle-exclamation` 注意橙、`circle-info` 说明蓝、`circle-xmark` 警告红） |
| [bilibili.html](layouts/_shortcodes/bilibili.html) | `{{< bilibili "BV号" "分P(可选)" >}}` | 无 | 16:9 响应式懒加载 B 站视频播放器 |
| [friends.html](layouts/_shortcodes/friends.html) | `{{< friends >}}` | `data/friends.yaml` | 渲染响应式双列/单列友链卡片网格 |
| [gallery.html](layouts/_shortcodes/gallery.html) | `{{< gallery cols="2" >}}...{{< /gallery >}}` 或 `{{< gallery match="images/*" >}}` | Leaf Bundle 页面资源 | 零 JS 响应式多图相册网格（WebP 自动裁剪 + 灯箱放大） |
| [heatmap.html](layouts/_shortcodes/heatmap.html) | `{{< heatmap >}}` | `site.RegularPages` | 零依赖纯 CSS Grid 近 52 周写作热力图（移动端自动定位至最新月份） |
| [link.html](layouts/_shortcodes/link.html) | `{{< link "/posts/slug" >}}` | `site.GetPage` | 站内文章带 WebP 缩略图与标签摘要的推荐卡片 |
| [mermaid.html](layouts/_shortcodes/mermaid.html) | `{{< mermaid >}}...{{< /mermaid >}}` | Congo Mermaid | 为 Mermaid 图表提供圆角卡片框与移动端滚动适配 |
| [random.html](layouts/_shortcodes/random.html) | `{{< random >}}` | `site.RegularPages` | 基于编译期文章列表 + `sessionStorage` 防重复的即时随机跳转 |
| [tools.html](layouts/_shortcodes/tools.html) | `{{< tools >}}` | `data/tools.yaml` | 渲染常用工具与建站技术栈卡片网格 |

#### 3.3.3 样式与脚本资产：`assets/`

- **[custom.css](assets/css/custom.css)** 按 7 大模块清晰分区，全部复用 Congo `--color-neutral-*` 与 `--color-primary-*` RGB 变量：
  1. 全局容器与双端留白（`<= 639px` / `640–1023px` / `>= 1024px` 三档响应）+ 细滚动条；
  2. 顶部导航分割线与移动端毛玻璃浮动卡片菜单（`#menu-wrapper`）；
  3. 首页 Hero 头像光环与全宽文章列表卡片；
  4. 单篇正文居中阅读栏（`52rem / 832px`，宽屏 `54rem`）及标题、无反引号行内代码、代码块、引用块、表格、图注、四色 Alert、Mermaid 与移动端上下篇卡片；
  5. 页脚自适应紧凑导航与底部统计安全留白（避让 `#to-top`）；
  6. 灯箱、友链/工具双列网格、站内链接卡片、热力图、B 站视频与随机页样式；
  7. 悬浮抽屉目录（桌面端右侧留白槽药丸按钮 + `292px` 非遮挡抽屉；移动端右上角滚动浮现 `36×36px` 圆形 FAB + 毛玻璃遮罩抽屉）。
- **[toc-drawer.js](assets/js/toc-drawer.js)**：封装折叠树构建（`<details>`）、平滑锚点跳转、Scroll-Spy 实时高亮与自动展开父节点、顶部阅读进度条（`0%–100%`）、移动端滚动阈值（`100px`）自动显隐与不足 2 个标题自动隐藏机制。

---

## 4. 关键配置与数据契约规范

### 4.1 文章与页面 Front Matter 契约

所有新建内容均统一采用 **YAML Front Matter（`---`）**。

```yaml
---
title: "文章标题（必填，2-100 字符）"
slug: "kebab-case-url-slug"          # 推荐英文小写与连字符，与 Leaf Bundle 目录名一致
description: "SEO 描述与卡片摘要（可选，建议 <= 220 字符）"
summary: "列表页或站内 {{< link >}} 摘要（可选）"
date: 2026-12-13T20:00:00+08:00      # ISO-8601 带东八区时区
lastmod: 2026-12-13T21:00:00+08:00   # 可选，留空由 Hugo 自动取文件修改时间
draft: false                         # true 为草稿，线上构建自动排除
categories:
  - 博客搭建
tags:
  - Hugo
  - Congo
feature: "featured.png"              # 可选；目录内存在 *feature*/*cover* 时 Congo 自动识别
showTableOfContents: true            # 可选；独立短页面（about/friends）设为 false
showComments: true                   # 可选；工具类页面（random）设为 false
---
```

> **Hugo v0.172+ 兼容约定**：模板中统一使用 `hugo.Data`（替代已移除的 `.Site.Data`）、`.Description` / `.Summary`（替代已弃用的 `.Params.summary`）；配置文件统一使用 `locale` / `label` 与 `[cascade.target.sites.matrix]`。

### 4.2 数据文件 Schema（`data/*.yaml`）

- **[data/friends.yaml](data/friends.yaml)**（顶层数组）：字段 `name`（必填）、`url`（必填）、`desc`（可选）、`tag`（可选）、`avatar`（可选，留空自动生成首字圆形徽章）。
- **[data/tools.yaml](data/tools.yaml)**（顶层数组）：字段 `name`（必填）、`url`（必填）、`desc`（可选）、`tag`（可选）、`image`（可选，留空自动生成首字圆角徽章）。

### 4.3 Sveltia CMS 集合与仓库目录同步映射表

[static/admin/config.yml](static/admin/config.yml) 已与当前仓库目录完成双向对齐，并开启 `output.omit_empty_optional_fields: true` 保持输出整洁：

| CMS 左侧模块 | 集合名 | 映射仓库路径 | 存储格式 / 媒体策略 |
| --- | --- | --- | --- |
| **📝 博客文章** | `posts` | `content/posts/{{slug}}/index.md` | `yaml-frontmatter`；相对 `media_folder: ""`（配图随文章目录存放） |
| **↳ 文章归档页** | `posts.index_file` | `content/posts/_index.md` | `yaml-frontmatter`；独立管理归档文案与 `{{< heatmap >}}` |
| **📄 独立页面** | `pages` | `content/_index.md`、`about.md`、`friends.md`、`random.md` | `yaml-frontmatter`；完整声明展示开关防止保存覆盖 |
| **🗂️ 站点数据** | `data` | `data/friends.yaml`、`data/tools.yaml` | `format: yaml` + `widget: list (root: true)` 直接读写顶层数组 |
| **（未接入 CMS）** | — | `config/_default/*.toml` | 刻意留作 Git 代码维护，避免 CMS 覆盖注释或破坏 Congo 内联表语法 |

### 4.4 敏感信息与安全边界

- **严禁入库内容**：GitHub App `Client Secret`、个人访问令牌（PAT）、私钥/证书文件及 `.env` 环境变量文件（已在 `.gitignore` 屏蔽）。
- **密钥存放位置**：`GITHUB_CLIENT_ID` 与 `GITHUB_CLIENT_SECRET` 仅以加密 `secret_text` 形态托管于 Cloudflare Worker（`sveltia-cms-auth`）中；`static/admin/config.yml` 仅暴露公开网关 URL 与仓库名称。
- **Giscus 元数据**：`data-repo-id` 与 `data-category-id` 为公开 GitHub Discussions 节点 ID，不涉及敏感凭据。

---

## 5. 构建、部署与本地开发流程

### 5.1 本地开发常用命令（Windows PowerShell）

```powershell
# 1. 本地热更新预览（推荐 --renderToMemory 避免与本地构建产物 public/ 互写冲突）
hugo server --port 1313 --bind 127.0.0.1 --baseURL http://localhost:1313/ --renderToMemory --disableFastRender

# 2. 本地生产环境构建校验（应为 0 error、0 warning）
hugo --gc --minify

# 3. 新建一篇 Leaf Bundle 文章
hugo new content/posts/my-new-article/index.md

# 4. 为已有纯 Markdown 批量补全 Front Matter（预览模式）
python tools/add_frontmatter.py content/posts/ --preview

# 5. 检查并升级 Congo v2 主题模块
hugo mod get -u
hugo mod tidy
```

### 5.2 GitHub Actions CI/CD 流水线

[hugo.yaml](.github/workflows/hugo.yaml) 定义了 `build` → `deploy` 两阶段流水线：

1. **触发条件**：`push` 到 `main` 分支自动触发，同时支持 `workflow_dispatch` 手动触发；`concurrency` 保证同一时间仅排队执行一个 Pages 部署。
2. **`build` 阶段（`ubuntu-latest`）**：
   - 全历史拉取仓库（`fetch-depth: 0`，保证 Git 修改时间准确）；
   - 按 `go.mod` 安装对应版本的 Go 环境；
   - 下载并校验安装指定版本 `hugo_extended_0.172.2_linux-amd64.tar.gz`；
   - 调用 `actions/configure-pages@v5` 注入站点 `base_url`；
   - 执行 `hugo --gc --minify --baseURL "${{ steps.pages.outputs.base_url }}/"` 并打包上传 `./public`。
3. **`deploy` 阶段**：通过 `actions/deploy-pages@v4` 原子化发布至 `github-pages` 环境。

### 5.3 域名与边缘网络拓扑

| 域名 | DNS 解析方式 | 指向目标 | 职责说明 |
| --- | --- | --- | --- |
| `blog.myzhenming.com` | Cloudflare CNAME（DNS Only） | `yangzhen1317.github.io` | 本 Hugo 博客主站，已开启 GitHub Pages Enforce HTTPS |
| `cms-auth.myzhenming.com` | Cloudflare Worker 自定义域 | Worker `sveltia-cms-auth` | Sveltia CMS 登录 GitHub OAuth 鉴权回调网关 |
| `myzhenming.com` / `www` | 既有 DNS 记录（保留未改动） | 原有配置（含邮箱 MX/TXT） | 与博客子域隔离，变更博客 DNS 时保持不动 |

---

## 6. 架构决策记录（ADR）

| 编号 | 决策主题 | 核心决策 | 收益与权衡 |
| --- | --- | --- | --- |
| **ADR-001** | 主题接入方式 | 采用 Go Modules 引入 `congo/v2`，坚持零 Fork 增量覆盖 | 主题可一键升级，自定义改动集中可控；代价是仅能覆写主题预留扩展点或局部模板，不可依赖未编译的 Tailwind 原子类 |
| **ADR-002** | 文章组织规范 | 全站文章统一迁移为 Hugo Leaf Bundle（`<slug>/index.md`） | 文章与配图高内聚、天然触发 Hugo WebP 管线，且与 Sveltia CMS `path: "{{slug}}/index"` 完美对齐 |
| **ADR-003** | 响应式表格与前端增强 | 采用 Hugo 编译期 `render-table.html` 钩子 + 零外部库原生 JS/CSS | 首屏零额外第三方脚本体积、无闪烁且加载极快；复杂交互需自行编写精简原生脚本维护 |
| **ADR-004** | CMS 鉴权代理方案 | 使用 Cloudflare Workers 自定义域 `cms-auth.myzhenming.com` 托管 `sveltia-cms-auth` | 零服务器费用且避免 `*.workers.dev` 在部分网络环境不可达；密钥集中托管于 Cloudflare Secret |
| **ADR-005** | 域名部署策略 | 博客绑定独立子域 `blog.myzhenming.com` | 完整保留根域与 `www` 及邮箱记录不受影响，后续可按需独立调整 CDN 代理策略 |

---

## 7. 日常维护、扩展规范与目录治理建议

### 7.1 标准扩展操作流程（SOP）

- **新增文章**：推荐登录 `https://blog.myzhenming.com/admin/` 在「📝 博客文章」新建并上传配图，或在本地执行 `hugo new content/posts/<slug>/index.md` 后推送 `main`。
- **增删友链 / 工具**：在 CMS「🗂️ 站点数据」可视化编辑，或直接修改 [friends.yaml](data/friends.yaml) / [tools.yaml](data/tools.yaml)。
- **新增自定义短代码**：在 `layouts/_shortcodes/<name>.html` 新增单文件组件，对应样式追加至 `assets/css/custom.css` 第 6 分区，并在本文档第 3.3.2 节登记用法。
- **新增自定义社交图标**：将 `fill="currentColor"` 的单色 SVG 放入 `assets/icons/<name>.svg`，再在 `config/_default/languages.zh-Hans.toml` 的 `links` 中按同名引用。

### 7.2 目录审查待办与治理建议

在本次全量审查中，识别出以下**非阻塞但值得后续收口**的配置项：

1. **替换示例社交链接**：[languages.zh-Hans.toml](config/_default/languages.zh-Hans.toml) 中的 `email`（`mailto:huan@huan666.de`）与 `linuxdo`（`https://linux.do/u/huan/summary`）仍为初始教程占位地址，建议替换为个人真实联系方式。
2. **清理或标注备用部署配置**：根目录存在 [netlify.toml](netlify.toml)（Netlify 备用配置）与 [.pages.yml](.pages.yml)（PagesCMS 备用配置），当前生产链路使用 GitHub Pages + Sveltia CMS；若无多平台备用需求，后续可直接删除以保持根目录极简。
3. **增强评论源站限制**：建议在评论仓库 `yangzhen1317/myblog-comment` 根目录添加 `giscus.json`（限制 `origins` 仅为 `https://blog.myzhenming.com`）以防止他人盗用评论库。

### 7.3 常见故障排查速查

| 故障现象 | 常见原因 | 排查与修复方案 |
| --- | --- | --- |
| 本地 `hugo server` 报模板函数不存在 | 系统 PATH 中残留旧版 `hugo.exe` | 执行 `Get-Command hugo -All` 确认仅保留 `v0.172.2+extended` 唯一路径 |
| 本地预览无样式且请求线上 CSS | `hugo` 构建覆写了 `public/`，同时 `hugo server` 从磁盘提供服务 | 启动预览务必加上 `--renderToMemory --baseURL http://localhost:1313/` |
| 新加 Tailwind 类名在自定义模板中不生效 | Congo 使用预编译 `main.css`，未内置该原子类 | 涉及尺寸/颜色/布局的自定义样式一律写入 `assets/css/custom.css` |
| 打开 `/admin/` 提示 CMS 配置错误 | 使用了 Sveltia CMS 5.x 移除的旧字段（如 `automatic_deployments`） | 核对 `static/admin/config.yml`，改用 `skip_ci: false` 等 5.x 规范键并在本地 `/admin/` 实测 |
| 推送后 GitHub Pages 样式未更新 | GitHub Actions 仍在排队或浏览器缓存旧页面 | 在仓库 Actions 页面确认最新 Run 为绿色后，对站点执行硬刷新（`Ctrl+Shift+R`） |

---

## 8. 修订记录

| 版本 | 日期 | 修订摘要 | 对应基线 |
| --- | --- | --- | --- |
| `v1.0.0` | `2026-12-13` | 完成全仓目录盘点，初版发布《项目结构说明书》（涵盖架构图、目录树、配置契约、CMS 映射、CI/CD、ADR 与维护治理规范） | `main @ 2fcd012` |
| `v1.0.1` | `2026-12-13` | 新增根目录 [README.md](README.md) 仓库门面并同步目录树与治理清单 | `main @ a0de9f2` |
| `v1.1.0` | `2026-12-13` | 落地 `immmmm` P0+P1 现代改良能力：多图相册短代码（`gallery.html`）、外链渲染钩子（`render-link.html`）、GitHub 一键勘误、超 180 天文章时效提醒与全文 RSS（`rss.xml`） | `main @ f465634` |
| `v1.2.0` | `2026-12-16` | 博客与 CMS OAuth 域名统一迁移至 `blog.myzhenming.com` / `cms-auth.myzhenming.com`，同步移除旧子域 `blog.biog.ccwu.cc` CNAME | `main` |
