/**
 * 全站线性图标。统一 16/20 网格、圆头描边与视觉重心，
 * 避免字体字形在不同系统上出现粗细与位置漂移。
 */

export function PlayPauseGlyph({ playing }: { playing: boolean }) {
  return playing ? (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="3.6" y="2.6" width="3.1" height="10.8" rx="1.1" />
      <rect x="9.3" y="2.6" width="3.1" height="10.8" rx="1.1" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M4.8 2.6 13 8l-8.2 5.4Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx="8.8" cy="8.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="m12.85 12.85 3.95 3.95"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type LayerKind = "title" | "subtitle" | "split" | "end";

export function LayerGlyph({ kind }: { kind: LayerKind }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {kind === "title" && (
        <path
          d="M3.4 3.8h9.2M8 3.8v8.4M5.9 12.4h4.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {kind === "subtitle" && (
        <path
          d="M3.3 4.3h9.4M3.3 7.5h7.2M3.3 10.7h5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      )}
      {kind === "split" && (
        <>
          <rect
            x="2.5"
            y="3"
            width="11"
            height="10"
            rx="1.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path d="M6.2 3v10M9.8 3v10" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
      {kind === "end" && (
        <>
          <rect
            x="2.5"
            y="3"
            width="11"
            height="10"
            rx="1.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <rect x="6.1" y="6.6" width="3.8" height="2.8" rx="0.7" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function EyeGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M1.7 8s2.3-4 6.3-4 6.3 4 6.3 4-2.3 4-6.3 4S1.7 8 1.7 8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle
        className="eye-pupil"
        cx="8"
        cy="8"
        r="1.85"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function ProjectGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect
        x="2.3"
        y="2.8"
        width="11.4"
        height="10.4"
        rx="1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M6 2.8v10.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M3.7 5.2h.7M3.7 8h.7M3.7 10.8h.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}
