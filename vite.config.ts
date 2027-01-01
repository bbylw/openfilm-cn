import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite-plus";
import { DOCS } from "./src/data/docs";

const SITE_ORIGIN = "https://openfilm.ndjp.net";

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function applyPageMeta(
  html: string,
  meta: { title: string; description: string; canonical: string; robots: string },
): string {
  const title = escapeAttr(meta.title);
  const description = escapeAttr(meta.description);
  const canonical = escapeAttr(meta.canonical);
  const robots = escapeAttr(meta.robots);
  return html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta name="description" content="${description}" />`,
    )
    .replace(
      /<meta\s+name="robots"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta name="robots" content="${robots}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
      () => `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta property="og:description" content="${description}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      () => `<meta name="twitter:description" content="${description}" />`,
    );
}

/** GitHub Pages serves 404.html for unknown paths; emit per-route SPA HTML with static SEO meta. */
function spaFallback(): Plugin {
  let outDir = "dist";
  return {
    name: "openfilm-spa-fallback",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexFile = resolve(outDir, "index.html");
      const html = readFileSync(indexFile, "utf8");

      writeFileSync(
        resolve(outDir, "404.html"),
        applyPageMeta(html, {
          title: "未找到页面 · OpenFilm",
          description: "这个地址不在时间线上。",
          canonical: `${SITE_ORIGIN}/404`,
          robots: "noindex, nofollow",
        }),
      );

      const overview = DOCS.find((doc) => doc.slug === "overview") ?? DOCS[0];
      mkdirSync(resolve(outDir, "docs"), { recursive: true });
      if (overview) {
        writeFileSync(
          resolve(outDir, "docs", "index.html"),
          applyPageMeta(html, {
            title: `${overview.title} · OpenFilm 手册`,
            description: overview.description,
            canonical: `${SITE_ORIGIN}/docs/${overview.slug}/`,
            robots: "index, follow, max-image-preview:large",
          }),
        );
      }

      for (const doc of DOCS) {
        const routeDir = resolve(outDir, "docs", doc.slug);
        mkdirSync(routeDir, { recursive: true });
        writeFileSync(
          resolve(routeDir, "index.html"),
          applyPageMeta(html, {
            title: `${doc.title} · OpenFilm 手册`,
            description: doc.description,
            canonical: `${SITE_ORIGIN}/docs/${doc.slug}/`,
            robots: "index, follow, max-image-preview:large",
          }),
        );
      }
    },
  };
}

/** Preload the two display faces that paint the first screen (hero title + latin italic). */
function fontPreload(): Plugin {
  let base = "/";
  const critical = [
    /openfilm-serif-sc-900-[\w-]+\.woff2$/,
    /instrument-serif-latin-400-italic-[\w-]+\.woff2$/,
  ];
  return {
    name: "openfilm-font-preload",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      base = config.base.endsWith("/") ? config.base : `${config.base}/`;
    },
    writeBundle(options, bundle) {
      const outDir = options.dir ?? resolve("dist");
      const indexFile = resolve(outDir, "index.html");
      const html = readFileSync(indexFile, "utf8");
      const fonts = Object.keys(bundle).filter((fileName) =>
        critical.some((pattern) => pattern.test(fileName)),
      );
      if (fonts.length === 0) return;
      const links = fonts
        .map(
          (fileName) =>
            `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${fileName}" />`,
        )
        .join("\n    ");
      writeFileSync(indexFile, html.replace("</head>", `    ${links}\n  </head>`));
    },
  };
}

export default defineConfig({
  base: process.env.PAGES_BASE || "/",
  plugins: [react(), fontPreload(), spaFallback()],
  build: {
    target: "es2022",
    cssMinify: "lightningcss",
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("node_modules/sugar-high")) return "vendor-highlight";
          if (id.includes("node_modules/marked")) return "vendor-markdown";
        },
      },
    },
  },
  lint: {
    ignorePatterns: ["node_modules/**", "dist/**", "public/**", "scripts/**"],
  },
  fmt: {
    ignorePatterns: [
      "README.md",
      "docs/**",
      "plugins/**",
      "THIRD_PARTY_NOTICES.md",
      "CONTRIBUTING.md",
      "SECURITY.md",
      "LICENSE",
      "node_modules/**",
      "dist/**",
      "public/**",
      "scripts/**",
      "src/content/**",
      "src/data/plugins.json",
    ],
  },
});
