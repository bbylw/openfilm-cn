import type { ReactNode } from "react";

/**
 * 全站矢量图标系统。
 * 统一 24×24 坐标网格、1.65px 圆头描边与光学重心；
 * 实心与线稿分开定义，保证 14–22px 尺寸下依然锐利、不发虚。
 */

type IconProps = {
  size?: number;
  className?: string;
};

function LineIcon({
  size = 20,
  className,
  children,
  strokeWidth = 1.65,
}: IconProps & { children: ReactNode; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function PlayPauseGlyph({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      {playing ? (
        <>
          <rect x="5.8" y="4.2" width="4.4" height="15.6" rx="1.3" />
          <rect x="13.8" y="4.2" width="4.4" height="15.6" rx="1.3" />
        </>
      ) : (
        <path d="M6.6 4.6c0-1 1.1-1.6 1.95-1.05l10.3 6.55c.8.5.8 1.7 0 2.2l-10.3 6.55c-.85.55-1.95-.05-1.95-1.05V4.6Z" />
      )}
    </svg>
  );
}

export function SearchGlyph({ size = 18, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.2 4.2" />
    </LineIcon>
  );
}

export type LayerKind = "title" | "subtitle" | "split" | "end";

export function LayerGlyph({ kind }: { kind: LayerKind }) {
  return (
    <LineIcon size={18} strokeWidth={1.6}>
      {kind === "title" && <path d="M5 6.5h14M12 6.5V18M8.5 18h7" />}
      {kind === "subtitle" && (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.4" />
          <path d="M7.5 14.5h6M7.5 11h9M16.5 14.5h.5" />
        </>
      )}
      {kind === "split" && (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.4" />
          <path d="M10.7 4.5v15M13.3 4.5v15" />
        </>
      )}
      {kind === "end" && (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.4" />
          <rect
            x="8.2"
            y="9.6"
            width="7.6"
            height="4.8"
            rx="1.1"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}
    </LineIcon>
  );
}

export function EyeGlyph() {
  return (
    <LineIcon size={17} strokeWidth={1.55}>
      <path d="M2.4 12s3.5-6.2 9.6-6.2 9.6 6.2 9.6 6.2-3.5 6.2-9.6 6.2S2.4 12 2.4 12Z" />
      <circle className="eye-pupil" cx="12" cy="12" r="2.5" fill="none" />
    </LineIcon>
  );
}

export function ProjectGlyph() {
  return (
    <LineIcon size={20} strokeWidth={1.6}>
      <rect x="3.5" y="4" width="17" height="16" rx="2.2" />
      <path d="M8.4 4v16M5.6 7.6h.9M5.6 11h.9M5.6 14.4h.9" />
    </LineIcon>
  );
}

/* ---------------- 片场与编辑器图标 ---------------- */

export function CutGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <circle cx="6.4" cy="7" r="2.7" />
      <circle cx="6.4" cy="17" r="2.7" />
      <path d="m8.8 8.5 11.6 7M8.8 15.5 20.4 8.5" />
    </LineIcon>
  );
}

export function ReelGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <circle cx="11" cy="12" r="7.5" />
      <circle cx="11" cy="12" r="1.6" />
      <circle cx="11" cy="7.4" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="10.4" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="13.7" cy="15.4" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="8.3" cy="15.4" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="6.6" cy="10.4" r="1.35" fill="currentColor" stroke="none" />
      <path d="M16.5 17.5c2.2.6 3.4 1.2 4.5 1.8" />
    </LineIcon>
  );
}

export function CanvasGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <rect x="3.5" y="4" width="6.5" height="5.2" rx="1.3" />
      <rect x="14" y="6.5" width="6.5" height="5.2" rx="1.3" />
      <rect x="6.5" y="15.2" width="6.5" height="5" rx="1.3" />
      <path d="M10 6.6c2.4 0 2 2.5 4 2.5M17.2 11.7c0 4.4-4.2 2.3-4.2 5.4M7.6 9.2c0 4.5 2.4 3.2 2.4 6" />
    </LineIcon>
  );
}

export function ColorGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <circle cx="12" cy="12" r="8.3" />
      <path d="M12 3.7 18.6 15.6M20.3 12 5.4 12M12 20.3 5.4 8.4" />
      <circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none" />
    </LineIcon>
  );
}

/* ---------------- 社区与生态图标 ---------------- */

export function PluginGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M9.6 4.2a2.3 2.3 0 0 1 4.6 0V6h3.1c1 0 1.7.7 1.7 1.7v3.1h1.8a2.3 2.3 0 0 1 0 4.6H19v3.2c0 1-.8 1.7-1.7 1.7h-3.1v1.8a2.3 2.3 0 0 1-4.6 0v-1.8H6.4c-1 0-1.7-.8-1.7-1.7V15H2.9a2.3 2.3 0 0 1 0-4.6h1.8V7.7c0-1 .7-1.7 1.7-1.7h3.2V4.2Z" />
    </LineIcon>
  );
}

export function SkillGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M12 3.2 14.3 9l5.9 2.3-5.9 2.3L12 19.4l-2.3-5.8-5.9-2.3L9.7 9 12 3.2Z" />
      <path d="M19.2 3.4v3.2M17.6 5h3.2M4.8 18v2.6M3.5 19.3h2.6" />
    </LineIcon>
  );
}

export function AssetGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="2.4" />
      <circle cx="8.4" cy="9" r="1.7" />
      <path d="m4.5 17.6 4.6-4.4 3.4 3.1 3.4-3.4 4.3 4.3" />
    </LineIcon>
  );
}

export function ExampleGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.2" />
      <path d="M12 5v14M6.2 5v2M9 5v2M6.2 17v2M9 17v2M15 5v2M17.8 5v2M15 17v2M17.8 17v2" />
    </LineIcon>
  );
}

export function SoundGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M4 10v4M8 6.5v11M12 4v16M16 8v8M20 10v4" />
    </LineIcon>
  );
}

export function ToolGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M4 7.5h16M4 16.5h16" />
      <rect
        x="7"
        y="4.8"
        width="3.6"
        height="5.4"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <rect
        x="14"
        y="13.8"
        width="3.6"
        height="5.4"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </LineIcon>
  );
}

export function PlugGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M9.5 3.5v3.8M14.5 3.5v3.8M7.5 7.3h9v3.2a4.5 4.5 0 0 1-9 0V7.3Z" />
      <path d="M12 15v2.5c0 1.6 1.2 2.5 2.8 2.5H20" />
    </LineIcon>
  );
}

export function TerminalGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <rect x="3" y="4.5" width="18" height="15" rx="2.4" />
      <path d="m7 9.5 3 2.7-3 2.7M12.5 15h4.5" />
    </LineIcon>
  );
}

export function MonitorGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <rect x="3" y="4" width="18" height="12.5" rx="2.2" />
      <path d="M8.5 20h7M12 16.5V20" />
      <path d="m10.2 8.2 4.2 2.05-4.2 2.05V8.2Z" fill="currentColor" stroke="none" />
    </LineIcon>
  );
}

export function DocGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M13.5 3.5H6.8c-.9 0-1.6.7-1.6 1.6v13.8c0 .9.7 1.6 1.6 1.6h10.4c.9 0 1.6-.7 1.6-1.6V9.1l-5.3-5.6Z" />
      <path d="M13.2 3.8V9h5.2M8.4 13h7.2M8.4 16.5h4.8" />
    </LineIcon>
  );
}

export function FolderGlyph({ size = 20, className }: IconProps) {
  return (
    <LineIcon size={size} className={className}>
      <path d="M3.2 6.6c0-1 .8-1.8 1.8-1.8h4.5l2 2.2h7.5c1 0 1.8.8 1.8 1.8v8.8c0 1-.8 1.8-1.8 1.8H5c-1 0-1.8-.8-1.8-1.8V6.6Z" />
    </LineIcon>
  );
}

export function ArrowUpGlyph({ size = 16, className }: IconProps) {
  return (
    <LineIcon size={size} className={className} strokeWidth={1.75}>
      <path d="M12 19V5.5M6.5 11 12 5.5 17.5 11" />
    </LineIcon>
  );
}
