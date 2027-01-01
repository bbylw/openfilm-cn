这一页带你在几分钟内做完第一部影片：装好技能，对智能体说一句话，在 Studio 里看片、改片，最后导出 MP4。

开始之前，请确认电脑上已安装 **Node.js 22.2+** 与 **ffmpeg**。

## 1. 添加技能

```bash
npx skills add openfilm/openfilm
```

这条命令教会 Claude Code、Codex、Cursor 和其他支持 Skill 的智能体用 OpenFilm 做影片。它只安装一份技能说明，不会替你安装剪辑软件。

> 也可以直接用桌面版：打开 [openfilm.dev](https://openfilm.dev/)，下载 macOS 或 Windows 客户端，所需的一切与内置智能体都已经装好。

## 2. 对智能体说一句话

在一个空文件夹里打开编程智能体，像给剪辑师交代一样告诉它要做什么：

> 给我的 CLI 做一个 20 秒的发布视频，加上音乐。

说清楚视频讲什么；手上有的素材也一起给它：视频、音乐、logo、脚本、产品截图。智能体会运行 `npx openfilm`，读它打印出来的手册，然后写出影片：`film.html`、镜头页面与 `assets/` 素材。

不支持 Skill 的智能体同样可以做：只要说「用 npx openfilm 做一个视频」，它就会去读 OpenFilm 的使用说明。

## 3. 在 Studio 里观看和编辑

智能体会用 `npx openfilm open` 在 Studio 里打开影片。Studio 在你自己的电脑上运行，并在浏览器里打开；它跟着智能体走，智能体保存的每个文件，几秒内就会显示出来。

你可以在画面里点任何东西直接修改：文字、颜色、位置、大小。也可以在时间轴上修剪和移动片段。你的修改会写进 `film.html`，所以智能体也能看到，并在此基础上继续工作。

自己打开 Studio：

```bash
npx openfilm open
```

第一次运行时，OpenFilm 会下载用来绘制影片的浏览器，大约 100 MB。

## 4. 渲染成片

```bash
npx openfilm film render
```

MP4 会保存在 `film.html` 旁边，以文件夹命名。常用选项：

```bash
# 输出 3840 像素宽的 4K 画面
npx openfilm film render --4k

# 提高帧率到 60fps
npx openfilm film render --fps 60

# 两样一起用
npx openfilm film render --4k --fps 60 --out my-launch.mp4
```

## 继续修改

用平常的话提出修改就行：

- 「把标题放大一点。」
- 「第三个镜头卡在节拍上剪。」
- 「加一张路线地图。」
- 「把第三镜改成三天分屏。」

智能体修改的就是你在 Studio 里编辑的同一批文件。你的手动改动存在片段的 `overrides` 里，它重写页面后也仍然生效。完整的修改方式见 [Studio 编辑器](studio.md)，命令行选项见[命令行](cli.md)。

## 其他安装方式

### 桌面版

适合想开箱即用的人和团队。下载对应系统的安装包，打开后就有内置智能体；你平时用 Claude Code 或 Codex 的话，也能直接接上。

- [下载 macOS 版](https://openfilm.dev/download/desktop/mac/x64/OpenFilm-x64.dmg)
- [下载 Windows 版](https://openfilm.dev/download/desktop/win/x64/OpenFilm-Setup-x64.exe)
- [下载 Linux 版](https://openfilm.dev/download/desktop/linux/x64/OpenFilm-x64.deb)

装了桌面版之后，在「设置 · MCP」里有一句话，直接发给你的智能体，它就会在你开着的 OpenFilm 里干活。

### 只能用 MCP 的应用

比如 Claude 桌面版。把 OpenFilm 加进它的 MCP 设置，它就能打开项目、读技能、写片子、看画面并导出：

```json
{
  "mcpServers": {
    "openfilm": {
      "command": "npx",
      "args": ["-y", "openfilm@latest", "mcp"]
    }
  }
}
```

### 作为编辑器的 agent plugin

```bash
# Codex
codex plugin marketplace add openfilm/openfilm
codex plugin add openfilm@openfilm

# Claude Code
/plugin marketplace add openfilm/openfilm
/plugin install openfilm
```

## 下一步

- 遇到安装或运行问题，看[常见问题](faq.md)。
- 想弄懂生成出来的文件，读[影片格式](film-format.md)。
- 想亲手调整界面里的每个面板，读 [Studio 编辑器](studio.md)。
