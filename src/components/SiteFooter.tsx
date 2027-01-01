import { BrandMark } from "./Brand";
import { Link } from "../lib/router";

const COLUMNS = [
  {
    title: "探索",
    links: [
      { label: "剪辑台", to: "/#studio" },
      { label: "四间编辑室", to: "/#editors" },
      { label: "开放格式", to: "/#format" },
      { label: "能拍什么", to: "/#poster" },
      { label: "生态目录", to: "/#ecosystem" },
    ],
  },
  {
    title: "手册",
    links: [
      { label: "概览", to: "/docs/overview" },
      { label: "快速开始", to: "/docs/quickstart" },
      { label: "Studio 编辑器", to: "/docs/studio" },
      { label: "影片格式", to: "/docs/film-format" },
      { label: "命令行", to: "/docs/cli" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__intro">
            <div className="site-footer__brand">
              <span className="site-footer__mark">
                <BrandMark />
                <i aria-hidden="true" />
              </span>
              <span>OpenFilm</span>
            </div>
            <p>
              开源的 AI 视频智能体。
              <br />
              智能体做片子，你在旁边看着，再亲手修改。
            </p>
            <span className="site-footer__license">MIT LICENSE · LOCAL FIRST</span>
          </div>
          <div className="site-footer__cols">
            {COLUMNS.map((column) => (
              <div key={column.title} className="site-footer__col">
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="site-footer__col">
              <h3>官方</h3>
              <ul>
                <li>
                  <a href="https://github.com/openfilm/openfilm" target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://openfilm.dev/" target="_blank" rel="noreferrer">
                    openfilm.dev
                  </a>
                </li>
                <li>
                  <a href="https://discord.gg/dgk4MtNWFZ" target="_blank" rel="noreferrer">
                    Discord 社区
                  </a>
                </li>
                <li>
                  <a href="https://space.bilibili.com/1229893183" target="_blank" rel="noreferrer">
                    哔哩哔哩
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer__word" aria-hidden="true">
          OpenFilm<span>.</span>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 OpenFilm 贡献者 · MIT 许可证</span>
          <span className="site-footer__build">OPEN STANDARD / HTML / CSS / FRAME(t)</span>
          <Link to="/#top" className="site-footer__top-link">
            回到开头
          </Link>
        </div>
      </div>
    </footer>
  );
}
