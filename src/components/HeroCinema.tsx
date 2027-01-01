import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useDocumentHidden, useInView, usePrefersReducedMotion } from "../lib/hooks";
import { PlayPauseGlyph } from "./Glyphs";

const TOTAL = 24;
const FPS = 24;
const STATIC_T = 7.2;

const CHAPTERS = [
  {
    id: "leader",
    code: "REEL 01",
    zh: "片头",
    en: "Leader",
    start: 0,
    end: 3.2,
    subtitle: "",
  },
  {
    id: "line",
    code: "SHOT 01",
    zh: "一句话",
    en: "One line",
    start: 3.2,
    end: 8.6,
    subtitle: "你只说了一句话。",
  },
  {
    id: "three",
    code: "SHOT 02",
    zh: "三个镜头",
    en: "Three shots",
    start: 8.6,
    end: 13.8,
    subtitle: "它把它剪成三个镜头，配上声音与节拍。",
  },
  {
    id: "point",
    code: "SHOT 03",
    zh: "指着说",
    en: "Point & say",
    start: 13.8,
    end: 19.2,
    subtitle: "不满意？指着画面，说一句。",
  },
  {
    id: "roll",
    code: "END",
    zh: "现在开拍",
    en: "Roll",
    start: 19.2,
    end: 24,
    subtitle: "",
  },
] as const;

function chapterAt(t: number) {
  for (let i = CHAPTERS.length - 1; i >= 0; i -= 1) {
    if (t >= CHAPTERS[i].start) return i;
  }
  return 0;
}

function formatTimecode(t: number) {
  const safe = Math.max(0, t);
  const seconds = Math.floor(safe);
  const frames = Math.min(FPS - 1, Math.floor((safe - seconds) * FPS));
  return `00:${String(seconds).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

function noise(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Ctx = CanvasRenderingContext2D;

function fill(ctx: Ctx, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

function drawSpeckles(ctx: Ctx, w: number, h: number, frame: number, count: number, alpha: number) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = noise(i * 3.1 + frame * 0.37) * w;
    const y = noise(i * 7.7 + frame * 0.21) * h;
    const size = 0.6 + noise(i + frame) * 1.4;
    ctx.fillStyle = `rgba(246, 236, 218, ${alpha * (0.4 + noise(i * 2.3) * 0.6)})`;
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
}

function pine(
  ctx: Ctx,
  x: number,
  baseY: number,
  height: number,
  width: number,
  showSnow: boolean,
) {
  ctx.save();
  ctx.fillStyle = "#090706";
  const tiers = 3;
  for (let i = 0; i < tiers; i += 1) {
    const tierH = height * 0.46;
    const top = baseY - height + i * height * 0.27;
    const half = width * (0.32 + i * 0.24);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + half, top + tierH);
    ctx.lineTo(x - half, top + tierH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - width * 0.03, baseY - height * 0.12, width * 0.06, height * 0.14);
  if (showSnow) {
    ctx.strokeStyle = "rgba(238, 224, 200, 0.26)";
    ctx.lineWidth = Math.max(0.8, width * 0.035);
    for (let i = 0; i < tiers; i += 1) {
      const tierH = height * 0.46;
      const top = baseY - height + i * height * 0.27;
      const half = width * (0.32 + i * 0.24);
      ctx.beginPath();
      ctx.moveTo(x, top + height * 0.02);
      ctx.lineTo(x + half * 0.82, top + tierH * 0.86);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLeader(ctx: Ctx, w: number, h: number, tIn: number, frame: number) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.72);
  glow.addColorStop(0, "#221a11");
  glow.addColorStop(0.55, "#100c08");
  glow.addColorStop(1, "#050403");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const lim = h * 0.42;
  ctx.strokeStyle = "rgba(244, 234, 216, 0.16)";
  ctx.lineWidth = Math.max(1, h * 0.0028);
  for (const ratio of [1, 0.72, 0.42]) {
    ctx.beginPath();
    ctx.arc(cx, cy, lim * ratio, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(244, 234, 216, 0.11)";
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();

  const angle = ((-90 + ((tIn * 132) % 360)) * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, lim, angle - 0.34, angle);
  ctx.closePath();
  ctx.fillStyle = "rgba(233, 168, 78, 0.12)";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angle) * lim, cy + Math.sin(angle) * lim);
  ctx.strokeStyle = "rgba(255, 197, 112, 0.62)";
  ctx.lineWidth = Math.max(1.2, h * 0.004);
  ctx.stroke();

  const flicker = 0.015 + 0.03 * Math.abs(Math.sin(frame * 0.9) * Math.cos(frame * 0.37));
  ctx.fillStyle = `rgba(255, 228, 184, ${flicker})`;
  ctx.fillRect(0, 0, w, h);
  drawSpeckles(ctx, w, h, frame, 90, 0.16);
}

function drawRoad(ctx: Ctx, w: number, h: number, t: number, frame: number) {
  const horizon = h * 0.585;
  const cx = w * 0.5;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#0a0806");
  sky.addColorStop(0.32, "#24150c");
  sky.addColorStop(0.62, "#7a3d19");
  sky.addColorStop(0.84, "#d17d37");
  sky.addColorStop(1, "#f0ab5a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon + 1);

  const sunX = w * 0.635;
  const sunY = horizon * 0.9;
  const sunR = h * 0.145;
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 4.6);
  glow.addColorStop(0, "rgba(255, 214, 150, 0.6)");
  glow.addColorStop(0.28, "rgba(240, 150, 70, 0.28)");
  glow.addColorStop(1, "rgba(240, 150, 70, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizon + 1);
  const disc = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
  disc.addColorStop(0, "#ffe3b6");
  disc.addColorStop(1, "#ef8a3c");
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fillStyle = disc;
  ctx.fill();

  // Far ridges
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  const ridgeStep = w / 9;
  for (let i = 0; i <= 9; i += 1) {
    const x = i * ridgeStep;
    const y = horizon - h * (0.035 + noise(i * 4.7) * 0.075) * Math.sin((i / 9) * Math.PI);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, horizon);
  ctx.closePath();
  ctx.fillStyle = "#1c120b";
  ctx.fill();

  // Snow valley
  const snow = ctx.createLinearGradient(0, horizon, 0, h);
  snow.addColorStop(0, "#8d7960");
  snow.addColorStop(0.28, "#57493a");
  snow.addColorStop(0.7, "#221b14");
  snow.addColorStop(1, "#0c0a08");
  ctx.fillStyle = snow;
  ctx.fillRect(0, horizon, w, h - horizon);

  // Left & right snowy slopes
  const leftSlope = ctx.createLinearGradient(0, horizon, w * 0.4, h);
  leftSlope.addColorStop(0, "rgba(202, 180, 146, 0.38)");
  leftSlope.addColorStop(1, "rgba(202, 180, 146, 0)");
  ctx.fillStyle = leftSlope;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(cx - w * 0.04, horizon);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-w, 0);
  ctx.fillStyle = leftSlope;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(w * 0.5 - w * 0.04, horizon);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Road
  const road = ctx.createLinearGradient(0, horizon, 0, h);
  road.addColorStop(0, "#2b2219");
  road.addColorStop(0.35, "#17120e");
  road.addColorStop(1, "#080706");
  ctx.fillStyle = road;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.022, horizon);
  ctx.lineTo(cx + w * 0.022, horizon);
  ctx.lineTo(cx + w * 0.34, h);
  ctx.lineTo(cx - w * 0.34, h);
  ctx.closePath();
  ctx.fill();

  // Road edge sheen
  ctx.strokeStyle = "rgba(241, 200, 138, 0.22)";
  ctx.lineWidth = Math.max(1, h * 0.002);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.022, horizon);
  ctx.lineTo(cx - w * 0.34, h);
  ctx.moveTo(cx + w * 0.022, horizon);
  ctx.lineTo(cx + w * 0.34, h);
  ctx.stroke();

  // Center line dashes
  for (let i = 0; i < 6; i += 1) {
    const p0 = Math.pow(i / 6, 2.2);
    const p1 = Math.pow((i + 0.42) / 6, 2.2);
    const y0 = horizon + (h - horizon) * p0;
    const y1 = horizon + (h - horizon) * p1;
    const half0 = 1 + p0 * w * 0.007;
    const half1 = 1 + p1 * w * 0.007;
    ctx.fillStyle = "rgba(236, 199, 140, 0.34)";
    ctx.beginPath();
    ctx.moveTo(cx - half0, y0);
    ctx.lineTo(cx + half0, y0);
    ctx.lineTo(cx + half1, y1);
    ctx.lineTo(cx - half1, y1);
    ctx.closePath();
    ctx.fill();
  }

  // Pines along both sides
  for (let side = 0; side < 2; side += 1) {
    for (let i = 0; i < 8; i += 1) {
      const depth = i / 7;
      const x = side === 0 ? w * (0.01 + depth * 0.4) : w * (0.99 - depth * 0.4);
      const baseY = horizon + (h - horizon) * (0.08 + depth * 0.98);
      const height = h * (0.1 + depth * 0.42) * (0.82 + noise(i + side * 9) * 0.3);
      const width = height * 0.44;
      if (Math.abs(x - cx) < w * 0.09) continue;
      pine(ctx, x, baseY, height, width, depth > 0.35);
    }
  }

  // Distant car on the road
  const carX = cx + w * 0.006 + Math.sin(t * 0.5) * w * 0.002;
  const carY = horizon + (h - horizon) * 0.115;
  const carW = w * 0.04;
  const carH = h * 0.052;
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.beginPath();
  ctx.ellipse(carX, carY + carH * 0.52, carW * 0.58, carH * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0d0b0a";
  ctx.beginPath();
  ctx.roundRect(carX - carW * 0.5, carY - carH * 0.32, carW, carH * 0.72, carH * 0.16);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(carX - carW * 0.36, carY - carH * 0.56, carW * 0.72, carH * 0.3, carH * 0.1);
  ctx.fill();
  const tail = ctx.createRadialGradient(carX, carY, 0, carX, carY, carW * 0.7);
  tail.addColorStop(0, "rgba(238, 67, 34, 0.55)");
  tail.addColorStop(1, "rgba(238, 67, 34, 0)");
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.arc(carX, carY, carW * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff5a32";
  ctx.fillRect(carX - carW * 0.4, carY - carH * 0.02, carW * 0.16, carH * 0.12);
  ctx.fillRect(carX + carW * 0.24, carY - carH * 0.02, carW * 0.16, carH * 0.12);

  // Horizontal lens flare
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const flare = ctx.createLinearGradient(sunX - w * 0.36, 0, sunX + w * 0.36, 0);
  flare.addColorStop(0, "rgba(255, 190, 110, 0)");
  flare.addColorStop(0.5, "rgba(255, 200, 128, 0.22)");
  flare.addColorStop(1, "rgba(255, 190, 110, 0)");
  ctx.fillStyle = flare;
  ctx.fillRect(sunX - w * 0.36, sunY - h * 0.006, w * 0.72, h * 0.012);
  ctx.restore();

  // Drifting snow
  for (let i = 0; i < 54; i += 1) {
    const speed = 0.025 + noise(i * 3.3) * 0.05;
    const y = ((noise(i * 5.1) + t * speed) % 1) * h;
    const x = (noise(i * 9.3) * w + Math.sin(t * 0.7 + i) * w * 0.012 + w) % w;
    const r = 0.8 + noise(i * 1.7) * 1.8;
    ctx.fillStyle = `rgba(246, 236, 218, ${0.18 + noise(i * 4.2) * 0.4})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSpeckles(ctx, w, h, frame, 70, 0.22);
}

function drawPanel(
  ctx: Ctx,
  index: number,
  x: number,
  y: number,
  pw: number,
  ph: number,
  t: number,
  frame: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, pw, ph);
  ctx.clip();
  ctx.translate(x, y);

  if (index === 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, ph);
    sky.addColorStop(0, "#0b0806");
    sky.addColorStop(0.38, "#3d2112");
    sky.addColorStop(0.64, "#b9692f");
    sky.addColorStop(0.8, "#e9a458");
    sky.addColorStop(1, "#1a110b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, pw, ph);
    const sx = pw * 0.56;
    const sy = ph * 0.68;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, ph * 0.5);
    g.addColorStop(0, "rgba(255, 215, 150, 0.55)");
    g.addColorStop(1, "rgba(255, 200, 120, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, pw, ph);
    ctx.beginPath();
    ctx.arc(sx, sy, ph * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd79c";
    ctx.fill();
    ctx.fillStyle = "#120c08";
    ctx.beginPath();
    ctx.moveTo(0, ph * 0.72);
    ctx.lineTo(pw * 0.26, ph * 0.6);
    ctx.lineTo(pw * 0.48, ph * 0.7);
    ctx.lineTo(pw * 0.74, ph * 0.61);
    ctx.lineTo(pw, ph * 0.7);
    ctx.lineTo(pw, ph);
    ctx.lineTo(0, ph);
    ctx.closePath();
    ctx.fill();
    const snow = ctx.createLinearGradient(0, ph * 0.72, 0, ph);
    snow.addColorStop(0, "#8f7a60");
    snow.addColorStop(1, "#17110c");
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(0, ph * 0.78);
    ctx.quadraticCurveTo(pw * 0.5, ph * 0.71, pw, ph * 0.8);
    ctx.lineTo(pw, ph);
    ctx.lineTo(0, ph);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(14, 10, 8, 0.85)";
    ctx.lineWidth = ph * 0.016;
    ctx.beginPath();
    ctx.moveTo(pw * 0.38, ph * 0.79);
    ctx.quadraticCurveTo(pw * 0.55, ph * 0.9, pw * 0.52, ph);
    ctx.stroke();
    pine(ctx, pw * 0.16, ph * 0.86, ph * 0.3, ph * 0.12, true);
    pine(ctx, pw * 0.85, ph * 0.83, ph * 0.24, ph * 0.1, true);
  } else if (index === 1) {
    const snowBg = ctx.createLinearGradient(0, 0, 0, ph);
    snowBg.addColorStop(0, "#1a1510");
    snowBg.addColorStop(0.45, "#4d4032");
    snowBg.addColorStop(1, "#120f0c");
    ctx.fillStyle = snowBg;
    ctx.fillRect(0, 0, pw, ph);
    ctx.save();
    ctx.globalAlpha = 0.5;
    const rows = [
      { base: 0.42, count: 5, h: 0.24 },
      { base: 0.64, count: 4, h: 0.34 },
      { base: 0.92, count: 3, h: 0.48 },
    ];
    for (let r = 0; r < rows.length; r += 1) {
      const row = rows[r];
      for (let i = 0; i < row.count; i += 1) {
        const x = pw * ((i + 0.5 + (r % 2) * 0.28) / row.count);
        pine(ctx, x, ph * row.base, ph * row.h, ph * row.h * 0.42, true);
      }
    }
    ctx.restore();
    // A road cutting through the forest
    ctx.fillStyle = "rgba(12, 10, 8, 0.72)";
    ctx.beginPath();
    ctx.moveTo(pw * 0.46, 0);
    ctx.lineTo(pw * 0.52, 0);
    ctx.lineTo(pw * 0.7, ph);
    ctx.lineTo(pw * 0.38, ph);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 228, 204, 0.3)";
    ctx.lineWidth = Math.max(1, ph * 0.006);
    ctx.beginPath();
    ctx.moveTo(pw * 0.46, 0);
    ctx.lineTo(pw * 0.38, ph);
    ctx.moveTo(pw * 0.52, 0);
    ctx.lineTo(pw * 0.7, ph);
    ctx.stroke();
    for (let i = 0; i < 28; i += 1) {
      const y = ((noise(i * 4.1) + t * (0.03 + noise(i) * 0.04)) % 1) * ph;
      const x = noise(i * 8.3) * pw;
      ctx.fillStyle = `rgba(246, 236, 218, ${0.2 + noise(i * 2.1) * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + noise(i * 1.3) * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, ph);
    sky.addColorStop(0, "#100906");
    sky.addColorStop(0.42, "#4f1f10");
    sky.addColorStop(0.72, "#c2491f");
    sky.addColorStop(0.88, "#e58a44");
    sky.addColorStop(1, "#170e0a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, pw, ph);
    const sx = pw * 0.58;
    const sy = ph * 0.63;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, ph * 0.62);
    g.addColorStop(0, "rgba(255, 190, 110, 0.55)");
    g.addColorStop(1, "rgba(255, 160, 90, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, pw, ph);
    ctx.beginPath();
    ctx.arc(sx, sy, ph * 0.2, 0, Math.PI * 2);
    const sun = ctx.createLinearGradient(sx, sy - ph * 0.2, sx, sy + ph * 0.2);
    sun.addColorStop(0, "#ffe0ae");
    sun.addColorStop(1, "#e2572b");
    ctx.fillStyle = sun;
    ctx.fill();
    ctx.fillStyle = "#140c08";
    ctx.beginPath();
    ctx.moveTo(0, ph * 0.72);
    ctx.lineTo(pw * 0.3, ph * 0.66);
    ctx.lineTo(pw * 0.58, ph * 0.7);
    ctx.lineTo(pw, ph * 0.64);
    ctx.lineTo(pw, ph);
    ctx.lineTo(0, ph);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 184, 110, 0.24)";
    ctx.lineWidth = Math.max(1, ph * 0.006);
    ctx.beginPath();
    ctx.moveTo(pw * 0.08, ph * 0.92);
    ctx.quadraticCurveTo(pw * 0.5, ph * 0.78, pw * 0.94, ph * 0.9);
    ctx.stroke();
  }

  // Panel inner vignette
  const vig = ctx.createLinearGradient(0, ph * 0.55, 0, ph);
  vig.addColorStop(0, "rgba(5, 4, 3, 0)");
  vig.addColorStop(1, "rgba(5, 4, 3, 0.6)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, pw, ph);
  drawSpeckles(ctx, pw, ph, frame + index * 13, 22, 0.2);
  ctx.restore();
}

function drawTriptych(ctx: Ctx, w: number, h: number, t: number, frame: number) {
  fill(ctx, w, h, "#050403");
  const gap = w * 0.008;
  const pw = (w - gap * 2) / 3;
  for (let i = 0; i < 3; i += 1) {
    drawPanel(ctx, i, i * (pw + gap), 0, pw, h, t, frame);
  }
  // thin seam lines
  ctx.fillStyle = "rgba(244, 234, 216, 0.12)";
  ctx.fillRect(pw, 0, 1, h);
  ctx.fillRect(pw * 2 + gap, 0, 1, h);
}

function drawPoint(ctx: Ctx, w: number, h: number, frame: number) {
  drawRoad(ctx, w, h, 7.2, frame);
  fill(ctx, w, h, "rgba(5, 4, 3, 0.56)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const spot = ctx.createRadialGradient(w * 0.34, h * 0.52, 0, w * 0.34, h * 0.52, w * 0.34);
  spot.addColorStop(0, "rgba(255, 206, 138, 0.24)");
  spot.addColorStop(1, "rgba(255, 206, 138, 0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawEnd(ctx: Ctx, w: number, h: number, tIn: number, frame: number) {
  fill(ctx, w, h, "#070605");
  const reveal = Math.min(1, tIn / 0.9);
  ctx.save();
  ctx.globalAlpha = reveal;
  const cx = w * 0.5;
  const hy = h * 0.705;
  const glow = ctx.createRadialGradient(cx, hy, 0, cx, hy, h * 1.05);
  glow.addColorStop(0, "rgba(236, 112, 52, 0.62)");
  glow.addColorStop(0.4, "rgba(170, 66, 28, 0.3)");
  glow.addColorStop(1, "rgba(60, 22, 10, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const sunR = h * 0.235;
  const sunY = hy - sunR * 0.42;
  const sun = ctx.createLinearGradient(cx, sunY - sunR, cx, sunY + sunR);
  sun.addColorStop(0, "#ffe0ae");
  sun.addColorStop(0.55, "#ee8a44");
  sun.addColorStop(1, "#dd4c22");
  ctx.beginPath();
  ctx.arc(cx, sunY, sunR, 0, Math.PI * 2);
  ctx.fillStyle = sun;
  ctx.fill();
  ctx.restore();

  const floor = ctx.createLinearGradient(0, hy, 0, h);
  floor.addColorStop(0, "rgba(7, 6, 5, 0.86)");
  floor.addColorStop(1, "#070605");
  ctx.fillStyle = floor;
  ctx.fillRect(0, hy, w, h - hy);
  ctx.fillStyle = "rgba(255, 198, 128, 0.34)";
  ctx.fillRect(0, hy, w, Math.max(1, h * 0.003));
  drawSpeckles(ctx, w, h, frame, 80, 0.2);
}

export function HeroCinema() {
  const [rootRef, inView] = useInView<HTMLDivElement>({ threshold: 0.1 });
  const hidden = useDocumentHidden();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(-1);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);

  const paint = useCallback((t: number, frame: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = sizeRef.current;
    if (!w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const idx = chapterAt(t);
    if (idx === 0) drawLeader(ctx, w, h, t, frame);
    else if (idx === 1) drawRoad(ctx, w, h, t, frame);
    else if (idx === 2) drawTriptych(ctx, w, h, t, frame);
    else if (idx === 3) drawPoint(ctx, w, h, frame);
    else drawEnd(ctx, w, h, t - CHAPTERS[4].start, frame);
  }, []);

  const seek = useCallback(
    (next: number) => {
      const wrapped = ((next % TOTAL) + TOTAL) % TOTAL;
      timeRef.current = wrapped;
      const frame = Math.floor(wrapped * FPS);
      lastFrameRef.current = frame;
      paint(wrapped, frame);
      setTime(wrapped);
    },
    [paint],
  );

  // Reduced motion: hold on the title shot.
  useEffect(() => {
    if (!reduced) return;
    setPlaying(false);
    seek(STATIC_T);
  }, [reduced, seek]);

  // Size canvas to its container and repaint immediately.
  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const resize = () => {
      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const frame = Math.floor(timeRef.current * FPS);
      lastFrameRef.current = frame;
      paint(timeRef.current, frame);
    };
    resize();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    return () => observer.disconnect();
  }, [paint]);

  // Run the 24 fps loop strictly while playing, on screen, and in a visible tab.
  useEffect(() => {
    if (!playing || !inView || hidden) return;
    let raf = 0;
    let last = performance.now();
    let lastSync = 0;
    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      timeRef.current = (timeRef.current + dt) % TOTAL;
      if (now - lastSync > 90) {
        lastSync = now;
        setTime(timeRef.current);
      }
      const frame = Math.floor(timeRef.current * FPS);
      if (frame !== lastFrameRef.current) {
        lastFrameRef.current = frame;
        paint(timeRef.current, frame);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, inView, hidden, paint]);

  const chapterIndex = chapterAt(time);
  const chapter = CHAPTERS[chapterIndex];
  const showTitleCard = chapter.id === "line" || chapter.id === "point";
  const countdown = Math.max(1, 3 - Math.floor(time));

  const jumpTo = (index: number) => {
    seek(CHAPTERS[index].start + 0.02);
    if (!reduced) setPlaying(true);
  };

  const togglePlay = () => {
    setPlaying((prev) => !prev);
  };

  return (
    <div className="cinema" ref={rootRef} data-chapter={chapter.id} data-playing={playing}>
      <div className="cinema__strip cinema__strip--top" aria-hidden="true" />
      <div className="cinema__frame">
        <div
          className="cinema__screen"
          ref={boxRef}
          role="group"
          aria-label="OpenFilm 概念预告片，点击画面播放或暂停"
          onClick={togglePlay}
        >
          <canvas ref={canvasRef} className="cinema__canvas" aria-hidden="true" />
          <div className="cinema__grain" aria-hidden="true" />
          <div className="cinema__vignette" aria-hidden="true" />

          <div className="cinema__hud cinema__hud--tl" aria-hidden="true">
            <i className={playing ? undefined : "is-paused"} />{" "}
            {playing ? "OPENFILM · REEL 01" : "OPENFILM · PAUSED"}
          </div>
          <div className="cinema__hud cinema__hud--tr" aria-hidden="true">
            {chapter.code} · {chapter.zh}
          </div>

          {chapter.id === "leader" && (
            <div className="cinema__leader">
              <span className="cinema__leader-studio">OPENFILM PICTURES</span>
              <span className="cinema__leader-num" key={countdown}>
                {countdown}
              </span>
              <span className="cinema__leader-note">第 1 本 · 正在放映</span>
            </div>
          )}

          {showTitleCard && (
            <div className={`cinema__titlecard${chapter.id === "point" ? " is-dim" : ""}`}>
              <span className="cinema__kicker">A FILM IN ONE SENTENCE</span>
              <p className="cinema__cardtitle">
                把一句话，
                <br />
                剪成一部片。
              </p>
              <span className="cinema__credit">OPENFILM PICTURES 出品 · 你的编程智能体 导演</span>
            </div>
          )}

          {chapter.id === "three" && (
            <div className="cinema__tri" aria-hidden="true">
              <div>
                <span>01</span>
                <em>清晨</em>
              </div>
              <div>
                <span>02</span>
                <em>风雪</em>
              </div>
              <div>
                <span>03</span>
                <em>抵达</em>
              </div>
            </div>
          )}

          {chapter.id === "point" && (
            <div className="cinema__point">
              <div className="cinema__selection" aria-hidden="true">
                <span className="cinema__selection-tag">标题图层</span>
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="cinema__say">
                <span className="cinema__say-label">你指着标题，说：</span>
                <p className="cinema__say-text">把第三镜改成三天分屏。</p>
                <span className="cinema__say-done">
                  <i aria-hidden="true" /> 已写入 film.html
                </span>
              </div>
            </div>
          )}

          {chapter.id === "roll" && (
            <div className="cinema__endcard">
              <span className="cinema__kicker">OPENFILM PICTURES</span>
              <p className="cinema__endtitle">现在，开拍。</p>
              <span className="cinema__credit">一部片子，就是一个带 film.html 的文件夹。</span>
            </div>
          )}

          {!playing && (
            <div className="cinema__paused-hint" aria-hidden="true">
              <PlayPauseGlyph playing={false} />
              <span>已暂停 · 点击继续</span>
            </div>
          )}

          {chapter.subtitle && (
            <p className="cinema__subtitle" aria-live="off">
              {chapter.subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="cinema__strip cinema__strip--bottom" aria-hidden="true" />

      <div className="cinema__controls">
        <button
          type="button"
          className="cinema__play"
          aria-label={playing ? "暂停影片" : "播放影片"}
          aria-pressed={playing}
          onClick={togglePlay}
        >
          <PlayPauseGlyph playing={playing} />
        </button>

        <div className="cinema__chapters" role="tablist" aria-label="影片章节">
          {CHAPTERS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === chapterIndex}
              tabIndex={index === chapterIndex ? 0 : -1}
              className={`cinema__chapter${index === chapterIndex ? " is-active" : ""}`}
              onClick={() => jumpTo(index)}
              onKeyDown={(event) => {
                let next = -1;
                if (event.key === "ArrowRight") next = (index + 1) % CHAPTERS.length;
                else if (event.key === "ArrowLeft")
                  next = (index - 1 + CHAPTERS.length) % CHAPTERS.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = CHAPTERS.length - 1;
                if (next < 0) return;
                event.preventDefault();
                jumpTo(next);
                const parent = event.currentTarget.parentElement;
                parent?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
              }}
            >
              <span className="cinema__chapter-num">0{index + 1}</span>
              <span className="cinema__chapter-zh">{item.zh}</span>
              <span className="cinema__chapter-en">{item.en}</span>
            </button>
          ))}
        </div>

        <div className="cinema__clock">
          <span className="cinema__tc" aria-hidden="true">
            {formatTimecode(time)}
          </span>
          <span className="cinema__dur" aria-hidden="true">
            / 00:24:00
          </span>
          <span className="cinema__fps" aria-hidden="true">
            24 FPS
          </span>
        </div>
      </div>

      <div className="cinema__progress">
        <div className="cinema__progress-marks" aria-hidden="true">
          {CHAPTERS.map((item) => (
            <span
              key={item.id}
              style={{ left: `${(item.start / TOTAL) * 100}%` }}
              data-label={item.zh}
            />
          ))}
        </div>
        <input
          type="range"
          className="cinema__range"
          min={0}
          max={TOTAL}
          step={0.04}
          value={time}
          aria-label="影片播放进度"
          aria-valuetext={`${formatTimecode(time)}，${chapter.zh}`}
          onChange={(event) => seek(Number(event.target.value))}
          style={{ "--p": `${(time / TOTAL) * 100}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}
