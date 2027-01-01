import { useEffect, useRef, type ReactNode } from "react";
import {
  SCENES,
  gradeToCss,
  sceneAt,
  splitTitleLines,
  type GradeState,
  type LayerId,
  type TitleColor,
} from "../data/film";

export type FilmFrameProps = {
  t: number;
  title: string;
  titleColor?: TitleColor;
  titleScale?: number;
  subtitle: string;
  showSubtitle?: boolean;
  split: boolean;
  endTitle: string;
  grade?: GradeState;
  compare?: boolean;
  interactive?: boolean;
  hotspots?: boolean;
  selected?: LayerId | null;
  onSelect?: (layer: LayerId) => void;
  className?: string;
  label?: string;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const easeInOut = (v: number) => {
  const x = clamp01(v);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const noise = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawOpenScene(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const u = clamp01(t / 3.2);
  ctx.fillStyle = "#EBE2D1";
  ctx.fillRect(0, 0, W, H);

  // Subtle registration grid
  ctx.strokeStyle = "rgba(20,18,16,0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 100) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 100) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  // Giant signal-red disc, drifting gently with time
  const cx = 1296 + easeOut(u) * 26;
  const cy = 688 - easeOut(u) * 16;
  ctx.fillStyle = "#DD3E1B";
  ctx.beginPath();
  ctx.arc(cx, cy, 424, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(243,236,223,0.38)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 356, 0, Math.PI * 2);
  ctx.stroke();

  // Fine outer registration frame
  ctx.strokeStyle = "rgba(20,18,16,0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  // Corner crop marks
  ctx.strokeStyle = "#141210";
  ctx.lineWidth = 3;
  const mark = 28;
  const corners = [
    [54, 54, 1, 1],
    [W - 54, 54, -1, 1],
    [54, H - 54, 1, -1],
    [W - 54, H - 54, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 18, y + dy * 18);
    ctx.lineTo(x + dx * (18 + mark), y + dy * 18);
    ctx.moveTo(x + dx * 18, y + dy * 18);
    ctx.lineTo(x + dx * 18, y + dy * (18 + mark));
    ctx.stroke();
  }

  // Small film-strip perforations along the top right
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i === 0 ? "#DD3E1B" : "rgba(20,18,16,0.82)";
    roundRect(ctx, 1110 + i * 48, 86, 30, 18, 4);
    ctx.fill();
  }

  // Tiny mono slate line on canvas
  ctx.save();
  ctx.fillStyle = "rgba(20,18,16,0.62)";
  ctx.font = '500 17px "JetBrains Mono Variable", monospace';
  ctx.fillText("FIRST FILM / TAKE 03 / 24 FPS", 96, 100);
  ctx.restore();

  // Bottom progress hairline
  ctx.fillStyle = "rgba(20,18,16,0.16)";
  ctx.fillRect(96, 826, 300, 2);
  ctx.fillStyle = "#141210";
  ctx.fillRect(96, 826, 300 * u, 2);
}

function drawDawnScene(ctx: CanvasRenderingContext2D, localT: number) {
  const W = 1600;
  const H = 900;
  const u = easeInOut(localT / 3.2);

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#16120F");
  sky.addColorStop(0.32, "#3C1F18");
  sky.addColorStop(0.6, "#87381F");
  sky.addColorStop(0.82, "#D9672A");
  sky.addColorStop(1, "#E79A4D");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars in the upper dark
  for (let i = 0; i < 38; i += 1) {
    const sx = noise(i * 2.1) * W;
    const sy = noise(i * 4.7 + 9) * 330;
    const twinkle = 0.35 + 0.35 * Math.sin(localT * 1.5 + i);
    ctx.fillStyle = `rgba(243,236,223,${(0.15 + noise(i) * 0.35) * (1 - sy / 430) * twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.4 + noise(i * 9) * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising sun with soft halo rings
  const sunX = 1090;
  const sunY = 590 - u * 135;
  const glow = [
    [320, 0.035],
    [228, 0.06],
    [156, 0.14],
  ];
  for (const [radius, alpha] of glow) {
    ctx.fillStyle = `rgba(246,190,112,${alpha})`;
    ctx.beginPath();
    ctx.arc(sunX, sunY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#F4B56C";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F8D9A8";
  ctx.beginPath();
  ctx.arc(sunX - 10, sunY - 12, 96, 0, Math.PI * 2);
  ctx.fill();

  // Ridge layers
  const ridges: Array<[number, number, number, string, number]> = [
    [548, 62, 0.9, "#76331F", 1.1],
    [612, 76, 2.4, "#4A2219", 0.8],
    [678, 58, 4.2, "#2B1813", 0.62],
    [752, 44, 6.1, "#17120F", 1.9],
  ];
  for (const [base, amp, phase, color, drift] of ridges) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y =
        base +
        Math.sin(x * 0.0032 + phase + localT * 0.03) * amp +
        Math.sin(x * 0.0091 + phase * 2.1) * amp * 0.34 -
        drift * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Winding road with a small car heading toward the light
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(686, H);
  ctx.quadraticCurveTo(770, 720, 800, 600);
  ctx.quadraticCurveTo(818, 690, 968, H);
  ctx.closePath();
  ctx.fillStyle = "#14110E";
  ctx.fill();
  ctx.strokeStyle = "rgba(243,236,223,0.5)";
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 24]);
  ctx.beginPath();
  ctx.moveTo(812, 880);
  ctx.quadraticCurveTo(806, 720, 801, 612);
  ctx.stroke();
  ctx.setLineDash([]);

  const carY = 760 - u * 26;
  const scale = 1.15;
  ctx.fillStyle = "#0D0C0B";
  roundRect(ctx, 778, carY, 56 * scale, 24 * scale, 6);
  ctx.fill();
  roundRect(ctx, 790, carY - 13, 34 * scale, 16 * scale, 5);
  ctx.fill();
  ctx.fillStyle = "#DD3E1B";
  ctx.beginPath();
  ctx.arc(786, carY + 8, 3, 0, Math.PI * 2);
  ctx.arc(838, carY + 8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Horizon hairline
  ctx.strokeStyle = "rgba(243,236,223,0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 517);
  ctx.lineTo(W, 517);
  ctx.stroke();

  // Film crop marks
  ctx.strokeStyle = "rgba(243,236,223,0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);
}

function drawTriptychPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  w: number,
  index: number,
  localT: number,
) {
  const H = 900;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, 0, w, H);
  ctx.clip();

  if (index === 0) {
    ctx.fillStyle = "#E9DFCC";
    ctx.fillRect(x, 0, w, H);
    const drift = easeInOut(localT / 3) * 14;
    ctx.fillStyle = "#DD3E1B";
    ctx.beginPath();
    ctx.arc(x + w * 0.7, 280 - drift, 154, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#141210";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 56, 545);
    ctx.lineTo(x + w - 58, 545);
    ctx.stroke();
    ctx.fillStyle = "#141210";
    ctx.fillRect(x + 56, 566, 108, 4);
    ctx.fillRect(x + 56, 584, 56, 4);
    ctx.strokeStyle = "rgba(20,18,16,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 40, 40, w - 80, H - 80);
  } else if (index === 1) {
    const grad = ctx.createLinearGradient(x, 0, x + w, H);
    grad.addColorStop(0, "#C78243");
    grad.addColorStop(0.55, "#B96636");
    grad.addColorStop(1, "#8F3E25");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, w, H);
    ctx.fillStyle = "#1A1410";
    ctx.beginPath();
    ctx.arc(x + w * 0.42, 300, 128, 0, Math.PI * 2);
    ctx.fill();
    // Layered dunes
    const dunes: Array<[number, string, number]> = [
      [610, "#79351F", 0.9],
      [694, "#40211A", 1.6],
      [786, "#1B1512", 2.4],
    ];
    for (const [base, color, phase] of dunes) {
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.lineTo(x, base);
      for (let dx = 0; dx <= w; dx += 18) {
        const y = base + Math.sin(dx * 0.011 + phase) * 34 + Math.sin(dx * 0.026 + phase * 2) * 12;
        ctx.lineTo(x + dx, y);
      }
      ctx.lineTo(x + w, H);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(243,236,223,0.3)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 48, 140 + i * 17);
      ctx.lineTo(x + w - 48 - i * 16, 140 + i * 17);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(20,18,16,0.3)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 40, 40, w - 80, H - 80);
  } else {
    ctx.fillStyle = "#171512";
    ctx.fillRect(x, 0, w, H);
    const moonY = 240 + Math.sin(localT * 0.4) * 6;
    ctx.fillStyle = "#F1E7D5";
    ctx.beginPath();
    ctx.arc(x + w * 0.44, moonY, 94, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#171512";
    ctx.beginPath();
    ctx.arc(x + w * 0.44 + 38, moonY - 20, 84, 0, Math.PI * 2);
    ctx.fill();
    // Dotted stars
    for (let i = 0; i < 24; i += 1) {
      ctx.fillStyle = `rgba(243,236,223,${0.25 + noise(i + 70) * 0.55})`;
      ctx.beginPath();
      ctx.arc(
        x + 48 + noise(i * 3.2 + index) * (w - 96),
        70 + noise(i * 7.1) * 320,
        1.8,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    // Flowing wave lines
    for (let i = 0; i < 9; i += 1) {
      ctx.strokeStyle = i === 3 ? "rgba(221,62,27,0.9)" : "rgba(243,236,223,0.32)";
      ctx.lineWidth = i === 3 ? 2.4 : 1.4;
      ctx.beginPath();
      const yBase = 520 + i * 34;
      for (let dx = 0; dx <= w; dx += 12) {
        const y = yBase + Math.sin(dx * 0.018 + i * 0.8 + localT * 0.6) * 12;
        if (dx === 0) ctx.moveTo(x + dx, y);
        else ctx.lineTo(x + dx, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(243,236,223,0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 40, 40, w - 80, H - 80);
  }
  ctx.restore();
}

function drawSplitScene(ctx: CanvasRenderingContext2D, localT: number, split: boolean) {
  const W = 1600;
  const H = 900;
  if (split) {
    ctx.fillStyle = "#0E0D0C";
    ctx.fillRect(0, 0, W, H);
    const gap = 14;
    const w = (W - gap * 2) / 3;
    for (let i = 0; i < 3; i += 1) {
      drawTriptychPanel(ctx, i * (w + gap), w, i, localT);
    }
    return;
  }

  // One continuous take
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1A1511");
  sky.addColorStop(0.55, "#964622");
  sky.addColorStop(1, "#D77C3E");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  const u = easeInOut(localT / 3);
  ctx.fillStyle = "#F2C486";
  ctx.beginPath();
  ctx.arc(1180, 440 - u * 50, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(221,62,27,0.9)";
  ctx.beginPath();
  ctx.arc(1180, 440 - u * 50, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) {
    const y = 650 + Math.sin(x * 0.0028 + 1.2) * 58 + Math.sin(x * 0.008) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = "#1A1411";
  ctx.fill();
  ctx.strokeStyle = "rgba(243,236,223,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(94, 790);
  ctx.lineTo(620, 790);
  ctx.stroke();
  ctx.strokeStyle = "rgba(243,236,223,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);
}

function drawEndScene(ctx: CanvasRenderingContext2D, localT: number) {
  const W = 1600;
  const H = 900;
  const u = easeOut(localT / 2.6);
  ctx.fillStyle = "#DD3E1B";
  ctx.fillRect(0, 0, W, H);

  // Fine paper lines
  ctx.strokeStyle = "rgba(20,18,16,0.12)";
  ctx.lineWidth = 1;
  for (let y = 0; y <= H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }

  // Large cream ring
  const ringR = 270 + u * 26;
  ctx.strokeStyle = "rgba(243,236,223,0.36)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1280, 430, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(243,236,223,0.08)";
  ctx.beginPath();
  ctx.arc(1280, 430, ringR, 0, Math.PI * 2);
  ctx.fill();

  // Rotated italic FIN on the right
  ctx.save();
  ctx.translate(1280, 500);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "rgba(20,18,16,0.85)";
  ctx.font = 'italic 190px "Instrument Serif", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText("FIN", 0, 0);
  ctx.restore();

  // Frame
  ctx.strokeStyle = "#141210";
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, W - 88, H - 88);

  // Bottom rule
  ctx.fillStyle = "#141210";
  ctx.fillRect(96, 790, 1408, 2);
  ctx.font = '500 17px "JetBrains Mono Variable", monospace';
  ctx.fillStyle = "rgba(20,18,16,0.78)";
  ctx.fillText("OPEN SOURCE AI VIDEO AGENT", 96, 824);
  ctx.textAlign = "right";
  ctx.fillText("MIT LICENSE / 04", 1504, 824);
  ctx.textAlign = "left";
}

function drawFilm(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  split: boolean,
) {
  ctx.setTransform(width / 1600, 0, 0, height / 900, 0, 0);
  ctx.clearRect(0, 0, 1600, 900);
  const scene = sceneAt(t);
  if (scene === 0) drawOpenScene(ctx, t);
  else if (scene === 1) drawDawnScene(ctx, t - 3.2);
  else if (scene === 2) drawSplitScene(ctx, t - 6.4, split);
  else drawEndScene(ctx, t - 9.4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

type LayerProps = {
  interactive?: boolean;
  layer: LayerId;
  onSelect?: (layer: LayerId) => void;
  className: string;
  selected?: LayerId | null;
  hotspots?: boolean;
  label?: string;
  children: ReactNode;
};

function FilmLayer({
  interactive,
  layer,
  onSelect,
  className,
  selected,
  hotspots,
  label,
  children,
}: LayerProps) {
  const classes = [
    "film__layer",
    className,
    interactive && selected === layer ? "is-selected" : "",
    interactive && hotspots ? "is-hotspot" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!interactive) return <div className={classes}>{children}</div>;

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onSelect?.(layer)}
      aria-label={label ?? "选中画面中的图层"}
      aria-pressed={selected === layer}
    >
      {children}
      {selected === layer && (
        <span className="film__handles" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
      {hotspots && selected !== layer && <span className="film__hotspot">点这里</span>}
    </button>
  );
}

export function FilmFrame({
  t,
  title,
  titleColor = "ink",
  titleScale = 1,
  subtitle,
  showSubtitle = true,
  split,
  endTitle,
  grade,
  compare = false,
  interactive = false,
  hotspots = false,
  selected = null,
  onSelect,
  className = "",
  label = "影片预览",
}: FilmFrameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const drawStateRef = useRef({ t, split });
  drawStateRef.current = { t, split };
  const scene = sceneAt(t);
  const sceneMeta = SCENES[scene];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    const measureAndPaint = () => {
      if (disposed || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const cssWidth = Math.max(320, rect.width || 960);
      const width = Math.min(1920, Math.round(cssWidth * dpr));
      const height = Math.round((width * 9) / 16);
      sizeRef.current = { width, height };
      if (canvasRef.current.width !== width || canvasRef.current.height !== height) {
        canvasRef.current.width = width;
        canvasRef.current.height = height;
      }
      drawFilm(ctx, width, height, drawStateRef.current.t, drawStateRef.current.split);
    };

    measureAndPaint();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => measureAndPaint());
      observer.observe(canvas);
    } else {
      window.addEventListener("resize", measureAndPaint);
    }
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) {
        const { width, height } = sizeRef.current;
        if (width && height) {
          drawFilm(ctx, width, height, drawStateRef.current.t, drawStateRef.current.split);
        }
      }
    });
    return () => {
      alive = false;
      disposed = true;
      if (observer) observer.disconnect();
      else window.removeEventListener("resize", measureAndPaint);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const { width, height } = sizeRef.current;
    if (!canvas || !width || !height) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawFilm(ctx, width, height, t, split);
  }, [t, split]);

  const lines = splitTitleLines(title);
  const filter = grade && !compare ? gradeToCss(grade) : "none";

  return (
    <div
      className={`film ${className}`.trim()}
      role={interactive ? "group" : "img"}
      aria-label={label}
    >
      <div className="film__stage" style={{ filter }}>
        <canvas ref={canvasRef} className="film__canvas" aria-hidden="true" />

        {scene === 0 && (
          <FilmLayer
            interactive={interactive}
            layer="title"
            onSelect={onSelect}
            selected={selected}
            hotspots={hotspots}
            className={`film__title film__title--${titleColor}${titleScale !== 1 ? " is-scaled" : ""}`}
            label="选中标题图层"
          >
            <span className="film__title-kicker" aria-hidden="true">
              A FILM IN ONE SENTENCE
            </span>
            <span
              className="film__title-text"
              style={{ fontSize: `calc(var(--title-size) * ${titleScale})` }}
            >
              {lines.map((line) => (
                <span key={line} className="film__title-line">
                  {line}
                </span>
              ))}
            </span>
          </FilmLayer>
        )}

        {scene === 1 && showSubtitle && (
          <FilmLayer
            interactive={interactive}
            layer="subtitle"
            onSelect={onSelect}
            selected={selected}
            hotspots={hotspots}
            className="film__caption"
            label="选中副标题图层"
          >
            <span className="film__caption-index" aria-hidden="true">
              02 / DAWN
            </span>
            <span className="film__caption-text">{subtitle}</span>
            <span className="film__caption-en" aria-hidden="true">
              A sentence becomes a shot.
            </span>
          </FilmLayer>
        )}

        {scene === 2 && split && (
          <FilmLayer
            interactive={interactive}
            layer="split"
            onSelect={onSelect}
            selected={selected}
            hotspots={hotspots}
            className="film__triptych"
            label="选中第三镜图层"
          >
            <span className="film__panel film__panel--a">
              <span className="film__panel-num">01 / SAY</span>
              <span className="film__panel-title">说</span>
            </span>
            <span className="film__panel film__panel--b">
              <span className="film__panel-num">02 / CUT</span>
              <span className="film__panel-title">剪</span>
            </span>
            <span className="film__panel film__panel--c">
              <span className="film__panel-num">03 / GRADE</span>
              <span className="film__panel-title">改</span>
            </span>
          </FilmLayer>
        )}

        {scene === 2 && !split && (
          <FilmLayer
            interactive={interactive}
            layer="split"
            onSelect={onSelect}
            selected={selected}
            hotspots={hotspots}
            className="film__single"
            label="选中第三镜图层"
          >
            <span className="film__caption-index" aria-hidden="true">
              03 / ONE TAKE
            </span>
            <span className="film__single-title">一镜到底</span>
            <span className="film__caption-en" aria-hidden="true">
              No cuts. One continuous moment.
            </span>
          </FilmLayer>
        )}

        {scene === 3 && (
          <FilmLayer
            interactive={interactive}
            layer="end"
            onSelect={onSelect}
            selected={selected}
            hotspots={hotspots}
            className="film__end"
            label="选中片尾图层"
          >
            <span className="film__end-kicker" aria-hidden="true">
              开源的 AI 视频智能体
            </span>
            <span className="film__end-title">{endTitle || "开拍。"}</span>
            <span className="film__end-sub" aria-hidden="true">
              OPENFILM — EVERY FRAME IS A FUNCTION OF t
            </span>
          </FilmLayer>
        )}

        <div className="film__hud" aria-hidden="true">
          <span className="film__hud-left">
            <i />
            OPENFILM / FIRST FILM
          </span>
          <span className="film__hud-right">
            SCENE {sceneMeta.num} — {sceneMeta.en}
          </span>
        </div>
      </div>
    </div>
  );
}
