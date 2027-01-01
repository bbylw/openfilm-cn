import { useId } from "react";
import { Link } from "../lib/router";

/**
 * OpenFilm 旗标 F：干净的单一路径，上横臂与下横臂圆角与画幅对齐。
 * withRec 开启时把余烬红 REC 指示灯直接绘制进矢量坐标系（与上横臂中线 y=23 精确对齐），
 * 保证在导航、页脚、抽屉水印等任何尺寸下圆点与字形的间距完全一致。
 */
const BRAND_PATH =
  "M24 12H78a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H32v12h26a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H32v18a7 7 0 0 1-14 0V18a6 6 0 0 1 6-6Z";

export function BrandMark({
  className = "",
  title,
  withRec = false,
}: {
  className?: string;
  title?: string;
  withRec?: boolean;
}) {
  const rawId = useId();
  const uid = `brand-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const titleId = `${uid}-title`;
  return (
    <svg
      className={className}
      viewBox={withRec ? "12 6 90 88" : "12 6 80 88"}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
    >
      {title && <title id={titleId}>{title}</title>}
      {withRec && (
        <defs>
          <radialGradient id={`${uid}-rec`} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#ff9c78" />
            <stop offset="0.55" stopColor="#ff5b33" />
            <stop offset="1" stopColor="#d63717" />
          </radialGradient>
        </defs>
      )}
      <path fill="currentColor" d={BRAND_PATH} />
      {withRec && (
        <g>
          <circle cx="93" cy="23" r="10.5" fill="#ff5b33" opacity="0.16" />
          <circle
            cx="93"
            cy="23"
            r="7.4"
            fill={`url(#${uid}-rec)`}
            stroke="#070605"
            strokeWidth="1.8"
          />
        </g>
      )}
    </svg>
  );
}

export function Brand({ compact = false, onClick }: { compact?: boolean; onClick?: () => void }) {
  return (
    <Link to="/" className="brand" aria-label="OpenFilm 首页" onClick={onClick}>
      <span className="brand__mark">
        <BrandMark withRec />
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
