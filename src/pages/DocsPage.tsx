import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { DOC_SECTIONS, DOCS, getDoc, getDocNeighbours, type DocEntry } from "../data/docs";
import { getRawMarkdown, renderMarkdown, type TocItem } from "../data/docsContent";
import { writeClipboard } from "../lib/clipboard";
import { useEscape } from "../lib/hooks";
import { Link, navigate, usePageMeta, useRoute } from "../lib/router";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { SearchGlyph } from "../components/Glyphs";
import { NotFound } from "./NotFound";
import "../styles/docs.css";

const SHORTCUT_LABEL =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform)
    ? "⌘ K"
    : "Ctrl K";

function plainMarkdown(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^[>#*-]+\s*/gm, "")
    .replace(/[*_~|#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SEARCH_INDEX = new Map(
  DOCS.map((doc) => {
    const raw = getRawMarkdown(doc.slug) ?? "";
    const plain = plainMarkdown(raw);
    return [
      doc.slug,
      {
        meta: [doc.title, doc.nav, doc.description, doc.slug].join(" ").toLowerCase(),
        plain,
        plainLower: plain.toLowerCase(),
      },
    ];
  }),
);

type SearchResult = {
  doc: DocEntry;
  score: number;
  snippet: string;
};

function extractSnippet(plain: string, plainLower: string, query: string) {
  const idx = plainLower.indexOf(query);
  if (idx < 0) return "";
  const radius = 20;
  const start = Math.max(0, idx - radius);
  const end = Math.min(plain.length, idx + query.length + radius);
  return `${start > 0 ? "…" : ""}${plain.slice(start, end)}${end < plain.length ? "…" : ""}`;
}

function filterDocs(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return DOCS.map((doc) => ({ doc, score: 0, snippet: "" }));
  const results: SearchResult[] = [];
  for (const doc of DOCS) {
    const entry = SEARCH_INDEX.get(doc.slug);
    if (!entry) continue;
    const navMatch = doc.nav.toLowerCase().includes(q);
    const titleMatch = doc.title.toLowerCase().includes(q) || doc.slug.toLowerCase().includes(q);
    const descMatch = doc.description.toLowerCase().includes(q);
    const bodyMatch = entry.plainLower.includes(q);
    if (!navMatch && !titleMatch && !descMatch && !bodyMatch) continue;
    const score =
      (navMatch ? 40 : 0) + (titleMatch ? 30 : 0) + (descMatch ? 15 : 0) + (bodyMatch ? 5 : 0);
    const snippet = bodyMatch
      ? extractSnippet(entry.plain, entry.plainLower, q)
      : descMatch
        ? doc.description
        : "";
    results.push({ doc, score, snippet });
  }
  return results.sort((a, b) => b.score - a.score);
}

function SearchIcon() {
  return <SearchGlyph size={16} />;
}

function DocNavList({
  results,
  activeSlug,
  showSnippets,
  onSelect,
}: {
  results: SearchResult[];
  activeSlug: string;
  showSnippets?: boolean;
  onSelect?: () => void;
}) {
  if (showSnippets) {
    return (
      <nav className="docs-nav" aria-label="搜索结果">
        <ul className="docs-nav__results">
          {results.map(({ doc, snippet }) => {
            const index = DOCS.findIndex((item) => item.slug === doc.slug);
            const active = doc.slug === activeSlug;
            return (
              <li key={doc.slug}>
                <Link
                  to={`/docs/${doc.slug}`}
                  className={`docs-nav__link docs-nav__link--result${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onSelect}
                >
                  <span className="docs-nav__num">{String(index + 1).padStart(2, "0")}</span>
                  <span className="docs-nav__label">
                    <span>{doc.nav}</span>
                    {snippet && <span className="docs-nav__snippet">{snippet}</span>}
                  </span>
                  <span className="docs-nav__read">{doc.read}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav className="docs-nav" aria-label="手册章节">
      {DOC_SECTIONS.map((section) => {
        const items = results.filter(({ doc }) => doc.section === section.id);
        if (items.length === 0) return null;
        return (
          <div key={section.id} className="docs-nav__group">
            <div className="docs-nav__group-head">
              <span>{section.label}</span>
              <em>{section.latin}</em>
            </div>
            <ul>
              {items.map(({ doc }) => {
                const index = DOCS.findIndex((item) => item.slug === doc.slug);
                const active = doc.slug === activeSlug;
                return (
                  <li key={doc.slug}>
                    <Link
                      to={`/docs/${doc.slug}`}
                      className={`docs-nav__link${active ? " is-active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={onSelect}
                    >
                      <span className="docs-nav__num">{String(index + 1).padStart(2, "0")}</span>
                      <span className="docs-nav__label">{doc.nav}</span>
                      <span className="docs-nav__read">{doc.read}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function DocsPage() {
  const route = useRoute();
  const slug = route.path === "/docs" ? "overview" : route.path.replace(/^\/docs\//, "");
  const doc = getDoc(slug);
  const raw = doc ? getRawMarkdown(doc.slug) : undefined;
  const rendered = useMemo(() => (raw ? renderMarkdown(raw) : null), [raw]);

  const [search, setSearch] = useState("");
  const [drawerSearch, setDrawerSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const articleRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const drawerToggleRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const drawerSearchRef = useRef<HTMLInputElement | null>(null);
  const closingByNavRef = useRef(false);
  const copyTimersRef = useRef<WeakMap<HTMLButtonElement, number>>(new WeakMap());

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.innerWidth >= 1040) {
          searchRef.current?.focus();
          searchRef.current?.select();
        } else {
          setDrawerOpen(true);
          window.setTimeout(() => drawerSearchRef.current?.focus(), 90);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEscape(drawerOpen, () => {
    closingByNavRef.current = false;
    setDrawerOpen(false);
  });

  const title = doc ? `${doc.title} · OpenFilm 手册` : "未找到页面 · OpenFilm";
  const description = doc?.description ?? "未找到对应章节。";
  usePageMeta(title, description, `/docs/${slug}`, { noindex: !doc || !raw || !rendered });

  useEffect(() => {
    closingByNavRef.current = true;
    setDrawerOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!drawerOpen) return;
    closingByNavRef.current = false;
    document.body.classList.add("menu-open");
    const drawer = drawerRef.current;
    const timer = window.setTimeout(() => {
      drawer?.querySelector<HTMLButtonElement>(".docs-drawer__close")?.focus();
    }, 50);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !drawer) return;
      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled])",
        ),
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
      if (!closingByNavRef.current) {
        drawerToggleRef.current?.focus({ preventScroll: true });
      }
      closingByNavRef.current = false;
    };
  }, [drawerOpen]);

  // Scrollspy for the table of contents on the right, defaulting to the first heading and honoring page bottom.
  const toc: TocItem[] = rendered?.toc ?? [];
  useEffect(() => {
    setActiveId(toc[0]?.id ?? "");
    if (!toc.length || typeof IntersectionObserver === "undefined") return;
    const headings = toc
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-16% 0px -70% 0px", threshold: [0, 1] },
    );
    headings.forEach((heading) => observer.observe(heading));

    let frame = 0;
    const checkBottom = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 120 && window.scrollY >= max - 64) {
        setActiveId(toc[toc.length - 1].id);
      } else if (window.scrollY < 48) {
        setActiveId(toc[0].id);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(checkBottom);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [toc, slug]);

  useEffect(() => {
    const root = articleRef.current;
    if (!root) return;

    const onClick = async (event: globalThis.MouseEvent) => {
      const target = event.target as HTMLElement;

      const copyButton = target.closest<HTMLButtonElement>(".doc-code__copy");
      if (copyButton) {
        const encoded = copyButton.dataset.code ?? "";
        let code = "";
        try {
          code = decodeURIComponent(encoded);
        } catch {
          code = encoded;
        }
        const prevTimer = copyTimersRef.current.get(copyButton);
        if (prevTimer) window.clearTimeout(prevTimer);
        copyButton.classList.remove("is-copied", "is-error");
        try {
          await writeClipboard(code);
          copyButton.textContent = "已复制";
          copyButton.classList.add("is-copied");
          setCopyStatus("代码已复制");
        } catch {
          copyButton.textContent = "复制失败";
          copyButton.classList.add("is-error");
          setCopyStatus("代码复制失败");
        }
        const timer = window.setTimeout(() => {
          if (copyButton.isConnected) {
            copyButton.textContent = "复制";
            copyButton.classList.remove("is-copied", "is-error");
          }
          setCopyStatus("");
          copyTimersRef.current.delete(copyButton);
        }, 1600);
        copyTimersRef.current.set(copyButton, timer);
        return;
      }

      const anchor = target.closest<HTMLAnchorElement>("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";

      if (anchor.dataset.internal === "true") {
        event.preventDefault();
        navigate(href);
        return;
      }

      if (href.startsWith("#")) {
        const id = href.slice(1);
        const heading = document.getElementById(id);
        if (heading) {
          event.preventDefault();
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          heading.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}${href}`,
          );
          setActiveId(id);
        }
      }
    };

    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [slug, rendered]);

  if (!doc || !raw || !rendered) {
    return (
      <>
        <SiteHeader />
        <NotFound />
        <SiteFooter />
      </>
    );
  }

  const { prev, next } = getDocNeighbours(doc.slug);
  const docIndex = DOCS.findIndex((item) => item.slug === doc.slug);
  const filtered = filterDocs(search);
  const drawerFiltered = filterDocs(drawerSearch);
  const section = DOC_SECTIONS.find((item) => item.id === doc.section);

  const jumpTo = (id: string, event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const heading = document.getElementById(id);
    if (!heading) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${id}`,
    );
    setActiveId(id);
  };

  const scrollTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="docs-page">
        <span className="sr-only" aria-live="polite">
          {copyStatus}
        </span>
        <div className="container docs-mobile-bar">
          <button
            ref={drawerToggleRef}
            type="button"
            className="docs-mobile-bar__toggle"
            aria-expanded={drawerOpen}
            aria-controls="docs-drawer"
            onClick={() => setDrawerOpen((value) => !value)}
          >
            <span className="docs-mobile-bar__icon" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>手册目录</span>
            <em>{doc.nav}</em>
          </button>
        </div>

        <div
          id="docs-drawer"
          ref={drawerRef}
          className={`docs-drawer${drawerOpen ? " is-open" : ""}`}
          role="dialog"
          aria-modal={drawerOpen ? "true" : undefined}
          aria-label="手册目录"
          aria-hidden={!drawerOpen}
          inert={!drawerOpen ? true : undefined}
        >
          <div className="docs-drawer__top">
            <span className="eyebrow">MANUAL / {DOCS.length} CHAPTERS</span>
            <button
              type="button"
              className="docs-drawer__close"
              aria-label="关闭手册目录"
              onClick={() => {
                closingByNavRef.current = false;
                setDrawerOpen(false);
              }}
            >
              <span />
              <span />
            </button>
          </div>
          <div className="docs-search" role="search">
            <SearchIcon />
            <label className="sr-only" htmlFor="docs-drawer-search">
              搜索手册
            </label>
            <input
              ref={drawerSearchRef}
              id="docs-drawer-search"
              type="search"
              value={drawerSearch}
              onChange={(event) => setDrawerSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && drawerSearch) {
                  event.stopPropagation();
                  setDrawerSearch("");
                } else if (event.key === "Enter" && drawerFiltered.length > 0) {
                  event.preventDefault();
                  closingByNavRef.current = true;
                  setDrawerOpen(false);
                  navigate(`/docs/${drawerFiltered[0].doc.slug}`);
                }
              }}
              placeholder="搜索章节与正文"
              autoComplete="off"
              spellCheck={false}
            />
            {drawerSearch ? (
              <button
                type="button"
                className="docs-search__clear"
                onClick={() => {
                  setDrawerSearch("");
                  drawerSearchRef.current?.focus();
                }}
              >
                清除
              </button>
            ) : null}
          </div>
          {drawerSearch && (
            <p className="docs-sidebar__result" aria-live="polite">
              找到 {drawerFiltered.length} 篇相关手册
            </p>
          )}
          {drawerFiltered.length > 0 ? (
            <DocNavList
              results={drawerFiltered}
              activeSlug={doc.slug}
              showSnippets={Boolean(drawerSearch.trim())}
              onSelect={() => {
                closingByNavRef.current = true;
                setDrawerOpen(false);
              }}
            />
          ) : (
            <div className="docs-sidebar__empty">
              <p>没有匹配的章节。</p>
              <button type="button" className="text-link" onClick={() => setDrawerSearch("")}>
                清除搜索
              </button>
            </div>
          )}
        </div>
        {drawerOpen ? (
          <button
            type="button"
            className="docs-drawer__backdrop"
            aria-label="关闭手册目录"
            tabIndex={-1}
            onClick={() => {
              closingByNavRef.current = false;
              setDrawerOpen(false);
            }}
          />
        ) : null}

        <div className="container docs-layout">
          <aside className="docs-sidebar" aria-label="手册目录">
            <div className="docs-sidebar__head">
              <span className="eyebrow eyebrow--bare">OPENFILM MANUAL</span>
              <p className="docs-sidebar__title">剪辑手册</p>
              <p className="docs-sidebar__note">
                从第一部片到第一间编辑室，
                <br />共 {DOCS.length} 篇。
              </p>
            </div>
            <div className="docs-search" role="search">
              <SearchIcon />
              <label className="sr-only" htmlFor="docs-search-input">
                搜索手册
              </label>
              <input
                ref={searchRef}
                id="docs-search-input"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && search) {
                    event.stopPropagation();
                    setSearch("");
                  } else if (event.key === "Enter" && filtered.length > 0) {
                    event.preventDefault();
                    navigate(`/docs/${filtered[0].doc.slug}`);
                  }
                }}
                placeholder="搜索章节与正文…"
                autoComplete="off"
                spellCheck={false}
              />
              {search ? (
                <button
                  type="button"
                  className="docs-search__clear"
                  onClick={() => {
                    setSearch("");
                    searchRef.current?.focus();
                  }}
                  aria-label="清除搜索"
                >
                  清除
                </button>
              ) : (
                <kbd className="docs-search__kbd" aria-hidden="true">
                  {SHORTCUT_LABEL}
                </kbd>
              )}
            </div>
            {search && (
              <p className="docs-sidebar__result" aria-live="polite">
                找到 {filtered.length} 篇相关手册
              </p>
            )}
            {filtered.length > 0 ? (
              <DocNavList
                results={filtered}
                activeSlug={doc.slug}
                showSnippets={Boolean(search.trim())}
              />
            ) : (
              <div className="docs-sidebar__empty">
                <p>没有匹配的章节。</p>
                <p className="docs-sidebar__empty-hint">
                  试试「时间线」「字幕」「render」或「overrides」。
                </p>
                <button type="button" className="text-link" onClick={() => setSearch("")}>
                  清除搜索
                </button>
              </div>
            )}
            <div className="docs-sidebar__foot">
              <Link to="/#studio" className="text-link">
                回到剪辑台
              </Link>
              <span className="mono-note">MIT · {DOCS.length} CHAPTERS</span>
            </div>
          </aside>

          <div className="docs-main">
            <article className="doc-article" aria-labelledby="doc-title">
              <header className="doc-header">
                <div className="doc-header__meta">
                  <span className="doc-header__index">{String(docIndex + 1).padStart(2, "0")}</span>
                  <span className="doc-header__rule" aria-hidden="true" />
                  <span className="doc-header__eyebrow">
                    {section?.label} · {section?.latin}
                  </span>
                  <span className="doc-header__read">{doc.read}</span>
                </div>
                <h1 id="doc-title" className="doc-header__title">
                  {doc.title}
                </h1>
                <p className="doc-header__desc">{doc.description}</p>
              </header>

              {doc.slug === "overview" ? (
                <div className="docs-map" aria-label="手册章节总览">
                  {DOC_SECTIONS.map((item) => (
                    <div key={item.id} className="docs-map__col">
                      <div className="docs-map__head">
                        <span>{item.label}</span>
                        <em>{item.latin}</em>
                      </div>
                      <ul>
                        {DOCS.filter((entry) => entry.section === item.id).map((entry) => (
                          <li key={entry.slug}>
                            <Link to={`/docs/${entry.slug}`}>
                              <strong>{entry.title}</strong>
                              <span>{entry.description}</span>
                              <em>{entry.read}</em>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}

              <div
                ref={articleRef}
                className="doc-body"
                dangerouslySetInnerHTML={{ __html: rendered.html }}
              />
            </article>

            <nav className="doc-pager" aria-label="章节切换">
              {prev ? (
                <Link to={`/docs/${prev.slug}`} className="doc-pager__link doc-pager__link--prev">
                  <span className="mono-note">上一篇 · {String(docIndex).padStart(2, "0")}</span>
                  <strong>{prev.title}</strong>
                </Link>
              ) : (
                <Link to="/" className="doc-pager__link doc-pager__link--prev">
                  <span className="mono-note">回到首页</span>
                  <strong>OpenFilm — 把一句话，剪成一部片。</strong>
                </Link>
              )}
              {next ? (
                <Link to={`/docs/${next.slug}`} className="doc-pager__link doc-pager__link--next">
                  <span className="mono-note">
                    下一篇 · {String(docIndex + 2).padStart(2, "0")}
                  </span>
                  <strong>{next.title}</strong>
                </Link>
              ) : (
                <Link to="/#start" className="doc-pager__link doc-pager__link--next">
                  <span className="mono-note">读完手册</span>
                  <strong>回到开拍，做出第一部片</strong>
                </Link>
              )}
            </nav>
          </div>

          <aside className="docs-toc" aria-label="本页目录">
            <div className="docs-toc__sticky">
              <span className="eyebrow eyebrow--bare">ON THIS PAGE</span>
              <p className="docs-toc__title">本页内容</p>
              <ol>
                {toc.map((item) => (
                  <li key={item.id} className={`docs-toc__item docs-toc__item--h${item.level}`}>
                    <a
                      href={`#${item.id}`}
                      className={activeId === item.id ? "is-active" : ""}
                      aria-current={activeId === item.id ? "location" : undefined}
                      onClick={(event) => jumpTo(item.id, event)}
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="docs-toc__foot">
                <span>本篇约 {doc.read}</span>
                <button type="button" className="docs-toc__top" onClick={scrollTop}>
                  回到顶部
                </button>
              </div>
              <div className="docs-toc__links">
                <a href="https://github.com/openfilm/openfilm" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
