---
title: "Hugo 个人博客保姆级图文教程（2026 实战完全版）"
slug: "hugo-blog-guide"
description: "从零搭建一套 0 服务器成本、秒级构建、自带深浅模式、Giscus 评论、GitHub Actions 自动部署、Sveltia CMS 无头后台与 Cloudflare 自定义域名的 Hugo 个人博客保姆级图文教程。"
summary: "结合全流程实战，手把手带你用 Hugo Extended + Congo v2 + Giscus + GitHub Actions + Sveltia CMS 5.x + Cloudflare 搭建并上线现代化个人博客，附实拍图、5 张架构流程图与 7 大踩坑急救方案。"
date: 2026-12-13T20:28:00+08:00
draft: false
categories:
  - 博客搭建
tags:
  - Hugo
  - Congo
  - Giscus
  - GitHub Actions
  - Sveltia CMS
  - Cloudflare
---

{{< lead >}}
从零搭建一套 **0 服务器成本、秒级构建、自带深浅模式、评论系统、无头可视化后台与全球 HTTPS 加速** 的现代化个人博客。
{{< /lead >}}

本教程参考了 [焕昭君《Hugo 搭建博客入坑》](https://blog.huan666.de/posts/hugo-blog-setup-guide/) 的整体路线，并结合本站（`https://blog.myzhenming.com/`）从 0 到 1 的完整上线实操编写而成。**文中截图均为真实站点与配置实拍，全部配置均已针对 Hugo `v0.172+`、Congo `v2.14+` 与 Sveltia CMS `5.x` 完成最新适配，照抄零报错。**

---

## 导读与成品效果预览

| 维度 | 说明 |
| --- | --- |
| **适合人群** | 零基础建站新手、想从 WordPress / Hexo 迁移到极速静态博客的开发者与写作者 |
| **预计耗时** | 约 30 ～ 45 分钟（跟随本教程一步步执行即可一次跑通） |
| **运行成本** | **0 元/年**（GitHub Pages + GitHub Actions + Giscus + Cloudflare Workers 免费额度完全足够个人博客长期使用；仅自定义域名按需自购） |
| **技术架构** | `Hugo Extended` + `Congo v2` + `Giscus` + `GitHub Actions & Pages` + `Sveltia CMS 5.x` + `Cloudflare Workers & DNS` |
| **在线演示** | 博客前台：`https://blog.myzhenming.com/` ｜ 可视化后台：`https://blog.myzhenming.com/admin/` |

### 成品实拍一览

{{< gallery cols="2" >}}
![博客首页浅色模式](images/01-home-light.png "博客首页（浅色模式）：居中作者头像、简介、社交链接、近期文章与页脚菜单")
![博客首页深色模式](images/02-home-dark.png "博客首页（深色模式）：一键切换暗黑外观，高对比度护眼阅读体验")
{{< /gallery >}}

### 技术栈为什么这样选？

| 模块 | 选定方案 | 相比传统方案的核心优势 |
| --- | --- | --- |
| **静态生成器** | **Hugo Extended** | Go 语言编译，单二进制零依赖，几百篇文章毫秒级构建（实测不到 300 ms） |
| **主题管理** | **Congo v2 + Go Modules** | 颜值克制耐看、内置 Tailwind / 搜索 / 目录 / 深浅切换；`hugo mod get -u` 一行升级 |
| **评论系统** | **Giscus** | 基于 GitHub Discussions，免服务器、免数据库、自带账号登录与邮件提醒 |
| **自动部署** | **GitHub Actions + Pages** | 官方原生 `deploy-pages`，无需配置 PAT 令牌、无需维护脏乱的 `gh-pages` 分支 |
| **后台写作** | **Sveltia CMS + CF Workers** | 比 Decap CMS 更快更现代；配合 Cloudflare Workers 自定义认证域名，国内也能稳定登录 |
| **域名与加速** | **Cloudflare DNS + HTTPS** | 免费 DNS 解析、自动 SSL 证书与安全防护，可无损共存多个子域名站点 |

---

## 全链路搭建总流程图

动手之前，先用一张流程图看清从本地环境到全球上线的 8 个阶段：

{{< mermaid >}}
flowchart TD
    S1["阶段 1：准备本地环境 (Git + Go + Hugo Extended)"] --> S2["阶段 2：初始化站点与接入 Congo 主题模块"]
    S2 --> S3["阶段 3：精调 config/_default/ 站点与主题配置"]
    S3 --> S4["阶段 4：组织 content/ 内容树与 Front Matter 模板"]
    S4 --> S5["阶段 5：接入 Giscus 评论系统与邮件通知"]
    S5 --> S6["阶段 6：配置 GitHub Actions 自动构建至 GitHub Pages"]
    S6 --> S7["阶段 7：部署 Cloudflare Workers 认证并打通 Sveltia CMS 后台"]
    S7 --> S8["阶段 8：绑定 Cloudflare 自定义域名与 Enforce HTTPS"]
{{< /mermaid >}}

---

## 阶段一：本地环境安装与版本校验

### 1. 安装必备工具

| 工具 | 作用 | Windows 推荐安装方式 | macOS 推荐安装方式 | 验证命令 |
| --- | --- | --- | --- | --- |
| **Git** | 版本控制与推送 GitHub | [Git 官网下载](https://git-scm.com/) 或 `winget install Git.Git` | `brew install git` | `git -v` |
| **Go** | 支持 Hugo Modules 拉取主题 | [Go 官网下载](https://go.dev/doc/install)（推荐 1.24+） | `brew install go` | `go version` |
| **Hugo Extended** | 生成静态站点与 WebP/CSS 处理 | 从 [Hugo Releases](https://github.com/gohugoio/hugo/releases) 下载 `hugo_extended_*_windows-amd64.zip` 解压并加入 `PATH` | `brew install hugo` | `hugo version` |

{{< alert "lightbulb" >}}
**必须安装 Extended（扩展版）**：Congo 等现代主题依赖 WebP/AVIF 图像管道与现代样式处理，非 Extended 版在构建图片或样式时会报错。
{{< /alert >}}

### 2. 环境验收命令

```powershell
go version
# 示例输出：go version go1.26.1 windows/amd64

Get-Command hugo -All | Format-Table Name, Source -AutoSize
# 预期输出：仅保留唯一一条 hugo.exe 路径

hugo version
# 示例输出：hugo v0.172.2-... windows/amd64（运行 hugo env 可见 libwebp / libavif）
```

{{< alert "triangle-exclamation" >}}
**高频踩坑 #1：Windows PATH 存在多个 `hugo.exe` 导致旧版覆盖新版**
Windows 按「系统环境变量（Machine PATH）→ 用户环境变量（User PATH）」顺序查找命令。若机器里残留旧版 `hugo.exe`（如 `v0.110.0`），即使后来用 `go install` 装了新版，执行 `hugo server` 仍会运行旧版并报 `function "hasSuffix" not defined`。
**解法**：用 `Get-Command hugo -All` 查出所有副本，用官方最新 `hugo_extended` 替换主路径里的 `hugo.exe`，并删掉多余副本。
{{< /alert >}}

---

## 阶段二：站点初始化、目录结构剖析与 Congo 主题接入

### 1. 创建站点并引入 Congo v2 模块

```powershell
# 1. 创建站点目录
hugo new site myblog
cd myblog

# 2. 初始化 Go Module（支持模块方式引入主题）
hugo mod init myblog
```

新建 `config/_default/module.toml`，声明导入 Congo v2 主题：

```toml
[[imports]]
path = "github.com/jpanther/congo/v2"
```

{{< alert "circle-info" >}}
**删除根目录默认配置文件**：执行 `hugo new site` 会在根目录生成一个默认的 `hugo.toml` 或 `config.toml`。当改用 `config/_default/` 模块化配置目录后，请**务必删除根目录的 `config.toml` / `hugo.toml`**，避免配置互相覆盖。
{{< /alert >}}

### 2. 彻底看懂 Hugo 核心目录结构

```text
myblog/
├── .github/workflows/       # GitHub Actions 自动构建部署流水线
│   └── hugo.yaml
├── archetypes/              # 新建文章的默认 Front Matter 模板
│   └── default.md
├── assets/                  # 需要 Hugo Pipes 编译/压缩的资源（头像放 assets/img/）
│   └── img/
│       └── author.webp
├── config/_default/         # 站点的大脑：所有配置文件按职责拆分存放
│   ├── hugo.toml            # 站点基础配置（域名、语言、输出格式、CJK 级联）
│   ├── languages.zh-Hans.toml # 简体中文标题、作者信息、社交链接
│   ├── languages.en.toml    # 英文配置（可选）
│   ├── menus.zh-Hans.toml   # 顶栏与页脚导航菜单
│   ├── params.toml          # Congo 主题外观、搜索、目录、评论开关
│   ├── markup.toml          # Markdown 渲染、LaTeX 公式、代码高亮、目录深度
│   └── module.toml          # Go Modules 主题引入配置
├── content/                 # 写作核心区：所有 Markdown 页面与博文
│   ├── _index.md            # 首页文字简介
│   ├── about.md             # 「关于」独立页
│   ├── friends.md           # 「友链」独立页
│   ├── random.md            # 「随便逛逛」独立页
│   └── posts/               # 博客文章分区
│       ├── _index.md        # 文章列表页说明
│       └── hugo-blog-guide/ # Leaf Bundle 图文文章包
│           ├── index.md
│           ├── featured.png
│           └── images/
├── layouts/_partials/       # 自定义/覆盖主题局部模板（如 Giscus 评论组件）
│   └── comments.html
├── static/                  # 原样复制进网站根目录的静态文件（Favicon、CMS、CNAME）
│   ├── CNAME                # 自定义域名声明
│   └── admin/               # Sveltia CMS 后台入口与配置
│       ├── index.html
│       └── config.yml
├── tools/                   # 辅助工具脚本（如批量补全 Front Matter）
│   └── add_frontmatter.py
├── public/                  # 构建生成的纯静态站点（加入 .gitignore，不提交 Git）
├── go.mod / go.sum          # Go 模块依赖锁定文件（必须提交 Git）
└── .gitignore               # Git 忽略规则
```

---

## 阶段三：核心配置精调（2026 Hugo v0.172+ 最新适配版）

{{< alert "triangle-exclamation" >}}
**旧教程升级必看（Hugo `v0.150` ～ `v0.172+` 破坏性变更）**：
1. `[[cascade]]` 中的 `_target.lang` 和 `target.language` 均已移除，必须改写为 `[cascade.target.sites.matrix]` 下的 `languages = "zh-hans"`。
2. `languageCode` / `languageName` 在 Hugo `v0.158+` 已弃用，应改为 `locale` 与 `label`。
3. `[outputs]` 中仅保留标准内置格式 `["HTML", "RSS", "JSON"]`（移除旧教程里的私有自定义格式 `"articles"`）。
{{< /alert >}}

### 1. 站点基础配置：`config/_default/hugo.toml`

```toml
# 正式上线域名（本地 hugo server 会自动覆盖为 localhost:1313）
baseURL = "https://blog.myzhenming.com/"

locale = "zh-Hans"
defaultContentLanguage = "zh-Hans"
defaultContentLanguageInSubdir = false
timeZone = "Asia/Shanghai"

enableRobotsTXT = true
summaryLength = 0

[pagination]
pagerSize = 10

[frontmatter]
format = "yaml"
date = ["date", ":fileModTime"]
lastmod = ["lastmod", ":fileModTime"]

# 自动为简体中文内容启用 CJK 字数与阅读时间精准统计
[[cascade]]
  isCJKLanguage = true
  [cascade.target.sites.matrix]
    languages = "zh-hans"

[outputs]
# JSON 为 Congo 站内搜索必需的输出格式
home = ["HTML", "RSS", "JSON"]

[privacy]
[privacy.vimeo]
enableDNT = true
[privacy.x]
enableDNT = true
[privacy.youTube]
privacyEnhanced = true

[services]
[services.x]
disableInlineCSS = true
# 如需 Google Analytics，取消注释并填入衡量 ID
# [services.googleAnalytics]
# id = "G-XXXXXXXXX"
```

### 2. 中文语言与作者名片：`config/_default/languages.zh-Hans.toml`

```toml
locale = "zh-Hans"
label = "简体中文"
direction = "ltr"
weight = 1
contentDir = "content"

title = "小明的博客"

[params.author]
name = "追梦小明"
image = "img/author.webp"       # 实际文件位于 assets/img/author.webp
headline = "知行合一，日拱一卒"
bio = "知行合一，日拱一卒"
links = [
    { email = "mailto:your@email.com" },
    { github = "https://github.com/yangzhen1317" }
]
```

{{< alert "lightbulb" >}}
**头像路径提醒**：`image = "img/author.webp"` 是相对于 `assets/` 目录的路径，请把头像文件放在 `assets/img/author.webp`（建议压缩为 `.webp` 格式），并将副语言 `languages.en.toml` 的 `weight` 设为 `2` 以免权重冲突。
{{< /alert >}}

### 3. 顶部与页脚菜单：`config/_default/menus.zh-Hans.toml`

```toml
[[main]]
name = "文章"
pageRef = "posts"
weight = 10

[[main]]
name = "分类"
pageRef = "categories"
weight = 20

[[main]]
name = "标签"
pageRef = "tags"
weight = 30

[[main]]
name = "友链"
pageRef = "friends"
weight = 97

[[main]]
name = "关于"
pageRef = "about"
weight = 98

[[main]]
identifier = "search"
weight = 99
[main.params]
action = "search"

[[main]]
identifier = "locale"
weight = 100
[main.params]
action = "locale"

[[footer]]
name = "随便逛逛"
pageRef = "random"
weight = 10
[footer.params]
icon = "lightbulb"

[[footer]]
name = "RSS订阅"
url = "/index.xml"
weight = 20
[footer.params]
icon = "rss"

[[footer]]
name = "站点地图"
url = "/sitemap.xml"
weight = 30
[footer.params]
icon = "globe"
```

### 4. 主题功能参数精调：`config/_default/params.toml`

| 参数路径 | 推荐值 | 效果说明 |
| --- | --- | --- |
| `autoSwitchAppearance` | `true` | 自动跟随访客系统深/浅色模式 |
| `enableSearch` | `true` | 开启站内全文搜索弹窗（依赖 `JSON` 输出） |
| `enableCodeCopy` | `true` | 代码块右上角显示一键复制按钮 |
| `header.layout` | `"hybrid"` | 桌面端平铺导航，移动端自动折叠汉堡菜单 |
| `footer.showAppearanceSwitcher` | `true` | 页脚显示日/月外观切换按钮 |
| `homepage.layout` | `"profile"` | 首页居中展示圆形头像、简介、社交图标与近期文章 |
| `homepage.showRecent` | `true` | 首页下方展示最近发布的文章 |
| `article.showDateUpdated` | `true` | 文章修改后自动显示更新日期 |
| `article.showTableOfContents` | `true` | 文章右侧悬浮展示多级目录（TOC） |
| `article.showTaxonomies` / `list.showTaxonomies` | `true` | 文章页与列表页展示分类/标签徽章 |
| `article.showWordCount` | `true` | 展示精确中文字数统计 |
| `article.showComments` | `true` | 文章底部挂载评论组件 |

---

## 阶段四：内容组织、URL 映射与写作规范

### 1. 一张图看懂 Hugo 目录树与 URL 的对应关系

{{< mermaid >}}
flowchart LR
    C["content/"] --> Home["_index.md (Branch Bundle)"]
    C --> About["about.md (Page 独立页)"]
    C --> Friends["friends.md (Page 独立页)"]
    C --> Posts["posts/ (Section 分区)"]
    Posts --> PostsIdx["_index.md (列表页)"]
    Posts --> P1["my-first-post.md (单文件文章)"]
    Posts --> P2["hugo-blog-guide/ (Leaf Bundle 图文捆绑)"]
    P2 --> P2Md["index.md + featured.png + images/"]

    Home -.-> U1["/ (博客首页)"]
    About -.-> U2["/about/"]
    Friends -.-> U3["/friends/"]
    PostsIdx -.-> U4["/posts/ (按年归档列表)"]
    P1 -.-> U5["/posts/my-first-post/"]
    P2 -.-> U6["/posts/hugo-blog-guide/"]
{{< /mermaid >}}

### 2. 统一文章原型模板：`archetypes/default.md`

```yaml
---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
#slug: ""
#description: "Meta标签 页面描述"
#summary: "文章预览 内容摘要"
date: {{ .Date }}
#lastmod: {{ .Date }}
draft: false
categories: []
tags: []
---
```

**新建与预览效果**：运行 `hugo new content/posts/my-first-post.md` 编写正文后，执行 `hugo server` 即可看到文章详情页与按年归档列表页：

{{< gallery cols="2" >}}
![文章详情页实拍](images/03-article-toc.png "文章详情页实拍：居中宽屏排版与代码块，右侧自动生成悬浮目录 TOC")
![文章归档列表页实拍](images/04-posts-archive.png "文章归档页实拍：写作热力图与按年份自动分组列表")
{{< /gallery >}}

### 3. 批量为旧笔记补全 Front Matter

如果要把大量已有 Markdown 笔记迁移进博客，可使用内置脚本 `tools/add_frontmatter.py`（自动读取文件原始创建时间并先做备份）：

```powershell
# 预览模式（不修改原文件）
python tools/add_frontmatter.py -p content/posts/

# 正式批量添加
python tools/add_frontmatter.py content/posts/
```

---

## 阶段五：零服务器评论系统（Giscus 增强版）

### 1. GitHub 仓库准备（3 步）

1. 新建一个 **Public（公开）** 仓库专门存放评论（如 `yourname/myblog-comment`）。
2. 访问 [https://github.com/apps/giscus](https://github.com/apps/giscus) 安装 **Giscus App** 并授权给该评论仓库。
3. 在评论仓库的 **Settings → General → Features** 中勾选 **Discussions**。

### 2. 在 `giscus.app` 获取 4 个核心参数

打开 [https://giscus.app/zh-CN](https://giscus.app/zh-CN) 输入 `用户名/评论仓库名`，确认通过校验后，Discussion 分类推荐选 **`Announcements`**（防止访客随意在讨论区发灌水贴），即可复制页面底部生成的 4 个参数：

![giscus.app 中文配置页实拍](images/05-giscus-config.png "giscus.app 配置页实拍：核对仓库通过检查、选择 Announcements 分类并获取 4 个核心参数")

### 3. 写入增强版模板：`layouts/_partials/comments.html`

增强版实现了**多语言路径标准化**（中英文同一文章共用评论区）与 **MutationObserver 实时深浅主题同步**：

```html
{{/* giscus 评论系统组件 - 增强版 */}}
{{- $giscusLang := "zh-CN" -}}
{{- if eq .Language.Lang "en" -}}
  {{- $giscusLang = "en" -}}
{{- end -}}

{{- $commentTerm := strings.Replace .RelPermalink "/" "" 1 -}}
{{- if eq .Language.Lang "en" -}}
  {{- $commentTerm = strings.Replace $commentTerm "en/" "" 1 -}}
{{- end -}}

<div class="giscus-comments">
  <script src="https://giscus.app/client.js"
          data-repo="你的用户名/你的评论仓库"
          data-repo-id="你的仓库ID"
          data-category="Announcements"
          data-category-id="你的分类ID"
          data-mapping="specific"
          data-term="{{ $commentTerm }}"
          data-strict="1"
          data-reactions-enabled="1"
          data-emit-metadata="0"
          data-input-position="top"
          data-theme="preferred_color_scheme"
          data-lang="{{ $giscusLang }}"
          data-loading="lazy"
          crossorigin="anonymous"
          async>
  </script>

  <script>
    (function() {
      function sync() {
        const iframe = document.querySelector('iframe.giscus-frame');
        if (iframe) {
          iframe.contentWindow.postMessage({
            giscus: { setConfig: { theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' } }
          }, 'https://giscus.app');
        }
      }
      new MutationObserver(() => sync()).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
      window.addEventListener('message', (e) => {
        if (e.origin === 'https://giscus.app' && e.data?.giscus?.discussion) sync();
      });
    })();
  </script>
</div>
```

{{< alert "circle-info" >}}
**开启实时评论邮件提醒**：前往评论仓库右上角点击 **Watch → Custom → 勾选 Discussions**（或选 **All Activity**），并在 GitHub `Settings → Notifications` 确认开启邮件通知。博客上线后还可在评论仓库根目录新建 `giscus.json`（`{"origins": ["https://blog.myzhenming.com"]}`）限定仅允许你的域名加载评论。
{{< /alert >}}

---

## 阶段六：GitHub Actions + GitHub Pages 全自动部署

### 1. CI/CD 自动构建流水线流程图

{{< mermaid >}}
flowchart TD
    P["本地或 CMS 推送到 main 分支"] --> CO["1. Checkout 拉取完整历史"]
    CO --> GO["2. Setup Go (按 go.mod 版本)"]
    GO --> HU["3. 安装 Hugo Extended 0.172.2"]
    HU --> CP["4. configure-pages 读取线上域名"]
    CP --> BD["5. hugo --gc --minify --baseURL"]
    BD --> UP["6. upload-pages-artifact 打包 ./public"]
    UP --> DP["7. deploy-pages 发布至全球 CDN"]
{{< /mermaid >}}

### 2. 配置 `.gitignore` 与工作流 `.github/workflows/hugo.yaml`

在 `.gitignore` 中忽略 `/public/`、`/resources/_gen/` 与 `.hugo_build.lock`，然后创建 `.github/workflows/hugo.yaml`：

```yaml
name: Deploy Hugo site to Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

defaults:
  run:
    shell: bash

jobs:
  build:
    runs-on: ubuntu-latest
    env:
      HUGO_VERSION: 0.172.2
      TZ: Asia/Shanghai
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        with:
          submodules: recursive
          fetch-depth: 0

      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version-file: go.mod

      - name: Install Hugo Extended
        run: |
          mkdir -p "${HOME}/.local/bin"
          curl -sL "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-amd64.tar.gz" \
            | tar -xz -C "${HOME}/.local/bin" hugo
          echo "${HOME}/.local/bin" >> "${GITHUB_PATH}"
          "${HOME}/.local/bin/hugo" version

      - name: Setup Pages
        id: pages
        uses: actions/configure-pages@v5

      - name: Build with Hugo
        env:
          HUGO_CACHEDIR: ${{ runner.temp }}/hugo_cache
          HUGO_ENVIRONMENT: production
        run: |
          hugo --gc --minify --baseURL "${{ steps.pages.outputs.base_url }}/"

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./public

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### 3. 开启 Pages 并推送上线

1. 在 GitHub 新建公开仓库（如 `yourname/myblog`）。
2. 进入仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 本地提交并推送：

```powershell
git init -b main
git add .
git commit -m "init: Hugo blog with Congo theme and GitHub Actions"
git remote add origin https://github.com/你的用户名/myblog.git
git push -u origin main
```

---

## 阶段七：无头 CMS 后台（Sveltia CMS 5.x + Cloudflare Workers）

加上 **Sveltia CMS** 后，在任何设备的浏览器打开 `/admin/` 即可用 GitHub 登录，可视化编辑文章、上传图片并一键触发线上自动更新。

### 1. OAuth 登录认证与自动发布时序图

{{< mermaid >}}
sequenceDiagram
    actor User as 博主浏览器
    participant CMS as Sveltia CMS (/admin/)
    participant Worker as Cloudflare Worker (cms-auth)
    participant GH as GitHub App 与博客仓库
    participant Actions as GitHub Actions

    User->>CMS: 打开 /admin/ 并点击「使用 GitHub 登录」
    CMS->>Worker: GET /auth?provider=github&site_id=博客域名
    Worker->>Worker: 校验 ALLOWED_DOMAINS 白名单与 CSRF Cookie
    Worker-->>User: 302 重定向到 GitHub OAuth 授权页
    User->>GH: 确认授权 Sveltia-CMS GitHub App
    GH-->>Worker: 回调 GET /callback?code=...&state=...
    Worker->>GH: 使用加密 Secret 换取 Access Token
    Worker-->>CMS: postMessage 安全传回 Token（校验 Origin）
    User->>CMS: 可视化编辑文章并点击发布
    CMS->>GH: 自动 Commit 到 main 分支
    GH->>Actions: 触发构建并更新线上博客
{{< /mermaid >}}

{{< alert "circle-info" >}}
**区分两个地址，别混淆**：
- **CMS 后台管理页面**：`https://blog.myzhenming.com/admin/`（平时打开写文章的地址）
- **CMS 登录认证接口域名**：`https://cms-auth.myzhenming.com`（仅写在 `config.yml` 的 `base_url` 中负责 OAuth 回调，直接浏览器访问其根路径返回 404 属于正常现象）
{{< /alert >}}

### 2. 四步完成部署与配置

1. **部署 `sveltia-cms-auth` 到 Cloudflare Workers**：
   - 使用官方一键部署：[Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth)。
   - 在 Worker 的 **Settings → Domains & Routes** 绑定你在 Cloudflare 托管的独立子域名（如 `cms-auth.myzhenming.com`），避免国内环境无法直连 `*.workers.dev`。
   - 添加明文环境变量 `ALLOWED_DOMAINS`，填入允许登录的域名（如 `blog.myzhenming.com, yangzhen1317.github.io, localhost, cms.netlify.com`）。

2. **创建并按最小权限安装 GitHub App**：
   - 在 GitHub 创建 GitHub App，**Callback URL** 填写 `https://cms-auth.myzhenming.com/callback`，权限仅勾 `Metadata: Read-only`、`Contents: Read & write`、`Pull requests: Read & write`，记录 **Client ID** 并生成 **Client Secret**。
   - 点击 **Install App → Only select repositories**，仅授权给博客仓库：

   ![GitHub App 最小权限安装实拍](images/06-github-app-install.png "GitHub App 安装实拍：仅授予元数据只读与代码/PR 读写，遵循最小权限原则")

3. **写入 Cloudflare Worker 加密密钥**：
   - 进入 `sveltia-cms-auth` → **Settings → Variables and Secrets**，以 **Secret（加密）** 形式添加 `GITHUB_CLIENT_ID` 与 `GITHUB_CLIENT_SECRET`。

4. **配置前端入口与 `config.yml`（适配 Sveltia CMS 5.x）**：
   - `static/admin/index.html`：引入最新稳定版 `@sveltia/cms`（避免锁死旧版 `^0.50.0`）：
     ```html
     <!doctype html>
     <html>
     <head>
       <meta charset="utf-8" />
       <meta name="viewport" content="width=device-width, initial-scale=1.0" />
       <meta name="robots" content="noindex" />
       <title>Content Manager</title>
     </head>
     <body>
       <script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js"></script>
     </body>
     </html>
     ```
   - `static/admin/config.yml` 后端核心配置：
     ```yaml
     backend:
       name: github
       repo: 你的用户名/myblog
       branch: main
       base_url: https://cms-auth.你的域名
       skip_ci: false   # Sveltia CMS 5.x 新参数，替代旧教程已移除的 automatic_deployments: true
     ```

推送生效后，打开 `/admin/` 即可看到清爽的中文后台登录页：

![Sveltia CMS 5.x 线上后台实拍](images/07-sveltia-cms-login.png "Sveltia CMS 5.x 后台实拍：零报错加载，支持 GitHub 一键登录与访问令牌登录")

---

## 阶段八：Cloudflare 自定义域名绑定与 HTTPS

以将博客绑定至独立子域名 `blog.myzhenming.com`（保留原有根域名站点不变）为例：

1. **Cloudflare 添加 CNAME 解析**：
   - `Type`: `CNAME` ｜ `Name`: `blog` ｜ `Target`: `你的用户名.github.io`
   - 首次绑定先选 **仅 DNS（灰云）**，以便 GitHub 顺利验证 DNS 并签发 HTTPS 证书；证书生效后如开启小黄云代理，需确认 Cloudflare SSL/TLS 模式为 **Full**。
2. **关闭 Rocket Loader™**：进入 Cloudflare 域名 **Speed → Optimization**，关闭 **Rocket Loader™**，防止重写脚本导致站内搜索或 CMS 异常。
3. **GitHub Pages 绑定自定义域名并开启 Enforce HTTPS**：
   进入仓库 **Settings → Pages → Custom domain**，填入 `blog.myzhenming.com` 保存，待显示绿色 `✓ DNS check successful` 后勾选 **Enforce HTTPS**：

   ![GitHub Pages 自定义域名与 HTTPS 实拍](images/08-github-pages-https.png "GitHub Pages 自定义域名配置实拍：DNS check successful 与 Enforce HTTPS 双绿勾确认")

4. **同步站点配置并推送重建**：
   - `config/_default/hugo.toml`：`baseURL = "https://blog.myzhenming.com/"`
   - `static/admin/config.yml`：`site_url` 与 `display_url` 更新为 `https://blog.myzhenming.com/`
   - 新增 `static/CNAME` 文件，内容写一行 `blog.myzhenming.com`
   - 推送至 `main` 分支后，GitHub Actions 自动以新域名重建全站链接与 RSS/Sitemap。

---

## 实战排错急救手册（7 大真实报错汇总）

| # | 报错现象 | 根本原因 | 一键解决方案 |
| --- | --- | --- | --- |
| 1 | `function "hasSuffix" not defined` | Windows 系统 `PATH` 中旧版 `hugo.exe` 覆盖了新版 | `Get-Command hugo -All` 排查，替换为最新 Hugo Extended 并删掉多余副本 |
| 2 | `cascade._target` / `cascade.target.language` removed | Hugo `v0.150+` 移除了旧版级联目标语法 | 改为 `[cascade.target.sites.matrix]` + `languages = "zh-hans"` |
| 3 | `unknown output format "articles" for kind "home"` | 复制了旧教程作者私有的自定义输出格式 | `hugo.toml` 中 `[outputs]` 改为 `home = ["HTML", "RSS", "JSON"]` |
| 4 | `languageCode` / `languageName` deprecated 警告 | Hugo `v0.158+` 更名语言配置键 | 分别替换为 `locale` 和 `label` |
| 5 | 首页头像不显示 | 配置写了 `img/author.webp`，图片却放在了 `assets/` 根目录 | 将图片移动到 `assets/img/author.webp` |
| 6 | `git push` 报 403 `denied to <旧账号>` | Windows 凭据管理器里缓存了另一个 GitHub 账号的 Token | 默认浏览器切回目标账号，执行 `git credential-manager github logout <旧账号>` 后重新 `git push` 授权 |
| 7 | 打开 `/admin/` 提示「CMS 配置中存在错误」 | Sveltia CMS 5.0 移除了旧教程的 `automatic_deployments` | 在 `static/admin/config.yml` 中替换为 `skip_ci: false` |

---

## 日常写作双模式工作流与命令速查卡

建好博客后，你可以随时在「浏览器在线写作」与「本地 Markdown 写作」之间自由切换，二者共享同一个 Git 仓库：

{{< mermaid >}}
flowchart LR
    M1["方式 A：浏览器打开 /admin/ (Sveltia CMS)"] --> GIT["GitHub 仓库 main 分支"]
    M2["方式 B：本地 Obsidian / VS Code + git push"] --> GIT
    GIT --> GHA["GitHub Actions 自动编译 (约 40 秒)"]
    GHA --> LIVE["https://blog.myzhenming.com/ 实时更新"]
{{< /mermaid >}}

### 常用命令速查表

| 日常场景 | 命令 | 说明 |
| --- | --- | --- |
| 新建文章 | `hugo new content/posts/my-post.md` | 自动套用 `archetypes/default.md` 模板 |
| 本地实时预览 | `hugo server`（含草稿加 `-D`） | 打开 `http://localhost:1313/`，保存即热更新 |
| 本地生产构建检查 | `hugo --gc --minify` | 与线上一致的压缩构建校验，提前发现报错 |
| 推送发布上线 | `git add . ; git commit -m "post: xxx" ; git push` | 推送后自动触发 GitHub Actions 上线 |
| 一键升级 Congo 主题 | `hugo mod get -u` | 更新 `go.mod` / `go.sum` 后推送即可 |
| 批量补 Front Matter | `python tools/add_frontmatter.py content/posts/` | 迁移旧笔记时自动生成元数据与备份 |

### 进阶优化清单
- **自定义网站图标（Favicon）**：到 [favicon.io](https://favicon.io/favicon-converter/) 生成图标包，解压全部文件放入 `static/` 即可覆盖默认图标。
- **流量统计**：在 `config/_default/hugo.toml` 启用 Google Analytics，或在 `params.toml` 接入更轻量的 Umami / Plausible。
- **自定义社交图标**：如需展示 Congo 未内置的平台图标，下载对应 SVG 放入 `assets/icons/<名称>.svg` 并在 `languages.zh-Hans.toml` 的 `links` 中引用即可。
