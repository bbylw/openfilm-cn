import { useRef, useState, type KeyboardEvent } from "react";
import { CopyButton } from "./Copy";
import { highlightCode } from "../lib/highlight";

const FILM_HTML = `<meta name="viewport" content="width=1920, height=1080">
<section>
  <iframe src="title.html#t=0,4"
          overrides='[{"at":"h1","text":"Aura Pods",
                      "style":{"color":"#7fd4ff"}}]'></iframe>
</section>
<section>
  <video src="assets/footage.mp4#t=12,18" at="4"
         style="left: 160px; top: 90px; width: 1600px; height: 700px"></video>
</section>
<section>
  <audio src="assets/music.mp3" volume="0.6"></audio>
</section>`;

const SHOT_JS = `window.film = {
  frame(t) {
    /* 画出第 t 秒的完整画面 */
    // CSS、SVG、Canvas、WebGL、three.js 都可以用
  },
};`;

const FOLDER_TREE = `winter-trip/
├── film.html          # 轨道、位置、时间与样式
├── title.html         # 第 1 镜：标题，一个网页
├── days.html          # 第 2 镜：分屏，一个网页
├── assets/
│   ├── footage.mp4
│   ├── music.mp3
│   └── narration.vtt  # 逐词计时字幕
└── .openfilm/         # 版本历史、缓存与对话`;

const TABS = [
  { id: "film", label: "film.html", lang: "html", code: FILM_HTML, note: "一部片子的时间线" },
  { id: "shot", label: "shot.js", lang: "javascript", code: SHOT_JS, note: "一个镜头就是一个网页" },
  {
    id: "folder",
    label: "文件夹",
    lang: "plaintext",
    code: FOLDER_TREE,
    note: "普通文件，可读、可复制、可版本管理",
  },
] as const;

export function FormatLab() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("film");
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const current = TABS.find((tab) => tab.id === active) ?? TABS[0];

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    event.preventDefault();
    setActive(TABS[next].id);
    tabsRef.current[next]?.focus();
  };

  return (
    <div className="format-lab">
      <div className="format-lab__head">
        <div className="format-lab__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="format-lab__tabs" role="tablist" aria-label="影片格式示例">
          {TABS.map((tab, index) => (
            <button
              key={tab.id}
              ref={(node) => {
                tabsRef.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`format-tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls={`format-panel-${tab.id}`}
              tabIndex={active === tab.id ? 0 : -1}
              className={`format-lab__tab${active === tab.id ? " is-active" : ""}`}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onTabKey(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <CopyButton
          text={current.code}
          label="复制"
          className="format-lab__copy"
          ariaLabel={`复制 ${current.label} 示例`}
        />
      </div>

      {TABS.map((tab) => (
        <div
          key={tab.id}
          id={`format-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`format-tab-${tab.id}`}
          hidden={active !== tab.id}
          className="format-lab__panel"
          tabIndex={0}
        >
          <pre aria-label={`${tab.label} 示例`}>
            <code dangerouslySetInnerHTML={{ __html: highlightCode(tab.code, tab.lang) }} />
          </pre>
          <div className="format-lab__note">
            <span>{tab.note}</span>
            <span className="format-lab__file">
              ~/winter-trip/{tab.label === "文件夹" ? "" : tab.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
