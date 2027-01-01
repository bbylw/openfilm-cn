#!/usr/bin/env node
/**
 * 生成站点与手册使用的中文子集字体。
 *
 * 默认读取 scripts/font-glyphs.json 中每个字重实际用到的字符集（由各页面与关键交互态
 * 的真实渲染结果采集，并并入界面源码字符作为兜底），只保留 kern / liga 两个排印特性，
 * 体积约为整库子集的三分之一。修改文案后可用 `pnpm fonts -- --full` 以全量字符集重建。
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = join(root, "src/assets/fonts");
mkdirSync(outDir, { recursive: true });

const extensions = new Set([".tsx", ".ts", ".html", ".css", ".md", ".json", ".svg"]);
const chars = new Set();

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path);
    else if (extensions.has(entry.slice(entry.lastIndexOf(".")))) {
      for (const char of readFileSync(path, "utf8")) chars.add(char);
    }
  }
}

walk(join(root, "src"));
for (const char of readFileSync(join(root, "index.html"), "utf8")) chars.add(char);
for (const extra of ["README.md", "public/og.svg"]) {
  const path = join(root, extra);
  if (existsSync(path)) {
    for (const char of readFileSync(path, "utf8")) chars.add(char);
  }
}

for (let code = 0x20; code <= 0x7e; code += 1) chars.add(String.fromCodePoint(code));
const SYMBOLS = "·—…–“”‘’「」『』《》〈〉【】、，。；：！？（）≥≤×÷±°•§©®";
for (const char of SYMBOLS) chars.add(char);

const fullCharset = [...chars].join("");
const forceFull = process.argv.includes("--full");
const manifestPath = join(root, "scripts/font-glyphs.json");
const manifest =
  !forceFull && existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : null;

const faces = [
  { family: "sans", weight: 400, file: "NotoSansCJK-Regular.ttc" },
  { family: "sans", weight: 500, file: "NotoSansCJK-Medium.ttc" },
  { family: "sans", weight: 700, file: "NotoSansCJK-Bold.ttc" },
  { family: "serif", weight: 600, file: "NotoSerifCJK-SemiBold.ttc" },
  { family: "serif", weight: 900, file: "NotoSerifCJK-Black.ttc" },
];

const FALLBACK_FONTS = {
  sans: {
    400: "NotoSansCJK-Regular.ttc",
    500: "NotoSansCJK-Regular.ttc",
    700: "NotoSansCJK-Bold.ttc",
  },
  serif: {
    600: "NotoSerifCJK-Bold.ttc",
    900: "NotoSerifCJK-Bold.ttc",
  },
};

const charsetFile = "/tmp/openfilm-charset.txt";
const latinLayer =
  String.fromCharCode(...Array.from({ length: 0x7f - 0x20 }, (_, i) => 0x20 + i)) + SYMBOLS;
let total = 0;

for (const face of faces) {
  const key = `${face.family}-${face.weight}`;
  const scoped = manifest?.[key];
  const text = scoped ? [...new Set([...latinLayer, ...scoped])].join("") : fullCharset;
  writeFileSync(charsetFile, text);

  const preferred = `/usr/share/fonts/opentype/noto/${face.file}`;
  const fallback = `/usr/share/fonts/opentype/noto/${FALLBACK_FONTS[face.family][face.weight]}`;
  const source = existsSync(preferred) ? preferred : fallback;
  if (!existsSync(source)) {
    throw new Error(`找不到 Noto CJK 源字体：${preferred} 或 ${fallback}`);
  }
  const target = join(outDir, `openfilm-${face.family}-sc-${face.weight}.woff2`);
  execFileSync("python3", [
    "-m",
    "fontTools.subset",
    source,
    "--font-number=2",
    `--text-file=${charsetFile}`,
    "--flavor=woff2",
    "--layout-features=kern,liga",
    "--no-hinting",
    "--desubroutinize",
    `--output-file=${target}`,
  ]);
  const kb = statSync(target).size / 1024;
  total += kb;
  console.log(
    `openfilm-${face.family}-sc-${face.weight}.woff2`,
    `${Math.round(kb)} KB`,
    scoped ? `(${scoped.length} scoped chars)` : `(${chars.size} full chars)`,
  );
}

console.log(`total: ${Math.round(total)} KB · mode: ${manifest ? "scoped" : "full"}`);
