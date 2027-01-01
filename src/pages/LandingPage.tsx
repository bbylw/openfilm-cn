import { useEffect, type CSSProperties, type ReactNode } from "react";
import { CopyCommand } from "../components/Copy";
import { EcosystemDirectory } from "../components/EcosystemDirectory";
import { FormatLab } from "../components/FormatLab";
import { HeroCinema } from "../components/HeroCinema";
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
    footer: "看片 · 指向 · 说一句",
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
    body: "笔记、图片、片段、声音并排铺在画布上，用你选的服务逐个生成，再按顺序送上时间线。",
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

const TICKER = [
  "OPENFILM PICTURES",
  "把一句话，剪成一部片",
  "四间剪辑室",
  "指着说，说一句就改",
  "film.html",
  "开放格式",
  "MIT · 本地优先",
  "4K · 60FPS",
  "CUT. CHANGE. RENDER.",
];

function openStudio(mode: string) {
  window.dispatchEvent(new CustomEvent("openfilm:studio-mode", { detail: mode }));
}

function SceneHead({
  code,
  zh,
  en,
  id,
  title,
  lead,
}: {
  code: string;
  zh: string;
  en: string;
  id: string;
  title: ReactNode;
  lead: string;
}) {
  return (
    <header className="scene-head" data-reveal>
      <div className="scene-head__meta">
        <span className="scene-head__code">{code}</span>
        <span className="scene-head__rule" aria-hidden="true" />
        <span className="scene-head__zh">{zh}</span>
        <em className="scene-head__en">{en}</em>
      </div>
      <div className="scene-head__body">
        <h2 className="scene-head__title" id={id}>
          {title}
        </h2>
        <p className="scene-head__lead">{lead}</p>
      </div>
    </header>
  );
}

function ScreeningArt() {
  return (
    <div className="art art--screening" aria-hidden="true">
      <span className="art-screening__sun" />
      <span className="art-screening__ridge art-screening__ridge--far" />
      <span className="art-screening__ridge art-screening__ridge--near" />
      <span className="art-screening__road" />
      <span className="art-screening__car">
        <i />
        <i />
      </span>
      <span className="art-screening__hotspot">
        <i />
      </span>
      <span className="art-screening__pointer" />
      <div className="art-screening__copy">
        <span className="art-screening__kicker">SHOT 02 · 放映中</span>
        <p>
          第三镜，
          <br />
          <em>再亮一点。</em>
        </p>
      </div>
      <span className="art-screening__sub">指着画面，说一句就行</span>
    </div>
  );
}

function CutArt() {
  return (
    <div className="art art--cut" aria-hidden="true">
      <div className="art-cut__ruler">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="art-cut__tc">
        <span>00:07:08</span>
        <em>24 FPS</em>
      </div>
      <div className="art-cut__tracks">
        <div className="art-cut__row">
          <span className="art-cut__head">V1</span>
          <div className="art-cut__lane">
            <span
              className="art-cut__clip art-cut__clip--gold"
              style={{ left: "0%", width: "24%" }}
            >
              <b>01 标题</b>
            </span>
            <span
              className="art-cut__clip art-cut__clip--cream"
              style={{ left: "26%", width: "22%" }}
            >
              <b>02 日出</b>
            </span>
            <span
              className="art-cut__clip art-cut__clip--ember"
              style={{ left: "50%", width: "30%" }}
            >
              <b>03 分屏</b>
            </span>
            <span
              className="art-cut__clip art-cut__clip--dark"
              style={{ left: "82%", width: "18%" }}
            >
              <b>04 开拍</b>
            </span>
          </div>
        </div>
        <div className="art-cut__row">
          <span className="art-cut__head">A1</span>
          <div className="art-cut__lane art-cut__lane--audio">
            {Array.from({ length: 44 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: `${18 + Math.abs(Math.sin(i * 0.5) * Math.cos(i * 0.17 + 0.5)) * 74}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <span className="art-cut__playhead" />
    </div>
  );
}

function CanvasArt() {
  return (
    <div className="art art--canvas" aria-hidden="true">
      <div className="art-canvas__note art-canvas__note--a">
        <i className="art-canvas__pin" />
        <div className="art-canvas__thumb" />
        <strong>画面参考</strong>
        <em>黄昏 · 3.2 秒</em>
      </div>
      <div className="art-canvas__note art-canvas__note--b">
        <i className="art-canvas__pin" />
        <span className="art-canvas__tag">SCRIPT</span>
        <p>
          一句描述
          <br />
          三个镜头
          <br />
          <em>一声开拍。</em>
        </p>
      </div>
      <div className="art-canvas__note art-canvas__note--c">
        <i className="art-canvas__pin" />
        <span className="art-canvas__wave">
          {Array.from({ length: 22 }, (_, i) => (
            <i
              key={i}
              style={{
                height: `${20 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 70}%`,
              }}
            />
          ))}
        </span>
        <strong>环境铺底</strong>
        <em>淡入 1s</em>
      </div>
      <span className="art-canvas__hint">选一张，送上时间线</span>
    </div>
  );
}

function ColorArt() {
  return (
    <div className="art art--color" aria-hidden="true">
      <div className="art-color__wheel">
        <i />
      </div>
      <div className="art-color__side">
        <span className="art-color__label">GRADE / 日落暖调</span>
        <div className="art-color__scope">
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={{
                height: `${22 + Math.abs(Math.sin(i * 0.8 + 0.4)) * 68}%`,
              }}
            />
          ))}
        </div>
        <div className="art-color__ramp" />
        <span className="art-color__meta">LOG / .CUBE LUT / 4K</span>
      </div>
      <div className="art-color__split">
        <span>RAW</span>
        <span>GRADED</span>
      </div>
    </div>
  );
}

const EDITOR_ART = {
  screening: ScreeningArt,
  edit: CutArt,
  canvas: CanvasArt,
  color: ColorArt,
} as const;

function Dust() {
  return (
    <div className="stage__dust" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

export function LandingPage() {
  usePageMeta(
    "OpenFilm — 开源的 AI 视频智能体",
    "把一句话，剪成一部片。OpenFilm 把任意编程智能体变成视频智能体，配一间能亲手修改一切的剪辑室。MIT 开源，本地优先。",
    "/",
  );
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window) || !targets.length) return;
    root.classList.add("reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const target of targets) observer.observe(target);
    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, [reducedMotion]);

  return (
    <div className="page landing" id="top">
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        <section className="stage" aria-labelledby="hero-title">
          <div className="stage__beam" aria-hidden="true" />
          <Dust />
          <div className="container stage__inner">
            <div className="stage__marquee" data-reveal>
              <span className="stage__marquee-left">OPENFILM PICTURES 呈献</span>
              <span className="stage__marquee-mid">
                <i aria-hidden="true" /> 开源的 AI 视频智能体
              </span>
              <span className="stage__marquee-right">REEL 01 · 24 FPS · 2.39:1</span>
            </div>

            <div className="stage__poster">
              <h1 className="stage__title" id="hero-title">
                <span className="stage__title-line">把一句话，</span>
                <span className="stage__title-line stage__title-line--shift">
                  剪成一部片<span className="stage__dot">。</span>
                </span>
              </h1>
              <div className="stage__aside">
                <p className="stage__latin">
                  <em>Cut. Change. Render.</em>
                </p>
                <p className="stage__lead">
                  OpenFilm 把 Claude Code、Codex
                  或任何编程智能体变成视频智能体，再给你一间能亲手改一切的剪辑室。
                </p>
                <div className="stage__actions">
                  <Link to="/docs/quickstart" className="btn btn--gold">
                    开始制作
                    <span aria-hidden="true">+</span>
                  </Link>
                  <a
                    href="https://openfilm.dev/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline"
                  >
                    下载桌面版
                  </a>
                </div>
              </div>
            </div>

            <div className="stage__cinema">
              <HeroCinema />
            </div>

            <div className="stage__foot" data-reveal>
              <CopyCommand
                command="npx skills add openfilm/openfilm"
                label="安装技能"
                className="stage__command"
              />
              <ul className="stage__meta" aria-label="项目要点">
                <li>
                  <strong>MIT</strong>
                  <span>开源许可</span>
                </li>
                <li>
                  <strong>本地优先</strong>
                  <span>无需账户</span>
                </li>
                <li>
                  <strong>4K · 60fps</strong>
                  <span>最高规格</span>
                </li>
                <li>
                  <strong>12.9k</strong>
                  <span>GitHub 星标</span>
                </li>
              </ul>
              <p className="stage__fineprint">
                需要 Node 22.2+ 与 ffmpeg · 制作、编辑与渲染都在本地完成
              </p>
            </div>
          </div>
        </section>

        <div className="filmstrip" aria-hidden="true">
          <div className="filmstrip__track">
            {[0, 1].map((copy) => (
              <div className="filmstrip__group" key={copy}>
                {TICKER.map((item, index) => (
                  <span key={`${copy}-${item}`} className={index % 3 === 0 ? "is-poster" : ""}>
                    {item}
                    <i />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="scene scene--rooms" id="editors" aria-labelledby="editors-title">
          <div className="container">
            <SceneHead
              code="SC.01"
              zh="四间剪辑室"
              en="Four rooms, one film"
              id="editors-title"
              title={
                <>
                  同一部片子，
                  <br />
                  <span className="gold">四种</span>看它的方式。
                </>
              }
              lead="每个编辑器都是处理同一部片子的一种方式，在每一个里，都是你和智能体协同工作。四个官方编辑器都遵循社区的开放标准，任何人都能开发自己的那一间。"
            />

            <div className="rooms">
              {EDITORS.map((editor, index) => {
                const Art = EDITOR_ART[editor.mode];
                return (
                  <article
                    key={editor.mode}
                    className={`room room--${editor.mode}`}
                    data-reveal
                    style={{ "--delay": `${index * 70}ms` } as CSSProperties}
                  >
                    <div className="room__screen">
                      <Art />
                      <span className="room__code">
                        SC.{editor.num} / {editor.en}
                      </span>
                    </div>
                    <div className="room__body">
                      <div className="room__head">
                        <h3>{editor.zh}</h3>
                        <em>{editor.en}</em>
                      </div>
                      <p className="room__lead">{editor.lead}</p>
                      <p className="room__desc">{editor.body}</p>
                      <div className="room__foot">
                        <span className="room__meta">{editor.footer}</span>
                        <Link
                          to="/#studio"
                          className="room__link"
                          onClick={() => openStudio(editor.mode)}
                          aria-label={`${editor.action}：${editor.zh}`}
                        >
                          进这间看看
                          <i aria-hidden="true">+</i>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="rooms__foot" data-reveal>
              <span aria-hidden="true">✦</span>
              四个编辑器共用一个素材库：你自己的素材按文件夹管理，链接而不复制，挪了位置也能找回；旁边是
              OpenFilm 免费的音乐、音效、声音和贴纸。
            </p>
          </div>
        </section>

        <section className="scene scene--studio" id="studio" aria-labelledby="studio-title">
          <div className="container">
            <SceneHead
              code="SC.02"
              zh="剪辑台"
              en="The cutting room"
              id="studio-title"
              title={
                <>
                  坐下来，
                  <br />
                  <span className="gold">亲手剪一帧。</span>
                </>
              }
              lead="这不是一段录像。点选画面里的标题、拖动时间线、换一个调色预设，或者切到放映视角，指着一个图层说一句。四个视角，同一部片子，全部在浏览器里直接操作。"
            />
            <div className="cutbay" data-reveal>
              <div className="cutbay__top">
                <span className="cutbay__label">
                  <i aria-hidden="true" /> LIVE DEMO · 可直接操作
                </span>
                <span className="cutbay__hint">点选图层 · 拖时间线 · 四个视角自由切换</span>
              </div>
              <StudioDemo />
            </div>
          </div>
        </section>

        <section className="scene scene--story" id="workflow" aria-labelledby="story-title">
          <div className="container">
            <SceneHead
              code="SC.03"
              zh="协作"
              en="You point. It edits."
              id="story-title"
              title={
                <>
                  你不用学会剪辑软件。
                  <br />
                  <span className="gold">指一下，说一句。</span>
                </>
              }
              lead="一个片段、某一刻、时间线上的一段、画面里的一块、一句字幕、画布上的一张卡片。指给它，说你想怎么改，智能体就知道你说的是哪里。"
            />

            <div className="story__grid">
              <ol className="story__steps" data-reveal>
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

              <figure className="story__monitor" data-reveal>
                <div className="story__monitor-head">
                  <span className="story__monitor-cam">
                    <i aria-hidden="true" /> CAM A · 官方 Studio 实录
                  </span>
                  <span className="story__monitor-meta">REC 00:07:08 · 16:9 · 1080P</span>
                </div>
                <div className="story__viewfinder">
                  <img
                    src={withBase("/media/studio-point-and-say.webp")}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    alt="OpenFilm Studio 界面：智能体把冬季公路短片的第三镜改成三天分屏，画面与时间线随之更新。"
                  />
                </div>
                <div className="story__monitor-foot">
                  <span>winter-trip / 第三镜</span>
                  <span className="story__monitor-live">
                    <i aria-hidden="true" /> 说完即改 · 实时预览
                  </span>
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

            <div className="contact" data-reveal>
              <div className="contact__bar">
                <span>CONTACT SHEET / 片场联系表</span>
                <span>OFFICIAL STUDIO · 3 FRAMES</span>
              </div>
              <div className="contact__grid">
                <figure>
                  <img
                    src={withBase("/media/studio-frame-title.webp")}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    alt="OpenFilm Studio 里正在播放冬季公路短片《INTO THE WHITE》，下方时间线排列着标题、视频与音轨。"
                  />
                  <figcaption>
                    <span>01</span>片头标题正在时间线里成形
                  </figcaption>
                </figure>
                <figure>
                  <img
                    src={withBase("/media/studio-frame-select.webp")}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    alt="OpenFilm Studio 中选中片头标题图层，右侧检查器显示文字、位置、字体与字号属性。"
                  />
                  <figcaption>
                    <span>02</span>在画面里点中标题，检查器给出精确属性
                  </figcaption>
                </figure>
                <figure className="contact__quote">
                  <span className="contact__quote-label">FRAME 03 · 一句原话</span>
                  <p>
                    “把第三镜改成
                    <br />
                    三天分屏。”
                  </p>
                  <em>说完，预览与时间线一起变成三格。</em>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="scene scene--format" id="format" aria-labelledby="format-title">
          <div className="container">
            <SceneHead
              code="SC.04"
              zh="开放格式"
              en="One film, one folder"
              id="format-title"
              title={
                <>
                  一部片子，
                  <br />
                  就是一个<span className="gold">文件夹</span>。
                </>
              }
              lead="没有私有工程格式，没有锁进云端的时间线。轨道、位置、时间与样式写在 film.html 里；每个镜头是一个网页，只靠一个函数 frame(t) 画出任意时刻。"
            />
            <div className="format__grid">
              <div className="format__copy" data-reveal>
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
          </div>
        </section>

        <section className="scene scene--posters" id="poster" aria-labelledby="poster-title">
          <div className="container">
            <div className="marquee" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <SceneHead
              code="SC.05"
              zh="片单"
              en="Now showing"
              id="poster-title"
              title={
                <>
                  从一句描述，
                  <br />
                  到一部<span className="gold">成片</span>。
                </>
              }
              lead="整部片子可以从一句话开始，也可以从你已经拍好的素材开始。说清楚讲什么，剩下的交给智能体；哪一格不顺眼，再指给它改。"
            />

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

        <section className="scene scene--eco" id="ecosystem" aria-labelledby="ecosystem-title">
          <div className="container">
            <SceneHead
              code="SC.06"
              zh="社区"
              en="An open standard"
              id="ecosystem-title"
              title={
                <>
                  社区不是市场，
                  <br />
                  是每个人都能加的<span className="gold">开放标准</span>。
                </>
              }
              lead="插件、技能、素材、示例，每一样都是普通文件夹。在 OpenFilm 的社区窗口里添加，或者自己做一个。审核员读过之后才上架，审核在 48 小时内答复。"
            />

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

        <section className="start-section" id="start" aria-label="开始使用 OpenFilm">
          <div className="container">
            <StartBlock />
          </div>
        </section>

        <section
          className="scene scene--manual"
          id="docs-teaser"
          aria-labelledby="docs-teaser-title"
        >
          <div className="container">
            <SceneHead
              code="SC.08"
              zh="手册"
              en="Read the manual"
              id="docs-teaser-title"
              title={
                <>
                  把第一部片做完，
                  <br />
                  也把下一间<span className="gold">编辑室</span>做出来。
                </>
              }
              lead="从四步快速开始，到 film.html 的每条轨道、每个字段，再到亲自写一个插件。所有文档都在这里，搜索一下就能找到。"
            />

            <div className="program__rows">
              {DOC_LINKS.map((doc) => (
                <Link key={doc.to} to={doc.to} className="program__row" data-reveal>
                  <span className="program__num">{doc.num}</span>
                  <span className="program__title">{doc.title}</span>
                  <span className="program__desc">{doc.desc}</span>
                  <span className="program__meta">{doc.meta}</span>
                  <span className="program__plus" aria-hidden="true">
                    +
                  </span>
                </Link>
              ))}
            </div>
            <div className="program__more">
              <Link to="/docs/overview" className="btn btn--gold">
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
