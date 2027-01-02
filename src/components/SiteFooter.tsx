import { BrandMark } from "./Brand";
import { ArrowUpGlyph } from "./Glyphs";
import { Link } from "../lib/router";
import { prefetchDocs } from "../lib/prefetch";

const COLUMNS = [
  {
    title: "今夜片单",
    links: [
      { label: "四间剪辑室", to: "/#editors" },
      { label: "剪辑台", to: "/#studio" },
      { label: "指着说", to: "/#workflow" },
      { label: "开放格式", to: "/#format" },
      { label: "片单", to: "/#poster" },
      { label: "生态目录", to: "/#ecosystem" },
    ],
  },
  {
    title: "放映手册",
    links: [
      { label: "概览", to: "/docs/overview" },
      { label: "快速开始", to: "/docs/quickstart" },
      { label: "Studio 编辑器", to: "/docs/studio" },
      { label: "影片格式", to: "/docs/film-format" },
      { label: "命令行", to: "/docs/cli" },
    ],
  },
  {
    title: "片场之外",
    links: [
      { label: "GitHub", href: "https://github.com/openfilm/openfilm" },
      { label: "openfilm.dev", href: "https://openfilm.dev/" },
      { label: "Discord 社区", href: "https://discord.gg/dgk4MtNWFZ" },
      { label: "哔哩哔哩", href: "https://space.bilibili.com/1229893183" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="credits">
      <div className="credits__strip" aria-hidden="true" />
      <div className="container">
        <div className="credits__end">
          <span className="credits__end-label">THE END</span>
          <p className="credits__end-line">片尾字幕，也是下一部片的片头。</p>
        </div>

        <div className="credits__grid">
          <div className="credits__intro">
            <div className="credits__brand">
              <span className="credits__mark">
                <BrandMark withRec />
              </span>
              <span>OpenFilm</span>
            </div>
            <p>
              开源的 AI 视频智能体。
              <br />
              智能体做片子，你在旁边看着，再亲手修改。
            </p>
            <span className="credits__license">MIT LICENSE · LOCAL FIRST</span>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title} className="credits__col">
              <p className="credits__col-title">{column.title}</p>
              <ul>
                {column.links.map((link) =>
                  "to" in link ? (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onPointerEnter={link.to.startsWith("/docs") ? prefetchDocs : undefined}
                        onFocus={link.to.startsWith("/docs") ? prefetchDocs : undefined}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <a href={link.href} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="credits__word" aria-hidden="true" />

        <div className="credits__bottom">
          <span className="credits__copy">
            © {new Date().getFullYear()} OpenFilm 贡献者 · MIT 许可证
          </span>
          <span className="credits__build">A FILM BY YOUR CODING AGENT · 24 FPS</span>
          <Link to="/#top" className="credits__top-link">
            <span>回到开头</span>
            <ArrowUpGlyph size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
