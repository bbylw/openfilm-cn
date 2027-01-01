import { useId } from "react";
import { Link } from "../lib/router";

export function BrandMark({ className = "", title }: { className?: string; title?: string }) {
  const rawId = useId();
  const maskId = `clap-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      className={className}
      viewBox="8 6 84 92"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title && <title>{title}</title>}
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="#fff" />
        <path
          d="M17 12H37Q40 12 40 15V27Q40 29 38.5 30.5L31 37V88Q31 92 27 92Q23 92 23 88V37L15.5 30.5Q14 29 14 27V15Q14 12 17 12Z"
          stroke="#000"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="none"
        />
      </mask>
      <g fill="currentColor" mask={`url(#${maskId})`}>
        <rect x="22" y="12" width="64" height="20" rx="5" />
        <rect x="25" y="44" width="47" height="19" rx="5" />
      </g>
      <path
        fill="currentColor"
        d="M17 12H37Q40 12 40 15V27Q40 29 38.5 30.5L31 37V88Q31 92 27 92Q23 92 23 88V37L15.5 30.5Q14 29 14 27V15Q14 12 17 12Z"
      />
    </svg>
  );
}

export function Brand({ compact = false, onClick }: { compact?: boolean; onClick?: () => void }) {
  return (
    <Link to="/" className="brand" aria-label="OpenFilm 首页" onClick={onClick}>
      <span className="brand__mark">
        <BrandMark />
        <i aria-hidden="true" />
      </span>
      <span className="brand__word">OpenFilm</span>
      {!compact && (
        <>
          <span className="brand__rule" aria-hidden="true" />
          <span className="brand__tag">开源的 AI 视频智能体</span>
        </>
      )}
    </Link>
  );
}
