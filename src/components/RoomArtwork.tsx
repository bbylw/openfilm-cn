import { useId } from "react";
import { ScreeningScene } from "./Artwork";

/**
 * 四间剪辑室卡片的全矢量插画。
 * 统一 viewBox 360×270（与 4:3 卡片画布严格一致），文字 14px 起，
 * 在桌面与手机屏幕上均保持约 12px 以上的清晰渲染尺寸。
 */

const SERIF = "'OpenFilm Serif SC', 'Noto Serif CJK SC', serif";
const MONO = "'JetBrains Mono Variable', ui-monospace, monospace";

function buildWavePath(
  x0: number,
  x1: number,
  midY: number,
  amp: number,
  steps: number,
  seed = 0,
  closedBottom?: number,
) {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const x = x0 + (x1 - x0) * p;
    const env =
      Math.sin(p * Math.PI * 5 + seed) * 0.45 +
      Math.sin(p * Math.PI * 13 + seed * 2.1) * 0.3 +
      Math.sin(p * Math.PI * 29 + seed) * 0.25;
    const y = midY - Math.abs(env) * amp;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  if (closedBottom !== undefined) {
    pts.push(`L${x1.toFixed(1)} ${closedBottom} L${x0.toFixed(1)} ${closedBottom} Z`);
  }
  return pts.join(" ");
}

/* ---------------- 01 放映 ---------------- */

export function RoomScreeningArt() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="room-art room-art--screening" aria-hidden="true">
      <ScreeningScene />
      <svg className="room-art__overlay" viewBox="0 0 360 270">
        <defs>
          <filter id={`${uid}-cursor`} x="-35%" y="-35%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#000" floodOpacity="0.65" />
          </filter>
        </defs>
        {/* subtle pointer guide from the note to an uncluttered sky marker */}
        <path
          d="M144 86 C156 92 160 104 161 115"
          fill="none"
          stroke="#ffc470"
          strokeOpacity="0.78"
          strokeWidth="1.3"
          strokeDasharray="3 3.5"
        />
        <circle
          cx="162"
          cy="124"
          r="8.5"
          fill="none"
          stroke="#ffc470"
          strokeOpacity="0.85"
          strokeWidth="1.2"
          strokeDasharray="2.5 2.5"
        />
        <circle cx="162" cy="124" r="2.4" fill="#ff5b33" />

        {/* note card in the clean dark upper-left sky zone */}
        <rect
          x="14"
          y="18"
          width="130"
          height="88"
          rx="7"
          fill="#0b0907"
          fillOpacity="0.78"
          stroke="#ffc470"
          strokeOpacity="0.3"
        />
        <text x="26" y="39" fontFamily={MONO} fontSize="14" letterSpacing="0.6" fill="#ffc470">
          SHOT 02
        </text>
        <text x="26" y="65" fontFamily={SERIF} fontWeight="700" fontSize="19" fill="#f5eddf">
          第三镜，
        </text>
        <text x="26" y="91" fontFamily={SERIF} fontWeight="700" fontSize="19" fill="#ff9466">
          再亮一点。
        </text>

        {/* bottom-left caption pill */}
        <rect
          x="14"
          y="230"
          width="152"
          height="26"
          rx="13"
          fill="#090706"
          fillOpacity="0.82"
          stroke="#f5eddf"
          strokeOpacity="0.16"
        />
        <text x="26" y="248" fontFamily={SERIF} fontSize="14" fill="#f5eddf">
          指着画面，说一句就行
        </text>

        {/* crisp SVG cursor arrow */}
        <g transform="translate(169 131)" filter={`url(#${uid}-cursor)`}>
          <path
            d="M0 0 L0 16 L4.4 12.4 L8 18 L10.8 16.6 L7.2 11 L13 11 Z"
            fill="#fff8ec"
            stroke="#0d0a07"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

/* ---------------- 02 剪辑 ---------------- */

export function RoomCutArt() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clips = [
    { x: 38, w: 64, label: "标题", fill: `url(#${uid}-c1)`, ink: "#1b1106" },
    { x: 105, w: 68, label: "落日", fill: `url(#${uid}-c2)`, ink: "#f7efe2" },
    { x: 176, w: 98, label: "分屏", fill: `url(#${uid}-c3)`, ink: "#fff6ec" },
    { x: 277, w: 71, label: "开拍", fill: "#231a12", ink: "#f5eddf", stroke: "#ffc470" },
  ];
  return (
    <div className="room-art room-art--cut" aria-hidden="true">
      <svg className="room-art__svg" viewBox="0 0 360 270">
        <defs>
          <linearGradient id={`${uid}-c1`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2bd62" />
            <stop offset="1" stopColor="#d38c32" />
          </linearGradient>
          <linearGradient id={`${uid}-c2`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8f4922" />
            <stop offset="0.62" stopColor="#d88942" />
            <stop offset="1" stopColor="#4d2b17" />
          </linearGradient>
          <linearGradient id={`${uid}-c3`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cf441f" />
            <stop offset="1" stopColor="#9e2c10" />
          </linearGradient>
          <linearGradient id={`${uid}-wave`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3c56f" stopOpacity="0.75" />
            <stop offset="1" stopColor="#e7a84e" stopOpacity="0.16" />
          </linearGradient>
          <clipPath id={`${uid}-thumbclip`}>
            <rect x="107" y="56" width="64" height="30" rx="2" />
          </clipPath>
        </defs>

        <rect width="360" height="270" fill="#0a0806" />
        <g stroke="#f5eddf" strokeOpacity="0.05" strokeWidth="1">
          {[38, 78, 118, 158, 198, 238, 278, 318].map((x) => (
            <line key={x} x1={x} y1="50" x2={x} y2="234" />
          ))}
        </g>

        {/* ruler */}
        <g fontFamily={MONO} fontSize="14" fill="#bfb39f">
          <text x="38" y="31">
            0s
          </text>
          <text x="96" y="31">
            2s
          </text>
          <text x="154" y="31">
            4s
          </text>
        </g>
        <line x1="38" y1="40" x2="348" y2="40" stroke="#f5eddf" strokeOpacity="0.22" />
        <g stroke="#f5eddf" strokeOpacity="0.22" strokeWidth="1">
          {Array.from({ length: 32 }, (_, i) => (
            <line key={i} x1={38 + i * 10} y1="36" x2={38 + i * 10} y2="40" />
          ))}
        </g>

        {/* track labels */}
        <g fontFamily={MONO} fontSize="14" fontWeight="600" fill="#b8ab97">
          <text x="12" y="90">
            V1
          </text>
          <text x="12" y="166">
            A1
          </text>
          <text x="12" y="217">
            T1
          </text>
        </g>

        {/* V1 clips */}
        {clips.map((c, i) => (
          <g key={i}>
            <rect
              x={c.x}
              y="56"
              width={c.w}
              height="56"
              rx="4"
              fill={c.fill}
              stroke={c.stroke ?? "rgba(245,237,223,0.2)"}
              strokeWidth="1"
            />
            <text
              x={c.x + 8}
              y="104"
              fontFamily={SERIF}
              fontWeight="700"
              fontSize="14"
              fill={c.ink}
            >
              {c.label}
            </text>
          </g>
        ))}
        {/* miniature stills inside V1 clips */}
        <path
          d="M46 78 H88 M50 70 H74"
          stroke="#1b1106"
          strokeOpacity="0.5"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <g clipPath={`url(#${uid}-thumbclip)`}>
          <circle cx="142" cy="70" r="9" fill="#ffd999" />
          <path d="M104 86 L124 74 L142 82 L162 72 L174 80 V88 H104 Z" fill="#26160c" />
        </g>
        <g fill="#fff3e6" fillOpacity="0.82">
          <rect x="184" y="64" width="24" height="22" rx="2" />
          <rect x="212" y="64" width="24" height="22" rx="2" />
          <rect x="240" y="64" width="24" height="22" rx="2" />
        </g>

        {/* A1 audio waveforms aligned to V1 cuts */}
        <g>
          <path d={buildWavePath(40, 100, 164, 22, 30, 1, 172)} fill={`url(#${uid}-wave)`} />
          <path d={buildWavePath(107, 171, 164, 18, 32, 3, 172)} fill={`url(#${uid}-wave)`} />
          <path d={buildWavePath(178, 272, 164, 32, 48, 7, 172)} fill={`url(#${uid}-wave)`} />
          <path d={buildWavePath(279, 346, 164, 20, 34, 11, 172)} fill={`url(#${uid}-wave)`} />
        </g>
        <line x1="38" y1="168" x2="348" y2="168" stroke="#e7a84e" strokeOpacity="0.2" />

        {/* T1 subtitle track */}
        <rect
          x="38"
          y="198"
          width="92"
          height="28"
          rx="4"
          fill="#f5eddf"
          fillOpacity="0.12"
          stroke="#f5eddf"
          strokeOpacity="0.28"
        />
        <rect
          x="136"
          y="198"
          width="108"
          height="28"
          rx="4"
          fill="#f5eddf"
          fillOpacity="0.12"
          stroke="#f5eddf"
          strokeOpacity="0.28"
        />
        <text x="50" y="217" fontFamily={SERIF} fontSize="14" fill="#e9dfce">
          把一句话
        </text>
        <text x="148" y="217" fontFamily={SERIF} fontSize="14" fill="#e9dfce">
          剪成一部片
        </text>

        {/* playhead */}
        <line
          x1="204"
          y1="38"
          x2="204"
          y2="236"
          stroke="#ffc470"
          strokeOpacity="0.22"
          strokeWidth="5"
        />
        <line x1="204" y1="38" x2="204" y2="236" stroke="#ffc470" strokeWidth="1.8" />
        <path d="M196 38 H212 L204 49 Z" fill="#ffc470" />

        {/* footer status */}
        <text x="14" y="259" fontFamily={MONO} fontSize="14" fill="#f5eddf">
          00:07:08
        </text>
        <text x="346" y="259" textAnchor="end" fontFamily={MONO} fontSize="14" fill="#c8bca8">
          24 FPS
        </text>
      </svg>
    </div>
  );
}

/* ---------------- 03 画布 ---------------- */

export function RoomCanvasArt() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="room-art room-art--canvas" aria-hidden="true">
      <svg className="room-art__svg" viewBox="0 0 360 270">
        <defs>
          <pattern id={`${uid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="8" r="1" fill="#f5eddf" fillOpacity="0.1" />
          </pattern>
          <linearGradient id={`${uid}-pin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff2d8" />
            <stop offset="0.5" stopColor="#e7a84e" />
            <stop offset="1" stopColor="#9c5c1a" />
          </linearGradient>
          <linearGradient id={`${uid}-tsky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24140c" />
            <stop offset="0.55" stopColor="#c87133" />
            <stop offset="0.78" stopColor="#f2b15d" />
            <stop offset="1" stopColor="#2a1a10" />
          </linearGradient>
          <clipPath id={`${uid}-tclip`}>
            <rect x="10" y="14" width="118" height="62" rx="3" />
          </clipPath>
          <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000" floodOpacity="0.55" />
          </filter>
        </defs>

        <rect width="360" height="270" fill="#0c0a08" />
        <rect width="360" height="270" fill={`url(#${uid}-dots)`} />

        {/* node connection curves underneath */}
        <g
          fill="none"
          stroke="#e7a84e"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          strokeOpacity="0.58"
        >
          <path d="M168 100 C188 100 186 112 202 116" />
          <path d="M96 176 C98 202 146 214 172 216" />
        </g>
        <g fill="#ffc470" stroke="#0c0a08" strokeWidth="1.2">
          <circle cx="168" cy="100" r="3.4" />
          <circle cx="202" cy="116" r="3.4" />
          <circle cx="96" cy="176" r="3.4" />
          <circle cx="172" cy="216" r="3.4" />
        </g>

        {/* Note A: reference still */}
        <g transform="translate(24 42) rotate(-5 69 69)" filter={`url(#${uid}-shadow)`}>
          <rect width="138" height="132" rx="3" fill="#f2e7d4" />
          <g clipPath={`url(#${uid}-tclip)`}>
            <rect x="10" y="14" width="118" height="62" fill={`url(#${uid}-tsky)`} />
            <circle cx="84" cy="44" r="12" fill="#ffe2a8" />
            <path d="M8 66 L38 50 L62 62 L88 52 L130 66 V78 H8 Z" fill="#2b1a10" />
            <path d="M72 64 H82 L100 78 H58 Z" fill="#3d2a1c" />
          </g>
          <text x="10" y="102" fontFamily={SERIF} fontWeight="700" fontSize="16" fill="#1b130d">
            画面参考
          </text>
          <text x="10" y="122" fontFamily={MONO} fontSize="14" fill="#5c5043">
            黄昏 · 3.2s
          </text>
          <circle cx="69" cy="5" r="5.5" fill={`url(#${uid}-pin)`} />
        </g>

        {/* Note B: script card */}
        <g transform="translate(204 52) rotate(4 64 66)" filter={`url(#${uid}-shadow)`}>
          <rect
            width="128"
            height="124"
            rx="3"
            fill="#1a1410"
            stroke="#ffc470"
            strokeOpacity="0.38"
          />
          <text x="12" y="26" fontFamily={MONO} fontSize="14" letterSpacing="1" fill="#ffc470">
            SCRIPT
          </text>
          <text x="12" y="54" fontFamily={SERIF} fontSize="16" fill="#f5eddf">
            一句描述
          </text>
          <text x="12" y="79" fontFamily={SERIF} fontSize="16" fill="#f5eddf">
            三个镜头
          </text>
          <text x="12" y="104" fontFamily={SERIF} fontSize="16" fill="#ffc470">
            一声开拍。
          </text>
          <circle cx="64" cy="5" r="5.5" fill={`url(#${uid}-pin)`} />
        </g>

        {/* Note C: sound card */}
        <g transform="translate(176 190) rotate(-2 72 38)" filter={`url(#${uid}-shadow)`}>
          <rect width="150" height="62" rx="3" fill="#efe4d1" />
          <path d={buildWavePath(12, 138, 21, 13, 48, 4, 21)} fill="#d98b2b" opacity="0.75" />
          <text x="12" y="52" fontFamily={SERIF} fontWeight="700" fontSize="14" fill="#1b130d">
            环境铺底 · 淡入 1s
          </text>
          <circle cx="75" cy="4" r="5" fill={`url(#${uid}-pin)`} />
        </g>

        {/* bottom-left hint pill */}
        <rect
          x="16"
          y="228"
          width="152"
          height="28"
          rx="14"
          fill="#14100c"
          stroke="#e7a84e"
          strokeOpacity="0.48"
        />
        <circle cx="30" cy="242" r="3" fill="#ffc470" />
        <text x="40" y="247" fontFamily={SERIF} fontSize="14" fill="#ffd28a">
          选一张，送上时间线
        </text>
      </svg>
    </div>
  );
}

/* ---------------- 04 调色 ---------------- */

function hueWedge(cx: number, cy: number, rOuter: number, rInner: number, a0: number, a1: number) {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x0 = cx + Math.cos(rad(a0)) * rOuter;
  const y0 = cy + Math.sin(rad(a0)) * rOuter;
  const x1 = cx + Math.cos(rad(a1)) * rOuter;
  const y1 = cy + Math.sin(rad(a1)) * rOuter;
  const x2 = cx + Math.cos(rad(a1)) * rInner;
  const y2 = cy + Math.sin(rad(a1)) * rInner;
  const x3 = cx + Math.cos(rad(a0)) * rInner;
  const y3 = cy + Math.sin(rad(a0)) * rInner;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${rOuter} ${rOuter} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)} A${rInner} ${rInner} 0 0 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`;
}

export function RoomColorArt() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="room-art room-art--color" aria-hidden="true">
      <svg className="room-art__svg" viewBox="0 0 360 270">
        <defs>
          <linearGradient id={`${uid}-lut`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2b6b7a" />
            <stop offset="0.32" stopColor="#6b7b68" />
            <stop offset="0.62" stopColor="#d99a4e" />
            <stop offset="1" stopColor="#f06035" />
          </linearGradient>
        </defs>

        <rect width="360" height="270" fill="#0a0806" />
        <text x="16" y="26" fontFamily={MONO} fontSize="14" letterSpacing="0.6" fill="#ffc470">
          GRADE
        </text>
        <text x="344" y="26" textAnchor="end" fontFamily={MONO} fontSize="14" fill="#c8bca8">
          .CUBE LUT
        </text>

        {/* left panel: color wheel & lift/gamma/gain sliders */}
        <rect
          x="12"
          y="40"
          width="136"
          height="184"
          rx="8"
          fill="#14110d"
          stroke="#f5eddf"
          strokeOpacity="0.1"
        />
        <g>
          {Array.from({ length: 36 }, (_, i) => (
            <path
              key={i}
              d={hueWedge(80, 108, 46, 27, i * 10 - 0.6, (i + 1) * 10 + 0.6)}
              fill={`hsl(${i * 10} 72% 52%)`}
            />
          ))}
          <circle cx="80" cy="108" r="26" fill="#16120e" />
          {/* vectorscope six-hue targets */}
          {[
            { a: 0, c: "#ff4b3e" },
            { a: 60, c: "#ffd24b" },
            { a: 120, c: "#6be384" },
            { a: 180, c: "#4be0d2" },
            { a: 240, c: "#5aa8ff" },
            { a: 300, c: "#e56bff" },
          ].map(({ a, c }) => {
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <circle
                key={a}
                cx={80 + Math.cos(rad) * 16}
                cy={108 + Math.sin(rad) * 16}
                r="3.2"
                fill="none"
                stroke={c}
                strokeWidth="1.5"
              />
            );
          })}
          {/* selected color vector */}
          <line
            x1="80"
            y1="108"
            x2="94"
            y2="96"
            stroke="#ffc470"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="94" cy="96" r="3" fill="#ffc470" />
        </g>

        {/* sliders */}
        <g>
          {[
            { y: 174, pos: 0.64, label: "Y" },
            { y: 192, pos: 0.72, label: "R" },
            { y: 210, pos: 0.38, label: "B" },
          ].map((s) => (
            <g key={s.label}>
              <text x="22" y={s.y + 5} fontFamily={MONO} fontSize="14" fill="#c8bca8">
                {s.label}
              </text>
              <line
                x1="42"
                y1={s.y}
                x2="134"
                y2={s.y}
                stroke="#3a3128"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="42"
                y1={s.y}
                x2={42 + 92 * s.pos}
                y2={s.y}
                stroke="#e7a84e"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx={42 + 92 * s.pos}
                cy={s.y}
                r="5"
                fill="#f5eddf"
                stroke="#1a140e"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </g>

        {/* right panel: RGB waveform monitor + LUT strip */}
        <rect
          x="158"
          y="40"
          width="190"
          height="184"
          rx="8"
          fill="#14110d"
          stroke="#f5eddf"
          strokeOpacity="0.1"
        />
        <text x="170" y="61" fontFamily={MONO} fontSize="14" fill="#c8bca8">
          WAVEFORM
        </text>
        <text x="336" y="61" textAnchor="end" fontFamily={MONO} fontSize="14" fill="#ffc470">
          LOG
        </text>
        <g stroke="#f5eddf" strokeOpacity="0.1" strokeDasharray="2 4">
          <line x1="170" y1="78" x2="336" y2="78" />
          <line x1="170" y1="106" x2="336" y2="106" />
          <line x1="170" y1="134" x2="336" y2="134" />
        </g>
        <path
          d={Array.from({ length: 80 }, (_, i) => {
            const x = 170 + i * 2.08;
            const y = 118 - Math.pow(Math.sin(i * 0.13 + 0.4), 2) * 34 - Math.sin(i * 0.37) * 7;
            return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
          }).join(" ")}
          fill="none"
          stroke="#ff7a5c"
          strokeOpacity="0.82"
          strokeWidth="1.4"
        />
        <path
          d={Array.from({ length: 80 }, (_, i) => {
            const x = 170 + i * 2.08;
            const y = 116 - Math.pow(Math.sin(i * 0.13 + 0.6), 2) * 30 - Math.cos(i * 0.29) * 6;
            return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
          }).join(" ")}
          fill="none"
          stroke="#7ee2a0"
          strokeOpacity="0.78"
          strokeWidth="1.3"
        />
        <path
          d={Array.from({ length: 80 }, (_, i) => {
            const x = 170 + i * 2.08;
            const y = 120 - Math.pow(Math.sin(i * 0.12 + 0.2), 2) * 24 - Math.sin(i * 0.41 + 1) * 5;
            return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
          }).join(" ")}
          fill="none"
          stroke="#7ab8ff"
          strokeOpacity="0.78"
          strokeWidth="1.3"
        />

        {/* LUT strip & cursor */}
        <rect x="170" y="152" width="166" height="18" rx="3" fill={`url(#${uid}-lut)`} />
        <g stroke="#0a0806" strokeOpacity="0.5" strokeWidth="1">
          {[170, 211.5, 253, 294.5, 336].map((x) => (
            <line key={x} x1={x} y1="170" x2={x} y2="175" />
          ))}
        </g>
        <path
          d="M276 148 L281 153 L276 158 L271 153 Z"
          fill="#fff5e4"
          stroke="#14110d"
          strokeWidth="1"
        />
        <text x="170" y="196" fontFamily={SERIF} fontSize="14" fill="#e9dfce">
          日落暖调
        </text>
        <text x="336" y="196" textAnchor="end" fontFamily={MONO} fontSize="13" fill="#c8bca8">
          REC.709
        </text>

        {/* bottom compare pill */}
        <rect
          x="12"
          y="234"
          width="132"
          height="25"
          rx="12.5"
          fill="#1a140e"
          stroke="#e7a84e"
          strokeOpacity="0.42"
        />
        <circle cx="27" cy="246.5" r="3.5" fill="#ff7a3d" />
        <text x="37" y="251" fontFamily={SERIF} fontSize="14" fill="#ffd28a">
          RAW / GRADED
        </text>
      </svg>
    </div>
  );
}
