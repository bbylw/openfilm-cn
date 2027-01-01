这一页是给编程智能体做片、改片前读的工作约定，和 `npx openfilm skill film` 打印出来的内容一致。如果你是人类读者，可以把它当成一份「智能体在项目里会遵守什么」的速查。

## 项目

一个项目是一个文件夹：

- `film.html`：影片本身。用户随时可能在 Studio 里改它，所以动手前先读，只改你确实想改的地方。要删除某个文件前，先把引用它的片段从影片里拿掉。
- 镜头页面（`*.html`）：用代码写成的画面，按相对路径加载文件。
- `assets/`：视频、图片、声音。用户在 Studio 里能看到每一个文件，只保留影片用得上的，做完后删掉中间产物。
- 以点开头的文件和文件夹（`.openfilm`、`.git`）属于工具，不要动。

做较大修改前，可以提醒用户在 Studio 的版本历史里「保存版本」。如果外部工具用旧副本覆盖了 `film.html`，Studio 能把用户的时间线修改合并回来。

## film.html

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=1920, height=1080">
  <style>
    .card { object-fit: cover; border-radius: 24px; }
  </style>
</head>
<body>
  <section>
    <iframe src="title.html"></iframe>
    <img src="assets/logo.png#t=0,3" at="6" style="left: 1640px; top: 60px; width: 200px">
  </section>
  <section>
    <video src="assets/a.mp4#t=2,8" at="2" class="card" style="left: 160px; top: 90px; width: 1600px; height: 700px"></video>
  </section>
  <section>
    <audio src="assets/bed.mp3" volume="0.6"></audio>
  </section>
</body>
</html>
```

- **舞台**由 viewport 决定，单位 CSS 像素；不写时默认 1920 × 1080。
- **每条 `<section>` 是一条轨道**，片段不能重叠；`<section>` 的顺序就是时间线的顺序，第一条在最上面。标题放在素材前面，背景放最后。
- 新片段放到当时空闲、且放着同类内容的轨道上：标题和标题一起，素材和素材一起，声音和声音一起。只有在同一时刻必须压住别的片段时，才新增轨道，并且不要留空轨道。
- 用户锁定的轨道不要动；隐藏的轨道不画不播；静音的轨道不发声。
- 片段是 `<iframe>`、`<video>`、`<img>` 或 `<audio>`。`src` 相对 `film.html`；`#t=in,out` 裁剪文件时间；`#t=in` 播到结尾；不写就播全部。
- 图片或没有声明时长的页面必须写 `#t=0,length` 指定停留时长。
- 有多路声音的文件：`<audio>` 默认播第一路，或用 `#track=2`、`#t=12,15&track=2` 指定。
- `at` 是开始时间（秒，默认 0）。
- 位置写在 `style` 的 `left`、`top`、`width`、`height` 和 `rotate`（顺时针度数）。只给宽或高之一时，另一个保持比例。
- 外观用 CSS；运动用 `animation` 与 `@keyframes`，只动 `translate`、`scale`、`rotate`，不要动 `transform`、`left`、`top`。`--clip-length` 是片段时长，可用来把退出安排在结尾前。
- 相接的镜头放在同一轨道首尾相接；转场是每个镜头在同一轨道上的入场和出场，只有必须同时出现的画面才叠在两条轨道上。
- 叠化按 Studio 的写法（带 `data-link` 的两段）书写，不要自己发明结构。
- `speed` 范围 0.1 到 100，时长按 `(out − in) / speed` 计算；改速度就只改 `speed`，不要重新生成文件、不要移动 `.vtt` 时间、不要改页面内部计时。
- `volume` 是线性音量；`reverse` 只用于视频；`disabled` 表示用户已关闭该片段，保持原样。
- `overrides` 是用户在 Studio 里的修改，不要删掉你不打算改的条目，也不要因为重写页面而丢掉它们。
- `size` 是页面排版尺寸，用户改变画幅时 Studio 会设置它，保持原样即可。
- `data-label` 是用户给片段标的颜色，对影片无影响；只有用户要求时才标色。
- 裁剪长素材用同一个文件加不同的 `#t=` 片段；不要把素材剪开、裁切或重新编码成新文件；裁剪画面用 CSS。
- **页面里不画字幕**。声音和视频的同名 `.vtt`（例如 `vo/1.vtt`）负责逐词时间戳，Studio 会自动添加字幕轨。

## 一个页面

```js
window.film = {
  frame(t) { /* 画出第 t 秒的完整画面 */ },
  duration: 6,                  // 可选：页面自己的时长（秒）
  ready: loadEverything(),      // 可选：加载完成后的 Promise
  width: 480, height: 320,      // 可选：只是画面一部分时的尺寸
};
```

- **唯一规则：画面只取决于 `t`。** 同一个 `t` 永远画出同一幅画面，无论之前画过什么、以什么顺序请求。
- 一个镜头一个页面。五个镜头就是五个页面在 `film.html` 里剪到一起，方便单独修剪、排序和替换。共享的字体、颜色、标志放在单独文件里让页面加载。
- Studio 编辑的是 DOM 元素，不是像素：用户可能想改的东西要做成 DOM 元素。
- 不写 `width` 和 `height` 时页面和舞台一样大；写了就是那个尺寸，由片段样式摆放。
- 页面的 `t` 是自己的时间，从 0 开始；它在影片里的位置和时长由 `film.html` 决定。
- 宿主调用 `frame(t)`；页面永远不自己开动画循环，也不自动播放。
- `frame` 返回（或它返回的 Promise resolve）时画面要被捕获完成。WebGL 要 `preserveDrawingBuffer: true`，并在 resolve 之前等 GPU 完成。
- 重画面（例如路径追踪）可以在 `frame(t, { sample, samples, preview })` 里分样本计算，每份按编号设随机种子；`preview` 为真时用少量样本；长画面里适时调用 `window.filmHost?.progress?.()`。
- 页面没有声音。声音都是 `film.html` 的片段：一个音效应该发生在页面片段的 `at` 加上页面里的 `t`，再减去片段的 `in`。
- 文字用固定字号再整体缩放，不要每帧改字号。

## 多时间线

一个项目可以在 Studio 时间线上方放多条影片，像标签页一样并排：一条 9:16 放在 16:9 旁边，一条 15 秒预告，或另一个剪法用来比较。

- `film.html` 是第一个标签页，也是项目封面；其他的是 `timelines/<name>/film.html`，有自己的画幅，共享同一个项目的文件，路径从所在文件夹写起（例如 `../../assets/a.mp4`）。
- 没有哪条是「主时间线」：导出或发布的是用户选中的那一条。
- 用户提到的通常是 Studio 当前显示的时间线（除非明确说别的）。只改用户点名的那几条；改之前同样先读。
- 只有用户想要另一条并排的影片时（不同画幅、更短的剪辑、对照的第二版）才新建时间线：在 `timelines/` 下建文件夹、复制并改好相对路径。永远不要改哪一个排第一，也不要删除时间线，那是用户在 Studio 里做的。
- 一条时间线可以作为另一条的片段（复合片段）：`<iframe src="timelines/Intro/film.html#t=0,8">`。不要把它放进包含自己的影片里，任何深度都不行。
- 在时间线的文件夹里运行 `openfilm film` 命令，操作的就是那条时间线。

## 指向影片

在应用里，用户在 Studio 中指向影片；你也可以用指向 `film.html` 的链接指回去：

| 链接形式 | 指向 |
| --- | --- |
| `film.html#s3` | 某个 `id` 的片段 |
| `film.html#t=12.5` | 某个时刻（秒） |
| `film.html#t=12,16` | 一段时间（秒） |
| `film.html#t=12.5&xywh=640,200,320,180` | 那个时刻画面里的一块（舞台像素：x、y、宽、高） |

时间线里的链接要写它自己的影片，例如 `timelines/Vertical/film.html#t=12.5`。

## 看着画面做

Studio 会实时播放每一处修改，效果和导出时一样；用户从 Studio 的「导出」拿成片。只有在用户明确要一个视频文件时才运行 `openfilm film render`（或导出失败时）；平时检查用 `openfilm film look`，不要主动渲染，检查完把 `look` 写出的图片链接给用户。

常用检查方式：

- `openfilm film look 4.5`：全尺寸的一帧。
- `openfilm film look 0.3 2.6 8.4-8.8`：一张多时刻联系表，每个时刻一帧，每段取三帧。
- 修改后，把受影响的时刻都看一遍：新片段的起点、切点、标题出现的地方。
- `openfilm film look 3-6`：一段动态的密集联系表。
- `openfilm film look`：整部影片的联系表（12 帧），适合长任务结束后或用户要求整体检查时。
- `openfilm film look assets/a.mp4`：检查某个媒体文件。
- 每次 `look` 都会检查同一个 `t` 是否画出相同画面，并显示影片下方的声音。

混音也是做片的一部分：Studio 按文件原电平和片段 `volume` 播放与导出。用 `openfilm film look --loudness=-14 --apply` 检查与线上视频响度标准的差距，并一次设好所有声音的 `volume`；不带 `--apply` 只报告新的音量。只有用户要求交付响度时，才用 `openfilm film render --loudness`（线上视频 `-14`、播客 `-16`、广播 `-23`）。渲染完成后，可以用 `openfilm film look --full` 检查所有帧有没有白闪、跳帧、静止画面或黑帧。

因崩溃或电脑休眠而中断的渲染，用相同选项再运行一次即可续跑；主动取消会清掉中间分块。

## 相关页面

- 完整格式字段：[影片格式](film-format.md)
- 命令行选项：[命令行](cli.md)
- 给人类看的 Studio 说明：[Studio 编辑器](studio.md)
