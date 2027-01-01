import { useId } from "react";

/**
 * 手工矢量插画层。
 * 全部以干净的路径、渐变与精确的坐标绘制，负责各章节与海报中的图形部分；
 * 文字仍由 HTML 排版承担，保证汉字与西文字体各自清晰。
 */

function useArtId(prefix: string) {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/* --------------------------------------------------------------------------
   SC.01 / 放映室 —— 黄昏公路
   -------------------------------------------------------------------------- */

export function ScreeningScene() {
  const uid = useArtId("scr");
  return (
    <svg
      className="art-screening__scene"
      viewBox="0 0 600 450"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#080605" />
          <stop offset="0.3" stopColor="#1f120b" />
          <stop offset="0.52" stopColor="#5a2d15" />
          <stop offset="0.615" stopColor="#a95a26" />
          <stop offset="0.668" stopColor="#da8c46" />
          <stop offset="0.7" stopColor="#3a2114" />
          <stop offset="1" stopColor="#0a0806" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd999" stopOpacity="0.62" />
          <stop offset="0.38" stopColor="#ffb35c" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ff9c44" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.32" r="0.78">
          <stop offset="0" stopColor="#fff4dd" />
          <stop offset="0.42" stopColor="#ffc873" />
          <stop offset="0.8" stopColor="#ef8f44" />
          <stop offset="1" stopColor="#d06a2e" />
        </radialGradient>
        <linearGradient id={`${uid}-haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb562" stopOpacity="0" />
          <stop offset="0.55" stopColor="#ffb562" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffb562" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2214" />
          <stop offset="1" stopColor="#1c110b" />
        </linearGradient>
        <linearGradient id={`${uid}-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a110b" />
          <stop offset="1" stopColor="#090705" />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a4a2c" />
          <stop offset="0.22" stopColor="#3b2a1c" />
          <stop offset="0.62" stopColor="#1d1610" />
          <stop offset="1" stopColor="#0a0806" />
        </linearGradient>
        <radialGradient id={`${uid}-tail`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff7a4d" stopOpacity="0.65" />
          <stop offset="0.55" stopColor="#ff4d22" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff4d22" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-vig`} cx="0.48" cy="0.42" r="0.78">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.66" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.46" />
        </radialGradient>
        <clipPath id={`${uid}-sunclip`}>
          <circle cx="320" cy="188" r="94" />
        </clipPath>
      </defs>

      <rect width="600" height="450" fill={`url(#${uid}-sky)`} />

      <g fill="#ffe4ba">
        <circle cx="82" cy="48" r="0.9" opacity="0.5" />
        <circle cx="138" cy="86" r="0.6" opacity="0.36" />
        <circle cx="204" cy="40" r="0.75" opacity="0.45" />
        <circle cx="376" cy="52" r="0.8" opacity="0.42" />
        <circle cx="444" cy="92" r="0.6" opacity="0.3" />
        <circle cx="506" cy="44" r="0.7" opacity="0.4" />
        <circle cx="548" cy="122" r="0.55" opacity="0.28" />
        <circle cx="172" cy="132" r="0.55" opacity="0.25" />
      </g>

      <circle cx="320" cy="188" r="238" fill={`url(#${uid}-glow)`} />
      <circle cx="320" cy="188" r="94" fill={`url(#${uid}-sun)`} />
      <g clipPath={`url(#${uid}-sunclip)`} fill="#b45a28">
        <rect x="220" y="214" width="200" height="3.2" opacity="0.16" />
        <rect x="220" y="226" width="200" height="5" opacity="0.2" />
        <rect x="220" y="240" width="200" height="7" opacity="0.24" />
        <rect x="220" y="255" width="200" height="9" opacity="0.28" />
      </g>
      <circle cx="320" cy="188" r="94" fill="none" stroke="#fff2d8" strokeOpacity="0.34" />

      <rect x="0" y="232" width="600" height="58" fill={`url(#${uid}-haze)`} />

      <path
        d="M0 450V276c28-6 52-25 82-24 24 1 40 17 64 19 26 2 44-13 66-15 24-2 42 11 64 13 24 2 40-11 62-13 24-2 40 12 64 14 26 2 46-14 72-16 26-2 46 15 72 17 24 2 42-7 60-8V450Z"
        fill={`url(#${uid}-far)`}
        opacity="0.94"
      />
      <path
        d="M0 450V318c22-11 46-25 72-23 24 2 40 17 64 23 24 6 42-10 66-12 24-2 42 15 62 20 14 4 24 4 38 6 20 2 38-12 58-20 22-8 40 6 62 12 24 6 44-10 68-14 26-4 52 12 76 16 18 3 30-2 32-4V450Z"
        fill={`url(#${uid}-near)`}
      />

      <path d="M296 294h16l156 156H130Z" fill={`url(#${uid}-road)`} />
      <path
        d="M296 294 130 450M312 294l166 156"
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path
        d="M305 302 300 446"
        fill="none"
        stroke="#f5eddf"
        strokeOpacity="0.16"
        strokeWidth="1.1"
        strokeDasharray="7 11"
      />
      <ellipse cx="306" cy="316" rx="44" ry="11" fill="#ffb562" opacity="0.22" />

      <ellipse cx="300" cy="343" rx="46" ry="7" fill="#000" opacity="0.55" />

      <g>
        <ellipse cx="278" cy="329" rx="21" ry="9" fill={`url(#${uid}-tail)`} />
        <ellipse cx="322" cy="329" rx="21" ry="9" fill={`url(#${uid}-tail)`} />
        <path
          d="M266 334c0-5 4-11 12-14l7-9c3-4 8-6 15-6s12 2 15 6l7 9c8 3 12 9 12 14 0 3-2 5-5 5H271c-3 0-5-2-5-5Z"
          fill="#0a0807"
        />
        <path
          d="M278 320c4-3 10-5 22-5s18 2 22 5"
          fill="none"
          stroke="#ffc470"
          strokeOpacity="0.22"
          strokeWidth="0.8"
        />
        <path
          d="M288 312c1-2 4-3 12-3s11 1 12 3l-2 5h-20Z"
          fill="#1b130d"
          stroke="#ffc470"
          strokeOpacity="0.12"
          strokeWidth="0.6"
        />
        <rect x="270.5" y="325.5" width="15" height="4.6" rx="2" fill="#ff5b33" />
        <rect x="314.5" y="325.5" width="15" height="4.6" rx="2" fill="#ff5b33" />
        <rect x="272.5" y="326.6" width="8.5" height="2.5" rx="1.2" fill="#ffe0bb" opacity="0.86" />
        <rect x="319" y="326.6" width="8.5" height="2.5" rx="1.2" fill="#ffe0bb" opacity="0.86" />
        <rect x="292" y="329" width="16" height="4.2" rx="1" fill="#d6c6ae" opacity="0.52" />
        <path d="M271 336.5h58" fill="none" stroke="#2b1f16" strokeWidth="1" />
        <rect x="268" y="336" width="11" height="4.6" rx="2" fill="#050403" />
        <rect x="321" y="336" width="11" height="4.6" rx="2" fill="#050403" />
      </g>

      <ellipse cx="278" cy="346" rx="8" ry="2.4" fill="#ff5b33" opacity="0.28" />
      <ellipse cx="322" cy="346" rx="8" ry="2.4" fill="#ff5b33" opacity="0.28" />

      <rect width="600" height="450" fill={`url(#${uid}-vig)`} />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   画布卡片缩略图
   -------------------------------------------------------------------------- */

export function CanvasThumb() {
  const uid = useArtId("thumb");
  return (
    <svg
      className="art-canvas__thumb-svg"
      viewBox="0 0 160 84"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#160e09" />
          <stop offset="0.42" stopColor="#6a3518" />
          <stop offset="0.72" stopColor="#e2934a" />
          <stop offset="0.86" stopColor="#3a2113" />
          <stop offset="1" stopColor="#120c08" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff2d6" />
          <stop offset="0.55" stopColor="#ffc36c" />
          <stop offset="1" stopColor="#e07d37" />
        </radialGradient>
      </defs>
      <rect width="160" height="84" fill={`url(#${uid}-sky)`} />
      <circle cx="108" cy="40" r="30" fill="#ffb562" opacity="0.2" />
      <circle cx="108" cy="40" r="14.5" fill={`url(#${uid}-sun)`} />
      <path d="M0 84V60l24-11 22 8 20-13 22 12 20-9 26 11 26-9V84Z" fill="#2b1a10" opacity="0.94" />
      <path
        d="M0 84V68c16-6 30-13 44-10 12 3 18 10 30 11 12 1 20-8 32-9 14-1 24 8 36 11 8 2 12-1 18-3V84Z"
        fill="#0f0a07"
      />
      <path d="M99 63h10l22 21H82Z" fill="#3b2a1c" />
      <path
        d="M104 65v17"
        fill="none"
        stroke="#f5eddf"
        strokeOpacity="0.22"
        strokeWidth="0.8"
        strokeDasharray="2 3"
      />
      <g fill="#ff5b33">
        <rect x="95.5" y="68.4" width="5.2" height="1.8" rx="0.9" />
        <rect x="110" y="68.4" width="5.2" height="1.8" rx="0.9" />
      </g>
      <path d="M97 68.6h7v4.6H97Zm11.5 0h7v4.6h-7Z" fill="#090706" opacity="0.85" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 01 发布片 —— 唱片
   -------------------------------------------------------------------------- */

export function LaunchDisc() {
  const uid = useArtId("disc");
  return (
    <svg className="poster-launch__disc" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-label`} cx="0.34" cy="0.28" r="0.84">
          <stop offset="0" stopColor="#ef6a3d" />
          <stop offset="0.52" stopColor="#cf4720" />
          <stop offset="1" stopColor="#8c2a12" />
        </radialGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5eddf" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f5eddf" stopOpacity="0.65" />
          <stop offset="1" stopColor="#f5eddf" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle
        cx="150"
        cy="150"
        r="146"
        fill="none"
        stroke="#f3ecdf"
        strokeOpacity="0.14"
        strokeDasharray="1 5"
      />
      <circle cx="150" cy="150" r="140" fill="#0d0a08" stroke="#f3ecdf" strokeOpacity="0.24" />
      {[131, 120, 109, 97, 85, 73].map((r) => (
        <circle
          key={r}
          cx="150"
          cy="150"
          r={r}
          fill="none"
          stroke="#f3ecdf"
          strokeOpacity={r === 109 || r === 85 ? "0.12" : "0.065"}
        />
      ))}
      <path
        d="M58 88A110 110 0 0 1 118 46"
        fill="none"
        stroke={`url(#${uid}-sheen)`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M219 226A110 110 0 0 1 172 250"
        fill="none"
        stroke={`url(#${uid}-sheen)`}
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="150" cy="150" r="52" fill={`url(#${uid}-label)`} />
      <circle
        cx="150"
        cy="150"
        r="46"
        fill="none"
        stroke="#ffe2b8"
        strokeOpacity="0.36"
        strokeWidth="0.8"
      />
      <text
        x="150"
        y="131"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="7"
        letterSpacing="2"
        fill="#ffe8cf"
        fillOpacity="0.8"
      >
        SIDE A
      </text>
      <path d="M126 160h48" fill="none" stroke="#ffe2b8" strokeOpacity="0.3" strokeWidth="0.7" />
      <circle
        cx="150"
        cy="150"
        r="7"
        fill="#0a0806"
        stroke="#ffe2b8"
        strokeOpacity="0.34"
        strokeWidth="0.9"
      />
      <circle cx="150" cy="150" r="2" fill="#e7a84e" opacity="0.75" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 03 讲解片 —— 三步流程图
   -------------------------------------------------------------------------- */

export function ExplainerDiagram() {
  const uid = useArtId("exp");
  return (
    <svg
      className="poster-explainer__svg"
      viewBox="0 0 360 372"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <marker
          id={`${uid}-arrow`}
          viewBox="0 0 10 10"
          refX="7.4"
          refY="5"
          markerWidth="6.4"
          markerHeight="6.4"
          orient="auto-start-reverse"
        >
          <path
            d="M1.8 1.6 8.2 5l-6.4 3.4"
            fill="none"
            stroke="#141210"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>

      <g fill="none" stroke="#141210">
        <path
          d="M111.6 187.2 136.8 153.6"
          strokeWidth="1.8"
          strokeDasharray="6 5.5"
          strokeLinecap="round"
          markerEnd={`url(#${uid}-arrow)`}
          opacity="0.86"
        />
        <path
          d="M223.2 153.6 248.4 187.2"
          strokeWidth="1.8"
          strokeDasharray="6 5.5"
          strokeLinecap="round"
          markerEnd={`url(#${uid}-arrow)`}
          opacity="0.86"
        />
      </g>

      <g fill="none" stroke="#141210" strokeOpacity="0.28" strokeLinecap="round">
        <circle cx="72" cy="238" r="67" strokeDasharray="1 6.4" strokeWidth="1.5" />
        <circle cx="180" cy="96" r="67" strokeDasharray="1 6.4" strokeWidth="1.5" />
        <circle cx="288" cy="238" r="67" strokeDasharray="1 6.4" strokeWidth="1.5" />
      </g>

      <circle
        cx="180"
        cy="96"
        r="58"
        fill="none"
        stroke="#141210"
        strokeOpacity="0.3"
        strokeWidth="1"
        strokeDasharray="1 5"
      />
      <circle
        cx="180"
        cy="96"
        r="65"
        fill="none"
        stroke="#e7a84e"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />

      <circle cx="72" cy="238" r="58" fill="#f5eee0" stroke="#141210" strokeWidth="1.8" />
      <circle cx="288" cy="238" r="58" fill="#f5eee0" stroke="#141210" strokeWidth="1.8" />
      <circle cx="180" cy="96" r="58" fill="#e7a84e" stroke="#141210" strokeWidth="1.8" />

      <g fill="none" stroke="#141210" strokeOpacity="0.16" strokeWidth="1">
        <circle cx="72" cy="238" r="49" />
        <circle cx="288" cy="238" r="49" />
        <circle cx="180" cy="96" r="49" strokeOpacity="0.22" />
      </g>

      <g
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="12"
        letterSpacing="1.6"
        fill="#141210"
      >
        <text x="72" y="242.5" textAnchor="middle">
          01
        </text>
        <text x="180" y="100.5" textAnchor="middle">
          02
        </text>
        <text x="288" y="242.5" textAnchor="middle">
          03
        </text>
      </g>

      <g
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="7.5"
        letterSpacing="1.6"
        fill="#141210"
        fillOpacity="0.62"
      >
        <text x="72" y="325" textAnchor="middle">
          CAPTURE
        </text>
        <text x="180" y="20" textAnchor="middle">
          EDIT
        </text>
        <text x="288" y="325" textAnchor="middle">
          DELIVER
        </text>
      </g>

      <g fill="none" stroke="#141210" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round">
        <path d="M60 313h24M276 313h24" />
        <path d="M172 10h16" />
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 04 品牌广告 —— AURA 灯
   -------------------------------------------------------------------------- */

export function AuraLamp() {
  const uid = useArtId("lamp");
  return (
    <svg
      className="poster-commercial__product"
      viewBox="0 0 200 300"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffc06a" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#ffc06a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffc06a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-shade`} x1="0.16" y1="0.08" x2="0.86" y2="0.94">
          <stop offset="0" stopColor="#ffe0a8" />
          <stop offset="0.42" stopColor="#ffc067" />
          <stop offset="0.82" stopColor="#e68b3d" />
          <stop offset="1" stopColor="#cf702d" />
        </linearGradient>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#382a1d" />
          <stop offset="0.42" stopColor="#15100c" />
          <stop offset="1" stopColor="#070605" />
        </linearGradient>
        <radialGradient id={`${uid}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#e7a84e" stopOpacity="0.36" />
          <stop offset="1" stopColor="#e7a84e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="112" r="96" fill={`url(#${uid}-halo)`} />
      <circle
        cx="100"
        cy="112"
        r="76"
        fill="none"
        stroke="#141210"
        strokeOpacity="0.14"
        strokeDasharray="1 6"
      />
      <ellipse cx="100" cy="248" rx="76" ry="14" fill={`url(#${uid}-pool)`} />

      <path
        d="M70 76c2-12 16-20 30-20s28 8 30 20l15 64c2 10-6 18-16 18H71c-10 0-18-8-16-18Z"
        fill={`url(#${uid}-shade)`}
        stroke="#141210"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <path
        d="M78 80c3-8 12-13 22-13"
        fill="none"
        stroke="#fff4dd"
        strokeOpacity="0.62"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M62 144c12-4 64-4 76 0"
        fill="none"
        stroke="#141210"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M71 150h58"
        fill="none"
        stroke="#fff0d2"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeLinecap="round"
      />

      <rect x="95.5" y="158" width="9" height="76" rx="4.5" fill={`url(#${uid}-stem)`} />
      <path
        d="M98.4 166v64"
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />

      <rect x="57" y="230" width="86" height="12" rx="6" fill="#120d0a" />
      <path
        d="M64 233.4h72"
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.24"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <rect x="72" y="242" width="56" height="5" rx="2.5" fill="#0a0806" opacity="0.86" />

      <g fill="#e7a84e">
        <circle cx="152" cy="126" r="1.4" opacity="0.55" />
        <circle cx="164" cy="164" r="1" opacity="0.36" />
        <circle cx="42" cy="150" r="1.1" opacity="0.4" />
        <circle cx="34" cy="196" r="0.9" opacity="0.25" />
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 05 绘本故事 —— 月亮、海面与小船
   -------------------------------------------------------------------------- */

export function StorybookScene() {
  const uid = useArtId("book");
  return (
    <svg
      className="poster-storybook__svg"
      viewBox="0 0 360 390"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={`${uid}-arch`}>
          <path d="M0 390V180a180 180 0 0 1 360 0v210Z" />
        </clipPath>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2b21" />
          <stop offset="0.52" stopColor="#261d17" />
          <stop offset="0.8" stopColor="#1a1511" />
          <stop offset="1" stopColor="#13100d" />
        </linearGradient>
        <radialGradient id={`${uid}-moon`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#f3ecdf" />
          <stop offset="1" stopColor="#d6c7b0" />
        </radialGradient>
        <radialGradient id={`${uid}-moonhalo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3ecdf" stopOpacity="0.26" />
          <stop offset="0.46" stopColor="#f3ecdf" stopOpacity="0.08" />
          <stop offset="1" stopColor="#f3ecdf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241c17" />
          <stop offset="1" stopColor="#120f0c" />
        </linearGradient>
        <linearGradient id={`${uid}-main`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8f1e4" />
          <stop offset="1" stopColor="#ddd0bb" />
        </linearGradient>
        <linearGradient id={`${uid}-jib`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9deca" />
          <stop offset="1" stopColor="#c8b9a2" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-arch)`}>
        <rect width="360" height="390" fill={`url(#${uid}-sky)`} />

        <g fill="#f3ecdf">
          <circle cx="52" cy="88" r="0.9" opacity="0.4" />
          <circle cx="92" cy="52" r="0.7" opacity="0.32" />
          <circle cx="140" cy="108" r="0.7" opacity="0.3" />
          <circle cx="184" cy="46" r="0.8" opacity="0.34" />
          <circle cx="322" cy="64" r="0.8" opacity="0.32" />
          <circle cx="58" cy="148" r="0.6" opacity="0.24" />
          <circle cx="294" cy="140" r="0.6" opacity="0.26" />
          <circle cx="122" cy="176" r="0.55" opacity="0.2" />
        </g>

        <circle cx="256" cy="102" r="62" fill={`url(#${uid}-moonhalo)`} />
        <circle
          cx="256"
          cy="102"
          r="28"
          fill="none"
          stroke="#f3ecdf"
          strokeOpacity="0.16"
          strokeDasharray="1 5"
        />
        <circle cx="256" cy="102" r="19.5" fill={`url(#${uid}-moon)`} />
        <g fill="#cdbda5" opacity="0.55">
          <path d="M246.6 95.4c2.2-2 5.4-1.6 6.8.8 1.1 2 .2 4.4-1.9 5.4-2.1 1-4.8.2-5.6-1.8-.5-1.5-.3-3.2.7-4.4Z" />
          <circle cx="263.4" cy="106.4" r="2.2" />
          <circle cx="254.6" cy="111" r="1.3" />
        </g>
        <path
          d="M240.5 90.5c3.8-4.6 10.4-6.4 15.8-4.2"
          fill="none"
          stroke="#fffaf0"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        <path d="M0 266c22-7 48-11 72-9 10 1 18 4 26 8l-8 3H0Z" fill="#191310" opacity="0.9" />
        <path d="M0 266c60-8 110-10 180-10s120 2 180 10v124H0Z" fill={`url(#${uid}-sea)`} />
        <path
          d="M0 266c60-8 110-10 180-10s120 2 180 10"
          fill="none"
          stroke="#f3ecdf"
          strokeOpacity="0.32"
          strokeWidth="1"
        />

        <g fill="none" stroke="#f3ecdf" strokeLinecap="round">
          <path d="M22 282c46-4 92-5 128-5" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M212 277c42 0 78 2 112 6" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M40 300c54-4 92-4 130-3" strokeOpacity="0.12" strokeWidth="1" />
          <path d="M228 297c36 0 68 2 94 5" strokeOpacity="0.12" strokeWidth="1" />
          <path d="M18 322c62-4 122-5 174-3" strokeOpacity="0.1" strokeWidth="1" />
          <path d="M236 319c34 1 66 4 104 8" strokeOpacity="0.1" strokeWidth="1" />
          <path d="M64 346c74-4 152-4 228 0" strokeOpacity="0.08" strokeWidth="1" />
          <path d="M0 368c116-5 244-5 360 0" strokeOpacity="0.07" strokeWidth="1" />
        </g>

        <g fill="#f3ecdf" strokeLinecap="round">
          <path d="M239 280h30" stroke="#f3ecdf" strokeOpacity="0.55" strokeWidth="2" />
          <path d="M244 288h21" stroke="#f3ecdf" strokeOpacity="0.42" strokeWidth="1.7" />
          <path d="M248 296h14" stroke="#f3ecdf" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M251 304h9" stroke="#f3ecdf" strokeOpacity="0.22" strokeWidth="1.2" />
          <path d="M254 312h4" stroke="#f3ecdf" strokeOpacity="0.15" strokeWidth="1" />
        </g>

        <g>
          <ellipse cx="134" cy="322" rx="33" ry="4.4" fill="#0a0806" opacity="0.55" />
          <path
            d="M116 320c6 4 14 6 22 6 8 0 15-2 20-6"
            fill="none"
            stroke="#f3ecdf"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M133 230v74"
            fill="none"
            stroke="#0a0806"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M130 238c-11 12-18 28-21 48l21 1Z" fill={`url(#${uid}-jib)`} />
          <path d="M137 236c15 14 25 32 28 52l-28 1Z" fill={`url(#${uid}-main)`} />
          <path
            d="M137 246c8 8 14 18 18 29"
            fill="none"
            stroke="#0a0806"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
          <path
            d="M108 302c8 6 17 9 27 9 11 0 20-3 29-9l-10 14c-6 3-12 4-19 4-8 0-14-1-20-4Z"
            fill="#090706"
          />
          <path
            d="M109 303c8 5 17 8 26 8 10 0 19-3 28-8"
            fill="none"
            stroke="#f3ecdf"
            strokeOpacity="0.26"
            strokeWidth="0.9"
          />
          <path
            d="M120 320c8 3 17 4 26 0"
            fill="none"
            stroke="#e7a84e"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M133 236c5-2 9-4 14-8-3 5-5 8-8 11Z" fill="#e2411f" />
          <circle cx="133" cy="228.5" r="4.6" fill="#ff5b33" opacity="0.2" />
          <circle cx="133" cy="228.5" r="1.7" fill="#ff7a52" />
        </g>
      </g>

      <path
        d="M0 390V180a180 180 0 0 1 360 0v210"
        fill="none"
        stroke="#f3ecdf"
        strokeOpacity="0.2"
      />
      <path
        d="M7 385V180a173 173 0 0 1 346 0v205"
        fill="none"
        stroke="#f3ecdf"
        strokeOpacity="0.07"
      />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 06 数据动态 —— 柱状图与趋势线
   -------------------------------------------------------------------------- */

const MOTION_BARS = [54, 86, 122, 98, 144, 128, 190, 114, 164, 76];

export function MotionChart() {
  const uid = useArtId("chart");
  const softId = `${uid}-soft`;
  const signalId = `${uid}-signal`;
  const slot = 54.8;
  const barW = 38;
  const baseY = 246;
  const points = MOTION_BARS.map((h, i) => ({
    x: 4.4 + i * slot + barW / 2,
    y: baseY - h,
    h,
  }));
  return (
    <svg
      className="poster-motion__bars"
      viewBox="0 0 548 264"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={softId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3ecdf" stopOpacity="0.46" />
          <stop offset="1" stopColor="#f3ecdf" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={signalId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd28a" />
          <stop offset="1" stopColor="#e7a84e" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#f3ecdf" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 6">
        <line x1="0" y1="96" x2="548" y2="96" />
        <line x1="0" y1="146" x2="548" y2="146" />
        <line x1="0" y1="196" x2="548" y2="196" />
      </g>
      <rect
        x={4.4 + 6 * slot - 5}
        y="6"
        width={barW + 10}
        height={baseY - 6}
        rx="4"
        fill="#ffc470"
        opacity="0.055"
      />
      <line x1="0" y1={baseY} x2="548" y2={baseY} stroke="#f3ecdf" strokeOpacity="0.34" />
      <line
        x1="0"
        y1="0.5"
        x2="548"
        y2="0.5"
        stroke="#f3ecdf"
        strokeOpacity="0.08"
        strokeDasharray="2 6"
      />
      <polyline
        points={points.map((p) => `${p.x.toFixed(1)},${(p.y - 12).toFixed(1)}`).join(" ")}
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.34"
        strokeWidth="1.2"
        strokeDasharray="2 5"
        strokeLinecap="round"
      />
      {MOTION_BARS.map((h, i) => {
        const x = 4.4 + i * slot;
        const isSignal = i === 6;
        return (
          <g key={i}>
            <rect
              x={x}
              y={baseY - h}
              width={barW}
              height={h}
              rx="3"
              fill={isSignal ? `url(#${signalId})` : `url(#${softId})`}
            />
            <circle
              cx={points[i].x}
              cy={points[i].y - 12}
              r={isSignal ? 2.6 : 1.7}
              fill={isSignal ? "#ffc470" : "#f3ecdf"}
              fillOpacity={isSignal ? 1 : 0.45}
            />
            <line
              x1={points[i].x}
              y1={baseY + 5}
              x2={points[i].x}
              y2={baseY + 11}
              stroke="#f3ecdf"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
          </g>
        );
      })}
      <text
        x={points[6].x}
        y={points[6].y - 27}
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="10.5"
        letterSpacing="1.6"
        fill="#ffc470"
      >
        142 KM
      </text>
    </svg>
  );
}

/* --------------------------------------------------------------------------
   STUDIO / Canvas board —— 画面参考与分镜静帧
   -------------------------------------------------------------------------- */

export function BoardMoodScene() {
  const uid = useArtId("bmood");
  return (
    <svg
      className="board-art"
      viewBox="0 0 200 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e5cc" />
          <stop offset="0.36" stopColor="#f0c7a2" />
          <stop offset="0.62" stopColor="#de8d5e" />
          <stop offset="0.68" stopColor="#8d5339" />
          <stop offset="1" stopColor="#2a1c16" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe3b0" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#ffc470" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffc470" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.34" r="0.78">
          <stop offset="0" stopColor="#fff4dd" />
          <stop offset="0.45" stopColor="#ffc470" />
          <stop offset="1" stopColor="#e08b3f" />
        </radialGradient>
        <linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9c6247" />
          <stop offset="1" stopColor="#6b4030" />
        </linearGradient>
        <linearGradient id={`${uid}-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a22" />
          <stop offset="1" stopColor="#1b130f" />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a4a36" />
          <stop offset="1" stopColor="#1a130e" />
        </linearGradient>
        <clipPath id={`${uid}-sunclip`}>
          <circle cx="102" cy="54" r="30" />
        </clipPath>
      </defs>
      <rect width="200" height="150" fill={`url(#${uid}-sky)`} />
      <circle cx="102" cy="54" r="64" fill={`url(#${uid}-glow)`} />
      <circle cx="102" cy="54" r="30" fill={`url(#${uid}-sun)`} />
      <g clipPath={`url(#${uid}-sunclip)`} fill="#bf6d38">
        <rect x="68" y="63" width="68" height="1.6" opacity="0.2" />
        <rect x="68" y="68.5" width="68" height="2.3" opacity="0.24" />
        <rect x="68" y="74.5" width="68" height="3" opacity="0.28" />
      </g>
      <path
        d="M0 150V96c13-4 23-11 36-10 11 1 19 7 30 8 11 1 19-5 30-6 11-1 19 5 30 6 11 1 21-5 33-6 11-1 20 5 31 7V150Z"
        fill={`url(#${uid}-far)`}
        opacity="0.9"
      />
      <path
        d="M0 150V108c12-4 24-10 37-8 12 2 20 7 31 9 12 2 21-4 32-5 12-1 21 6 32 8 10 2 22-3 34-4 12-1 22 2 34 4V150Z"
        fill={`url(#${uid}-near)`}
      />
      <path d="M94 104h16l56 46H38Z" fill={`url(#${uid}-road)`} />
      <path
        d="M94 104 38 150M106 104l56 46"
        fill="none"
        stroke="#ffd9a6"
        strokeOpacity="0.2"
        strokeWidth="0.7"
      />
      <path
        d="M101 108 99 149"
        fill="none"
        stroke="#f8ecd8"
        strokeOpacity="0.36"
        strokeWidth="0.8"
        strokeDasharray="3 4"
      />
      <ellipse cx="100" cy="132" rx="22" ry="3.2" fill="#000" opacity="0.4" />
      <ellipse cx="90.5" cy="124.6" rx="9" ry="4" fill="#ff6a3d" opacity="0.35" />
      <ellipse cx="109.5" cy="124.6" rx="9" ry="4" fill="#ff6a3d" opacity="0.35" />
      <path
        d="M83.5 128.5c0-3.4 3-7 8-8.8l4.2-5c1.6-2 4-3 6.8-3s5.2 1 6.8 3l4.2 5c5 1.8 8 5.4 8 8.8 0 2-1.4 3.3-3.6 3.3H87.1c-2.2 0-3.6-1.3-3.6-3.3Z"
        fill="#120d0a"
      />
      <path
        d="M90.5 118.8c2.2-1.6 5.4-2.4 11.5-2.4s9.3.8 11.5 2.4"
        fill="none"
        stroke="#ffd9a6"
        strokeOpacity="0.28"
        strokeWidth="0.7"
      />
      <rect x="86.6" y="121.8" width="8.2" height="2.8" rx="1.4" fill="#ff5b33" />
      <rect x="105.2" y="121.8" width="8.2" height="2.8" rx="1.4" fill="#ff5b33" />
      <rect x="88.4" y="122.7" width="4.4" height="1.4" rx="0.7" fill="#ffe0bb" opacity="0.86" />
      <rect x="107" y="122.7" width="4.4" height="1.4" rx="0.7" fill="#ffe0bb" opacity="0.86" />
      <rect x="95.4" y="124.6" width="9.2" height="2.6" rx="0.8" fill="#d6c6ae" opacity="0.46" />
      <rect x="84.6" y="129.6" width="7" height="3" rx="1.5" fill="#060504" />
      <rect x="108.4" y="129.6" width="7" height="3" rx="1.5" fill="#060504" />
    </svg>
  );
}

export function BoardShotScene() {
  const uid = useArtId("bshot");
  return (
    <svg
      className="board-art"
      viewBox="0 0 200 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17110e" />
          <stop offset="0.38" stopColor="#32211a" />
          <stop offset="0.72" stopColor="#6a3a21" />
          <stop offset="0.86" stopColor="#231812" />
          <stop offset="1" stopColor="#120e0b" />
        </linearGradient>
        <radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3e7d2" stopOpacity="0.36" />
          <stop offset="0.5" stopColor="#f3e7d2" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f3e7d2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-sun`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#f3e7d2" />
          <stop offset="1" stopColor="#d9c4a4" />
        </radialGradient>
        <linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a261c" />
          <stop offset="1" stopColor="#1f1610" />
        </linearGradient>
        <linearGradient id={`${uid}-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#19120e" />
          <stop offset="1" stopColor="#0a0806" />
        </linearGradient>
      </defs>
      <rect width="200" height="150" fill={`url(#${uid}-sky)`} />
      <g fill="#f3e7d2">
        <circle cx="24" cy="26" r="0.7" opacity="0.4" />
        <circle cx="56" cy="42" r="0.55" opacity="0.3" />
        <circle cx="88" cy="20" r="0.65" opacity="0.36" />
        <circle cx="168" cy="88" r="0.55" opacity="0.22" />
        <circle cx="34" cy="62" r="0.5" opacity="0.2" />
      </g>
      <circle cx="136" cy="48" r="56" fill={`url(#${uid}-halo)`} />
      <circle
        cx="136"
        cy="48"
        r="28"
        fill="none"
        stroke="#f3e7d2"
        strokeOpacity="0.16"
        strokeDasharray="1 4"
      />
      <circle cx="136" cy="48" r="20" fill={`url(#${uid}-sun)`} />
      <path
        d="M122 38c3-4 8-6 13-5"
        fill="none"
        stroke="#fffaf0"
        strokeOpacity="0.6"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <g fill="none" stroke="#1a130f" strokeWidth="1.1" strokeLinecap="round" opacity="0.72">
        <path d="M52 60c3-2.6 5.6-2.6 7.6 0 2-2.6 4.8-2.8 8-0.6" />
        <path d="M69 49c2-1.8 3.8-1.8 5.2 0 1.4-1.8 3.2-2 5.4-0.4" />
      </g>
      <rect x="0" y="88" width="200" height="20" fill="#e7a84e" opacity="0.06" />
      <path
        d="M0 150V102c14-4 25-12 40-11 13 1 22 8 35 10 12 2 22-5 35-6 13-1 23 6 35 8 12 2 24-3 36-4 8-1 14 1 19 2V150Z"
        fill={`url(#${uid}-far)`}
      />
      <path
        d="M0 150V118c12-5 26-10 40-8 12 2 20 8 32 10 12 2 22-4 34-5 12-1 22 5 34 7 12 2 23-3 35-4 9-1 18 1 25 3V150Z"
        fill={`url(#${uid}-near)`}
      />
      <path d="M124 112h24l52 38H72Z" fill="#1c140f" opacity="0.9" />
      <path
        d="M136 114 124 150"
        fill="none"
        stroke="#f3e7d2"
        strokeOpacity="0.18"
        strokeWidth="0.7"
        strokeDasharray="3 5"
      />
    </svg>
  );
}
