import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite-plus";

/** GitHub Pages serves 404.html for unknown paths; copy the SPA shell to every static docs route. */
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
      copyFileSync(indexFile, resolve(outDir, "404.html"));
      const html = readFileSync(indexFile, "utf8");
      mkdirSync(resolve(outDir, "docs"), { recursive: true });
      writeFileSync(resolve(outDir, "docs", "index.html"), html);
      const docsDir = resolve(process.cwd(), "src/content/docs");
      for (const file of readdirSync(docsDir)) {
        if (!file.endsWith(".md")) continue;
        const routeDir = resolve(outDir, "docs", file.slice(0, -3));
        mkdirSync(routeDir, { recursive: true });
        writeFileSync(resolve(routeDir, "index.html"), html);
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
