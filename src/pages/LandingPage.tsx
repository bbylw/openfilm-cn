import { useEffect, type CSSProperties } from "react";
import { CopyCommand } from "../components/Copy";
import { EcosystemDirectory } from "../components/EcosystemDirectory";
import { FormatLab } from "../components/FormatLab";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { StartBlock } from "../components/StartBlock";
import { StudioDemo } from "../components/StudioDemo";
import { usePrefersReducedMotion } from "../lib/hooks";
import { Link, usePageMeta, withBase } from "../lib/router";

const EDITORS = [
  {
    mode: "screening",
    num: "01",
    zh: "放映",
    en: "Screening",
    lead: "大屏看片，指着说。",
    body: "点一个时刻、拖过一段，或在画面上圈出一块，智能体就知道你指的是哪里。不用会剪辑，也能把想法说清楚。",
    footer: "看片 · 指向 · 说一下句",
    action: "在放映视角里试一试",
  },
  {
    mode: "edit",
    num: "02",
    zh: "剪辑",
    en: "Cut",
    lead: "完整时间线，精细到每一帧。",
    body: "片段、文字、字幕、配音和声音都在一条时间线上。导出视频，或把时间线带去 Final Cut Pro、Premiere Pro、DaVinci Resolve。",
    footer: "时间线 · 检查器 · 导出",
    action: "在剪辑视角里试一试",
  },
  {
    mode: "canvas",
    num: "03",
    zh: "画布",
    en: "Canvas",
    lead: "把想法先摆开。",
    body: "笔记、图片、片段、声音并排放在白板上，用你选的服务逐个生成，再按顺序送上时间线。",
    footer: "参考 · 素材 · 分镜",
    action: "在画布视角里试一试",
  },
  {
    mode: "color",
    num: "04",
    zh: "调色",
    en: "Color",
    lead: "示波器、色轮与曲线。",
    body: "给每个片段调色，支持相机 Log 素材与 .cube LUT。预览什么样，导出就什么样。",
    footer: "示波器 · 色轮 · LUT",
    action: "在调色视角里试一试",
  },
] as const;

const COMMUNITY_TYPES = [
  {
    num: "01",
    zh: "插件",
    en: "Plugins",
    body: "给 OpenFilm 加上新的编辑器，以及连接外部服务的连接器。官方自带的四个编辑器同样按插件方式实现。",
  },
  {
    num: "02",
    zh: "技能",
    en: "Skills",
    body: "教智能体拍某一类片子的方法。什么时候读、怎么找素材、镜头怎么切，都写在一个文件夹里。",
  },
  {
    num: "03",
    zh: "素材",
    en: "Assets",
    body: "音乐、音效、转场、特效、文字样式、贴纸和模板。分享到社区后，任何人都能直接拿来用。",
  },
  {
    num: "04",
    zh: "示例",
    en: "Examples",
    body: "完整的项目，可以照着学，也可以拿来改。打开一个文件夹，就看到它的轨道、镜头和素材。",
  },
];

const DOC_LINKS = [
  {
    to: "/docs/quickstart",
    num: "01",
    title: "快速开始",
    desc: "安装技能、说一句话、在 Studio 里改、渲染成片，四步做完第一部片。",
    meta: "4 步 · 3 分钟",
  },
  {
    to: "/docs/studio",
    num: "02",
    title: "Studio 编辑器",
    desc: "素材、图层、预览、检查器与时间线，以及改动如何写回 film.html。",
    meta: "5 个面板",
  },
  {
    to: "/docs/film-format",
    num: "03",
    title: "影片格式",
    desc: "film.html、frame(t)、overrides 与每条轨道的写法，一次讲清。",
    meta: "开放格式",
  },
  {
    to: "/docs/plugins",
    num: "04",
    title: "写插件与技能",
    desc: "用普通文件夹扩展 OpenFilm：插件清单、工作台页面与 MCP 连接器。",
    meta: "社区标准",
  },
];

function openStudio(mode: string) {
  window.dispatchEvent(new CustomEvent("openfilm:studio-mode", { detail: mode }));
}

function ScreeningArt() {
  return (
    <svg
      className="editor-card__svg editor-card__svg--screening"
      viewBox="0 0 300 188"
      aria-hidden="true"
    >
      <rect
        x="16"
        y="12"
        width="268"
        height="164"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.22"
      />
      <path
        d="M16 44V12h32M252 12h32v32M284 144v32h-32M48 176H16v-32"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <text x="32" y="48" className="svg-mono">
        POINT &amp; SAY
      </text>
      <circle cx="246" cy="48" r="7" className="svg-fill-signal" />
      <circle
        cx="130"
        cy="100"
        r="35"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />
      <circle cx="130" cy="100" r="21" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M124 88 146 100l-22 12Z" fill="currentColor" />
      <path
        d="m206 84 10 25 5-9 10-2Z"
        fill="#DD3E1B"
        stroke="#EDE5D6"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="48" y="140" width="90" height="3" className="svg-fill-signal" />
      <text x="48" y="160" className="svg-mono svg-mono--faint">
        SCENE 02 · 00:14
      </text>
    </svg>
  );
}

function CutArt() {
  return (
    <svg
      className="editor-card__svg editor-card__svg--cut"
      viewBox="0 0 300 188"
      aria-hidden="true"
    >
      <text x="18" y="24" className="svg-mono svg-mono--faint">
        V1 / TITLES
      </text>
      <rect x="18" y="32" width="70" height="26" rx="2" fill="currentColor" />
      <rect x="92" y="32" width="102" height="26" rx="2" className="svg-fill-signal" />
      <rect x="198" y="32" width="58" height="26" rx="2" fill="currentColor" fillOpacity="0.82" />
      <text x="18" y="86" className="svg-mono svg-mono--faint">
        V2 / FOOTAGE
      </text>
      <rect x="18" y="94" width="110" height="30" rx="2" fill="currentColor" fillOpacity="0.88" />
      <rect x="132" y="94" width="64" height="30" rx="2" fill="#B67B45" />
      <rect x="200" y="94" width="88" height="30" rx="2" fill="currentColor" fillOpacity="0.7" />
      <text x="18" y="148" className="svg-mono svg-mono--faint">
        A1 / MUSIC
      </text>
      <rect x="18" y="156" width="270" height="18" rx="2" fill="currentColor" fillOpacity="0.1" />
      <g className="svg-fill-signal" opacity="0.9">
        {Array.from({ length: 38 }, (_, i) => (
          <rect
            key={i}
            x={24 + i * 7}
            y={165 - (3 + Math.abs(Math.sin(i * 0.6) * Math.cos(i * 0.17)) * 6)}
            width="3"
            height={6 + Math.abs(Math.sin(i * 0.6) * Math.cos(i * 0.17)) * 12}
          />
        ))}
      </g>
      <line x1="182" y1="18" x2="182" y2="180" className="svg-stroke-signal" strokeWidth="2" />
      <path d="m175 18 14 0-7 11z" className="svg-fill-signal" />
      <text x="190" y="26" className="svg-mono svg-mono--signal">
        00:05:12
      </text>
    </svg>
  );
}

function CanvasArt() {
  return (
    <svg
      className="editor-card__svg editor-card__svg--canvas"
      viewBox="0 0 300 188"
      aria-hidden="true"
    >
      <path
        d="M92 72C130 82 142 118 176 114"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeDasharray="4 5"
      />
      <path
        d="M210 74c16 22 22 34 28 54"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeDasharray="4 5"
      />
      <g transform="rotate(-4 86 72)">
        <rect
          x="26"
          y="30"
          width="120"
          height="86"
          rx="3"
          fill="#F5EFE3"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="86" cy="26" r="6" className="svg-fill-signal" />
        <rect x="42" y="58" width="52" height="5" fill="currentColor" />
        <rect x="42" y="72" width="86" height="3" fill="currentColor" fillOpacity="0.35" />
        <rect x="42" y="82" width="64" height="3" fill="currentColor" fillOpacity="0.35" />
        <rect x="42" y="98" width="38" height="8" className="svg-fill-signal" />
      </g>
      <g transform="rotate(3 204 84)">
        <rect x="154" y="38" width="104" height="92" rx="3" fill="currentColor" />
        <circle cx="206" cy="34" r="6" className="svg-fill-signal" />
        <circle cx="226" cy="70" r="18" fill="#DD3E1B" />
        <path
          d="M164 114c18-26 30-26 44-8 12-20 28-22 42-2v26h-86Z"
          fill="#F5EFE3"
          fillOpacity="0.88"
        />
      </g>
      <g transform="rotate(-2 230 152)">
        <rect x="180" y="132" width="90" height="34" rx="3" fill="#DD3E1B" />
        <rect x="192" y="144" width="38" height="3" fill="#F3ECDF" />
        <rect x="192" y="152" width="56" height="3" fill="#F3ECDF" fillOpacity="0.6" />
      </g>
      <text x="22" y="160" className="svg-mono">
        04 CARDS / IDEAS
      </text>
    </svg>
  );
}

function ColorArt() {
  return (
    <svg
      className="editor-card__svg editor-card__svg--color"
      viewBox="0 0 300 188"
      aria-hidden="true"
    >
      <circle
        cx="84"
        cy="96"
        r="56"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="16"
      />
      <path d="M84 40a56 56 0 0 1 48 28" fill="none" stroke="#DD3E1B" strokeWidth="16" />
      <path d="M132 68a56 56 0 0 1 0 56" fill="none" stroke="#B67B45" strokeWidth="16" />
      <path d="M132 124a56 56 0 0 1-48 28" fill="none" stroke="#6E6B4B" strokeWidth="16" />
      <circle cx="84" cy="96" r="26" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <line x1="84" y1="60" x2="84" y2="132" stroke="currentColor" strokeOpacity="0.35" />
      <line x1="48" y1="96" x2="120" y2="96" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="102" cy="82" r="5.5" className="svg-fill-signal" />
      <rect
        x="170"
        y="30"
        width="112"
        height="128"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
      />
      <g className="svg-stroke-signal" strokeWidth="1.6" fill="none">
        <path d="M180 86c14-2 18-28 30-28s16 44 34 42 20-34 30-26" />
      </g>
      <g stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" fill="none">
        <path d="M180 100c16 4 22 22 36 20s22-34 38-28 16 30 24 26" />
        <path d="M180 116c14 0 22-18 36-16s22 26 38 22 18-18 26-14" />
      </g>
      <text x="178" y="50" className="svg-mono">
        WAVEFORM
      </text>
      <text x="178" y="146" className="svg-mono svg-mono--faint">
        LOG + .CUBE LUT
      </text>
    </svg>
  );
}

const EDITOR_ART = {
  screening: ScreeningArt,
  edit: CutArt,
  canvas: CanvasArt,
  color: ColorArt,
} as const;

export function LandingPage() {
  const reducedMotion = usePrefersReducedMotion();
  usePageMeta(
    "OpenFilm — 开源的 AI 视频智能体",
    "OpenFilm 把 Claude Code、Codex 或任何编程智能体变成视频智能体，再给你一间能亲手改一切的剪辑室。一部片子就是一个带 film.html 的文件夹，每个镜头是一个网页。",
    "/",
  );

  useEffect(() => {
    const root = document.documentElement;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reducedMotion) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    root.classList.add("reveal-ready");
    if (typeof IntersectionObserver === "undefined") {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return () => root.classList.remove("reveal-ready");
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, [reducedMotion]);

  return (
    <div className="page landing" id="top">
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__grain" aria-hidden="true" />
          <div className="container hero__grid">
            <div className="hero__main">
              <p className="hero__kicker">
                <span className="hero__rec" aria-hidden="true" />
                <span>开源的 AI 视频智能体</span>
                <em>Open source AI video agent</em>
              </p>
              <h1 className="hero__title" id="hero-title">
                <span className="hero__title-line">把一句话，</span>
                <span className="hero__title-line hero__title-line--indent">
                  剪成一部片<span className="hero__dot">。</span>
                </span>
              </h1>
              <div className="hero__lower">
                <p className="hero__lead">
                  OpenFilm 把 Claude Code、Codex
                  或任何编程智能体变成视频智能体，再给你一间能亲手改一切的剪辑室。
                </p>
                <div className="hero__actions">
                  <CopyCommand
                    command="npx skills add openfilm/openfilm"
                    label="安装技能"
                    className="hero__command"
                  />
                  <div className="hero__buttons">
                    <Link to="/docs/quickstart" className="btn btn--ink">
                      开始制作
                      <span aria-hidden="true">+</span>
                    </Link>
                    <a
                      href="https://openfilm.dev/"
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--ghost"
                    >
                      下载桌面版
                    </a>
                  </div>
                  <p className="hero__fineprint">
                    需要 Node 22.2+ 与 ffmpeg · 制作、编辑与渲染都在本地完成
                  </p>
                </div>
              </div>
            </div>

            <aside className="hero__slate" aria-label="场记单">
              <div className="hero__slate-top">
                <span>CALL SHEET / 场记单</span>
                <span>NO. 001</span>
              </div>
              <div className="hero__slate-title">
                <span>片名</span>
                <strong>第一部片</strong>
                <em>First Film</em>
              </div>
              <dl className="hero__slate-list">
                <div>
                  <dt>导演</dt>
                  <dd>你的编程智能体</dd>
                </div>
                <div>
                  <dt>片长</dt>
                  <dd>20 秒，或任意</dd>
                </div>
                <div>
                  <dt>画幅</dt>
                  <dd>16:9 · 最高 4K / 60fps</dd>
                </div>
                <div>
                  <dt>格式</dt>
                  <dd>film.html + 网页</dd>
                </div>
                <div>
                  <dt>许可</dt>
                  <dd>MIT · 本地优先</dd>
                </div>
              </dl>
              <div className="hero__slate-bottom">
                <span className="hero__slate-ready">
                  <i aria-hidden="true" /> READY
                </span>
                <span>TC 00:00:00:00</span>
              </div>
            </aside>
          </div>

          <div className="container hero__studio" id="studio">
            <div className="hero__studio-head">
              <span className="hero__studio-label">
                <i aria-hidden="true" />
                THE CUTTING ROOM / 剪辑台
              </span>
              <span className="hero__studio-hint">
                可直接操作：点选图层、拖时间线，或换一个视角
              </span>
            </div>
            <StudioDemo />
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div className="ticker__track">
            {[0, 1].map((copy) => (
              <div className="ticker__group" key={copy}>
                <span>智能体做片子</span>
                <i />
                <span>你在旁边看着</span>
                <i />
                <span>指着任何东西说一句</span>
                <i />
                <span>再亲手修改</span>
                <i />
                <span className="ticker__serif">Cut. Change. Render.</span>
                <i />
                <span>MIT 许可</span>
                <i />
                <span>最高 4K · 60fps</span>
                <i />
              </div>
            ))}
          </div>
        </div>

        <section className="editors section" id="editors" aria-labelledby="editors-title">
          <div className="container">
            <header className="section-head" data-reveal>
              <div className="section-head__main">
                <p className="eyebrow">
                  <span>02</span> 四间编辑室 <em>Four rooms, one film</em>
                </p>
                <h2 className="section-title" id="editors-title">
                  同一部片子，
                  <br />
                  <span className="section-title__italic">四种</span>看它的方式。
                </h2>
              </div>
              <p className="section-head__lead">
                每个编辑器都是处理同一部片子的一种方式，在每一个里，都是你和智能体协同工作。四个官方编辑器都遵循社区的开放标准，任何人都能开发自己的那一间。
              </p>
            </header>

            <div className="editors__grid">
              {EDITORS.map((editor, index) => {
                const Art = EDITOR_ART[editor.mode];
                return (
                  <article
                    key={editor.mode}
                    className={`editor-card editor-card--${editor.mode}`}
                    data-reveal
                    style={{ "--delay": `${index * 70}ms` } as CSSProperties}
                  >
                    <div className="editor-card__top">
                      <span className="editor-card__num">{editor.num}</span>
                      <span className="editor-card__en">{editor.en}</span>
                    </div>
                    <div className="editor-card__art">
                      <Art />
                    </div>
                    <div className="editor-card__body">
                      <h3 className="editor-card__title">{editor.zh}</h3>
                      <p className="editor-card__lead">{editor.lead}</p>
                      <p className="editor-card__desc">{editor.body}</p>
                    </div>
                    <div className="editor-card__foot">
                      <span className="editor-card__meta">{editor.footer}</span>
                      <Link
                        to="/#studio"
                        className="editor-card__link"
                        onClick={() => openStudio(editor.mode)}
                        aria-label={`${editor.action}：${editor.zh}`}
                      >
                        {editor.action}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="editors__footnote">
              <span className="editors__footnote-mark" aria-hidden="true">
                +
              </span>
              四个编辑器共用一个素材库：你自己的素材按文件夹管理，链接而不复制，挪了位置也能找回；旁边是
              OpenFilm 免费的音乐、音效、声音和贴纸。
            </p>
          </div>
        </section>

        <section className="story" id="workflow" aria-labelledby="story-title">
          <span className="story__watermark" aria-hidden="true">
            Point &amp; Say
          </span>
          <div className="container story__grid">
            <div className="story__copy" data-reveal>
              <p className="eyebrow eyebrow--light">
                <span>03</span> 协作 <em>You point. It edits.</em>
              </p>
              <h2 className="section-title section-title--light" id="story-title">
                你不用学会
                <br />
                剪辑软件。
                <br />
                <em className="story__title-em">指一下，说一句。</em>
              </h2>
              <p className="story__lead">
                一个片段、某一刻、时间线上的一段、画面里的一块、一句字幕、画布上的一张卡片。指给它，说你想怎么改，智能体就知道你说的是哪里。
              </p>
              <ol className="story__steps">
                <li>
                  <span className="story__step-num">01</span>
                  <div>
                    <h3>指</h3>
                    <p>点画面里的字、镜头，或时间线上的一段。</p>
                  </div>
                </li>
                <li>
                  <span className="story__step-num">02</span>
                  <div>
                    <h3>说</h3>
                    <p>用平常的话提出修改，不用记快捷键。</p>
                  </div>
                </li>
                <li>
                  <span className="story__step-num">03</span>
                  <div>
                    <h3>改</h3>
                    <p>改动写进同一份 film.html，智能体接着做，你也能继续亲手改。</p>
                  </div>
                </li>
              </ol>
            </div>

            <figure className="story__figure" data-reveal>
              <div className="story__frame">
                <div className="story__frame-bar">
                  <div className="story__frame-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>官方 Studio 实录 · winter-trip</span>
                  <span className="story__frame-time">00:07:08</span>
                </div>
                <img
                  src={withBase("/media/studio-point-and-say.webp")}
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  alt="OpenFilm Studio 界面：智能体把冬季公路短片的第三镜改成三天分屏，画面与时间线随之更新。"
                />
              </div>
              <figcaption className="story__caption">
                <span className="story__quote-mark" aria-hidden="true">
                  “
                </span>
                <div>
                  <p className="story__quote">把第三镜改成三天分屏。</p>
                  <p className="story__quote-note">
                    一句话之后，预览与时间线里的第三镜同时变成三格。你改哪个字，它就在同一份
                    film.html 里接着做。
                  </p>
                </div>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="format section" id="format" aria-labelledby="format-title">
          <div className="container format__grid">
            <div className="format__copy" data-reveal>
              <p className="eyebrow">
                <span>04</span> 开放格式 <em>One film, one folder</em>
              </p>
              <h2 className="section-title" id="format-title">
                一部片子，
                <br />
                就是一个<span className="format__underline">文件夹</span>。
              </h2>
              <p className="format__lead">
                没有私有工程格式，没有锁进云端的时间线。轨道、位置、时间与样式写在{" "}
                <code>film.html</code> 里；每个镜头是一个网页，只靠一个函数 <code>frame(t)</code>{" "}
                画出任意时刻。
              </p>
              <ul className="format__points">
                <li>
                  <span>01</span>
                  <div>
                    <h3>同一个 t，永远画出同一画面</h3>
                    <p>
                      浏览器能画的都能用：CSS、SVG、Canvas、WebGL、three.js、视频。任何机器渲染一致，智能体也能逐帧检查。
                    </p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <h3>你的改动不会丢</h3>
                    <p>
                      你手动改的文字、颜色、位置、大小，存在片段的 <code>overrides</code>{" "}
                      里，不动页面代码。智能体重写页面后，照样生效。
                    </p>
                  </div>
                </li>
                <li>
                  <span>03</span>
                  <div>
                    <h3>像代码一样阅读、复制和修改</h3>
                    <p>
                      没有账户，也能离线制作和渲染。接上你已经在用的服务，生成配音、音乐、图片和视频即可。
                    </p>
                  </div>
                </li>
              </ul>
              <Link to="/docs/film-format" className="text-link">
                读影片格式说明
              </Link>
            </div>

            <div className="format__lab" data-reveal>
              <FormatLab />
              <div className="format__proof">
                <div>
                  <strong>1920 × 1080</strong>
                  <span>默认画幅</span>
                </div>
                <div>
                  <strong>最高 4K / 60fps</strong>
                  <span>逐帧渲染</span>
                </div>
                <div>
                  <strong>0 个私有格式</strong>
                  <span>全部是普通文件</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="posters-section section" id="poster" aria-labelledby="poster-title">
          <div className="container">
            <header className="section-head section-head--poster" data-reveal>
              <div className="section-head__main">
                <p className="eyebrow">
                  <span>05</span> 片单 <em>What can you make</em>
                </p>
                <h2 className="section-title" id="poster-title">
                  从一句描述，
                  <br />
                  到一部<span className="section-title__italic">成片</span>。
                </h2>
              </div>
              <p className="section-head__lead">
                整部片子可以从一句话开始，也可以从你已经拍好的素材开始。说清楚讲什么，剩下的交给智能体；哪一格不顺眼，再指给它改。
              </p>
            </header>

            <div className="posters">
              <article className="poster poster--launch" data-reveal>
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">01</span>
                  <span className="poster__kicker">PRODUCT FILM</span>
                  <div className="poster-launch__figure">
                    <span>20</span>
                    <i>″</i>
                  </div>
                  <span className="poster-launch__stamp">4K · 60FPS</span>
                  <span className="poster-launch__line" />
                </div>
                <div className="poster__body">
                  <h3>发布片</h3>
                  <p>用真实产品素材与清晰的文字，剪一支 20 秒的发布短片。</p>
                  <div className="poster__tags">
                    <span>产品素材</span>
                    <span>节拍剪辑</span>
                    <span>4K 导出</span>
                  </div>
                </div>
              </article>

              <article
                className="poster poster--music"
                data-reveal
                style={{ "--delay": "60ms" } as CSSProperties}
              >
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">02</span>
                  <span className="poster__kicker">MUSIC VIDEO</span>
                  <div className="poster-music__type">
                    <span>EVERY</span>
                    <span>WORD</span>
                    <span>
                      ON <em>BEAT</em>
                    </span>
                  </div>
                  <div className="poster-music__wave">
                    {Array.from({ length: 44 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          height: `${18 + Math.abs(Math.sin(i * 0.54) * Math.cos(i * 0.19 + 0.4)) * 62}%`,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="poster__body">
                  <h3>音乐视频</h3>
                  <p>每一句唱词都落在屏幕上，跟着节拍切镜。</p>
                  <div className="poster__tags">
                    <span>逐词字幕</span>
                    <span>节拍卡点</span>
                    <span>动效字</span>
                  </div>
                </div>
              </article>

              <article
                className="poster poster--explainer"
                data-reveal
                style={{ "--delay": "120ms" } as CSSProperties}
              >
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">03</span>
                  <span className="poster__kicker">EXPLAINER</span>
                  <div className="poster-explainer__diagram">
                    <span className="poster-explainer__ring poster-explainer__ring--a">01</span>
                    <span className="poster-explainer__ring poster-explainer__ring--b">02</span>
                    <span className="poster-explainer__ring poster-explainer__ring--c">03</span>
                    <i />
                  </div>
                  <span className="poster-explainer__caption">三步，一张图讲清。</span>
                </div>
                <div className="poster__body">
                  <h3>讲解片</h3>
                  <p>一幅画、一个想法或一件产品，一步一步讲清楚。</p>
                  <div className="poster__tags">
                    <span>分镜脚本</span>
                    <span>图表动画</span>
                    <span>配音</span>
                  </div>
                </div>
              </article>

              <article className="poster poster--commercial" data-reveal>
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">04</span>
                  <span className="poster__kicker">COMMERCIAL</span>
                  <span className="poster-commercial__word">AURA</span>
                  <div className="poster-commercial__product">
                    <i />
                    <b />
                  </div>
                  <span className="poster-commercial__tag">EXACT TYPE · BRAND SAFE</span>
                </div>
                <div className="poster__body">
                  <h3>品牌广告</h3>
                  <p>生成镜头配上精确的字体与品牌规范，字号、颜色、位置都对得上。</p>
                  <div className="poster__tags">
                    <span>品牌字体</span>
                    <span>生成画面</span>
                    <span>精确排版</span>
                  </div>
                </div>
              </article>

              <article
                className="poster poster--storybook"
                data-reveal
                style={{ "--delay": "60ms" } as CSSProperties}
              >
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">05</span>
                  <span className="poster__kicker">PICTURE BOOK</span>
                  <div className="poster-storybook__arch">
                    <span className="poster-storybook__moon" />
                    <span className="poster-storybook__water" />
                    <span className="poster-storybook__boat" />
                  </div>
                  <p className="poster-storybook__line">月亮跟着小船，走了一整夜。</p>
                </div>
                <div className="poster__body">
                  <h3>绘本故事</h3>
                  <p>插画故事自己翻页，旁白与画面一起呼吸。</p>
                  <div className="poster__tags">
                    <span>插画页面</span>
                    <span>翻页节奏</span>
                    <span>旁白</span>
                  </div>
                </div>
              </article>

              <article
                className="poster poster--motion"
                data-reveal
                style={{ "--delay": "120ms" } as CSSProperties}
              >
                <div className="poster__art" aria-hidden="true">
                  <span className="poster__num">06</span>
                  <span className="poster__kicker">MOTION GRAPHICS</span>
                  <span className="poster-motion__big">142</span>
                  <span className="poster-motion__unit">KM · 7 DAYS</span>
                  <div className="poster-motion__bars">
                    {Array.from({ length: 10 }, (_, i) => (
                      <i
                        key={i}
                        className={i === 6 ? "is-signal" : ""}
                        style={{ height: `${18 + Math.abs(Math.sin(i * 0.7 + 0.5)) * 70}%` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="poster__body">
                  <h3>数据动态</h3>
                  <p>让数字、图表与地图在画面里动起来，复杂的量一眼看懂。</p>
                  <div className="poster__tags">
                    <span>数字滚动</span>
                    <span>动态图表</span>
                    <span>音效</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="ecosystem section" id="ecosystem" aria-labelledby="ecosystem-title">
          <div className="container">
            <header className="section-head" data-reveal>
              <div className="section-head__main">
                <p className="eyebrow">
                  <span>06</span> 社区 <em>An open standard</em>
                </p>
                <h2 className="section-title" id="ecosystem-title">
                  社区不是市场，
                  <br />
                  是每个人都能加的<span className="section-title__italic">开放标准</span>。
                </h2>
              </div>
              <p className="section-head__lead">
                插件、技能、素材、示例，每一样都是普通文件夹。在 OpenFilm
                的社区窗口里添加，或者自己做一个。审核员读过之后才上架，审核在 48 小时内答复。
              </p>
            </header>

            <div className="community-types" data-reveal>
              {COMMUNITY_TYPES.map((type) => (
                <article key={type.num} className="community-type">
                  <span className="community-type__num">{type.num}</span>
                  <h3>
                    {type.zh}
                    <em>{type.en}</em>
                  </h3>
                  <p>{type.body}</p>
                </article>
              ))}
            </div>

            <div className="eco-wrap" data-reveal>
              <div className="eco-wrap__head">
                <div>
                  <span className="eco-wrap__eyebrow">OFFICIAL ECOSYSTEM / 官方生态目录</span>
                  <h3>191 个条目，都能在一个普通文件夹里打开。</h3>
                </div>
                <div className="eco-wrap__stats" aria-label="生态目录统计">
                  <div>
                    <strong>191</strong>
                    <span>生态条目</span>
                  </div>
                  <div>
                    <strong>154</strong>
                    <span>带 MCP</span>
                  </div>
                  <div>
                    <strong>23</strong>
                    <span>项按量服务</span>
                  </div>
                  <div>
                    <strong>6</strong>
                    <span>大类别</span>
                  </div>
                </div>
              </div>
              <EcosystemDirectory />
            </div>

            <div className="ecosystem__links">
              <Link to="/docs/skills" className="ecosystem__link">
                <span className="ecosystem__link-num">A</span>
                <span>
                  <strong>写一个技能</strong>
                  <em>教智能体拍某一类片子</em>
                </span>
              </Link>
              <Link to="/docs/plugins" className="ecosystem__link">
                <span className="ecosystem__link-num">B</span>
                <span>
                  <strong>做一个插件</strong>
                  <em>新增编辑器或连接外部服务</em>
                </span>
              </Link>
              <Link to="/docs/community" className="ecosystem__link">
                <span className="ecosystem__link-num">C</span>
                <span>
                  <strong>分享到社区</strong>
                  <em>发布流程、许可与审核标准</em>
                </span>
              </Link>
            </div>
          </div>
        </section>

        <section className="start-section section" id="start" aria-label="开始使用 OpenFilm">
          <div className="container">
            <StartBlock />
          </div>
        </section>

        <section
          className="docs-teaser section"
          id="docs-teaser"
          aria-labelledby="docs-teaser-title"
        >
          <div className="container">
            <header className="section-head" data-reveal>
              <div className="section-head__main">
                <p className="eyebrow">
                  <span>08</span> 手册 <em>Read the manual</em>
                </p>
                <h2 className="section-title" id="docs-teaser-title">
                  把第一部片做完，
                  <br />
                  也把下一间<span className="section-title__italic">编辑室</span>做出来。
                </h2>
              </div>
              <p className="section-head__lead">
                从四步快速开始，到 film.html
                的每条轨道、每个字段，再到亲自写一个插件。所有文档都在这里，搜索一下就能找到。
              </p>
            </header>

            <div className="doc-rows">
              {DOC_LINKS.map((doc) => (
                <Link key={doc.to} to={doc.to} className="doc-row" data-reveal>
                  <span className="doc-row__num">{doc.num}</span>
                  <span className="doc-row__title">{doc.title}</span>
                  <span className="doc-row__desc">{doc.desc}</span>
                  <span className="doc-row__meta">{doc.meta}</span>
                  <span className="doc-row__arrow" aria-hidden="true">
                    +
                  </span>
                </Link>
              ))}
            </div>
            <div className="docs-teaser__more">
              <Link to="/docs/overview" className="btn btn--ink">
                打开完整手册
                <span aria-hidden="true">+</span>
              </Link>
              <span>12 篇手册 · 全文搜索 · 键盘可用</span>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
