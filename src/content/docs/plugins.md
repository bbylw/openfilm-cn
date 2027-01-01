插件让 OpenFilm 多会一种工作。它是一个文件夹：教给智能体的技能，以及对话之外能看到的工作台或动作。只在对话里起作用的叫技能；在对话之外也有界面的，才叫插件。

OpenFilm 自带的插件就按同样的方式写成，包括剪辑（Cut）、画布（Canvas）、数字人（Avatar）、放映（Screening，也是应用的聊天里看到的项目）、声音（Sound）和浏览器（Browser），以及一百多个连接器。它们和你写的插件走同一条上架路径。

## 文件夹结构

插件遵循 **Agent Plugin 1.0** 规范：任何智能体都能读的部分（技能与 MCP 服务）按通用格式写；OpenFilm 自己的扩展放在 `extensions["dev.openfilm"]` 里，其他客户端会忽略它。

```text
my-plugin/
  plugin.json       清单：名称、版本、说明，以及 OpenFilm 扩展
  skills/<name>/    技能文件夹，每个含一个 SKILL.md
  mcp.json          MCP 服务（可选）
  package.json      需要运行的东西（可选）
  server.mjs        服务端代码（可选）
  index.html        作为工作台展示的页面（可选）
```

- 顶层只有一个 `SKILL.md` 的文件夹是技能，不是插件；它用旁边的 `openfilm.json` 描述展示方式。
- 技能只负责教学，没有动作、工作台、标签或区块；在对话之外做事的才是插件。
- 为其他智能体写的插件也能读：没有 OpenFilm 命名空间的 Agent Plugin，或 Claude Code、Codex 的插件清单，其中的技能会提供给 OpenFilm 的智能体，远程 MCP 服务会作为连接器。

## plugin.json

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "grade",
  "version": "1.0.0",
  "description": "Color grading: scopes, wheels and LUTs, for the person and the agent.",
  "license": "MIT",
  "extensions": {
    "dev.openfilm": {
      "title": { "en": "Grade", "zh-CN": "调色" },
      "summary": { "en": "Grade the picture with scopes and wheels." },
      "category": "picture",
      "requires": ["film"],
      "workbench": "grade",
      "opens": ["**/*.cube"]
    }
  }
}
```

顶层字段：

| 字段 | 说明 |
| --- | --- |
| `name` | 小写字母与数字，单词之间用单个连字符 |
| `version` | `1.2.3` 形式 |
| `description` | 一句话说明 |
| `author`、`license`、`repository`、`keywords` | 作者、许可、代码库与关键词 |

`extensions["dev.openfilm"]` 里的字段决定人们怎样看到它：

| 字段 | 说明 |
| --- | --- |
| `title`、`summary`、`icon` | 按语言写的标题、简介与图标 |
| `category` | `material` 素材、`edit` 剪辑、`picture` 画面、`sound` 声音、`recipe` 整种影片的配方、`tool` 工具 |
| `profile` | 展示档案：`difficulty`（上手难度 1–5）、`ease`（学会后省力程度 1–5）、`audience`（给谁用，按语言）、`cost`（`free` 或会调用付费生成服务的 `generation`）、`details`、`needs` |
| `requires` | 依赖的其他插件，如 `film`、`media` |
| `workbench` | 工作台名称 |
| `tab`、`blocks`、`opens` | 标签、区块，以及它打开的文件模式；例如 `film.html` 是项目文件，所以任何地方克隆来的影片在 Studio 打开前就已是项目 |
| `parts` | 项目里属于外层项目的子文件夹，如 `["parts/*", "covers/*"]` |
| `shares` | 随项目在社区分享时一并带走、保存在 `.openfilm/` 下的文件；项目 id、历史、对话和缓存永不带走 |
| `actions` | 动作及其快捷键：OpenFilm 方案（`mod+shift+b`）、Premiere Pro 方案（`premiere`）、Final Cut Pro X 方案（`fcp`） |
| `shortcuts`、`fixed` | 固定按键与永久不变的键位 |
| `permissions` | 需要的权限与理由，例如网络域名、程序、密钥 |

插件自己的顶部栏按钮可设置其快捷键；关掉插件时，它的键位一起停用，用户自定义方案里给它的键位则保留。个人或项目的显示设置和偏好，保存在 `.openfilm/` 的相应文件里。

## 它怎样被列出

社区窗口按做一部片子的顺序列出工作台和技能，每一项都带有自己的分类。`profile` 里的字段都是可选的：

- `difficulty`：第一次得到结果前要学多少，1（谁都能立刻上手）到 5（专业级）。
- `ease`：学会之后得到结果要费多少力，1（全靠手动）到 5（对智能体说一句话）。
- `audience`：给谁用，按语言写。
- `cost`：`free`，或者用它会借助付费服务生成媒体时为 `generation`。
- `details`：用来做什么、怎么用，按语言一条一行，如 `When to use it: …`。
- `needs`：OpenFilm 之外还需要什么，按语言，最多 300 字符。

它怎么用（工作台、标签、对话还是命令）由它带来的内容决定，不需要另外声明。

文件夹顶层的 `README.md` 是它的详细介绍，可以带图、录屏和表格；旁边放同名的 `README.zh-CN.md` 时，页面也会按对应语言展示。README 里单独占一行的图片会整张显示，录屏（如 `![](media/demo.mp4)`）也可以直接播放。

## 技能在插件里

技能放在 `skills/<name>/`，每个有 `SKILL.md`，开头是带 `name` 和 `description` 的 front matter，后面写工作方式。与插件同名的那个技能，就是智能体被教会使用这个插件时读的内容。

`description` 决定智能体是否选它：所有已启用技能的全名和描述都会放在对话开始处的列表里，只有选中后才读正文。因此：

- 第一句单独写清它是做什么的；
- 用所有人都能理解的直白英文书写，不需要堆关键词；
- Agent Skills、Claude、Codex 都按同一方式读取。

写具体内容的要点与独立技能相同，详见 [写技能](skills.md)。

## mcp.json 与连接器

`mcp.json` 声明插件带的 MCP 服务（可选）。连接器通常只有一个 `mcp.json`，指向某个服务自己的 MCP 服务器。运行在用户电脑上的本机程序（`mcp.json` 里的 `stdio`）会被当作代码审核；通过网址访问的不算程序。

## 放在哪里

- 个人技能与插件文件夹：macOS 是 `~/Movies/OpenFilm/Skills`，其他系统是 `~/Videos` 目录下的 `OpenFilm\Skills`；也可以用环境变量 `OPENFILM_SKILLS` 指定其他位置。
- 项目自带的：放在项目的 `skills/` 文件夹里，随项目走。

Studio 的社区窗口（OpenFilm 菜单，或聊天输入框旁的指南针图标）会把它们列在「已添加」下并给一个开关：有页面时作为工作台，否则作为技能。

## 新编辑器与桌面版

如果你要写新的编辑器，请面向桌面版；浏览器版保持在 Cut 与 Canvas 的 1.0 编辑器集合。新的编辑器清单里不要写 `web`，Studio 会在列出和加载之前过滤可用编辑器，并保留应用的插件与启动偏好。

## 动作与快捷键

动作在清单里声明：`id`、所在标签、OpenFilm 键位方案里的组合（`mod+shift+b`，修饰键顺序是 `ctrl`、`mod`、`alt`、`shift`，`mod` 在 Mac 上是 ⌘，其他平台是 Ctrl），以及 Premiere Pro（`premiere`）、Final Cut Pro X（`fcp`）里对应的键。`fixed` 是永远不变的键，`held` 表示按住一个动作的键再按另一个。每个动作按语言写 `title`。

插件代码可以用 `keyAction(event)` 读取按键，用 `hintOf(currentKeymap(), id, MAC)` 或 `useKeyHint()` 显示键位；测试可从 `openfilm/studio` 引入 `keyTableOf`、`schemeKeymap`、`actionOf`、`conflictOf` 检查键表。Cut 声明了基础编辑键（播放/暂停、撤销、重做、剪切、复制、粘贴、复制一份、删除、全选、加入聊天），插件不能再声明同名动作。

## 权限与审核

所有能运行的东西都要满足开发者政策：

- 用开源许可发布，带上源码，不发布编译好的程序、压缩包或混淆代码；
- 清单里声明的每个网址、读写行为、要运行的程序、要用的密钥，都必须和代码真实用到的一致，并且写明理由；
- 不声明用不到的东西；不在运行时从别处下载代码；
- 名称、标题、简介与详情要和实际行为一致。

发布前先在本机检查文件夹：

```bash
npx openfilm publish ./my-plugin
```

它运行的是和社区相同的扫描与校验，会告诉你发现的每一处问题。它不会上传；确认无误后，在社区页点发布。

社区里的作品还分三档审核：素材类（无代码）、技能与成片、工作台与连接器（可能带程序）。带脚本的技能在添加前会询问用户；项目的技能默认关闭，等用户允许后才启用。

## 相关页面

- 技能正文怎么写：[写技能](skills.md)
- 社区审核、版本、撤回与举报：[分享到社区](community.md)
- 代码、成片与素材的许可：[许可与署名](licensing.md)
