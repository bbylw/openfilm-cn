import { useId } from "react";
import { Link } from "../lib/router";

/**
 * OpenFilm 旗标 F：干净的单一路径，上横臂 22、下横臂 20、竖杆 14，
 * 转角半径 6/7 与画幅对齐。余烬红 REC 点由外层元素单独定位，
 * 这样水印等单色场景可以只使用字形本身。
 */
const BRAND_PATH =
  "M24 12H78a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H32v12h26a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H32v18a7 7 0 0 1-14 0V18a6 6 0 0 1 6-6Z";

export function BrandMark({ className = "", title }: { className?: string; title?: string }) {
  const rawId = useId();
  const titleId = `brand-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      className={className}
      viewBox="12 6 80 88"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
    >
      {title && <title id={titleId}>{title}</title>}
      <path fill="currentColor" d={BRAND_PATH} />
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
