import { useEffect, useMemo, useState } from "react";
import plugins from "../data/plugins.json";
import {
  AssetGlyph,
  ColorGlyph,
  CutGlyph,
  PlugGlyph,
  ReelGlyph,
  SearchGlyph,
  SoundGlyph,
  ToolGlyph,
} from "./Glyphs";

type Plugin = {
  id: string;
  name: string;
  summary: string;
  category: string;
  service: boolean;
  workbench: string | null;
  hasMcp: boolean;
};

const ALL: Plugin[] = plugins as Plugin[];

export const ECOSYSTEM_STATS = {
  total: ALL.length,
  mcp: ALL.filter((item) => item.hasMcp).length,
  service: ALL.filter((item) => item.service).length,
  categories: new Set(ALL.map((item) => item.category)).size,
};

const CATEGORY_LABELS: Record<string, string> = {
  all: "全部",
  edit: "剪辑",
  material: "素材",
  picture: "画面",
  sound: "声音",
  tool: "工具",
  connector: "连接器",
};

const CATEGORY_ORDER = ["all", "edit", "material", "picture", "sound", "tool", "connector"];
const CATEGORY_ICONS: Record<string, typeof CutGlyph> = {
  all: ReelGlyph,
  edit: CutGlyph,
  material: AssetGlyph,
  picture: ColorGlyph,
  sound: SoundGlyph,
  tool: ToolGlyph,
  connector: PlugGlyph,
};

const PAGE_SIZE = 9;

export function EcosystemDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const map = new Map<string, number>([["all", ALL.length]]);
    for (const item of ALL) map.set(item.category, (map.get(item.category) ?? 0) + 1);
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return `${item.name} ${item.id} ${item.summary}`.toLowerCase().includes(q);
    });
  }, [category, query]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [query, category]);

  const visible = filtered.slice(0, limit);
  const remaining = filtered.length - visible.length;
  const hasMore = remaining > 0;
  const canCollapse = limit > PAGE_SIZE && filtered.length > PAGE_SIZE;

  return (
    <div className="eco" id="eco-directory">
      <div className="eco__toolbar">
        <label className="eco__search">
          <SearchGlyph />
          <span className="sr-only">搜索插件、连接器与工作台</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                setQuery("");
              }
            }}
            placeholder={`搜索 ${ECOSYSTEM_STATS.total} 个条目：Canva、配音、字幕、剪映…`}
            autoComplete="off"
          />
          {query && (
            <button type="button" className="eco__clear" onClick={() => setQuery("")}>
              清空
            </button>
          )}
        </label>
        <span className="eco__count" aria-live="polite">
          {filtered.length} 个条目
        </span>
      </div>

      <div className="eco__cats" role="group" aria-label="按类别筛选">
        {CATEGORY_ORDER.map((id) => {
          const active = category === id;
          const Icon = CATEGORY_ICONS[id] ?? ToolGlyph;
          return (
            <button
              key={id}
              type="button"
              className={`eco__cat${active ? " is-active" : ""}`}
              aria-pressed={active}
              onClick={() => setCategory(id)}
            >
              <span className="eco__cat-icon" aria-hidden="true">
                <Icon size={14} />
              </span>
              <span>{CATEGORY_LABELS[id]}</span>
              <em>{counts.get(id) ?? 0}</em>
            </button>
          );
        })}
      </div>

      {visible.length > 0 ? (
        <div className="eco__grid">
          {visible.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] ?? ToolGlyph;
            return (
              <a
                key={item.id}
                className="eco-card"
                href={`https://github.com/openfilm/openfilm/tree/main/plugins/${item.id}`}
                target="_blank"
                rel="noreferrer"
              >
                <div className="eco-card__top">
                  <span className="eco-card__cat-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <span className="eco-card__name">{item.name}</span>
                  <span className="eco-card__cat">{CATEGORY_LABELS[item.category] ?? "工具"}</span>
                </div>
                <p className="eco-card__summary">{item.summary || "OpenFilm 生态中的一项扩展。"}</p>
                <div className="eco-card__foot">
                  <span className="eco-card__tags">
                    {item.workbench && <i className="is-workbench">工作台</i>}
                    {item.service && <i>服务密钥</i>}
                    {!item.service && item.hasMcp && <i>MCP</i>}
                  </span>
                  <span className="eco-card__id">/{item.id}</span>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="eco__empty">
          <strong>没有找到匹配的条目。</strong>
          <p>换一个关键词试试，例如 Canva、配音、字幕、剪映或网盘。</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            查看全部条目
          </button>
        </div>
      )}

      <div className="eco__foot">
        <span>
          显示 {visible.length} / {filtered.length} 个条目 · 数据整理自 OpenFilm 官方插件目录
        </span>
        {(hasMore || canCollapse) && (
          <div className="eco__foot-actions">
            {canCollapse && (
              <button type="button" className="eco__collapse" onClick={() => setLimit(PAGE_SIZE)}>
                收起
              </button>
            )}
            {hasMore && (
              <button
                type="button"
                className="eco__more"
                onClick={() => setLimit((prev) => prev + PAGE_SIZE)}
              >
                再展开 {Math.min(PAGE_SIZE, remaining)} 个（余 {remaining} 个）
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
