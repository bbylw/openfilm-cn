import { useId } from "react";

/**
 * 手工矢量插画层。
 * 全部以干净的路径、渐变与精确的坐标绘制，负责各章节与海报中的图形部分；
 * 文字以 HTML 排版为主，少量图内标识统一使用 11px 以上清晰字号。
 */

function useArtId(prefix: string) {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/* --------------------------------------------------------------------------
   共用矢量零件：雪松、旅行车尾部、山脊
   -------------------------------------------------------------------------- */

/** 枝层分明的雪松剪影（多层扇形下垂枝 + 雪线亮边） */
function pinePath(cx: number, baseY: number, h: number, w: number) {
  const tiers = 5;
  let d = "";
  for (let i = 0; i < tiers; i++) {
    const p = i / (tiers - 1);
    const topY = baseY - h + h * (0.04 + p * 0.58);
    const halfW = w * (0.18 + p * 0.34);
    const botY = topY + h * (0.2 + p * 0.06);
    const innerY = botY - h * 0.06;
    d += `M${cx.toFixed(1)} ${topY.toFixed(1)} L${(cx + halfW).toFixed(1)} ${botY.toFixed(1)} Q${(cx + halfW * 0.6).toFixed(1)} ${(botY - h * 0.035).toFixed(1)} ${(cx + halfW * 0.22).toFixed(1)} ${innerY.toFixed(1)} L${(cx - halfW * 0.22).toFixed(1)} ${innerY.toFixed(1)} Q${(cx - halfW * 0.6).toFixed(1)} ${(botY - h * 0.035).toFixed(1)} ${(cx - halfW).toFixed(1)} ${botY.toFixed(1)} Z `;
  }
  return (
    <>
      <path d={d} fill="#090706" />
      <path
        d={`M${cx} ${baseY - h * 0.14}v${h * 0.15}`}
        stroke="#090706"
        strokeWidth={Math.max(1.4, w * 0.06)}
        strokeLinecap="round"
      />
    </>
  );
}

/** 带积雪轮廓的雪松 */
function SnowPine({
  x,
  baseY,
  h,
  snow = 0.28,
}: {
  x: number;
  baseY: number;
  h: number;
  snow?: number;
}) {
  const w = h * 0.52;
  return (
    <g>
      {pinePath(x, baseY, h, w)}
      <path
        d={`M${x} ${baseY - h * 0.94} L${x + w * 0.24} ${baseY - h * 0.66} M${x} ${baseY - h * 0.75} L${x + w * 0.32} ${baseY - h * 0.48} M${x} ${baseY - h * 0.55} L${x + w * 0.36} ${baseY - h * 0.3}`}
        fill="none"
        stroke={`rgba(242, 226, 200, ${snow})`}
        strokeWidth={Math.max(0.7, h * 0.014)}
        strokeLinecap="round"
      />
    </g>
  );
}

/** 美式旅行车尾部（精确矢量：尾窗、镀铬饰条、方灯、尾门、轮胎、排气管与车辙反光） */
function WagonCar({ cx, baseY, w, uid }: { cx: number; baseY: number; w: number; uid: string }) {
  const h = w * 0.43;
  const left = cx - w / 2;
  return (
    <g>
      {/* contact shadow & red tail-light spill on wet road */}
      <ellipse
        cx={cx}
        cy={baseY + h * 0.02}
        rx={w * 0.62}
        ry={h * 0.13}
        fill="#050403"
        opacity="0.78"
      />
      <ellipse
        cx={left + w * 0.2}
        cy={baseY + h * 0.22}
        rx={w * 0.18}
        ry={h * 0.13}
        fill={`url(#${uid}-roadglow)`}
      />
      <ellipse
        cx={left + w * 0.8}
        cy={baseY + h * 0.22}
        rx={w * 0.18}
        ry={h * 0.13}
        fill={`url(#${uid}-roadglow)`}
      />
      <ellipse
        cx={left + w * 0.2}
        cy={baseY - h * 0.12}
        rx={w * 0.3}
        ry={h * 0.42}
        fill={`url(#${uid}-tailglow)`}
      />
      <ellipse
        cx={left + w * 0.8}
        cy={baseY - h * 0.12}
        rx={w * 0.3}
        ry={h * 0.42}
        fill={`url(#${uid}-tailglow)`}
      />

      {/* tires */}
      <rect
        x={left - w * 0.01}
        y={baseY - h * 0.24}
        width={w * 0.11}
        height={h * 0.26}
        rx={w * 0.03}
        fill="#040302"
      />
      <rect
        x={left + w * 0.9}
        y={baseY - h * 0.24}
        width={w * 0.11}
        height={h * 0.26}
        rx={w * 0.03}
        fill="#040302"
      />

      {/* body silhouette with smooth D-pillar shoulder */}
      <path
        d={`M${left} ${baseY - h * 0.18}
           C${left} ${baseY - h * 0.46} ${left + w * 0.03} ${baseY - h * 0.64} ${left + w * 0.11} ${baseY - h * 0.74}
           L${left + w * 0.2} ${baseY - h * 1.04}
           C${left + w * 0.25} ${baseY - h * 1.17} ${left + w * 0.75} ${baseY - h * 1.17} ${left + w * 0.8} ${baseY - h * 1.04}
           L${left + w * 0.89} ${baseY - h * 0.74}
           C${left + w * 0.97} ${baseY - h * 0.64} ${left + w} ${baseY - h * 0.46} ${left + w} ${baseY - h * 0.18}
           L${left + w} ${baseY - h * 0.04}
           L${left} ${baseY - h * 0.04} Z`}
        fill="#0b0908"
      />
      {/* sunset rim highlight along roof and shoulders */}
      <path
        d={`M${left + w * 0.04} ${baseY - h * 0.62}
           L${left + w * 0.2} ${baseY - h * 1.05}
           C${left + w * 0.25} ${baseY - h * 1.15} ${left + w * 0.75} ${baseY - h * 1.15} ${left + w * 0.8} ${baseY - h * 1.05}
           L${left + w * 0.96} ${baseY - h * 0.62}`}
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.48"
        strokeWidth={Math.max(0.8, w * 0.014)}
        strokeLinecap="round"
      />
      {/* rear windshield */}
      <path
        d={`M${left + w * 0.22} ${baseY - h * 1.0}
           L${left + w * 0.78} ${baseY - h * 1.0}
           L${left + w * 0.84} ${baseY - h * 0.68}
           L${left + w * 0.16} ${baseY - h * 0.68} Z`}
        fill={`url(#${uid}-glass)`}
      />
      <path
        d={`M${left + w * 0.28} ${baseY - h * 0.97} L${left + w * 0.42} ${baseY - h * 0.72}`}
        stroke="#ffe1b0"
        strokeOpacity="0.22"
        strokeWidth={Math.max(1, w * 0.02)}
        strokeLinecap="round"
      />
      {/* wiper */}
      <path
        d={`M${cx - w * 0.02} ${baseY - h * 0.7} l${w * 0.16} -${h * 0.14}`}
        stroke="#050403"
        strokeWidth={Math.max(0.7, w * 0.012)}
        strokeLinecap="round"
      />
      {/* chrome tailgate trim & plate */}
      <line
        x1={left + w * 0.16}
        x2={left + w * 0.84}
        y1={baseY - h * 0.61}
        y2={baseY - h * 0.61}
        stroke="#e8d6b8"
        strokeOpacity="0.4"
        strokeWidth={Math.max(0.7, w * 0.012)}
      />
      <rect
        x={cx - w * 0.13}
        y={baseY - h * 0.46}
        width={w * 0.26}
        height={h * 0.18}
        rx={w * 0.016}
        fill="#cbbca4"
        opacity="0.7"
      />
      {/* vintage rectangular tail lamps */}
      {[0.08, 0.74].map((ox, i) => (
        <g key={i}>
          <rect
            x={left + w * ox}
            y={baseY - h * 0.49}
            width={w * 0.18}
            height={h * 0.22}
            rx={w * 0.025}
            fill="#ff4b26"
          />
          <rect
            x={left + w * (ox + 0.025)}
            y={baseY - h * 0.46}
            width={w * 0.13}
            height={h * 0.07}
            rx={w * 0.012}
            fill="#ffd6ad"
            opacity="0.85"
          />
        </g>
      ))}
      {/* bumper & dual exhaust */}
      <rect
        x={left + w * 0.03}
        y={baseY - h * 0.18}
        width={w * 0.94}
        height={h * 0.09}
        rx={w * 0.02}
        fill="#1c1612"
        stroke="#ffc470"
        strokeOpacity="0.2"
        strokeWidth="0.6"
      />
      <circle
        cx={left + w * 0.15}
        cy={baseY - h * 0.03}
        r={w * 0.024}
        fill="#050403"
        stroke="#4a3a2c"
        strokeWidth="0.6"
      />
      <circle
        cx={left + w * 0.85}
        cy={baseY - h * 0.03}
        r={w * 0.024}
        fill="#050403"
        stroke="#4a3a2c"
        strokeWidth="0.6"
      />
    </g>
  );
}

function carGlowDefs(uid: string) {
  return (
    <>
      <radialGradient id={`${uid}-tailglow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff5b33" stopOpacity="0.46" />
        <stop offset="0.55" stopColor="#ff4b26" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ff4b26" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-roadglow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff5b33" stopOpacity="0.38" />
        <stop offset="1" stopColor="#ff4b26" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#4b2c18" />
        <stop offset="0.55" stopColor="#24160d" />
        <stop offset="1" stopColor="#120c08" />
      </linearGradient>
    </>
  );
}

/* --------------------------------------------------------------------------
   SC.01 / 放映室 —— 黄昏公路（精修版）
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
          <stop offset="0" stopColor="#070605" />
          <stop offset="0.26" stopColor="#1c110b" />
          <stop offset="0.48" stopColor="#562c16" />
          <stop offset="0.6" stopColor="#a85825" />
          <stop offset="0.66" stopColor="#e09248" />
          <stop offset="0.7" stopColor="#3d2415" />
          <stop offset="1" stopColor="#0a0806" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd999" stopOpacity="0.62" />
          <stop offset="0.38" stopColor="#ffb35c" stopOpacity="0.26" />
          <stop offset="1" stopColor="#ff9c44" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.32" r="0.78">
          <stop offset="0" stopColor="#fff6e4" />
          <stop offset="0.42" stopColor="#ffcc78" />
          <stop offset="0.8" stopColor="#f08f43" />
          <stop offset="1" stopColor="#d46b2c" />
        </radialGradient>
        <linearGradient id={`${uid}-flare`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffc470" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffdca0" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffc470" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2214" />
          <stop offset="1" stopColor="#1b100a" />
        </linearGradient>
        <linearGradient id={`${uid}-near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b110b" />
          <stop offset="1" stopColor="#090705" />
        </linearGradient>
        <linearGradient id={`${uid}-snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6e4f33" />
          <stop offset="0.35" stopColor="#3d2c1e" />
          <stop offset="1" stopColor="#120d09" />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a4a2c" />
          <stop offset="0.24" stopColor="#38291c" />
          <stop offset="0.65" stopColor="#19130e" />
          <stop offset="1" stopColor="#090706" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc470" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffc470" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-vig`} cx="0.52" cy="0.44" r="0.76">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.52" />
        </radialGradient>
        <linearGradient id={`${uid}-topleft`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#070504" stopOpacity="0.76" />
          <stop offset="0.55" stopColor="#070504" stopOpacity="0.26" />
          <stop offset="1" stopColor="#070504" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-sunclip`}>
          <circle cx="326" cy="182" r="80" />
        </clipPath>
      </defs>

      <rect width="600" height="450" fill={`url(#${uid}-sky)`} />

      {/* wispy dusk cloud bands */}
      <g fill="#ffb36b">
        <path d="M36 118 C110 108 190 112 252 118 C190 121 110 124 36 118 Z" opacity="0.1" />
        <path d="M330 96 C420 86 512 90 586 100 C500 102 420 104 330 96 Z" opacity="0.09" />
        <path d="M120 158 C210 150 310 152 392 160 C300 163 205 165 120 158 Z" opacity="0.12" />
      </g>

      <g fill="#ffe4ba">
        <circle cx="74" cy="46" r="1" opacity="0.55" />
        <circle cx="128" cy="82" r="0.7" opacity="0.4" />
        <circle cx="198" cy="38" r="0.85" opacity="0.5" />
        <circle cx="268" cy="64" r="0.6" opacity="0.32" />
        <circle cx="412" cy="48" r="0.9" opacity="0.48" />
        <circle cx="478" cy="88" r="0.65" opacity="0.34" />
        <circle cx="534" cy="42" r="0.8" opacity="0.44" />
        <circle cx="566" cy="128" r="0.6" opacity="0.3" />
      </g>

      <circle cx="326" cy="182" r="228" fill={`url(#${uid}-glow)`} />
      <rect x="46" y="180" width="560" height="4" fill={`url(#${uid}-flare)`} opacity="0.5" />
      <rect x="90" y="181.2" width="470" height="1.6" fill={`url(#${uid}-flare)`} opacity="0.75" />
      <circle cx="326" cy="182" r="80" fill={`url(#${uid}-sun)`} />
      <g clipPath={`url(#${uid}-sunclip)`} fill="#b85624">
        <rect x="236" y="204" width="180" height="2.6" opacity="0.14" />
        <rect x="236" y="214" width="180" height="4.2" opacity="0.18" />
        <rect x="236" y="225" width="180" height="6" opacity="0.22" />
        <rect x="236" y="238" width="180" height="8" opacity="0.26" />
      </g>

      {/* distant mountain ridge with subtle snow rim */}
      <path
        d="M0 450 V266 C34 258 62 236 96 236 C126 236 148 256 178 254 C212 252 236 232 268 236 C300 240 320 254 352 252 C386 250 412 228 448 232 C482 236 508 256 540 254 C566 252 586 244 600 242 V450 Z"
        fill={`url(#${uid}-far)`}
      />
      <path
        d="M62 236 C82 233 96 236 112 242 M404 232 C422 228 448 232 468 238"
        fill="none"
        stroke="#ffcf8d"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      <path
        d="M0 450 V306 C28 294 54 282 84 288 C116 294 138 312 172 310 C204 308 226 294 258 298 C290 302 316 312 348 306 C382 300 404 286 438 290 C474 294 498 310 532 308 C562 306 582 296 600 294 V450 Z"
        fill={`url(#${uid}-near)`}
      />

      {/* snow valley floor */}
      <path d="M0 322 Q300 298 600 324 V450 H0 Z" fill={`url(#${uid}-snow)`} opacity="0.85" />

      {/* road & shoulders with true perspective */}
      <path d="M298 300 L326 300 L502 450 L118 450 Z" fill={`url(#${uid}-road)`} />
      <path d="M293 300 L298 300 L118 450 L98 450 Z" fill="#7c6247" opacity="0.28" />
      <path d="M326 300 L331 300 L522 450 L502 450 Z" fill="#7c6247" opacity="0.28" />
      <path d="M300 302 L305 302 L296 450 L214 450 Z" fill={`url(#${uid}-sheen)`} opacity="0.34" />
      <path d="M319 302 L323 302 L414 450 L342 450 Z" fill={`url(#${uid}-sheen)`} opacity="0.28" />

      {/* perspective dashed center line */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p0 = Math.pow(i / 6, 2.15);
        const p1 = Math.pow((i + 0.44) / 6, 2.15);
        const y0 = 302 + 148 * p0;
        const y1 = 302 + 148 * p1;
        const hw0 = 0.6 + p0 * 4.4;
        const hw1 = 0.6 + p1 * 4.4;
        return (
          <path
            key={i}
            d={`M${312 - hw0} ${y0} L${312 + hw0} ${y0} L${312 + hw1} ${y1} L${312 - hw1} ${y1} Z`}
            fill="#f5d9a8"
            opacity={0.22 + p0 * 0.25}
          />
        );
      })}

      {/* perspective guard posts */}
      {[0.12, 0.28, 0.5, 0.78].map((p, i) => {
        const y = 304 + 146 * p;
        const hPost = 4 + 22 * p;
        const xl = 296 - 178 * p;
        const xr = 328 + 178 * p;
        return (
          <g key={i}>
            <rect x={xl - 1.6} y={y - hPost} width={2 + p * 2.5} height={hPost} fill="#0d0a07" />
            <rect x={xr - 1.6} y={y - hPost} width={2 + p * 2.5} height={hPost} fill="#0d0a07" />
            <circle cx={xl} cy={y - hPost + 2} r={0.9 + p} fill="#ffc470" opacity="0.7" />
            <circle cx={xr} cy={y - hPost + 2} r={0.9 + p} fill="#ff5b33" opacity="0.7" />
          </g>
        );
      })}

      {/* roadside cedars: depth-sorted silhouettes */}
      <SnowPine x={38} baseY={348} h={112} />
      <SnowPine x={96} baseY={328} h={76} />
      <SnowPine x={156} baseY={316} h={52} snow={0.2} />
      <SnowPine x={206} baseY={310} h={36} snow={0.16} />
      <SnowPine x={574} baseY={354} h={122} />
      <SnowPine x={512} baseY={332} h={82} />
      <SnowPine x={454} baseY={318} h={54} snow={0.2} />
      <SnowPine x={404} baseY={310} h={34} snow={0.16} />

      <WagonCar cx={316} baseY={372} w={72} uid={uid} />

      <rect width="600" height="450" fill={`url(#${uid}-vig)`} />
      <rect width="320" height="210" fill={`url(#${uid}-topleft)`} />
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
      viewBox="0 0 190 86"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#150d09" />
          <stop offset="0.4" stopColor="#6b3518" />
          <stop offset="0.68" stopColor="#e5964c" />
          <stop offset="0.76" stopColor="#3a2113" />
          <stop offset="1" stopColor="#120c08" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff4dc" />
          <stop offset="0.55" stopColor="#ffc46e" />
          <stop offset="1" stopColor="#e27e37" />
        </radialGradient>
        {carGlowDefs(uid)}
      </defs>
      <rect width="190" height="86" fill={`url(#${uid}-sky)`} />
      <circle cx="116" cy="36" r="34" fill="#ffb562" opacity="0.22" />
      <circle cx="116" cy="36" r="15.5" fill={`url(#${uid}-sun)`} />
      <path
        d="M0 86V56 C18 50 34 40 52 44 C70 48 84 56 102 52 C122 48 138 42 158 46 C172 49 182 48 190 46 V86 Z"
        fill="#2c1b10"
      />
      <path
        d="M0 86V66 C22 60 42 56 62 60 C80 64 98 60 116 62 C138 64 158 58 190 64 V86 Z"
        fill="#0f0a07"
      />
      <path d="M108 62 H120 L154 86 H78 Z" fill="#3a291b" />
      <path
        d="M114 64 L112 86"
        stroke="#f5eddf"
        strokeOpacity="0.3"
        strokeWidth="0.9"
        strokeDasharray="3 4"
      />
      <WagonCar cx={114} baseY={75} w={26} uid={uid} />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 01 发布片 —— 黑胶唱片（扇形反光、分组音轨纹、封套衬边）
   -------------------------------------------------------------------------- */

export function LaunchDisc() {
  const uid = useArtId("disc");
  // Sector sheen wedges (approximated butterfly reflection on vinyl grooves)
  const wedge = (a0: number, a1: number, r = 136) => {
    const toRad = (d: number) => (d * Math.PI) / 180;
    const x0 = 150 + Math.cos(toRad(a0)) * r;
    const y0 = 150 + Math.sin(toRad(a0)) * r;
    const x1 = 150 + Math.cos(toRad(a1)) * r;
    const y1 = 150 + Math.sin(toRad(a1)) * r;
    return `M150 150 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
  };
  return (
    <svg className="poster-launch__disc" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-label`} cx="0.34" cy="0.28" r="0.84">
          <stop offset="0" stopColor="#f26d40" />
          <stop offset="0.52" stopColor="#cf4720" />
          <stop offset="1" stopColor="#8a280f" />
        </radialGradient>
        <linearGradient id={`${uid}-sleeve`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2e8d5" />
          <stop offset="1" stopColor="#cbbba0" />
        </linearGradient>
        <radialGradient id={`${uid}-vinyl`} cx="0.38" cy="0.34" r="0.78">
          <stop offset="0" stopColor="#1a1612" />
          <stop offset="0.7" stopColor="#0d0b09" />
          <stop offset="1" stopColor="#070605" />
        </radialGradient>
        <clipPath id={`${uid}-discclip`}>
          <circle cx="150" cy="150" r="138" />
        </clipPath>
      </defs>

      {/* sleeve corner peeking behind vinyl */}
      <g transform="rotate(-14 150 150)">
        <rect
          x="22"
          y="22"
          width="256"
          height="256"
          rx="5"
          fill={`url(#${uid}-sleeve)`}
          opacity="0.92"
        />
        <rect
          x="30"
          y="30"
          width="240"
          height="240"
          rx="3"
          fill="none"
          stroke="#8c2a12"
          strokeOpacity="0.28"
        />
      </g>

      <circle
        cx="150"
        cy="150"
        r="146"
        fill="none"
        stroke="#f3ecdf"
        strokeOpacity="0.14"
        strokeDasharray="1 5"
      />
      <circle
        cx="150"
        cy="150"
        r="139"
        fill={`url(#${uid}-vinyl)`}
        stroke="#f3ecdf"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />

      <g clipPath={`url(#${uid}-discclip)`}>
        {/* radial sheen wedges */}
        <path d={wedge(-68, -34)} fill="#fff6e4" opacity="0.065" />
        <path d={wedge(-58, -44)} fill="#fff6e4" opacity="0.06" />
        <path d={wedge(112, 146)} fill="#fff6e4" opacity="0.06" />
        <path d={wedge(122, 136)} fill="#fff6e4" opacity="0.055" />
        {/* groove bands: grouped tracks separated by wider gaps */}
        {Array.from({ length: 15 }, (_, i) => {
          const r = 66 + i * 4.8;
          const bandEdge = i === 3 || i === 8 || i === 12;
          return (
            <circle
              key={i}
              cx="150"
              cy="150"
              r={r}
              fill="none"
              stroke="#f3ecdf"
              strokeOpacity={bandEdge ? 0.035 : 0.095}
              strokeWidth={bandEdge ? 2.2 : 0.8}
            />
          );
        })}
        <circle
          cx="150"
          cy="150"
          r="137"
          fill="none"
          stroke="#000"
          strokeOpacity="0.5"
          strokeWidth="2"
        />
      </g>

      {/* center label */}
      <circle cx="150" cy="150" r="50" fill={`url(#${uid}-label)`} />
      <circle
        cx="150"
        cy="150"
        r="45"
        fill="none"
        stroke="#ffe2b8"
        strokeOpacity="0.42"
        strokeWidth="0.9"
      />
      <circle
        cx="150"
        cy="150"
        r="14"
        fill="none"
        stroke="#ffe2b8"
        strokeOpacity="0.26"
        strokeWidth="0.8"
      />
      <text
        x="150"
        y="134"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="12.5"
        fontWeight="600"
        letterSpacing="1.2"
        fill="#fff1df"
      >
        OPENFILM
      </text>
      <path d="M124 161h52" fill="none" stroke="#ffe2b8" strokeOpacity="0.35" strokeWidth="0.8" />
      <text
        x="150"
        y="174"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="12.5"
        letterSpacing="1.2"
        fill="#ffe8cf"
        opacity="0.92"
      >
        SIDE A
      </text>
      <circle
        cx="150"
        cy="150"
        r="6.5"
        fill="#0a0806"
        stroke="#ffe2b8"
        strokeOpacity="0.5"
        strokeWidth="1.1"
      />
      <circle cx="150" cy="150" r="2" fill="#e7a84e" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 03 讲解片 —— 三步流程图（圆内精绘线稿图标，11px+ 文字）
   -------------------------------------------------------------------------- */

export function ExplainerDiagram() {
  const uid = useArtId("exp");
  return (
    <svg
      className="poster-explainer__svg"
      viewBox="0 0 360 340"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#f5bd62" />
          <stop offset="1" stopColor="#de973a" />
        </linearGradient>
      </defs>

      {/* orbital guides & flowing connectors (dots instead of arrowheads) */}
      <g fill="none" stroke="#141210" strokeLinecap="round">
        <circle
          cx="180"
          cy="80"
          r="68"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        <circle
          cx="72"
          cy="228"
          r="68"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        <circle
          cx="288"
          cy="228"
          r="68"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        <path
          d="M112 196 C104 152 128 104 126 96"
          strokeOpacity="0.46"
          strokeWidth="1.6"
          strokeDasharray="4 5"
        />
        <path
          d="M234 96 C232 104 256 152 248 196"
          strokeOpacity="0.46"
          strokeWidth="1.6"
          strokeDasharray="4 5"
        />
        <path d="M140 228 H220" strokeOpacity="0.42" strokeWidth="1.6" strokeDasharray="4 5" />
      </g>
      <g fill="#141210" opacity="0.55">
        <circle cx="122" cy="118" r="3" />
        <circle cx="238" cy="118" r="3" />
        <circle cx="180" cy="228" r="3" />
      </g>

      {/* circles */}
      <circle cx="72" cy="228" r="56" fill="#f7f1e5" stroke="#141210" strokeWidth="2" />
      <circle cx="288" cy="228" r="56" fill="#f7f1e5" stroke="#141210" strokeWidth="2" />
      <circle cx="180" cy="80" r="56" fill={`url(#${uid}-gold)`} stroke="#141210" strokeWidth="2" />

      <g fill="none" stroke="#141210" strokeOpacity="0.14" strokeWidth="1">
        <circle cx="72" cy="228" r="48" />
        <circle cx="288" cy="228" r="48" />
        <circle cx="180" cy="80" r="48" strokeOpacity="0.22" />
      </g>

      {/* 01 Capture: viewfinder frame + shutter focus */}
      <g
        fill="none"
        stroke="#141210"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(72 216)"
      >
        <path d="M-22 -13 v-8 h8 M14 -21 h8 v8 M22 13 v8 h-8 M-14 21 h-8 v-8" />
        <circle cx="0" cy="0" r="8.5" />
        <circle cx="0" cy="0" r="2.2" fill="#141210" stroke="none" />
        <path d="M-13 0 h-6 M13 0 h6 M0 -13 v-6" strokeOpacity="0.55" strokeWidth="1.6" />
      </g>
      <text
        x="72"
        y="261"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="13"
        fontWeight="700"
        fill="#141210"
      >
        01
      </text>

      {/* 02 Edit: clapperboard line art */}
      <g
        fill="none"
        stroke="#141210"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(180 66)"
      >
        <rect x="-21" y="-5" width="42" height="25" rx="3.5" />
        <path d="M-21 -5 L-19 -16 L21 -13 L21 -5 Z" fill="#141210" fillOpacity="0.1" />
        <path d="M-12 -15.5 L-8 -5.5 M-2 -14.8 L2 -5 M8 -14 L12 -5" />
        <path d="M-13 4 H13 M-13 12 H5" strokeWidth="1.8" strokeOpacity="0.75" />
        <path d="M9 10 L15 13.5 L9 17 Z" fill="#141210" stroke="none" />
      </g>
      <text
        x="180"
        y="113"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="13"
        fontWeight="700"
        fill="#141210"
      >
        02
      </text>

      {/* 03 Deliver: film reel */}
      <g
        fill="none"
        stroke="#141210"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(288 216)"
      >
        <circle cx="-3" cy="0" r="19" />
        <circle cx="-3" cy="0" r="3.6" fill="#141210" stroke="none" />
        <circle cx="-3" cy="-10.5" r="3.2" fill="#141210" stroke="none" />
        <circle cx="6.8" cy="3.2" r="3.2" fill="#141210" stroke="none" />
        <circle cx="-12.8" cy="3.2" r="3.2" fill="#141210" stroke="none" />
        <path d="M10 15 C18 18 22 20 25 21" />
      </g>
      <text
        x="288"
        y="261"
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="13"
        fontWeight="700"
        fill="#141210"
      >
        03
      </text>

      {/* labels at 12px for crisp reading */}
      <g
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="12"
        fontWeight="500"
        letterSpacing="1.4"
        fill="#241f19"
      >
        <text x="72" y="311" textAnchor="middle">
          CAPTURE
        </text>
        <text x="288" y="311" textAnchor="middle">
          DELIVER
        </text>
        <text x="180" y="22" textAnchor="middle" fontSize="11.5">
          CUT · EDIT
        </text>
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 04 品牌广告 —— AURA 灯（光锥、黄铜接口、拉丝底座）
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
          <stop offset="0" stopColor="#ffc06a" stopOpacity="0.45" />
          <stop offset="0.55" stopColor="#ffc06a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffc06a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-shade`} x1="0.14" y1="0.08" x2="0.88" y2="0.94">
          <stop offset="0" stopColor="#ffe5b5" />
          <stop offset="0.38" stopColor="#ffca72" />
          <stop offset="0.78" stopColor="#ea9545" />
          <stop offset="1" stopColor="#c96b29" />
        </linearGradient>
        <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8b5a24" />
          <stop offset="0.32" stopColor="#f3c778" />
          <stop offset="0.62" stopColor="#b57d33" />
          <stop offset="1" stopColor="#5f3b14" />
        </linearGradient>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a3726" />
          <stop offset="0.38" stopColor="#1f170f" />
          <stop offset="1" stopColor="#090705" />
        </linearGradient>
        <linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd28a" stopOpacity="0.32" />
          <stop offset="0.65" stopColor="#ffc470" stopOpacity="0.1" />
          <stop offset="1" stopColor="#ffc470" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffc470" stopOpacity="0.45" />
          <stop offset="1" stopColor="#e7a84e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2f23" />
          <stop offset="1" stopColor="#120d09" />
        </linearGradient>
      </defs>

      <circle cx="100" cy="104" r="96" fill={`url(#${uid}-halo)`} />
      <circle
        cx="100"
        cy="104"
        r="78"
        fill="none"
        stroke="#141210"
        strokeOpacity="0.14"
        strokeDasharray="1 6"
      />

      {/* light cone down to the table */}
      <path d="M58 136 L142 136 L186 248 Q100 264 14 248 Z" fill={`url(#${uid}-cone)`} />
      <ellipse cx="100" cy="248" rx="84" ry="15" fill={`url(#${uid}-pool)`} />

      {/* floating dust motes in light beam */}
      <g fill="#fff3d6">
        <circle cx="72" cy="168" r="1.2" opacity="0.5" />
        <circle cx="118" cy="182" r="1" opacity="0.4" />
        <circle cx="88" cy="204" r="1.3" opacity="0.45" />
        <circle cx="132" cy="214" r="0.9" opacity="0.32" />
        <circle cx="64" cy="224" r="1.1" opacity="0.36" />
      </g>

      {/* brass collar between shade and stem */}
      <rect x="88" y="150" width="24" height="9" rx="2.5" fill={`url(#${uid}-brass)`} />

      {/* glass shade */}
      <path
        d="M70 72 C72 58 85 50 100 50 C115 50 128 58 130 72 L147 128 C149 139 141 148 130 148 H70 C59 148 51 139 53 128 Z"
        fill={`url(#${uid}-shade)`}
        stroke="#141210"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <path
        d="M80 74 C83 64 92 59 102 59"
        fill="none"
        stroke="#fff8e8"
        strokeOpacity="0.78"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* glowing inner rim */}
      <ellipse cx="100" cy="145" rx="43" ry="4.5" fill="#fff0d2" opacity="0.55" />
      <path
        d="M56 136 C74 132 126 132 144 136"
        fill="none"
        stroke="#fff5e0"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />

      {/* stem with specular line */}
      <rect x="95" y="159" width="10" height="74" rx="4" fill={`url(#${uid}-stem)`} />
      <path
        d="M98 166v60"
        fill="none"
        stroke="#ffc470"
        strokeOpacity="0.32"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* machined base */}
      <path d="M52 236 H148 V244 C148 249 126 252 100 252 C74 252 52 249 52 244 Z" fill="#0d0a07" />
      <ellipse
        cx="100"
        cy="236"
        rx="48"
        ry="8.5"
        fill={`url(#${uid}-base)`}
        stroke="#ffc470"
        strokeOpacity="0.24"
        strokeWidth="0.8"
      />
      <ellipse
        cx="100"
        cy="235"
        rx="36"
        ry="5.5"
        fill="none"
        stroke="#f3c778"
        strokeOpacity="0.28"
        strokeWidth="0.8"
      />
      <circle cx="126" cy="235.5" r="1.8" fill="#ff9a4d" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 05 绘本故事 —— 月亮、灯塔、远山与小船（精修绘本感）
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
          <stop offset="0" stopColor="#382820" />
          <stop offset="0.42" stopColor="#282019" />
          <stop offset="0.75" stopColor="#191410" />
          <stop offset="1" stopColor="#120f0c" />
        </linearGradient>
        <radialGradient id={`${uid}-moon`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#f5eee0" />
          <stop offset="1" stopColor="#d6c7b0" />
        </radialGradient>
        <radialGradient id={`${uid}-moonhalo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f7f0e2" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#f7f0e2" stopOpacity="0.09" />
          <stop offset="1" stopColor="#f7f0e2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#251d18" />
          <stop offset="1" stopColor="#100d0b" />
        </linearGradient>
        <linearGradient id={`${uid}-main`} x1="0" y1="0" x2="1" y2="0.9">
          <stop offset="0" stopColor="#fcf6ea" />
          <stop offset="1" stopColor="#dccdb5" />
        </linearGradient>
        <linearGradient id={`${uid}-jib`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e5d8c0" />
          <stop offset="1" stopColor="#b9a78d" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0" stopColor="#ffd88f" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffd88f" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-arch)`}>
        <rect width="360" height="390" fill={`url(#${uid}-sky)`} />

        {/* stars & two cross sparkles */}
        <g fill="#f6efe2">
          <circle cx="52" cy="84" r="1" opacity="0.5" />
          <circle cx="94" cy="48" r="0.8" opacity="0.38" />
          <circle cx="138" cy="108" r="0.8" opacity="0.34" />
          <circle cx="184" cy="42" r="0.9" opacity="0.4" />
          <circle cx="318" cy="66" r="0.85" opacity="0.36" />
          <circle cx="58" cy="146" r="0.7" opacity="0.3" />
          <circle cx="296" cy="146" r="0.7" opacity="0.3" />
          <circle cx="116" cy="168" r="0.6" opacity="0.24" />
          <circle cx="222" cy="60" r="0.7" opacity="0.3" />
        </g>
        <g stroke="#fff6e6" strokeWidth="0.9" strokeLinecap="round" opacity="0.55">
          <path d="M78 112v10M73 117h10" />
          <path d="M304 44v8M300 48h8" />
        </g>

        {/* moon */}
        <circle cx="248" cy="100" r="66" fill={`url(#${uid}-moonhalo)`} />
        <circle
          cx="248"
          cy="100"
          r="35"
          fill="none"
          stroke="#f3ecdf"
          strokeOpacity="0.18"
          strokeDasharray="1 5"
        />
        <circle cx="248" cy="100" r="22" fill={`url(#${uid}-moon)`} />
        <g fill="#cdbda5" opacity="0.55">
          <path d="M238 92c2.4-2.2 6-1.8 7.5.8 1.2 2.2.2 4.9-2.1 6-2.4 1.1-5.3.2-6.2-2-.6-1.6-.4-3.6.8-4.8Z" />
          <circle cx="256" cy="105" r="2.8" />
          <circle cx="245" cy="110.5" r="1.6" />
          <circle cx="256" cy="92" r="1.3" opacity="0.7" />
        </g>
        <path
          d="M231 87c4.2-5 11.5-7 17.5-4.6"
          fill="none"
          stroke="#fffaf0"
          strokeOpacity="0.65"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* distant island & lighthouse with soft beam */}
        <path
          d="M254 236 C270 228 290 224 314 228 C332 231 348 236 360 238 V266 H254 Z"
          fill="#15110e"
        />
        <path d="M312 228 L310.5 200 H323.5 L322 228 Z" fill="#18130f" />
        <rect x="309.5" y="195" width="15" height="5" rx="1" fill="#18130f" />
        <path d="M309 195 L317 189 L325 195 Z" fill="#18130f" />
        <circle cx="317" cy="197.5" r="2.2" fill="#ffd88f" />
        <path d="M314 196 L226 176 L226 214 Z" fill="url(#${uid}-beam)" />

        {/* sea horizon & swells */}
        <path
          d="M0 254 C56 248 120 247 180 247 C240 247 304 248 360 254 V390 H0 Z"
          fill={`url(#${uid}-sea)`}
        />
        <path
          d="M0 254 C56 248 120 247 180 247 C240 247 304 248 360 254"
          fill="none"
          stroke="#f3ecdf"
          strokeOpacity="0.34"
          strokeWidth="1"
        />
        {/* lighthouse reflection */}
        <g stroke="#ffd88f" strokeLinecap="round">
          <line x1="310" x2="324" y1="262" y2="262" strokeOpacity="0.28" strokeWidth="1.4" />
          <line x1="312" x2="322" y1="270" y2="270" strokeOpacity="0.2" strokeWidth="1.2" />
          <line x1="314" x2="320" y1="278" y2="278" strokeOpacity="0.14" strokeWidth="1" />
        </g>

        {/* moonlight shimmering path on water */}
        <g fill="#f7f0e2">
          <rect x="232" y="260" width="34" height="2.4" rx="1.2" opacity="0.52" />
          <rect x="238" y="268" width="22" height="2.2" rx="1.1" opacity="0.44" />
          <rect x="226" y="277" width="46" height="2.2" rx="1.1" opacity="0.36" />
          <rect x="238" y="286" width="26" height="2" rx="1" opacity="0.3" />
          <rect x="230" y="296" width="38" height="1.8" rx="0.9" opacity="0.24" />
          <rect x="240" y="308" width="20" height="1.6" rx="0.8" opacity="0.18" />
        </g>

        <g fill="none" stroke="#f3ecdf" strokeLinecap="round">
          <path d="M22 278 C62 273 102 273 138 276" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M24 304 C70 299 108 300 142 302" strokeOpacity="0.12" strokeWidth="1" />
          <path d="M186 320 C232 316 286 318 338 324" strokeOpacity="0.1" strokeWidth="1" />
          <path d="M32 344 C96 338 162 339 218 344" strokeOpacity="0.08" strokeWidth="1" />
          <path d="M0 368 C116 363 244 363 360 368" strokeOpacity="0.07" strokeWidth="1" />
        </g>

        {/* sailboat */}
        <g>
          <ellipse cx="136" cy="320" rx="38" ry="5" fill="#070504" opacity="0.65" />
          {/* rigging */}
          <path
            d="M134 212 L102 292 M134 212 L166 292"
            fill="none"
            stroke="#e8dcc6"
            strokeOpacity="0.24"
            strokeWidth="0.8"
          />
          {/* mast */}
          <path d="M134 208v94" stroke="#14100c" strokeWidth="2.6" strokeLinecap="round" />
          {/* jib (left) */}
          <path d="M130 222 C117 238 108 260 104 280 L130 281 Z" fill={`url(#${uid}-jib)`} />
          {/* mainsail (right, curved leech) */}
          <path d="M138 218 C164 236 174 258 172 280 L138 281 Z" fill={`url(#${uid}-main)`} />
          <path
            d="M141 236 C153 248 160 262 160 278"
            fill="none"
            stroke="#8c795f"
            strokeOpacity="0.28"
            strokeWidth="0.9"
          />
          <path
            d="M140 256 C148 262 152 270 152 279"
            fill="none"
            stroke="#8c795f"
            strokeOpacity="0.22"
            strokeWidth="0.8"
          />
          {/* pennant & masthead lamp */}
          <path d="M134 209 C141 206 147 203 152 201 C148 207 143 211 134 214 Z" fill="#e2411f" />
          <circle cx="134" cy="206" r="7" fill="#ff7a52" opacity="0.2" />
          <circle cx="134" cy="206" r="2.1" fill="#ffcf9a" />
          {/* wooden hull */}
          <path
            d="M98 286 C118 289 148 289 172 285 L160 302 C153 307 120 307 112 302 Z"
            fill="#0d0a07"
            stroke="#f3ecdf"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <path
            d="M105 291 C122 293 148 293 165 290"
            fill="none"
            stroke="#e7a84e"
            strokeOpacity="0.75"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* warm cabin porthole */}
          <circle cx="136" cy="296" r="2.1" fill="#ffc470" />
          {/* hull reflection */}
          <path
            d="M114 314 C126 317 146 317 158 314"
            fill="none"
            stroke="#e7a84e"
            strokeOpacity="0.24"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      </g>

      <path
        d="M0 390V180a180 180 0 0 1 360 0v210"
        fill="none"
        stroke="#f3ecdf"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <path
        d="M8 384V180a172 172 0 0 1 344 0v204"
        fill="none"
        stroke="#e7a84e"
        strokeOpacity="0.14"
      />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   SC.05 / 06 数据动态 —— 7 天累计 142 km（数据严格自洽：12+16+21+15+24+22+32 = 142）
   -------------------------------------------------------------------------- */

const DAILY_KM = [12, 16, 21, 15, 24, 22, 32];

export function MotionChart() {
  const uid = useArtId("chart");
  const slot = 52;
  const barW = 32;
  const startX = 38;
  const baseY = 172;
  const scale = 3.2; // px per km (max 32 km -> 102.4px)
  const points = DAILY_KM.map((km, i) => ({
    x: startX + i * slot + barW / 2,
    y: baseY - km * scale - 6,
  }));
  const areaD = `M${points[0].x} ${baseY} L${points.map((p) => `${p.x} ${p.y.toFixed(1)}`).join(" L")} L${points[points.length - 1].x} ${baseY} Z`;
  return (
    <svg
      className="poster-motion__bars"
      viewBox="0 0 420 212"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3ecdf" stopOpacity="0.6" />
          <stop offset="1" stopColor="#f3ecdf" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${uid}-signal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd591" />
          <stop offset="1" stopColor="#e79c3c" />
        </linearGradient>
        <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc470" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffc470" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g stroke="#f3ecdf" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="3 5">
        <line x1="4" y1={baseY - 20 * scale} x2="416" y2={baseY - 20 * scale} />
        <line x1="4" y1={baseY - 10 * scale} x2="416" y2={baseY - 10 * scale} />
      </g>
      <line
        x1="4"
        y1={baseY}
        x2="416"
        y2={baseY}
        stroke="#f3ecdf"
        strokeOpacity="0.42"
        strokeWidth="1.2"
      />
      <path d={areaD} fill={`url(#${uid}-area)`} />

      {DAILY_KM.map((km, i) => {
        const h = km * scale;
        const x = startX + i * slot;
        const isPeak = i === DAILY_KM.length - 1;
        return (
          <g key={i}>
            <rect
              x={x}
              y={baseY - h}
              width={barW}
              height={h}
              rx="4"
              fill={isPeak ? `url(#${uid}-signal)` : `url(#${uid}-bar)`}
            />
            <line
              x1={x + 2}
              x2={x + barW - 2}
              y1={baseY - h + 1}
              y2={baseY - h + 1}
              stroke={isPeak ? "#fff4de" : "#f3ecdf"}
              strokeOpacity={isPeak ? 0.8 : 0.35}
              strokeWidth="1.2"
            />
            <text
              x={x + barW / 2}
              y={baseY + 22}
              textAnchor="middle"
              fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
              fontSize="13"
              fill={isPeak ? "#ffc470" : "#cfc2ae"}
            >
              D{i + 1}
            </text>
          </g>
        );
      })}

      <polyline
        points={points.map((p) => `${p.x},${p.y.toFixed(1)}`).join(" ")}
        fill="none"
        stroke="#ffc470"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.88"
      />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === points.length - 1 ? 4.5 : 3}
          fill={i === points.length - 1 ? "#ffc470" : "#15110d"}
          stroke="#ffc470"
          strokeWidth="1.6"
        />
      ))}
      <text
        x={points[6].x}
        y={points[6].y - 12}
        textAnchor="middle"
        fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
        fontSize="14"
        fontWeight="600"
        fill="#ffd591"
      >
        142
      </text>
    </svg>
  );
}

/* --------------------------------------------------------------------------
   STUDIO / Canvas board —— 画面参考与分镜静帧（与主视觉同源精修）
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
          <stop offset="0" stopColor="#f7e7cf" />
          <stop offset="0.36" stopColor="#f1c8a3" />
          <stop offset="0.6" stopColor="#df8e5f" />
          <stop offset="0.66" stopColor="#8d5339" />
          <stop offset="1" stopColor="#2a1c16" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.4" cy="0.34" r="0.78">
          <stop offset="0" stopColor="#fff6e4" />
          <stop offset="0.45" stopColor="#ffc470" />
          <stop offset="1" stopColor="#e08b3f" />
        </radialGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a4a36" />
          <stop offset="1" stopColor="#1a130e" />
        </linearGradient>
        <clipPath id={`${uid}-sunclip`}>
          <circle cx="108" cy="50" r="26" />
        </clipPath>
        {carGlowDefs(uid)}
      </defs>
      <rect width="200" height="150" fill={`url(#${uid}-sky)`} />
      <circle cx="108" cy="50" r="60" fill="#ffe3b0" opacity="0.28" />
      <circle cx="108" cy="50" r="26" fill={`url(#${uid}-sun)`} />
      <g clipPath={`url(#${uid}-sunclip)`} fill="#bf6d38">
        <rect x="76" y="58" width="64" height="1.4" opacity="0.2" />
        <rect x="76" y="63" width="64" height="2" opacity="0.24" />
        <rect x="76" y="69" width="64" height="2.6" opacity="0.28" />
      </g>
      <path
        d="M0 150V92 C18 86 32 78 50 82 C68 86 82 92 100 88 C120 84 136 78 156 82 C176 86 188 86 200 84 V150 Z"
        fill="#6b4030"
        opacity="0.85"
      />
      <path
        d="M0 150V108 C20 100 42 98 62 104 C82 110 100 104 120 106 C144 108 168 102 200 108 V150 Z"
        fill="#2a1d16"
      />
      <path d="M94 102 H110 L166 150 H36 Z" fill={`url(#${uid}-road)`} />
      <path
        d="M101 106 L98 150"
        stroke="#f8ecd8"
        strokeOpacity="0.4"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <SnowPine x={22} baseY={128} h={40} snow={0.24} />
      <SnowPine x={180} baseY={130} h={44} snow={0.24} />
      <WagonCar cx={102} baseY={126} w={34} uid={uid} />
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
          <stop offset="0.38" stopColor="#33211a" />
          <stop offset="0.72" stopColor="#6c3b22" />
          <stop offset="0.86" stopColor="#231812" />
          <stop offset="1" stopColor="#120e0b" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#f5ead6" />
          <stop offset="1" stopColor="#d9c4a4" />
        </radialGradient>
        {carGlowDefs(uid)}
      </defs>
      <rect width="200" height="150" fill={`url(#${uid}-sky)`} />
      <circle cx="140" cy="46" r="56" fill="#f3e7d2" opacity="0.12" />
      <circle cx="140" cy="46" r="20" fill={`url(#${uid}-sun)`} />
      <g fill="none" stroke="#1a130f" strokeWidth="1.2" strokeLinecap="round" opacity="0.75">
        <path d="M46 56 q4 -3.5 8 0 q4 -3.5 8 0" />
        <path d="M64 44 q3 -2.5 6 0 q3 -2.5 6 0" />
      </g>
      <path
        d="M0 150V100 C20 92 38 86 58 92 C78 98 96 90 116 94 C138 98 160 90 200 98 V150 Z"
        fill="#2a1c15"
      />
      <path
        d="M0 150V120 C24 112 48 114 70 118 C92 122 118 114 142 118 C166 122 184 118 200 120 V150 Z"
        fill="#110d0a"
      />
      <path d="M122 108 H142 L184 150 H70 Z" fill="#1b140f" />
      <path
        d="M132 112 L124 150"
        stroke="#f3e7d2"
        strokeOpacity="0.24"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <SnowPine x={34} baseY={128} h={38} snow={0.18} />
      <SnowPine x={64} baseY={118} h={26} snow={0.14} />
      <WagonCar cx={132} baseY={124} w={28} uid={uid} />
    </svg>
  );
}
