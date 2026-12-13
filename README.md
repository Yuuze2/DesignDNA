# DesignDNA

**把喜欢的网站设计，变成下一个项目可以复用的风格。**

DesignDNA 是一个运行在本机的个人网页设计图库。保存一个网址，比较不同设计，单独收藏配色、字体或按钮，再把组合交给 Codex，或者直接导出 HTML、CSS 和 Design Tokens。

[快速开始](#快速开始) · [组合示例](#试做一套混合风格) · [接入 Codex](#接入-codex) · [命令行](#命令行) · [数据与隐私](#数据与隐私)

![DesignDNA 图库，展示 Linear、Apple、Fortiche 等设计在同一份 Orbit 内容上的效果](docs/gallery.png)

## 为什么用同一份内容做对比

看中一个网站时，很难分清自己喜欢的是产品照片、品牌，还是页面本身的设计。DesignDNA 用虚构的城市声音档案 **Orbit Studio** 作为共同样本。切换风格时，标题、文案和主要操作保持一致。这样更容易看出，居中留白、紧凑排版、明暗层次分别带来了什么变化。

- **浏览和对比**　并排查看两套样页，切换桌面与手机尺寸，在原创示例和本地采集的实拍之间切换。
- **按局部收藏**　只保存喜欢的导航、标题或卡片，在备注里写下场景和想避开的元素。
- **组合与导出**　选一套基础风格，再逐项覆盖。结果可以保存为命名方案，也能导出成独立文件。
- **在项目中复用**　用 Codex Skill 按需读取风格包，结合现有技术栈实现页面，再用 Playwright 检查交互和布局。

## 快速开始

本项目使用 Node.js 24、pnpm 12、Next.js、React 和 TypeScript。浏览图库、组合风格与导出文件无需 API Key，也无需配置数据库。

```sh
git clone https://github.com/Yuuze2/DesignDNA.git
cd DesignDNA
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

打开 [本机图库](http://127.0.0.1:4377)。开发时可用 `pnpm dev`。macOS 用户也可以双击仓库内的 `启动审美库.command`。

首次启动会从仓库中的原创封面和设计规则生成 12 套本地样页。再次运行只补齐缺失条目。**安装好依赖后，即使离线也能浏览这些样页。**

需要采集网页、生成新封面或运行浏览器测试时，使用本机 Google Chrome，或在项目目录安装 Playwright 配套的 Chromium。

```sh
pnpm exec playwright install chromium
```

## 试做一套混合风格

以一个个人主页为例，保留 Apple 风格的居中构图和留白，换成 Linear 的近黑配色和 Stripe 的小圆角按钮。

1. 打开 **组合风格**，选择 **Apple** 作为基础。
2. 把 **配色** 改为 **Linear**，把 **按钮** 改为 **Stripe**。其他项目保持「跟随基础风格」。
3. 切换到手机预览，观察标题断行和按钮位置。输入「夜航」并点击 **保存为新组合**。
4. 在 **风格组合** 中打开「夜航」，点击 **复制 Codex 指令**，或用下面的命令导出。

![组合面板，左边是深色的 Orbit 预览，右边按属性指定 Apple、Linear 和 Stripe](docs/mix.png)

```sh
node scripts/dna.mjs export apple '{"colors":"linear","button":"stripe"}' ./exports/night
```

打开 `exports/night/preview.html` 即可查看效果。示例使用 **12vw** 的桌面边距、**#08090a** 背景和 **4px** 的按钮圆角。这些数值是 Orbit 样页的设计参数。导出时请选择尚不存在的目录。

| 想复用的内容 | 在风格包中查看 |
| --- | --- |
| 构图、排版、适用场景 | `DESIGN.md` |
| 颜色、字重、留白、圆角、时长 | `tokens.json` |
| 可移植的 CSS 变量和组件样式 | `theme.css`，选择器限定在 `.dna` 内 |
| 可独立打开的完整示例 | `preview.html` |
| 导航、首屏、按钮、卡片和动效 | `components/`、`motion.md` |
| 组合中的各项来源 | 导出目录中的 `references.json` |

## 收集自己的参考网站

点击 **收藏网站**，粘贴公开的 HTTP 或 HTTPS 网页地址。已有的演示风格可打开详情，展开 **采集记录**，点击 **采集网站**。首批演示只随仓库分发原创样页，实拍由你在本地按需生成。

采集器使用独立浏览器上下文，分别以 **1440 × 900** 和 **390 × 844** 取样。它记录 DOM 节点的计算样式、布局位置、常见颜色和间距，并比较指针移入和滚动前后的状态。动态内容、地区弹窗和字体加载会影响结果，采集后可以对照截图校准。

新增网址会生成一份规则推导的初稿。点击爱心收藏整套，或进入详情勾选喜欢的局部，填写个人评价和避免项，最后点击 **保存偏好**。重新采集时，个人评价独立保留。

<details>
<summary><strong>查看 12 套内置参考与设计侧重点</strong></summary>

| 风格 | 观察重点 | 适合尝试 |
| --- | --- | --- |
| Apple | 居中留白、产品叙事 | 产品发布页 |
| Linear | 暗色层次、细边框 | AI 产品与 SaaS |
| Stripe | 渐变、商业排版 | 服务官网 |
| Vercel | 黑白对比、几何网格 | 开发者工具 |
| Fortiche | 海报大字、影像构图 | 个人作品集 |
| Notion | 标题层级、纸面感 | 文档与知识产品 |
| Airbnb | 图片比例、搜索入口 | 商品与生活服务 |
| Figma | 几何模块、鲜明配色 | 创意工具 |
| GitHub | 功能分区、信息密度 | 协作与管理平台 |
| Aesop | 暖色底、编辑式排版 | 品牌与零售 |
| Nothing | 工业材质、等宽编号 | 硬件产品 |
| 少数派 | 中文行距、栏目组织 | 博客与内容社区 |

</details>

## 接入 Codex

Skill 是可选的。单独使用图库时可以跳过本节。以下命令适用于安装了 zsh 的 macOS 或 Linux 环境，在仓库根目录执行。安装脚本只在目标目录尚不存在时复制文件。

```sh
mkdir -p "$HOME/.codex/skills"
test -e "$HOME/.codex/skills/design-dna" || cp -R skill/design-dna "$HOME/.codex/skills/"
```

Skill 的默认仓库路径是 `~/Documents/Codex/DesignDNA`。如果克隆到了别处，请将已安装的 `~/.codex/skills/design-dna/scripts/dna` 最后一行改为指向实际的 `scripts/dna.mjs`。可以从任意目录执行下面这条命令核对资料库路径。

```sh
~/.codex/skills/design-dna/scripts/dna root
```

在 Codex 新对话里试试这些请求。

> $design-dna 从我的收藏里挑三套适合中文技术博客的风格，比较长文阅读体验。

> $design-dna 按「夜航」组合修改当前项目的首页，保留已有导航和登录逻辑。

> $design-dna 只借用 Fortiche 的标题排版，不改动页面配色。完成后检查手机上的换行。

Skill 读取与任务相关的风格包和个人偏好。需要视觉校准时，由 Codex 查看截图并调整设计规则。应用到项目后，Skill 指导 Codex 对照本地截图，最多进行三轮修正。浏览器检测结果与视觉判断分别保留。

## 命令行

只使用 CLI 时，安装依赖后先运行 `pnpm run gallery:init`。已运行过 `pnpm build`、`pnpm start` 或 `pnpm dev` 可跳过初始化。

```sh
# 检索多种设计特点，查看一个风格的详细规则
node scripts/dna.mjs search 暗色 留白
node scripts/dna.mjs show linear

# 添加公开页面。对已有地址重新采集时追加 --refresh
node scripts/dna.mjs add https://playwright.dev/

# 保存命名方案并列出方案 ID
node scripts/dna.mjs save 夜航 apple '{"colors":"linear","button":"stripe"}'
node scripts/dna.mjs plans

# 检查开发中的本地页面，输出三张截图和 report.json
node scripts/dna.mjs audit http://127.0.0.1:3000 ./dna-audit/round0
```

| 组合键 | 作用 | 组合键 | 作用 |
| --- | --- | --- | --- |
| `colors` | 背景、文本、强调色 | `typography` | 标题字体与字重 |
| `layout` | 构图和留白 | `motion` | 动效建议和时长 |
| `button` | 按钮造型 | `card` | 卡片圆角与规则 |
| `navbar` | 导航呈现 | `hero` | 首屏主视觉 |

## 数据与隐私

| 目录 | 保存内容 | Git 默认行为 |
| --- | --- | --- |
| `demo/covers/` | 12 张原创 Orbit 封面 | 跟踪 |
| `library/` | 本地风格包、网页截图、测量记录与校准文件 | 忽略 |
| `preferences/` | 个人喜好、备注和避免项 | 忽略 |
| `combinations/` | 已保存的混合方案 | 忽略 |
| `exports/`、`dna-audit*/` | 导出结果与本地检查报告 | 忽略 |

默认数据目录是仓库根目录。设置 `DNA_HOME` 可以切换到另一份资料库。备份时将 `library/`、`preferences/`、`combinations/` 一起复制，保持风格 ID 与个人记录对应。

本地服务默认监听 `127.0.0.1:4377`。采集会访问目标网站和页面引用的外部资源。请只输入公开链接，避免携带登录凭证、临时签名或个人信息。导出到其他目录时，分享前检查来源网址、截图和备注。

## 开发与验证

```mermaid
flowchart LR
  A[公开网页] --> B[Playwright 采集]
  B --> C[样式测量与截图]
  C --> D[本地风格包]
  E[内置规则与原创封面] --> D
  D --> F[Next.js 图库]
  F --> G[收藏与组合]
  G --> H[Codex Skill]
  G --> I[HTML / CSS / JSON]
  H --> J[本地页面检查]
```

- `app/` 提供图库和本地 API。界面与 CLI 共用 `collector/store.mjs` 的读写逻辑。
- `collector/styles.mjs` 定义内置样式与属性覆盖规则，`collector/render.mjs` 生成 Orbit 样页和主题样式。
- `scripts/` 提供命令行、视觉检查和端到端测试。Skill 的使用规则见 [SKILL.md](skill/design-dna/SKILL.md)。

```sh
pnpm build
pnpm test
```

测试在临时资料库中启动本地服务，默认使用端口 `4389`。用例覆盖收藏与备注、组合、重启持久化、跨目录导出，以及 12 套内置样页和 1 套混合样页在 **1440、768、390** 三种宽度的布局与交互。需要验证公开网址的采集流程时，可另行运行 `TEST_URL=https://playwright.dev/ pnpm test`。
