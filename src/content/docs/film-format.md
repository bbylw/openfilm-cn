OpenFilm 的影片格式是开放的，版本为 **0.1**。它只规定宿主怎样询问页面、怎样摆放片段，不规定页面用什么方式画。完整的正式文本在官方 [`plugins/film/SPEC.md`](https://github.com/openfilm/openfilm/blob/main/plugins/film/SPEC.md)。

## 整体结构

一部影片就是一个网页 `film.html`：它把页面、视频、图片和声音剪到一起。每个页面都能画出自己的任意时刻。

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
    <iframe id="title" src="scenes/title.html" at="1"
            style="left: 80px; top: 120px; width: 920px"
            overrides='[{"at":"#title","text":"Aura Pods","style":{"color":"#7fd4ff"}}]'></iframe>
  </section>
  <section>
    <video id="open" src="assets/a.mp4#t=12.2,15" speed="0.5" volume="0.8" class="card"
           style="left: 56px; top: 700px; width: 968px; height: 474px"
           overrides='[{"fade":[0.5,0]}]'></video>
  </section>
  <section>
    <audio id="bed" src="assets/bed.mp3#t=0,10" volume="0.5"></audio>
  </section>
</body>
</html>
```

### 舞台

舞台就是影片的画框，单位是 CSS 像素。由 `<meta name="viewport" content="width=…, height=…">` 指定；没写时默认 **1920 × 1080**。

`<head>` 是影片自己的，可以放样式、字体和片段运动用的 `@keyframes`，但不能有脚本。

### 轨道

`<body>` 里的每一个 `<section>` 是一条轨道，顺序就是时间线里从上到下的顺序：**第一条在最上面**。所以标题放在素材前面，背景放在最后。

- 轨道没有类型，任意片段都可以放在任意轨道上。
- 同一条轨道里的片段**不能重叠**；需要同时出现的画面（画中画、压在素材上的标题）放在不同轨道。
- 轨道可以隐藏（不出画面也不出声）、静音（不出声）或锁定。锁定的轨道属于用户，智能体不应改动它。
- 画面没有画到的地方是透明的；某个时刻没有任何片段，画面就是黑的。

### 片段

片段是一个空元素，共有四种：

| 元素 | 内容 |
| --- | --- |
| `<iframe>` | 一个镜头页面 |
| `<video>` | 一段视频，自带它的第一路声音 |
| `<img>` | 一张静态图片 |
| `<audio>` | 一段声音 |

`src` 是相对于 `film.html` 的路径。播放文件里的哪几秒，用媒体片段 `#t=in,out` 表示；`#t=in` 表示一直播到文件结尾；不写则整段播放。

- 静态图片，以及没有声明时长的页面，没有自然结束点，必须写 `#t=0,length` 说明停留多久。
- 一个文件里有多路声音时，用 `#track=2` 指定第几路，也可以和 `#t=12,15&track=2` 连用。
- 视频和声音的 `out` 可以比实际时长多写 50 毫秒以内，用来抵消取整与容器计时误差；`in` 必须在文件时长内。

## 片段属性

| 属性 | 作用 |
| --- | --- |
| `id` | 影片内唯一的名称；不写时用文件名 |
| `at` | 在影片里的开始时间，单位秒，默认 `0` |
| `speed` | 视频、声音和页面的播放倍率，范围 `0.1` 到 `100`；片段时长变成 `(out − in) / speed`，声音保持音高 |
| `reverse` | 只用于 `<video>`：反向播放裁剪区间里的画面与内嵌声音，区间仍按 `in,out` 升序书写 |
| `volume` | 视频和声音的线性音量，`1` 是文件原本的电平 |
| `disabled` | 用户把这个片段关掉了：不画、不播，但保留位置与时序 |
| `size` | 页面的排版尺寸，例如 `1920x1080`；不写时用舞台尺寸 |
| `overrides` | 在 Studio 里做的修改，不改页面文件 |
| `data-label` | 用户在时间线上标的颜色，对影片本身没有影响 |

### 位置与样式

画面摆在哪，只由片段自己的 `style` 里的 `left`、`top`、`width`、`height`（舞台像素）和 `rotate`（角度，顺时针）决定。不要用 `position`、`transform`、`margin` 这些其他 CSS 来摆放片段。

- 只写 `width` 或 `height` 中的一个时，另一个按画面原比例计算。
- 视频和图片默认完整放进框里；`object-fit: cover` 会裁剪铺满。
- 页面完整放进框内并居中；没有框时，按自身尺寸居中。

外观由普通 CSS 决定：`border-radius`、`clip-path`、`mask`、`filter`、`opacity`、`mix-blend-mode`，以及 `film.html` 的 `<style>`。

### 动画

运动用 CSS 动画：在 `style` 或 `class` 里写 `animation`，在 `film.html` 的 `<style>` 里写 `@keyframes`。动画从片段的 `at` 开始计时。

- 用 `translate`、`scale`、`rotate` 移动，不要用 `transform`、`left` 或 `top`。
- 宿主会给每个片段设置 `--clip-length`（该片段在影片里的时长），方便把「退出」安排在结尾前。
- 不要使用 `transition`，因为它的进度依赖历史，而影片每一帧必须只依赖 `t`。

```html
<style>
  @keyframes push { from { scale: 1 } to { scale: 1.1 } }
  @keyframes out { to { translate: -100vw 0 } }
</style>
<video src="assets/a.mp4#t=0,4" at="2"
       style="animation: push var(--clip-length) linear both, out .5s ease-in calc(var(--clip-length) - .5s) both"></video>
```

### 叠化

叠化要按 Studio 写入的方式写，这样用户还能在时间线里调整它：

- 后一个镜头在叠化开始处切开；它的第一段放在上一条轨道、盖在前一个镜头的结尾上并淡入；剩下的一段从切点开始放在自己的轨道上。
- 两段带相同的 `data-link`，Studio 会把它们当成同一个镜头，一起移动、修剪和删除。
- 前一个镜头保持完整。

### 调色与特效

- `--of-lut`：给视频片段指定一个或多个色彩转换文件，按顺序应用。支持 OpenColorIO `.ctf`、Academy/ASC `.clf` 与 `.cube` LUT；页面和静态图片也能用。HDR 素材会先显示成 SDR 再处理。
- `--of-stabilize`：`1` 到 `100` 的防抖强度。
- `--of-cutout` 及 `--of-cutout-*`：本地抠像与背景移除，包括人像、色度键、边缘收缩与去溢色。
- `--of-beauty-*`：本地美颜与磨皮参数。

这些自定义属性都写在片段的 `style` 里即可。字段很多，按需查阅完整规范。

## overrides 覆盖项

`overrides` 是一个 JSON 数组，每一项描述对片段或片段里某个元素的一次修改。它保存的是**选择器与要改什么**，页面源文件不变。

```html
<iframe src="title.html#t=0,4"
        overrides='[{"at":"h1","text":"Aura Pods","style":{"color":"#7fd4ff"}}]'></iframe>
```

- `at`：页面里的选择器，例如 `h1`、`#title`、`.subtitle`。省略 `at` 的那一项（最多一项）作用于片段自身。
- `text`：替换元素里的文字。
- `style`：只覆盖列出的样式属性，不重写整个页面。
- `t`：给元素一个位移，例如 `[0, -40]`。
- 片段自身的覆盖项还可以带 `fade: [in, out]`（开始和结束各淡入淡出多少秒）和 `volume`（音量随文件时间变化的折线）。
- 用户没打算改的条目必须原样保留；智能体重写页面后，这些覆盖项依然生效。

### 音量折线

```json
{
  "fade": [0.5, 2],
  "volume": [[12, 1], [13.5, 0.25, "ease-out"], [16, 1]]
}
```

每个点是文件自身时间（`#t=` 计法）的秒数与音量。点与点之间平滑过渡，前后保持端点值；第三个元素可选 `"ease-in"`、`"ease-out"` 或 `"ease-in-out"`。给人声让位时的音乐压低就是这样写的。

> 不要为了让片段淡入淡出而另外生成一个处理过的文件，写 `fade` 或 `volume` 即可。也不要把长录音切成多个文件：同一文件的每个片段用各自的 `#t=` 裁剪即可。

## 镜头页面

每个镜头是一个网页，它暴露一个全局对象 `window.film`：

```js
window.film = {
  frame(t) { /* 画出第 t 秒的完整画面 */ },
  duration: 12,                  // 可选：页面自己的时长（秒）
  ready: loadEverything(),       // 可选：资源加载完成后 resolve 的 Promise
  width: 480, height: 320,       // 可选：只是画面一部分时的尺寸
};
```

| 字段 | 说明 |
| --- | --- |
| `frame(t, how)` | 画出时间 `t` 的完整画面；可以返回 Promise |
| `duration` | 页面自身的时长；不写则像静态图片一样由片段指定播放多久 |
| `ready` | 字体、图片、模型和数据加载完的 Promise；宿主等它结束后才调用 `frame` |
| `width` / `height` | 页面作为画面一部分时的 CSS 像素尺寸；不写则铺满舞台 |

`how` 是 `{ sample, samples, preview }`：做运动模糊时宿主会在同一帧里请求多张采样图；`preview` 表示这是快速预览，页面可以画得省一些，但必须是同一画面的近似。

### 唯一规则：一帧是 t 的函数

**同一个 `t`（以及同一个 `how`）必须画出同一幅画面**，与之前画过什么、以什么顺序请求都无关。宿主依赖这条规则来拖动、并行渲染、给运动模糊取中间帧，以及单独重渲一个镜头。

写页面时注意：

- 只从 `t` 读取时间，不要用累加状态（如 `x += v`）。有历史的过程（拖尾、物理模拟）要么提前算好，要么直接从 `t` 推导。
- 每次调用都完整重画。
- 给 GSAP 等补间库显式指定起止值，或用 `timeline.seek(t)`、`animation.currentTime = t * 1000` 这类受 `t` 驱动的接口。
- 随机采样要在一次调用里完成，并按编号设种子；`preview` 时用少量样本。
- 页面自己不跑动画循环、不自动播放；音轨全部写在 `film.html` 的片段里。
- WebGL 上下文用 `preserveDrawingBuffer: true` 创建，并在 `frame` 返回前把画面画完（例如读取一个像素，或等待 `device.queue.onSubmittedWorkDone()`）。
- 如果页面只是画面的一角（比如一张图表），声明 `width` 与 `height`，片段样式负责摆放它。
- 页面里不画字幕。声音和视频的字幕是同名的 `.vtt` 文件（`vo/1.wav` 对应 `vo/1.vtt`），带逐词时间戳。

## 宿主做什么

宿主（Studio、渲染器或检查工具）在页面脚本运行前设置 `window.filmHost`，并提供 `progress()`。当它存在时，页面不得自己播放；当它不存在时，页面被当作普通网页打开，应当自动循环播放自己：

```js
if (!window.filmHost) {
  const t0 = performance.now();
  const loop = () => {
    const t = (performance.now() - t0) / 1000;
    film.frame(film.duration ? t % film.duration : t);
    requestAnimationFrame(loop);
  };
  Promise.resolve(typeof film.ready === "function" ? film.ready() : film.ready).then(loop);
}
```

绘制某一帧时，宿主会把页面里的时钟固定在 `t`：`performance.now()`、`requestAnimationFrame` 时间戳、`Date`、CSS 动画与随机数都跟随 `t`。这就是为什么同一部片在任何机器上都能渲染出一致的画面。

## 版本

当前规范版本是 `0.1`。以后可以增加属性；不写新属性时，含义保持与今天一致。
