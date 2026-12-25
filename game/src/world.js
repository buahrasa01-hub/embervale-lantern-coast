// Terrain painting and scatter. The ground is painted once onto an
// offscreen canvas the size of the world; each frame blits the camera's
// window of it, so hundreds of trees and flowers cost nothing per frame.

import {
  WORLD_W, WORLD_H, LANDMARKS, ROUTES, HOUSES, landmark, makeRng, dist,
} from "./config.js";

const rng = makeRng(20261224);

function blob(ctx, x, y, r, color, squash = 0.72) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintGround(ctx) {
  const base = ctx.createLinearGradient(0, 0, WORLD_W, WORLD_H);
  base.addColorStop(0, "#7fae57");
  base.addColorStop(0.45, "#6f9e4e");
  base.addColorStop(0.75, "#87a856");
  base.addColorStop(1, "#5f8f4c");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Meadow patches in a dozen greens and golds.
  const patchColors = ["#86b45e", "#749f4f", "#93b968", "#6b964a", "#a3b95f", "#7da653"];
  for (let i = 0; i < 340; i++) {
    const x = rng() * WORLD_W;
    const y = rng() * WORLD_H;
    blob(ctx, x, y, 60 + rng() * 190, patchColors[i % patchColors.length]);
  }

  // Sun-warmed golden meadows (the vale lives at golden hour).
  for (let i = 0; i < 130; i++) {
    ctx.globalAlpha = 0.16 + rng() * 0.2;
    blob(ctx, rng() * WORLD_W, rng() * WORLD_H, 50 + rng() * 150,
      i % 3 ? "#c9b95e" : "#d9a85c");
  }
  ctx.globalAlpha = 1;

  // Highland shelf under the shrine and cave, paler and rockier.
  for (let i = 0; i < 90; i++) {
    const x = 1950 + rng() * 1350;
    const y = rng() * 1050;
    blob(ctx, x, y, 70 + rng() * 170, i % 2 ? "#9aa06b" : "#8b9663");
  }

  // Crystal flats near the cave: violet-tinted ground.
  for (let i = 0; i < 46; i++) {
    const x = 2580 + rng() * 760;
    const y = 240 + rng() * 640;
    blob(ctx, x, y, 46 + rng() * 120, i % 2 ? "#8f9a72" : "#7e8f74");
  }

  // BIOME CONTRAST: snowfields of Frostpeak (north), ember dunes (south-east),
  // violet crystal flats (north-east) over the green vale.
  for (let i = 0; i < 150; i++) {
    const x = 1750 + rng() * 1650, y = rng() * 560;
    blob(ctx, x, y, 80 + rng() * 200, i % 2 ? "#eef4fb" : "#dcebf7");
  }
  for (let i = 0; i < 130; i++) {
    const x = 2250 + rng() * 1150, y = 1580 + rng() * 700;
    blob(ctx, x, y, 80 + rng() * 210, i % 3 ? "#e0b96e" : "#d19a4e");
  }
  for (let i = 0; i < 60; i++) {
    const x = 2550 + rng() * 800, y = 200 + rng() * 700;
    ctx.globalAlpha = 0.35;
    blob(ctx, x, y, 50 + rng() * 130, i % 2 ? "#9a86c4" : "#7e6aa8");
  }
  ctx.globalAlpha = 1;
  // Snow sparkle + dune ripples.
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 500; i++) ctx.fillRect(1800 + rng() * 1550, rng() * 540, 3, 3);
  ctx.strokeStyle = "rgba(160,105,45,0.5)"; ctx.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const x = 2300 + rng() * 1000, y = 1650 + rng() * 600;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 12, x + 90, y); ctx.stroke();
  }
  // Sandy shore along the southern and eastern sea.
  ctx.fillStyle = "#e3cd96";
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  ctx.lineTo(0, 2260);
  for (let x = 0; x <= WORLD_W; x += 170) {
    ctx.lineTo(x, 2240 + Math.sin(x * 0.004) * 55 + rng() * 24);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(WORLD_W, 900);
  for (let y = 900; y <= WORLD_H; y += 170) {
    ctx.lineTo(3180 + Math.sin(y * 0.005) * 60 + rng() * 22, y);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
}

function paintFieldsAndShore(ctx) {
  // Ploughed crop fields near the windmill and village: striped furrows.
  const fields = [
    { x: 1180, y: 1180, w: 300, h: 170, a: "#c9a44c", b: "#b8913c" },
    { x: 1640, y: 880, w: 260, h: 150, a: "#a8b95e", b: "#93a84e" },
    { x: 300, y: 1080, w: 250, h: 160, a: "#c9a44c", b: "#b8913c" },
    { x: 2050, y: 1960, w: 300, h: 160, a: "#a8b95e", b: "#93a84e" },
  ];
  for (const f of fields) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h, 18);
    ctx.clip();
    for (let i = 0; i < f.h / 16; i++) {
      ctx.fillStyle = i % 2 ? f.a : f.b;
      ctx.fillRect(f.x, f.y + i * 16, f.w, 16);
    }
    ctx.fillStyle = "rgba(255,240,190,0.25)";
    for (let i = 0; i < 90; i++) {
      ctx.fillRect(f.x + rng() * f.w, f.y + rng() * f.h, 3, 7);
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(90,70,40,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h, 18);
    ctx.stroke();
  }
  // The Stone Warden's arena: a worn stone circle on the shrine road.
  ctx.fillStyle = "#c9b992";
  ctx.beginPath();
  ctx.ellipse(2120, 1062, 330, 188, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bda87f";
  ctx.beginPath();
  ctx.ellipse(2120, 1062, 262, 144, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,95,60,0.65)";
  ctx.lineWidth = 5;
  ctx.setLineDash([30, 18]);
  ctx.beginPath();
  ctx.ellipse(2120, 1062, 296, 166, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(150,125,85,0.55)";
  for (let i = 0; i < 160; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng());
    ctx.beginPath();
    ctx.ellipse(2120 + Math.cos(a) * r * 310, 1062 + Math.sin(a) * r * 172,
      8, 5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rocky point under the lighthouse, east of the harbor.
  const lh = landmark("lighthouse");
  for (let i = 0; i < 42; i++) {
    const x = lh.x + (rng() - 0.5) * 330;
    const y = lh.y + 60 + (rng() - 0.5) * 230;
    blob(ctx, x, y, 26 + rng() * 58, i % 2 ? "#9a958a" : "#8a857a", 0.55);
  }
  blob(ctx, lh.x, lh.y + 92, 120, "#a39c8e", 0.5);
  // Foam lace where sea meets sand.
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 5;
  ctx.setLineDash([26, 18]);
  ctx.beginPath();
  for (let x = 0; x <= WORLD_W; x += 85) {
    const y = 2306 + Math.sin(x * 0.004) * 50;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function paintWater(ctx) {
  // The sea.
  const sea = ctx.createLinearGradient(0, 2180, 0, WORLD_H);
  sea.addColorStop(0, "#4d94b8");
  sea.addColorStop(1, "#2f6d96");
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  ctx.lineTo(0, 2330);
  for (let x = 0; x <= WORLD_W; x += 170) {
    ctx.lineTo(x, 2310 + Math.sin(x * 0.004) * 50);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(WORLD_W, 980);
  for (let y = 980; y <= WORLD_H; y += 170) {
    ctx.lineTo(3250 + Math.sin(y * 0.005) * 55, y);
  }
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
  ctx.fill();

  // Baked wave strokes and a sun-glitter lane on the southern sea.
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 260; i++) {
    const x = rng() * WORLD_W;
    const y = 2310 + rng() * 175;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 16, y - 5, x + 34, y);
    ctx.stroke();
  }
  const glitter = ctx.createLinearGradient(760, 2260, 1500, 2500);
  glitter.addColorStop(0, "rgba(255,205,110,0)");
  glitter.addColorStop(0.5, "rgba(255,205,110,0.34)");
  glitter.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glitter;
  ctx.fillRect(700, 2260, 900, 240);

  // Mirror Lake with a pale rim.
  const lake = landmark("lake");
  blob(ctx, lake.x, lake.y, 330, "#e3cd96", 0.62);
  const lakeGrad = ctx.createRadialGradient(lake.x, lake.y, 40, lake.x, lake.y, 310);
  lakeGrad.addColorStop(0, "#7fc3d9");
  lakeGrad.addColorStop(1, "#478fb5");
  ctx.fillStyle = lakeGrad;
  ctx.beginPath();
  ctx.ellipse(lake.x, lake.y, 305, 190, 0, 0, Math.PI * 2);
  ctx.fill();

  // A river wandering from the highlands down to the lake.
  ctx.strokeStyle = "#5ea6c4";
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(2520, 980);
  ctx.bezierCurveTo(2250, 1180, 2150, 1320, 1980, 1520);
  ctx.bezierCurveTo(1900, 1610, 1830, 1660, lake.x + 120, lake.y - 60);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(2520, 972);
  ctx.bezierCurveTo(2250, 1172, 2150, 1312, 1980, 1512);
  ctx.stroke();
}

function paintRoads(ctx) {
  for (const [a, b] of ROUTES) {
    const A = landmark(a);
    const B = landmark(b);
    const mx = (A.x + B.x) / 2 + (rng() - 0.5) * 160;
    const my = (A.y + B.y) / 2 + (rng() - 0.5) * 160;
    ctx.strokeStyle = "#c9b183";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo(mx, my, B.x, B.y);
    ctx.stroke();
    ctx.strokeStyle = "#dcc49a";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo(mx, my, B.x, B.y);
    ctx.stroke();
  }
  // Worn centre dashes so the route reads as a travelled road.
  for (const [a, b] of ROUTES) {
    const A = landmark(a);
    const B = landmark(b);
    ctx.strokeStyle = "rgba(255,244,205,0.8)";
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 22]);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Village plaza.
  const v = landmark("village");
  blob(ctx, v.x, v.y, 190, "#d8c096", 0.8);
  blob(ctx, v.x, v.y, 120, "#e2cda4", 0.8);
  // Plaza cobbles and a harbour apron.
  ctx.fillStyle = "rgba(150,125,85,0.5)";
  for (let i = 0; i < 220; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * 175;
    ctx.beginPath();
    ctx.ellipse(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * 0.8, 7, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  const hb = landmark("harbor");
  blob(ctx, hb.x, hb.y + 40, 210, "#d8c096", 0.62);
  blob(ctx, hb.x, hb.y + 40, 140, "#e2cda4", 0.62);
}

function paintDetail(ctx) {
  // Grass tufts and wildflowers, thousands of two-stroke marks.
  const flowerColors = ["#f2d06b", "#e88bb0", "#ffffff", "#b48ce0", "#f29a5b"];
  for (let i = 0; i < 9000; i++) {
    const x = rng() * WORLD_W;
    const y = rng() * WORLD_H;
    ctx.strokeStyle = i % 3 ? "#5d8a43" : "#6f9e4e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8 - rng() * 6);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 7 - rng() * 6);
    ctx.stroke();
    if (i % 7 === 0) {
      ctx.fillStyle = flowerColors[i % flowerColors.length];
      ctx.beginPath();
      ctx.arc(x, y - 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintSpeckle(ctx) {
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = i % 3 ? "rgba(70,95,45,0.35)" : "rgba(230,215,160,0.4)";
    ctx.beginPath();
    ctx.ellipse(rng() * WORLD_W, rng() * WORLD_H, 3 + rng() * 7, 2 + rng() * 4, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintTerrain() {
  const c = document.createElement("canvas");
  c.width = WORLD_W;
  c.height = WORLD_H;
  const ctx = c.getContext("2d");
  paintGround(ctx);
  paintFieldsAndShore(ctx);
  paintWater(ctx);
  paintRoads(ctx);
  paintDetail(ctx);
  paintSpeckle(ctx);
  return c;
}

// Scatter that actors walk among. Kept clear of houses, roads' hubs and water.
function clearOf(x, y) {
  if (y > 2220 || x > 3160) return false; // sea and shore
  const lake = landmark("lake");
  if (dist(x, y, lake.x, lake.y) < 360) return false;
  for (const h of HOUSES) {
    if (x > h.x - 70 && x < h.x + h.w + 70 && y > h.y - 60 && y < h.y + h.h + 80) return false;
  }
  if (x > 850 && x < 1060 && y > 2050) return false; // pier and boats
  const adx = (x - 2120) / 345;
  const ady = (y - 1062) / 205;
  if (adx * adx + ady * ady < 1) return false; // boss arena stays open
  for (const l of LANDMARKS) {
    if (dist(x, y, l.x, l.y) < 175) return false;
  }
  return true;
}

export function scatter() {
  const trees = [];
  let guard = 0;
  while (trees.length < 520 && guard++ < 6000) {
    const x = 60 + rng() * (WORLD_W - 120);
    const y = 80 + rng() * (WORLD_H - 160);
    if (!clearOf(x, y)) continue;
    const pine = y < 1000 || x > 2400;
    trees.push({ x, y, r: 30 + rng() * 26, pine, hue: rng(), autumn: rng() < 0.09 });
  }
  const rocks = [];
  guard = 0;
  while (rocks.length < 130 && guard++ < 2000) {
    const x = 60 + rng() * (WORLD_W - 120);
    const y = 80 + rng() * (WORLD_H - 160);
    if (!clearOf(x, y)) continue;
    rocks.push({ x, y, r: 12 + rng() * 22, seed: rng() * 10 });
  }
  const crystals = [];
  const cave = landmark("cave");
  for (let i = 0; i < 26; i++) {
    crystals.push({
      x: cave.x + (rng() - 0.5) * 620,
      y: cave.y + (rng() - 0.5) * 460,
      s: 14 + rng() * 26,
    });
  }
  return { trees, rocks, crystals };
}

// Pickups the quests count: sunherbs in the grove, crystals on the lake shore.
export function makePickups() {
  const pickups = [];
  const grove = landmark("grove");
  for (let i = 0; i < 14; i++) {
    pickups.push({
      kind: "herb",
      x: grove.x + (rng() - 0.5) * 560,
      y: grove.y + (rng() - 0.5) * 420,
      taken: false,
    });
  }
  const lake = landmark("lake");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + rng() * 0.3;
    pickups.push({
      kind: "crystal",
      x: lake.x + Math.cos(a) * 345,
      y: lake.y + Math.sin(a) * 225,
      taken: false,
    });
  }
  // 36 lantern shards: two per landmark (28) + eight in the snow/dune biomes,
  // each worth coin and a point of light in the HUD counter.
  const onLand = (x, y) => {
    if (x < 70 || y < 80 || x > 3330 || y > 2260 || x > 3140) return false;
    const dx = (x - lake.x) / 320, dy = (y - lake.y) / 205;
    return dx * dx + dy * dy >= 1;
  };
  const shardAt = (cx, cy, spreadX, spreadY) => {
    let x = cx, y = cy;
    for (let tries = 0; tries < 40; tries++) {
      x = cx + (rng() - 0.5) * spreadX;
      y = cy + (rng() - 0.5) * spreadY;
      if (onLand(x, y)) break;
      x = cx + (x - cx) * 0.4; y = cy + (y - cy) * 0.4; // pull toward the landmark
      if (onLand(x, y)) break;
    }
    pickups.push({ kind: "shard", x, y, taken: false });
  };
  for (const l of LANDMARKS) for (let i = 0; i < 2; i++) shardAt(l.x, l.y, 520, 380);
  for (const [cx, cy] of [[2520, 300], [2720, 1980], [2900, 520], [420, 760]])
    for (let i = 0; i < 2; i++) shardAt(cx, cy, 700, 480);
  return pickups;
}
