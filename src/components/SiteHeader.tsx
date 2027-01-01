import { useEffect, useRef, useState } from "react";
import { Brand, BrandMark } from "./Brand";
import { Link, useRoute } from "../lib/router";
import {
  useActiveSection,
  useDocumentScrollProgress,
  useEscape,
  useMediaQuery,
  useScrolled,
} from "../lib/hooks";
import { prefetchDocs } from "../lib/prefetch";

const NAV = [
  { id: "editors", label: "四间剪辑室", to: "/#editors" },
  { id: "studio", label: "剪辑台", to: "/#studio" },
  { id: "format", label: "开放格式", to: "/#format" },
  { id: "ecosystem", label: "生态目录", to: "/#ecosystem" },
];
const SECTION_IDS = ["editors", "studio", "workflow", "format", "poster", "ecosystem", "start"];
const DOCS_ID = "docs";

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .8a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-1.94c-3.12.68-3.78-1.33-3.78-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.29-5.12-1.25-5.12-5.55 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.42.1-2.97 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.6 1.55.22 2.69.1 2.97.72.79 1.16 1.79 1.16 3.02 0 4.31-2.63 5.26-5.14 5.54.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z"
      />
    </svg>
  );
}

export function SiteHeader() {
  const route = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const isDocs = route.path.startsWith("/docs");
  const isLanding = route.path === "/" || route.path === "/index.html";
  const isDesktop = useMediaQuery("(min-width: 1081px)");
  const scrolled = useScrolled(18);
  const activeSection = useActiveSection(SECTION_IDS, isLanding);
  useDocumentScrollProgress();
  useEscape(menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    setMenuOpen(false);
  }, [route.path, route.hash]);

  useEffect(() => {
    if (isDesktop && menuOpen) setMenuOpen(false);
  }, [isDesktop, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add("menu-open");
    const timer = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLButtonElement>(".site-drawer__close")?.focus();
    }, 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((node) => node.offsetParent !== null);
      if (!focusable.length) return;
      const current = focusable.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && current <= 0) {
        event.preventDefault();
        focusable[focusable.length - 1]?.focus();
      } else if (!event.shiftKey && current === focusable.length - 1) {
        event.preventDefault();
        focusable[0]?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("menu-open");
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      toggleRef.current?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="site-header__progress" aria-hidden="true" />
        <div className="container site-header__inner">
          <Brand />
          <nav className="site-nav" aria-label="主导航">
            {NAV.map((item) => {
              const active = isLanding && activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className={`site-nav__link${active ? " is-active" : ""}`}
                  aria-current={active ? "location" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/docs/overview"
              className={`site-nav__link${isDocs ? " is-active" : ""}`}
              aria-current={isDocs ? "page" : undefined}
              onPointerEnter={prefetchDocs}
              onFocus={prefetchDocs}
            >
              手册
            </Link>
          </nav>
          <div className="site-header__end">
            <a
              className="site-header__stars"
              href="https://github.com/openfilm/openfilm"
              target="_blank"
              rel="noreferrer"
              aria-label="在 GitHub 查看 OpenFilm，约 1.29 万星标"
            >
              <StarIcon />
              <span>12.9k</span>
            </a>
            <Link
              to="/docs/quickstart"
              className="site-header__cta"
              onPointerEnter={prefetchDocs}
              onFocus={prefetchDocs}
            >
              <i aria-hidden="true" />
              开始制作
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="site-header__menu"
              aria-label="打开导航菜单"
              aria-expanded={menuOpen}
              aria-controls="site-drawer"
              onClick={() => setMenuOpen(true)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="site-drawer"
          ref={drawerRef}
          className="site-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="站点导航"
        >
          <div className="site-drawer__head">
            <Brand compact onClick={() => setMenuOpen(false)} />
            <button
              type="button"
              className="site-drawer__close"
              aria-label="关闭导航菜单"
              onClick={() => setMenuOpen(false)}
            >
              <span />
              <span />
            </button>
          </div>
          <nav className="site-drawer__nav" aria-label="移动端导航">
            {NAV.map((item, index) => (
              <Link
                key={item.id}
                to={item.to}
                className="site-drawer__link"
                onClick={() => setMenuOpen(false)}
              >
                <span className="site-drawer__num">0{index + 1}</span>
                <span className="site-drawer__label">{item.label}</span>
                <span className="site-drawer__en">{item.id}</span>
              </Link>
            ))}
            <Link
              to="/docs/overview"
              className="site-drawer__link"
              onPointerEnter={prefetchDocs}
              onFocus={prefetchDocs}
              onClick={() => setMenuOpen(false)}
            >
              <span className="site-drawer__num">05</span>
              <span className="site-drawer__label">手册</span>
              <span className="site-drawer__en">{DOCS_ID}</span>
            </Link>
          </nav>
          <div className="site-drawer__foot">
            <Link
              to="/docs/quickstart"
              className="btn btn--gold site-drawer__cta"
              onPointerEnter={prefetchDocs}
              onFocus={prefetchDocs}
              onClick={() => setMenuOpen(false)}
            >
              开始制作
              <span aria-hidden="true">+</span>
            </Link>
            <div className="site-drawer__meta">
              <a href="https://github.com/openfilm/openfilm" target="_blank" rel="noreferrer">
                GitHub · 12.9k
              </a>
              <span>MIT 许可</span>
              <span>本地优先</span>
            </div>
            <BrandMark className="site-drawer__watermark" />
          </div>
        </div>
      )}
    </>
  );
}
