export const FILM_DURATION = 12;
export const FILM_FPS = 24;

export type SceneIndex = 0 | 1 | 2 | 3;
export type LayerId = "title" | "subtitle" | "split" | "end";
export type TitleColor = "ink" | "signal" | "cream";

export type GradeState = {
  warm: number; // 0..60
  contrast: number; // 80..140
  saturation: number; // 0..160
};

export const DEFAULT_GRADE: GradeState = { warm: 0, contrast: 100, saturation: 100 };

export const SCENES: Array<{
  index: SceneIndex;
  id: string;
  num: string;
  label: string;
  en: string;
  start: number;
  end: number;
}> = [
  { index: 0, id: "open", num: "01", label: "开拍", en: "OPEN", start: 0, end: 3.2 },
  { index: 1, id: "dawn", num: "02", label: "日出", en: "DAWN", start: 3.2, end: 6.4 },
  { index: 2, id: "split", num: "03", label: "三分屏", en: "TRIPTYCH", start: 6.4, end: 9.4 },
  { index: 3, id: "end", num: "04", label: "片尾", en: "END CARD", start: 9.4, end: 12 },
];

export const LAYER_TIME: Record<LayerId, number> = {
  title: 0.9,
  subtitle: 4.4,
  split: 7.5,
  end: 10.4,
};

export function sceneAt(t: number): SceneIndex {
  if (t < 3.2) return 0;
  if (t < 6.4) return 1;
  if (t < 9.4) return 2;
  return 3;
}

export function formatTimecode(t: number) {
  const safe = Math.max(0, Math.min(FILM_DURATION - 0.001, t));
  const seconds = Math.floor(safe);
  const frames = Math.floor((safe - seconds) * FILM_FPS);
  return `00:${String(seconds).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export function gradeToCss(grade: GradeState) {
  const warm = (grade.warm / 60) * 0.42;
  return `sepia(${warm.toFixed(3)}) saturate(${(grade.saturation / 100).toFixed(3)}) contrast(${(grade.contrast / 100).toFixed(3)})`;
}

export function splitTitleLines(title: string) {
  const clean = title.trim() || "把一句话，剪成一部片。";
  const comma = clean.indexOf("，");
  if (comma > 0 && comma < clean.length - 1) {
    return [clean.slice(0, comma + 1), clean.slice(comma + 1)];
  }
  if (clean.length > 9) {
    const mid = Math.ceil(clean.length / 2);
    return [clean.slice(0, mid), clean.slice(mid)];
  }
  return [clean];
}

export const GRADE_PRESETS: Array<{ id: string; label: string; grade: GradeState }> = [
  { id: "original", label: "原片", grade: { warm: 0, contrast: 100, saturation: 100 } },
  { id: "dusk", label: "黄昏", grade: { warm: 34, contrast: 108, saturation: 118 } },
  { id: "mono", label: "黑白", grade: { warm: 0, contrast: 112, saturation: 0 } },
  { id: "punch", label: "高反差", grade: { warm: 10, contrast: 132, saturation: 86 } },
];

export const TITLE_COLORS: Array<{ id: TitleColor; label: string; swatch: string }> = [
  { id: "ink", label: "墨黑", swatch: "#141210" },
  { id: "signal", label: "朱红", swatch: "#DD3E1B" },
  { id: "cream", label: "骨白", swatch: "#F3ECDF" },
];
