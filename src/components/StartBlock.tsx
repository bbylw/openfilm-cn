import { useState } from "react";
import { CopyButton } from "./Copy";
import { highlightCode } from "../lib/highlight";
import { prefetchDocs } from "../lib/prefetch";
import { Link } from "../lib/router";
import { MonitorGlyph, PlugGlyph, PluginGlyph, TerminalGlyph } from "./Glyphs";

type RouteId = "agent" | "desktop" | "mcp" | "plugin";

const ROUTES = [
  { id: "agent", zh: "编程智能体", en: "AGENT", file: "~/my-film", Icon: TerminalGlyph },
  { id: "desktop", zh: "桌面版", en: "DESKTOP", file: "OpenFilm.app", Icon: MonitorGlyph },
  { id: "mcp", zh: "MCP 应用", en: "MCP", file: "mcp.json", Icon: PlugGlyph },
  { id: "plugin", zh: "编辑器插件", en: "PLUGIN", file: "plugins", Icon: PluginGlyph },
] satisfies Array<{
  id: RouteId;
  zh: string;
  en: string;
  file: string;
  Icon: typeof TerminalGlyph;
}>;

const AGENT_COPY = `npx skills add openfilm/openfilm

# 然后对智能体说：
# 给我的 CLI 做一个 20 秒的发布视频，加上音乐。

npx openfilm open
npx openfilm film render --4k --fps 60`;

const MCP_CODE = `{
  "mcpServers": {
    "openfilm": {
      "command": "npx",
      "args": ["-y", "openfilm@latest", "mcp"]
    }
  }
}`;

const PLUGIN_CODE = `# Codex
codex plugin marketplace add openfilm/openfilm
codex plugin add openfilm@openfilm

# Claude Code
/plugin marketplace add openfilm/openfilm
/plugin install openfilm`;

export function StartBlock() {
  const [route, setRoute] = useState<RouteId>("agent");
  const current = ROUTES.find((item) => item.id === route) ?? ROUTES[0];

  return (
    <div className="start">
      <div className="start__intro">
        <p className="eyebrow eyebrow--light">
          <span>07</span> 开拍 <em>Start rolling</em>
        </p>
        <h2 className="start__title">
          下一部片，
          <br />
          从这里<span className="start__title-em">开拍。</span>
        </h2>
        <p className="start__lead">
          选一条你顺手的路。无论用哪一条，成片、素材和每一处修改都落在你自己的硬盘上。
        </p>
        <ul className="start__points">
          <li>
            <span>01</span>
            <p>不需要账户。制作、编辑和渲染都在本地完成。</p>
          </li>
          <li>
            <span>02</span>
            <p>配音、音乐、图片和视频，连接你已经在用的服务即可。</p>
          </li>
          <li>
            <span>03</span>
            <p>输出最高 4K、60fps，也能把时间线带去专业剪辑软件。</p>
          </li>
        </ul>
        <div className="start__links">
          <Link
            to="/docs/quickstart"
            className="btn btn--paper"
            onPointerEnter={prefetchDocs}
            onFocus={prefetchDocs}
          >
            阅读快速开始
          </Link>
          <a
            href="https://github.com/openfilm/openfilm"
            target="_blank"
            rel="noreferrer"
            className="start__gh"
          >
            GitHub · 12.9k
          </a>
        </div>
      </div>

      <div className="start__terminal">
        <div className="start__routes" role="tablist" aria-label="安装方式">
          {ROUTES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`start-tab-${item.id}`}
              aria-selected={route === item.id}
              aria-controls={`start-panel-${item.id}`}
              tabIndex={route === item.id ? 0 : -1}
              className={`start__route${route === item.id ? " is-active" : ""}`}
              onClick={() => setRoute(item.id)}
              onKeyDown={(event) => {
                const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
                if (!keys.includes(event.key)) return;
                event.preventDefault();
                const index = ROUTES.findIndex((r) => r.id === route);
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? ROUTES.length - 1
                      : event.key === "ArrowRight"
                        ? (index + 1) % ROUTES.length
                        : (index - 1 + ROUTES.length) % ROUTES.length;
                setRoute(ROUTES[next].id);
                const parent = event.currentTarget.parentElement;
                parent?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
              }}
            >
              <span className="start__route-icon" aria-hidden="true">
                <item.Icon size={17} />
              </span>
              <span className="start__route-label">
                <span>{item.zh}</span>
                <em>{item.en}</em>
              </span>
            </button>
          ))}
        </div>

        <div className="start__window">
          <div className="start__window-bar">
            <div className="start__window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <span className="start__window-file">{current.file}</span>
            {route === "agent" && (
              <CopyButton
                text={AGENT_COPY}
                label="复制命令"
                className="start__copy"
                ariaLabel="复制全部命令"
              />
            )}
            {route === "mcp" && (
              <CopyButton
                text={MCP_CODE}
                label="复制配置"
                className="start__copy"
                ariaLabel="复制 MCP 配置"
              />
            )}
            {route === "plugin" && (
              <CopyButton
                text={PLUGIN_CODE}
                label="复制命令"
                className="start__copy"
                ariaLabel="复制插件安装命令"
              />
            )}
          </div>

          {ROUTES.map((item) => (
            <div
              key={item.id}
              id={`start-panel-${item.id}`}
              role="tabpanel"
              aria-labelledby={`start-tab-${item.id}`}
              hidden={route !== item.id}
              className="start__panel"
            >
              {item.id === "agent" && (
                <>
                  <div className="start__code" aria-label="编程智能体安装步骤">
                    <div className="start__line">
                      <span className="start__prompt">$</span>
                      <code>npx skills add openfilm/openfilm</code>
                    </div>
                    <div className="start__line start__line--gap">
                      <span className="start__comment"># 然后对智能体说：</span>
                    </div>
                    <div className="start__line start__line--quote">
                      <span className="start__quote">&gt;</span>
                      <code>给我的 CLI 做一个 20 秒的发布视频，加上音乐。</code>
                    </div>
                    <div className="start__line start__line--gap" />
                    <div className="start__line">
                      <span className="start__prompt">$</span>
                      <code>npx openfilm open</code>
                      <span className="start__comment"># 在 Studio 里看片、改片</span>
                    </div>
                    <div className="start__line">
                      <span className="start__prompt">$</span>
                      <code>npx openfilm film render --4k --fps 60</code>
                    </div>
                    <div className="start__cursor" aria-hidden="true" />
                  </div>
                  <p className="start__note">
                    需要 Node 22.2+ 与 ffmpeg。不支持 Skill 的智能体，只要说「用 npx openfilm
                    做一个视频」也会照做。
                  </p>
                </>
              )}

              {item.id === "desktop" && (
                <div className="start__desktop">
                  <span className="start__desktop-label">DESKTOP · macOS / WINDOWS / LINUX</span>
                  <h3>下载即用，已经装好一切。</h3>
                  <p>
                    内置智能体，也能直接接上 Claude Code 或 Codex。装好桌面版后，在「设置 ·
                    MCP」里复制一句话发给智能体，它就在你开着的 OpenFilm 里干活。
                  </p>
                  <div className="start__downloads">
                    <a
                      href="https://openfilm.dev/download/desktop/mac/x64/OpenFilm-x64.dmg"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>macOS</span>
                      <em>.dmg</em>
                    </a>
                    <a
                      href="https://openfilm.dev/download/desktop/win/x64/OpenFilm-Setup-x64.exe"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Windows</span>
                      <em>.exe</em>
                    </a>
                    <a
                      href="https://openfilm.dev/download/desktop/linux/x64/OpenFilm-x64.deb"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Linux</span>
                      <em>.deb</em>
                    </a>
                  </div>
                  <p className="start__note">
                    下载由 openfilm.dev
                    提供。桌面版可离线制作与渲染；调用在线生成服务时，按各服务自己的价格计费。
                  </p>
                </div>
              )}

              {item.id === "mcp" && (
                <>
                  <pre className="start__pre" tabIndex={0} aria-label="MCP 配置示例">
                    <code dangerouslySetInnerHTML={{ __html: highlightCode(MCP_CODE, "json") }} />
                  </pre>
                  <p className="start__note">
                    给只能用 MCP 的应用，比如 Claude 桌面版。加进它的 MCP
                    设置后，它就能打开项目、读技能、写片子、看画面并导出。
                  </p>
                </>
              )}

              {item.id === "plugin" && (
                <>
                  <pre className="start__pre" tabIndex={0} aria-label="编辑器插件安装命令">
                    <code
                      dangerouslySetInnerHTML={{ __html: highlightCode(PLUGIN_CODE, "shell") }}
                    />
                  </pre>
                  <p className="start__note">
                    作为 agent plugin 安装：Codex 用两条命令，Claude Code
                    用两条斜杠命令。装好后直接让智能体做片就行。
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
