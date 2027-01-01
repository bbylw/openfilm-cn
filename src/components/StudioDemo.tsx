import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  DEFAULT_GRADE,
  FILM_DURATION,
  GRADE_PRESETS,
  LAYER_TIME,
  SCENES,
  TITLE_COLORS,
  formatTimecode,
  sceneAt,
  type GradeState,
  type LayerId,
  type TitleColor,
} from "../data/film";
import { useDocumentHidden, useInView, usePrefersReducedMotion } from "../lib/hooks";
import { BoardMoodScene, BoardShotScene } from "./Artwork";
import { FilmFrame } from "./FilmFrame";
import { EyeGlyph, LayerGlyph, PlayPauseGlyph, ProjectGlyph } from "./Glyphs";

type Mode = "edit" | "screening" | "canvas" | "color";
type BoardId = "mood" | "script" | "sound" | "shot";

const DEFAULT_TITLE = "把一句话，剪成一部片。";
const DEFAULT_SUBTITLE = "一句话，先有画面。";
const DEFAULT_END_TITLE = "开拍。";
const RULER_TICKS = [0, 3, 6, 9, 12];

const MODES: Array<{ id: Mode; zh: string; en: string }> = [
  { id: "edit", zh: "剪辑", en: "EDIT" },
  { id: "screening", zh: "放映", en: "SCREEN" },
  { id: "canvas", zh: "画布", en: "CANVAS" },
  { id: "color", zh: "调色", en: "COLOR" },
];

const LAYERS: Array<{ id: LayerId; label: string; meta: string }> = [
  { id: "title", label: "标题", meta: "第 1 镜 · 文字" },
  { id: "subtitle", label: "副标题", meta: "第 2 镜 · 文字" },
  { id: "split", label: "第三镜", meta: "第 3 镜 · 分镜" },
  { id: "end", label: "片尾", meta: "第 4 镜 · 文字" },
];

const LAYER_LABEL: Record<LayerId, string> = {
  title: "标题图层",
  subtitle: "副标题图层",
  split: "第三镜 · 分镜",
  end: "片尾图层",
};

const BOARD_ITEMS: Array<{
  id: BoardId;
  tag: string;
  title: string;
  desc: string;
  meta: string[];
  layer: LayerId;
}> = [
  {
    id: "mood",
    tag: "REFERENCE",
    title: "画面参考 · 黄昏",
    desc: "把太阳放低，让暖色地平线与墨色前景形成反差，车灯成为画面里唯一的红。这一段会用在第二镜「日出」。",
    meta: ["镜头 02", "暖调", "3.2 秒"],
    layer: "subtitle",
  },
  {
    id: "script",
    tag: "SCRIPT",
    title: "文案底稿 · 三行",
    desc: "一句描述，三个镜头，一声开拍。文案会直接写进标题与副标题图层，镜头切分由时间线决定。",
    meta: ["标题", "副标题", "可编辑"],
    layer: "title",
  },
  {
    id: "sound",
    tag: "SOUND",
    title: "声音底稿 · 环境铺底",
    desc: "低频铺底在第三镜推高，到片尾前收住。导出时与画面一起混音，时间线里可以单独剪短或加淡入淡出。",
    meta: ["铺底", "淡入 1s", "淡出 2s"],
    layer: "end",
  },
  {
    id: "shot",
    tag: "SHOT 03",
    title: "分镜 · 三种看法",
    desc: "把第三镜拆成三个并排的画面：说、剪、改。每格是一张网页，由自己的 frame(t) 画出确定的一帧。",
    meta: ["三分屏", "3.0 秒", "可切换"],
    layer: "split",
  },
];

const WAVE_BARS = Array.from({ length: 96 }, (_, i) => {
  const amp = 16 + Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.13 + 1.2)) * 56;
  return Math.round(amp);
});

const SOUND_BARS = Array.from({ length: 38 }, (_, i) => {
  const amp = 8 + Math.abs(Math.sin(i * 0.62) * Math.sin(i * 0.21 + 0.7)) * 48;
  return Math.round(amp);
});

function smoothScopeLine(points: Array<[number, number]>) {
  if (points.length === 0) return "";
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function StudioDemo() {
  const [rootRef, inView] = useInView<HTMLDivElement>({ threshold: 0.18, initialInView: false });
  const hidden = useDocumentHidden();
  const reducedMotion = usePrefersReducedMotion();
  const autoStarted = useRef(false);
  const rawScopeId = useId();
  const scopeFillId = `scope-fill-${rawScopeId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [mode, setMode] = useState<Mode>("edit");
  const [t, setT] = useState(0.9);
  const [playing, setPlaying] = useState(false);

  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [titleColor, setTitleColor] = useState<TitleColor>("ink");
  const [titleScale, setTitleScale] = useState(1);
  const [subtitle, setSubtitle] = useState(DEFAULT_SUBTITLE);
  const [showSubtitle, setShowSubtitle] = useState(true);
  const [split, setSplit] = useState(true);
  const [endTitle, setEndTitle] = useState(DEFAULT_END_TITLE);

  const [selected, setSelected] = useState<LayerId>("title");
  const [grade, setGrade] = useState<GradeState>(DEFAULT_GRADE);
  const [compare, setCompare] = useState(false);
  const [scopeMode, setScopeMode] = useState<"wave" | "vec">("wave");
  const [boardSelected, setBoardSelected] = useState<BoardId>("mood");
  const [logs, setLogs] = useState<Array<{ id: number; target: string; text: string }>>([
    { id: 0, target: "已打开", text: "first-film / film.html · 4 个图层 · 12 秒" },
  ]);

  const logId = useRef(0);

  const addLog = useCallback((target: string, text: string) => {
    logId.current += 1;
    const id = logId.current;
    setLogs((prev) => [{ id, target, text }, ...prev].slice(0, 4));
  }, []);

  const isEditDirty =
    title !== DEFAULT_TITLE ||
    titleColor !== "ink" ||
    titleScale !== 1 ||
    subtitle !== DEFAULT_SUBTITLE ||
    !showSubtitle ||
    !split ||
    endTitle !== DEFAULT_END_TITLE;

  const resetEdit = useCallback(() => {
    setTitle(DEFAULT_TITLE);
    setTitleColor("ink");
    setTitleScale(1);
    setSubtitle(DEFAULT_SUBTITLE);
    setShowSubtitle(true);
    setSplit(true);
    setEndTitle(DEFAULT_END_TITLE);
    addLog("已恢复", "已恢复原样：默认标题、副标题、分镜与片尾");
  }, [addLog]);

  // Start playing once when the console scrolls into view.
  useEffect(() => {
    if (!inView || hidden || reducedMotion || autoStarted.current) return;
    autoStarted.current = true;
    if (mode !== "canvas") setPlaying(true);
  }, [inView, hidden, reducedMotion, mode]);

  // Pause while off screen, hidden in a background tab, or on the board view.
  useEffect(() => {
    if (!inView || hidden || reducedMotion || mode === "canvas") setPlaying(false);
  }, [inView, hidden, reducedMotion, mode]);

  // Playback loop, stepped at 24 fps like a film.
  useEffect(() => {
    if (!playing || hidden || mode === "canvas") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const step = (now: number) => {
      const delta = Math.min(0.12, (now - last) / 1000);
      last = now;
      acc += delta;
      if (acc >= 1 / 24) {
        const advance = acc;
        acc = 0;
        setT((prev) => {
          const next = prev + advance;
          return next >= FILM_DURATION ? next - FILM_DURATION : next;
        });
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, hidden, mode]);

  const seek = useCallback((next: number) => {
    setPlaying(false);
    setT(Math.max(0, Math.min(FILM_DURATION - 0.02, next)));
  }, []);

  const selectLayer = useCallback((layer: LayerId) => {
    setSelected(layer);
    setPlaying(false);
    setT(LAYER_TIME[layer]);
  }, []);

  const ensureLayerTime = useCallback((layer: LayerId) => {
    setPlaying(false);
    setT((prev) => {
      const targetScene = SCENES.findIndex((scene) => LAYER_TIME[layer] < scene.end);
      return sceneAt(prev) === targetScene ? prev : LAYER_TIME[layer];
    });
  }, []);

  const switchMode = useCallback((next: Mode) => {
    setMode(next);
    if (next === "canvas") setPlaying(false);
    if (next === "screening") {
      setPlaying(false);
      setSelected((current) => current ?? "title");
    }
  }, []);

  // The four editor cards can open the console directly in their own view.
  useEffect(() => {
    const onMode = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      const found = MODES.find((item) => item.id === detail);
      if (found) {
        setMode(found.id);
        setPlaying(false);
      }
    };
    window.addEventListener("openfilm:studio-mode", onMode);
    return () => window.removeEventListener("openfilm:studio-mode", onMode);
  }, []);

  const runPrompt = useCallback(
    (kind: "title" | "split" | "subtitle" | "grade") => {
      setPlaying(false);
      if (kind === "title") {
        const next = title === "现在，开拍。" ? DEFAULT_TITLE : "现在，开拍。";
        setTitle(next);
        setSelected("title");
        setT(LAYER_TIME.title);
        addLog("第 1 镜 · 标题", `已写入 overrides[0].text：「${next}」`);
      } else if (kind === "split") {
        const next = !split;
        setSplit(next);
        setSelected("split");
        setT(LAYER_TIME.split);
        addLog(
          "第 3 镜 · 分镜",
          next ? "已切换为三分屏，轨道同步更新" : "已改回一镜到底，保持单页画面",
        );
      } else if (kind === "subtitle") {
        const next = subtitle.startsWith("一句话")
          ? "Every frame is a function of t."
          : DEFAULT_SUBTITLE;
        setSubtitle(next);
        setShowSubtitle(true);
        setSelected("subtitle");
        setT(LAYER_TIME.subtitle);
        addLog("第 2 镜 · 副标题", `已写入 overrides[1].text：「${next}」`);
      } else {
        setCompare(false);
        if (grade.saturation === 0) {
          setGrade(DEFAULT_GRADE);
          addLog("整部影片 · 调色", "已恢复原片色彩，预览与导出保持一致");
        } else {
          setGrade({ warm: 0, contrast: 112, saturation: 0 });
          addLog("整部影片 · 调色", "已套用黑白胶片，预览与导出保持一致");
        }
        setT(LAYER_TIME.subtitle);
      }
    },
    [addLog, grade.saturation, split, subtitle, title],
  );

  const handleScrubPointer = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const apply = (clientX: number) => {
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      seek(ratio * (FILM_DURATION - 0.05));
    };
    apply(event.clientX);
    target.setPointerCapture(event.pointerId);
    const onMove = (move: globalThis.PointerEvent) => apply(move.clientX);
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
      target.removeEventListener("pointercancel", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
  };

  const handleScrubKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let handled = true;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown")
      seek(t - (event.shiftKey ? 1 : 0.25));
    else if (event.key === "ArrowRight" || event.key === "ArrowUp")
      seek(t + (event.shiftKey ? 1 : 0.25));
    else if (event.key === "Home") seek(0);
    else if (event.key === "End") seek(FILM_DURATION - 0.1);
    else if (event.key === " " || event.key === "Enter") {
      setPlaying((prev) => !prev);
    } else handled = false;
    if (handled) event.preventDefault();
  };

  const currentScene = SCENES[sceneAt(t)];
  const isCanvas = mode === "canvas";
  const showFilterOverlay = mode === "color" && compare;
  const effectiveGrade = showFilterOverlay ? DEFAULT_GRADE : grade;

  const scope = useMemo(() => {
    const c = effectiveGrade.contrast / 100;
    const s = Math.max(0.25, effectiveGrade.saturation / 100);
    const w = effectiveGrade.warm / 60;
    const defs = [
      { key: "amber", color: "#e7a84e", opacity: 0.5, width: 1.1, phase: 0.5, gain: 0.82 },
      { key: "luma", color: "#f3ecdf", opacity: 0.92, width: 1.35, phase: 2.15, gain: 0.94 },
      { key: "chroma", color: "#ff5b33", opacity: 0.98, width: 1.7, phase: 3.7, gain: 1.04 },
    ];
    const traces = defs.map((trace, index) => {
      const pts: Array<[number, number]> = [];
      const amp = Math.min(34, 21 * (0.72 + 0.3 * c) * (0.82 + 0.26 * s) * trace.gain);
      const sep = 4 + 8 * Math.max(0, s - 0.55) + 3 * Math.abs(w);
      for (let i = 0; i <= 46; i += 1) {
        const x = 34 + (i / 46) * 200;
        const env = 0.56 + 0.44 * Math.sin(i * 0.24 + trace.phase * 0.6);
        const wave =
          Math.sin(i * 0.58 + trace.phase) * 0.52 +
          Math.sin(i * 1.31 + trace.phase * 1.6) * 0.3 +
          Math.sin(i * 2.37 + trace.phase * 0.5) * 0.13;
        const drift = (index - 1) * sep + w * (index - 1) * -6;
        const y = Math.max(18, Math.min(138, 78 + drift + wave * env * amp));
        pts.push([x, y]);
      }
      return { ...trace, d: smoothScopeLine(pts) };
    });
    return { traces, lumaFill: `${traces[1].d} L234 138 L34 138 Z` };
  }, [effectiveGrade]);

  const vecScope = useMemo(() => {
    const w = effectiveGrade.warm / 60; // 0..1 warm shift
    const sat = Math.max(0.2, effectiveGrade.saturation / 100);
    const cx = 128;
    const cy = 88;
    const r = 54;
    // golden-hour skin/warm hue sits in the orange-gold quadrant
    const deg = -30 - (0.5 - w) * 38;
    const ang = (deg * Math.PI) / 180;
    const dist = (12 + sat * 20) * (r / 54);
    const centerX = cx + Math.cos(ang) * dist;
    const centerY = cy + Math.sin(ang) * dist;
    const rx = (14 + sat * 12) * (0.8 + (effectiveGrade.contrast - 80) / 220);
    const ry = (7 + sat * 6) * (0.85 + (effectiveGrade.contrast - 80) / 240);
    const rotDeg = (ang * 180) / Math.PI + 90;

    const dots: Array<[number, number, number]> = [];
    for (let i = 0; i < 64; i += 1) {
      const t1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const r1 = t1 - Math.floor(t1);
      const t2 = Math.sin(i * 39.346 + 11.135) * 24634.6345;
      const r2 = t2 - Math.floor(t2);
      const rad = Math.sqrt(r1);
      const theta = r2 * Math.PI * 2;
      const ex = Math.cos(theta) * rad * rx * 0.9;
      const ey = Math.sin(theta) * rad * ry * 0.9;
      const a = (rotDeg * Math.PI) / 180;
      const x = centerX + ex * Math.cos(a) - ey * Math.sin(a);
      const y = centerY + ex * Math.sin(a) + ey * Math.cos(a);
      dots.push([x, y, 0.4 + ((i * 7) % 10) * 0.05]);
    }

    return { cx, cy, r, centerX, centerY, rx, ry, rotDeg, dots };
  }, [effectiveGrade]);

  const activeBoard = BOARD_ITEMS.find((item) => item.id === boardSelected) ?? BOARD_ITEMS[0];

  const titlePromptLabel =
    title === "现在，开拍。"
      ? "把标题改回「把一句话，剪成一部片。」"
      : "把标题改成「现在，开拍。」";

  return (
    <div ref={rootRef} className={`studio studio--${mode}`} aria-label="OpenFilm 剪辑台交互演示">
      <div className="studio__bar">
        <div className="studio__traffic" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="studio__project">
          <span className="studio__project-icon" aria-hidden="true">
            <ProjectGlyph />
          </span>
          <span className="studio__project-name">first-film / film.html</span>
          <span className="studio__demo-tag">交互演示</span>
        </div>
        <div className="studio__tabs" role="tablist" aria-label="切换工作台视角">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`studio-tab-${item.id}`}
              aria-selected={mode === item.id}
              aria-controls={`studio-panel-${item.id}`}
              tabIndex={mode === item.id ? 0 : -1}
              className={`studio__tab${mode === item.id ? " is-active" : ""}`}
              onClick={() => switchMode(item.id)}
              onKeyDown={(event) => {
                if (
                  event.key !== "ArrowRight" &&
                  event.key !== "ArrowLeft" &&
                  event.key !== "Home" &&
                  event.key !== "End"
                )
                  return;
                event.preventDefault();
                const current = MODES.findIndex((entry) => entry.id === mode);
                let next = current;
                if (event.key === "ArrowRight") next = (current + 1) % MODES.length;
                else if (event.key === "ArrowLeft")
                  next = (current - 1 + MODES.length) % MODES.length;
                else if (event.key === "Home") next = 0;
                else next = MODES.length - 1;
                switchMode(MODES[next].id);
                const parent = event.currentTarget.parentElement;
                parent?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
              }}
            >
              <span className="studio__tab-zh">{item.zh}</span>
              <span className="studio__tab-en">{item.en}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        id={`studio-panel-${mode}`}
        className={`studio__body studio__body--${mode}`}
        role="tabpanel"
        aria-labelledby={`studio-tab-${mode}`}
      >
        {isCanvas ? (
          <>
            <div className="studio__board" role="group" aria-label="画布白板">
              <div className="studio__board-head">
                <span className="studio__panel-eyebrow">CANVAS / 画布</span>
                <span className="studio__board-hint">点选一张卡片，再把它送上时间线</span>
              </div>
              <div className="studio__board-grid">
                {BOARD_ITEMS.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`board-card board-card--${item.id}${boardSelected === item.id ? " is-active" : ""}`}
                    onClick={() => setBoardSelected(item.id)}
                    aria-pressed={boardSelected === item.id}
                  >
                    <span className="board-card__pin" aria-hidden="true" />
                    <span className="board-card__art" aria-hidden="true">
                      {item.id === "mood" && <BoardMoodScene />}
                      {item.id === "script" && (
                        <span className="board-script">
                          <em>一句描述</em>
                          <em>三个镜头</em>
                          <em>一声开拍。</em>
                        </span>
                      )}
                      {item.id === "sound" && (
                        <span className="board-wave">
                          {SOUND_BARS.map((h, i) => (
                            <i key={i} style={{ height: `${h}px` }} />
                          ))}
                        </span>
                      )}
                      {item.id === "shot" && (
                        <>
                          <BoardShotScene />
                          <span className="board-shot-num">03</span>
                        </>
                      )}
                      <span className="board-card__tag">{item.tag}</span>
                    </span>
                    <span className="board-card__foot">
                      <strong>{item.title}</strong>
                      <span className="board-card__index">0{index + 1}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div
              role="group"
              className="studio__side studio__side--board"
              aria-label="画布卡片详情"
            >
              <div className="studio__panel-head">
                <span className="studio__panel-eyebrow">ITEM / 当前条目</span>
                <span className="studio__panel-count">
                  0{BOARD_ITEMS.findIndex((i) => i.id === activeBoard.id) + 1} / 04
                </span>
              </div>
              <h3 className="studio__board-title">{activeBoard.title}</h3>
              <p className="studio__board-desc">{activeBoard.desc}</p>
              <ul className="studio__board-meta">
                {activeBoard.meta.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <button
                type="button"
                className="studio__send"
                onClick={() => {
                  selectLayer(activeBoard.layer);
                  setMode("edit");
                }}
              >
                <span>送上时间线</span>
                <span aria-hidden="true">+</span>
              </button>
              <p className="studio__side-note">
                每张卡片都是普通文件。参考图、文案、声音与镜头并排摆开，准备好再按顺序放进时间线。
              </p>
            </div>
          </>
        ) : (
          <>
            {mode === "edit" && (
              <div role="group" className="studio__side studio__side--layers" aria-label="图层面板">
                <div className="studio__panel-head">
                  <span className="studio__panel-eyebrow">LAYERS / 图层</span>
                  <span className="studio__panel-count">{LAYERS.length}</span>
                </div>
                <div className="studio__layer-list" role="group" aria-label="影片图层">
                  {LAYERS.map((layer) => {
                    const active = selected === layer.id;
                    const label =
                      layer.id === "split" && !split ? "第三镜 · 一镜到底" : layer.label;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        className={`studio__layer${active ? " is-active" : ""}`}
                        onClick={() => selectLayer(layer.id)}
                        aria-pressed={active}
                      >
                        <span className="studio__layer-icon" aria-hidden="true">
                          <LayerGlyph kind={layer.id} />
                        </span>
                        <span className="studio__layer-text">
                          <strong>{label}</strong>
                          <small>{layer.meta}</small>
                        </span>
                        <span className="studio__layer-eye" aria-hidden="true">
                          <EyeGlyph />
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="studio__side-note">点击画面里的文字或分镜，同样可以选中图层。</p>
              </div>
            )}

            <div className="studio__viewport">
              <div className="studio__monitor">
                <FilmFrame
                  t={t}
                  title={title}
                  titleColor={titleColor}
                  titleScale={titleScale}
                  subtitle={subtitle}
                  showSubtitle={showSubtitle}
                  split={split}
                  endTitle={endTitle}
                  grade={grade}
                  compare={mode === "color" && compare}
                  interactive
                  hotspots={mode === "screening"}
                  selected={mode === "edit" || mode === "screening" ? selected : null}
                  onSelect={selectLayer}
                  label="交互式影片画面"
                />
                {showFilterOverlay && <span className="studio__compare-tag">原片 · 未调色</span>}
              </div>
              <div className="studio__viewport-foot">
                <span>
                  {mode === "edit" && "选中元素后，在右侧检查器里修改"}
                  {mode === "screening" && "点一下画面，或直接选右边的一句话"}
                  {mode === "color" && "拖动参数，画面、示波器与导出同步变化"}
                </span>
                <span className="studio__viewport-scene">
                  {currentScene.num} / {currentScene.label}
                </span>
              </div>
            </div>

            {mode === "edit" && (
              <div
                role="group"
                className="studio__side studio__side--inspector"
                aria-label="检查器"
              >
                <div className="studio__panel-head">
                  <span className="studio__panel-eyebrow">INSPECTOR / 检查器</span>
                  <span className="studio__panel-count">01</span>
                </div>

                {selected === "title" && (
                  <div className="studio__fields">
                    <div className="studio__field">
                      <label htmlFor="insp-title">文字</label>
                      <textarea
                        id="insp-title"
                        rows={2}
                        value={title}
                        onChange={(event) => {
                          setTitle(event.target.value);
                          ensureLayerTime("title");
                        }}
                        onFocus={() => ensureLayerTime("title")}
                      />
                      <span className="studio__field-hint">在逗号处自动分成两行</span>
                    </div>
                    <div className="studio__field">
                      <div className="studio__field-row">
                        <label htmlFor="insp-scale">字号</label>
                        <output htmlFor="insp-scale">{Math.round(titleScale * 100)}%</output>
                      </div>
                      <input
                        id="insp-scale"
                        type="range"
                        min="82"
                        max="134"
                        step="4"
                        value={Math.round(titleScale * 100)}
                        onChange={(event) => {
                          setTitleScale(Number(event.target.value) / 100);
                          ensureLayerTime("title");
                        }}
                        onFocus={() => ensureLayerTime("title")}
                      />
                    </div>
                    <div className="studio__field">
                      <span className="studio__field-label">颜色</span>
                      <div className="studio__swatches" role="group" aria-label="标题颜色">
                        {TITLE_COLORS.map((color) => (
                          <button
                            key={color.id}
                            type="button"
                            className={`studio__swatch${titleColor === color.id ? " is-active" : ""}`}
                            onClick={() => {
                              setTitleColor(color.id);
                              ensureLayerTime("title");
                            }}
                            aria-label={color.label}
                            aria-pressed={titleColor === color.id}
                          >
                            <i style={{ background: color.swatch }} />
                            <span>{color.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selected === "subtitle" && (
                  <div className="studio__fields">
                    <div className="studio__field">
                      <label htmlFor="insp-subtitle">副标题文字</label>
                      <input
                        id="insp-subtitle"
                        type="text"
                        value={subtitle}
                        onChange={(event) => {
                          setSubtitle(event.target.value);
                          ensureLayerTime("subtitle");
                        }}
                        onFocus={() => ensureLayerTime("subtitle")}
                      />
                    </div>
                    <div className="studio__field">
                      <div className="studio__field-row">
                        <span className="studio__field-label">显示副标题</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={showSubtitle}
                          className={`studio__switch${showSubtitle ? " is-on" : ""}`}
                          onClick={() => {
                            setShowSubtitle((prev) => !prev);
                            ensureLayerTime("subtitle");
                          }}
                        >
                          <span />
                        </button>
                      </div>
                      <span className="studio__field-hint">只影响第 2 镜「日出」的字幕层</span>
                    </div>
                    <div className="studio__field studio__field--read">
                      <span className="studio__field-label">位置</span>
                      <span className="studio__read-value">左下 · 距边 7%</span>
                    </div>
                  </div>
                )}

                {selected === "split" && (
                  <div className="studio__fields">
                    <div className="studio__field">
                      <span className="studio__field-label">第三镜构图</span>
                      <div className="studio__segmented" role="group" aria-label="第三镜构图">
                        <button
                          type="button"
                          className={split ? "is-active" : ""}
                          aria-pressed={split}
                          onClick={() => {
                            setSplit(true);
                            ensureLayerTime("split");
                          }}
                        >
                          三分屏
                        </button>
                        <button
                          type="button"
                          className={!split ? "is-active" : ""}
                          aria-pressed={!split}
                          onClick={() => {
                            setSplit(false);
                            ensureLayerTime("split");
                          }}
                        >
                          一镜到底
                        </button>
                      </div>
                    </div>
                    <div className="studio__field studio__field--read">
                      <span className="studio__field-label">时长</span>
                      <span className="studio__read-value">6.4s – 9.4s · 3.0 秒</span>
                    </div>
                    <div className="studio__field studio__field--read">
                      <span className="studio__field-label">来源</span>
                      <span className="studio__read-value">第 3 页 · frame(t) 画面</span>
                    </div>
                  </div>
                )}

                {selected === "end" && (
                  <div className="studio__fields">
                    <div className="studio__field">
                      <label htmlFor="insp-end">片尾大字</label>
                      <input
                        id="insp-end"
                        type="text"
                        value={endTitle}
                        maxLength={10}
                        onChange={(event) => {
                          setEndTitle(event.target.value);
                          ensureLayerTime("end");
                        }}
                        onFocus={() => ensureLayerTime("end")}
                      />
                      <span className="studio__field-hint">朱红底、墨黑字，最多 10 个字</span>
                    </div>
                    <div className="studio__field studio__field--read">
                      <span className="studio__field-label">转场</span>
                      <span className="studio__read-value">硬切 · 09.4s</span>
                    </div>
                  </div>
                )}

                <div className="studio__save-note">
                  <span className="studio__save-status">
                    <i aria-hidden="true" />
                    已写入 film.html 的 overrides
                  </span>
                  {isEditDirty && (
                    <button type="button" className="studio__reset" onClick={resetEdit}>
                      重置
                    </button>
                  )}
                </div>
              </div>
            )}

            {mode === "screening" && (
              <div role="group" className="studio__side studio__side--agent" aria-label="指着说">
                <div className="studio__panel-head">
                  <span className="studio__panel-eyebrow">POINT &amp; SAY / 指着说</span>
                  <span className="studio__panel-count">AI</span>
                </div>
                <p className="studio__agent-lead">
                  不用记快捷键。点画面里的标题、字幕或分镜，再挑一句话让智能体改。
                </p>
                <div className="studio__pointing">
                  <span>正在指向</span>
                  <strong>{LAYER_LABEL[selected]}</strong>
                </div>
                <div className="studio__prompts">
                  <button type="button" onClick={() => runPrompt("title")}>
                    <span className="studio__prompt-num">01</span>
                    <span>{titlePromptLabel}</span>
                  </button>
                  <button type="button" onClick={() => runPrompt("split")}>
                    <span className="studio__prompt-num">02</span>
                    <span>{split ? "第三镜改回一镜到底" : "第三镜改成三分屏"}</span>
                  </button>
                  <button type="button" onClick={() => runPrompt("subtitle")}>
                    <span className="studio__prompt-num">03</span>
                    <span>
                      {subtitle.startsWith("一句话") ? "副标题换成英文" : "副标题改回原样"}
                    </span>
                  </button>
                  <button type="button" onClick={() => runPrompt("grade")}>
                    <span className="studio__prompt-num">04</span>
                    <span>{grade.saturation === 0 ? "恢复原本的色彩" : "整片调成黑白胶片"}</span>
                  </button>
                </div>
                <div className="studio__log" aria-live="polite" aria-label="智能体执行记录">
                  {logs.map((log) => (
                    <div key={log.id} className="studio__log-item">
                      <span className="studio__log-target">{log.target}</span>
                      <span className="studio__log-text">{log.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mode === "color" && (
              <div role="group" className="studio__side studio__side--color" aria-label="调色面板">
                <div className="studio__panel-head">
                  <span className="studio__panel-eyebrow">COLOR / 调色</span>
                  <button
                    type="button"
                    className={`studio__compare${compare ? " is-active" : ""}`}
                    aria-pressed={compare}
                    onClick={() => setCompare((prev) => !prev)}
                  >
                    {compare ? "看调色后" : "对比原片"}
                  </button>
                </div>
                <div className="studio__scopes">
                  <span className="studio__scope-label" aria-hidden="true">
                    {scopeMode === "wave" ? "WAVEFORM · 波形" : "VECTOR · 矢量色度"}
                  </span>
                  <div className="studio__scope-switch" role="group" aria-label="示波器类型">
                    <button
                      type="button"
                      className={scopeMode === "wave" ? "is-active" : ""}
                      aria-pressed={scopeMode === "wave"}
                      onClick={() => setScopeMode("wave")}
                    >
                      波形
                    </button>
                    <button
                      type="button"
                      className={scopeMode === "vec" ? "is-active" : ""}
                      aria-pressed={scopeMode === "vec"}
                      onClick={() => setScopeMode("vec")}
                    >
                      矢量
                    </button>
                  </div>

                  {scopeMode === "wave" ? (
                    <>
                      <svg viewBox="0 0 280 156" role="img" aria-label="亮度与色彩波形示波器">
                        <defs>
                          <linearGradient id={scopeFillId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="#f3ecdf" stopOpacity="0.15" />
                            <stop offset="0.56" stopColor="#f3ecdf" stopOpacity="0.035" />
                            <stop offset="1" stopColor="#f3ecdf" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <g
                          fill="none"
                          stroke="#f5eddf"
                          strokeOpacity="0.15"
                          strokeWidth="0.8"
                          strokeDasharray="1 4.5"
                        >
                          <line x1="34" y1="34" x2="234" y2="34" />
                          <line x1="34" y1="57" x2="234" y2="57" />
                          <line x1="34" y1="103" x2="234" y2="103" />
                          <line x1="34" y1="126" x2="234" y2="126" />
                          <line
                            x1="34"
                            y1="80"
                            x2="234"
                            y2="80"
                            strokeDasharray="none"
                            strokeOpacity="0.16"
                          />
                          <line
                            x1="84"
                            y1="24"
                            x2="84"
                            y2="138"
                            strokeDasharray="none"
                            strokeOpacity="0.06"
                          />
                          <line
                            x1="134"
                            y1="24"
                            x2="134"
                            y2="138"
                            strokeDasharray="none"
                            strokeOpacity="0.06"
                          />
                          <line
                            x1="184"
                            y1="24"
                            x2="184"
                            y2="138"
                            strokeDasharray="none"
                            strokeOpacity="0.06"
                          />
                        </g>
                        <path d={scope.lumaFill} fill={`url(#${scopeFillId})`} />
                        {scope.traces.map((trace) => (
                          <g key={trace.key}>
                            <path
                              d={trace.d}
                              fill="none"
                              stroke={trace.color}
                              strokeOpacity={trace.opacity * 0.16}
                              strokeWidth={trace.width + 4}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d={trace.d}
                              fill="none"
                              stroke={trace.color}
                              strokeOpacity={trace.opacity}
                              strokeWidth={trace.width}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                        ))}
                        <g
                          fontFamily="var(--font-mono)"
                          fontSize="15"
                          fill="#c4b8a6"
                          textAnchor="start"
                        >
                          <text x="240" y="39">
                            100
                          </text>
                          <text x="240" y="85">
                            50
                          </text>
                          <text x="240" y="131">
                            0
                          </text>
                        </g>
                      </svg>
                    </>
                  ) : (
                    <svg viewBox="0 0 264 156" role="img" aria-label="矢量色度示波器">
                      <g fill="none" stroke="#f5eddf" strokeOpacity="0.16" strokeWidth="1">
                        <circle cx={vecScope.cx} cy={vecScope.cy} r={vecScope.r} />
                        <circle
                          cx={vecScope.cx}
                          cy={vecScope.cy}
                          r={vecScope.r * 0.5}
                          strokeDasharray="2 4"
                        />
                        <line
                          x1={vecScope.cx - vecScope.r - 8}
                          y1={vecScope.cy}
                          x2={vecScope.cx + vecScope.r + 8}
                          y2={vecScope.cy}
                        />
                        <line
                          x1={vecScope.cx}
                          y1={vecScope.cy - vecScope.r - 8}
                          x2={vecScope.cx}
                          y2={vecScope.cy + vecScope.r + 8}
                        />
                      </g>
                      <line
                        x1={vecScope.cx}
                        y1={vecScope.cy}
                        x2={vecScope.cx + vecScope.r * 0.92}
                        y2={vecScope.cy - vecScope.r * 0.4}
                        stroke="#ffc470"
                        strokeOpacity="0.3"
                        strokeDasharray="3 4"
                      />
                      {[
                        { a: -15, c: "#ff5b33" },
                        { a: 45, c: "#ffd24b" },
                        { a: 105, c: "#6be384" },
                        { a: 165, c: "#4be0d2" },
                        { a: 225, c: "#5aa8ff" },
                        { a: 285, c: "#e56bff" },
                      ].map(({ a, c }) => {
                        const rad = (a * Math.PI) / 180;
                        const x = vecScope.cx + Math.cos(rad) * (vecScope.r * 0.84);
                        const y = vecScope.cy + Math.sin(rad) * (vecScope.r * 0.84);
                        return (
                          <rect
                            key={a}
                            x={x - 5.5}
                            y={y - 5.5}
                            width="11"
                            height="11"
                            rx="2"
                            fill="none"
                            stroke={c}
                            strokeOpacity="0.75"
                            strokeWidth="1.2"
                          />
                        );
                      })}
                      <g
                        transform={`rotate(${vecScope.rotDeg} ${vecScope.centerX} ${vecScope.centerY})`}
                      >
                        <ellipse
                          cx={vecScope.centerX}
                          cy={vecScope.centerY}
                          rx={vecScope.rx}
                          ry={vecScope.ry}
                          fill="#ffc470"
                          fillOpacity="0.13"
                          stroke="#ffc470"
                          strokeOpacity="0.62"
                          strokeWidth="1.3"
                        />
                        <ellipse
                          cx={vecScope.centerX}
                          cy={vecScope.centerY}
                          rx={vecScope.rx * 0.66}
                          ry={vecScope.ry * 0.62}
                          fill="#ffd591"
                          fillOpacity="0.12"
                        />
                      </g>
                      <g fill="#ffe9c4">
                        {vecScope.dots.map(([x, y, op], i) => (
                          <circle key={i} cx={x} cy={y} r="1.1" opacity={op} />
                        ))}
                      </g>
                      <circle cx={vecScope.cx} cy={vecScope.cy} r="1.8" fill="#f5eddf" />
                    </svg>
                  )}
                </div>
                <div className="studio__presets" role="group" aria-label="调色预设">
                  {GRADE_PRESETS.map((preset) => {
                    const active =
                      grade.warm === preset.grade.warm &&
                      grade.contrast === preset.grade.contrast &&
                      grade.saturation === preset.grade.saturation;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={active ? "is-active" : ""}
                        aria-pressed={active}
                        onClick={() => {
                          setGrade(preset.grade);
                          setCompare(false);
                          setPlaying(false);
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className="studio__ranges">
                  <div className="studio__range">
                    <div className="studio__field-row">
                      <label htmlFor="grade-warm">暖度</label>
                      <output htmlFor="grade-warm">{grade.warm}</output>
                    </div>
                    <input
                      id="grade-warm"
                      type="range"
                      min="0"
                      max="60"
                      step="2"
                      value={grade.warm}
                      onChange={(event) => {
                        if (compare) setCompare(false);
                        setGrade((prev) => ({ ...prev, warm: Number(event.target.value) }));
                      }}
                    />
                  </div>
                  <div className="studio__range">
                    <div className="studio__field-row">
                      <label htmlFor="grade-contrast">对比度</label>
                      <output htmlFor="grade-contrast">{grade.contrast}%</output>
                    </div>
                    <input
                      id="grade-contrast"
                      type="range"
                      min="80"
                      max="140"
                      step="2"
                      value={grade.contrast}
                      onChange={(event) => {
                        if (compare) setCompare(false);
                        setGrade((prev) => ({ ...prev, contrast: Number(event.target.value) }));
                      }}
                    />
                  </div>
                  <div className="studio__range">
                    <div className="studio__field-row">
                      <label htmlFor="grade-sat">饱和度</label>
                      <output htmlFor="grade-sat">{grade.saturation}%</output>
                    </div>
                    <input
                      id="grade-sat"
                      type="range"
                      min="0"
                      max="160"
                      step="2"
                      value={grade.saturation}
                      onChange={(event) => {
                        if (compare) setCompare(false);
                        setGrade((prev) => ({ ...prev, saturation: Number(event.target.value) }));
                      }}
                    />
                  </div>
                </div>
                <div className="studio__wheel-row">
                  <div
                    className="studio__wheel"
                    style={
                      {
                        "--wheel-angle": `${Math.round((effectiveGrade.warm / 60) * 160 + 20)}deg`,
                        "--wheel-radius": `${Math.round((Math.min(160, Math.max(0, effectiveGrade.saturation)) / 160) * 15)}px`,
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  >
                    <i />
                  </div>
                  <div className="studio__wheel-copy">
                    <strong>色轮与 LUT</strong>
                    <span>支持相机 Log 素材与 .cube LUT。预览是什么样，导出就是什么样。</span>
                  </div>
                </div>
              </div>
            )}

            <div className="studio__timeline">
              <div className="studio__transport">
                <button
                  type="button"
                  className="studio__play"
                  aria-label={playing ? "暂停" : "播放"}
                  aria-pressed={playing}
                  onClick={() => setPlaying((prev) => !prev)}
                >
                  <PlayPauseGlyph playing={playing} />
                </button>
                <span className="studio__timecode" aria-live="off">
                  {formatTimecode(t)}
                </span>
                <span className="studio__duration">/ 00:12:00</span>
                <span className="studio__fps">24 FPS</span>
                <span className="studio__transport-scene">
                  {currentScene.num} · {currentScene.label}
                </span>
              </div>
              <div className="studio__track-row">
                <div className="studio__track-heads" aria-hidden="true">
                  <span>V1</span>
                  <span>A1</span>
                </div>
                <div className="studio__scrub" onPointerDown={handleScrubPointer}>
                  <div className="studio__ruler" aria-hidden="true">
                    {RULER_TICKS.map((sec) => (
                      <span
                        key={sec}
                        className="studio__ruler-mark"
                        style={{ left: `${(sec / FILM_DURATION) * 100}%` }}
                      >
                        {String(sec).padStart(2, "0")}
                      </span>
                    ))}
                  </div>
                  <div className="studio__track studio__track--video">
                    {SCENES.map((scene) => {
                      const layer: LayerId =
                        scene.index === 0
                          ? "title"
                          : scene.index === 1
                            ? "subtitle"
                            : scene.index === 2
                              ? "split"
                              : "end";
                      const active = selected === layer;
                      const clipLabel =
                        scene.index === 2 ? (split ? "三分屏" : "一镜到底") : scene.label;
                      return (
                        <button
                          key={scene.num}
                          type="button"
                          className={`studio__clip${active ? " is-active" : ""}`}
                          style={{
                            left: `${(scene.start / FILM_DURATION) * 100}%`,
                            width: `${((scene.end - scene.start) / FILM_DURATION) * 100}%`,
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={(event) => {
                            event.stopPropagation();
                            selectLayer(layer);
                          }}
                          aria-label={`跳到第 ${scene.index + 1} 镜：${clipLabel}`}
                        >
                          <span className="studio__clip-num">{scene.num}</span>
                          <span className="studio__clip-name">{clipLabel}</span>
                          <span className="studio__clip-dur">
                            {(scene.end - scene.start).toFixed(1)}s
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="studio__track studio__track--audio" aria-hidden="true">
                    <div className="studio__wave">
                      {WAVE_BARS.map((h, index) => (
                        <i key={index} style={{ height: `${Math.max(6, (h / 72) * 26)}px` }} />
                      ))}
                    </div>
                  </div>
                  <div
                    className="studio__playhead"
                    style={{ left: `${(t / FILM_DURATION) * 100}%` }}
                    role="slider"
                    tabIndex={0}
                    aria-label="时间线播放头"
                    aria-valuemin={0}
                    aria-valuemax={FILM_DURATION}
                    aria-valuenow={Number(t.toFixed(2))}
                    aria-valuetext={`${formatTimecode(t)}，${currentScene.label}`}
                    onKeyDown={handleScrubKey}
                  >
                    <i aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
