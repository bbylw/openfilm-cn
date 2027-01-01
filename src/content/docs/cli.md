用 `npx openfilm` 运行，或者用 `npm i -g openfilm` 全局安装后直接使用 `openfilm`。

不带参数时，它会打印智能体手册。`openfilm <command> --help` 显示单个命令的选项。

## 命令总览

| 命令 | 作用 |
| --- | --- |
| `openfilm open [folder \| url]` | 创建或打开项目，并启动 Studio |
| `openfilm film look [what] [t \| a-b]` | 检查影片并把它画出来 |
| `openfilm film render [a-b]` | 把项目渲染成 MP4 |
| `openfilm media get <what>` | 从连接的服务获取媒体 |

`film look`、`film render` 和 `media get` 作用于当前文件夹所在的项目；`open` 会创建项目。

**退出状态**：`0` 表示完成，`1` 表示影片或命令出错（输出里会说明原因），`2` 表示不是项目或命令有误。

## openfilm open

```bash
openfilm open
openfilm open [folder | url]
```

创建或打开项目。还不是项目的文件夹会得到一个空的 `film.html`，不会创建其他东西。

GitHub 或 GitLab 地址（一个项目，或项目里的某个文件夹）会不带 git 历史复制到你的项目里，然后打开。

不带参数时，依次尝试：打开当前文件夹所在的项目；打开上次打开的项目；打开 Studio 的项目列表。

如果 Studio 没在运行，它会启动 Studio 并打印地址。已经打开的 Studio 页面会切换到这个项目，否则在浏览器里打开 Studio。

> 第一次运行时，OpenFilm 会下载用来绘制影片的浏览器，约 100 MB。

## openfilm film look

```bash
openfilm film look
openfilm film look [what] [t | a-b]
```

检查影片并把它画出来：

- **不带时间**：整部影片的缩略图总览、声音与响度，并检查同一个 `t` 是否画出同样的画面。
- **带 `t`**：画出一帧全尺寸画面，例如 `openfilm film look my-film.html 2.5`。
- **带 `a-b`**：画出这一段的密集缩略图，例如 `openfilm film look 0-4`。
- `what` 也可以是某一个镜头页面或媒体文件。

PNG 写在 `.openfilm/cache/look/` 下。这是智能体检查自己作品最常用的命令，也适合你在渲染前快速确认某一帧。

## openfilm film render

```bash
openfilm film render [a-b]
```

把项目渲染成 MP4，放在 `film.html` 旁边；或者把一段渲染到 `.openfilm/cache/render/`。

| 选项 | 说明 |
| --- | --- |
| `--out <file>` | 输出到其他路径；配合 `--alpha` 时用 `.webm` 或 `.mov` |
| `--fps <n>` | 帧率，默认 `30` |
| `--4k` | 输出 3840 像素宽的画面 |
| `--scale <n>` | 任意设备像素比 |
| `--blur` | 运动模糊，默认 8 个采样，可用 `--samples`、`--shutter` 调整 |
| `--alpha` | 透明背景 |
| `--workers <n>` | 并行的浏览器数量 |

示例：

```bash
# 整片，4K、60fps
openfilm film render --4k --fps 60

# 只渲染 3 秒到 6 秒，带运动模糊
openfilm film render 3-6 --blur --fps 60

# 透明背景的叠加素材，输出 webm
openfilm film render --alpha --out overlay.webm
```

## openfilm media get

```bash
openfilm media get <what> [--option value …]
```

从你连接的服务为项目获取媒体，保存在 `assets/` 下：配音、音乐、音效、文字稿、图片、图片搜索、视频和字幕翻译。连接了能生成某种媒体的服务后，这种媒体就能用了。

单独运行 `openfilm media get`，可以看到当前有哪些可用。每个服务直接向你收费。

## 常见工作流

```bash
# 第一步：让智能体做片（或自己写 film.html）
# 第二步：检查画面
openfilm film look 1.2

# 第三步：打开 Studio 亲手改
openfilm open

# 第四步：导出成片
openfilm film render --4k --fps 60
```

> 如果你在 Studio 里已经打开了项目，不需要重复运行 `openfilm open`。回到终端时，直接用 `film look` 或 `film render` 即可。

## 相关页面

- 所有面板与覆盖项的保存方式：[Studio 编辑器](studio.md)
- `film.html` 的每条轨道与字段：[影片格式](film-format.md)
- 智能体实际读到的内容：[智能体手册](agent-manual.md)
