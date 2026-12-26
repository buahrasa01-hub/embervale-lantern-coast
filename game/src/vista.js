// Horizon vista lookouts: climb to Windmill Hill, the Watchtower, the Ember
// Lighthouse or Frostpeak and press V — the camera lifts to a painted
// horizon where the vale's landmarks pull you forward: snow peaks, the
// Shrine of Three Flames, the turning windmill, Lantern Harbor and the
// lighthouse beam over the sea, joined by the golden route road.
// Arrow keys pan the panorama; V returns to the road. First visit to each
// lookout rewards discovery XP, so choosing a route is rewarded.

import { VIEW_W, VIEW_H, landmark, clamp } from "./config.js";

export const LOOKOUTS = [
  { id: "windmill", name: "Windmill Hill Lookout" },
  { id: "tower", name: "Watchtower Lookout" },
  { id: "lighthouse", name: "Lighthouse Lookout" },
  { id: "frostpeak", name: "Frostpeak Lookout" },
];

export function nearestLookout(player) {
  let best = null;
  for (const l of LOOKOUTS) {
    const lm = landmark(l.id);
    const d = Math.hypot(player.x - lm.x, player.y - lm.y);
    if (!best || d < best.d) best = { ...l, x: lm.x, y: lm.y, d };
  }
  return best;
}

function vistaSky(ctx, state, pan) {
  const ph = state.dayPhase ?? 0.78;
  const night = ph < 0.12 || ph > 0.93;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H * 0.72);
  if (night) { g.addColorStop(0, "#101830"); g.addColorStop(0.55, "#2c3a63"); g.addColorStop(0.85, "#6a4a6e"); g.addColorStop(1, "#8a5f74"); }
  else { g.addColorStop(0, "#5f97c8"); g.addColorStop(0.34, "#a8c4dc"); g.addColorStop(0.58, "#f2c98a"); g.addColorStop(0.82, "#ffab6e"); g.addColorStop(1, "#ffd9a0"); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun low over the sea, or the moon at night.
  const sx = VIEW_W * 0.72 - pan * 0.04, sy = night ? 110 : 300;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 240);
  glow.addColorStop(0, night ? "rgba(240,244,255,0.85)" : "rgba(255,236,180,0.95)");
  glow.addColorStop(0.25, night ? "rgba(190,205,255,0.25)" : "rgba(255,190,110,0.45)");
  glow.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 260, sy - 260, 520, 520);
  ctx.fillStyle = night ? "#f4f6ff" : "#fff3c4";
  ctx.beginPath(); ctx.arc(sx, sy, night ? 26 : 38, 0, Math.PI * 2); ctx.fill();
  if (!night) {
    // Slow sun rays fanning over the vale.
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(state.t * 0.012);
    ctx.fillStyle = "rgba(255,226,160,0.045)";
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(46, -13); ctx.lineTo(430, -52); ctx.lineTo(430, 52); ctx.lineTo(46, 13);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // Puffy clouds with warm shaded undersides, and birds.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 330 - pan * 0.08 + state.t * 6) % (VIEW_W + 460)) - 230;
    const cy = 58 + (i % 3) * 60;
    const s = 0.52 + ((i * 37) % 10) / 22;
    ctx.fillStyle = night ? "rgba(190,200,235,0.14)" : "rgba(255,214,170,0.38)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14 * s, 132 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = night ? "rgba(220,228,255,0.18)" : "rgba(255,248,232,0.66)";
    for (const [ox, oy, r] of [[-88, 4, 34], [-44, -12, 46], [4, -20, 56], [54, -10, 44], [96, 4, 32]]) {
      ctx.beginPath();
      ctx.arc(cx + ox * s, cy + oy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8 * s, 128 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(40,36,60,0.75)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = 140 + i * 150 - pan * 0.1 + Math.sin(state.t * 0.7 + i) * 18;
    const by = 120 + (i % 3) * 44 + Math.cos(state.t + i * 2) * 6;
    const flap = Math.sin(state.t * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function vistaPeaks(ctx, pan, night) {
  // Farthest ridge, paler with distance haze.
  ctx.fillStyle = night ? "#232e52" : "#b3c3dc";
  ctx.beginPath();
  ctx.moveTo(-90 - pan * 0.07, 486);
  for (const [x, y] of [[40, 348], [240, 420], [470, 318], [720, 414], [950, 336], [1180, 424], [1380, 356]]) {
    ctx.lineTo(x - pan * 0.07, y);
  }
  ctx.lineTo(VIEW_W + 90, 486); ctx.closePath(); ctx.fill();
  // Far snow range: Frostpeak and the Crystal Highland on the horizon.
  const peaks = [[60, 300], [210, 392], [360, 252], [520, 380], [690, 292], [850, 398], [1010, 272], [1180, 386], [1360, 318]];
  const ridge = ctx.createLinearGradient(0, 240, 0, 510);
  if (night) { ridge.addColorStop(0, "#39477a"); ridge.addColorStop(1, "#26315c"); }
  else { ridge.addColorStop(0, "#9db6d4"); ridge.addColorStop(1, "#748fb8"); }
  ctx.fillStyle = ridge;
  ctx.beginPath();
  ctx.moveTo(-80 - pan * 0.12, 500);
  for (const [x, y] of peaks) ctx.lineTo(x - pan * 0.12, y);
  ctx.lineTo(VIEW_W + 80, 500); ctx.closePath(); ctx.fill();
  // Shaded east facets so each peak reads as rock, not a flat triangle.
  ctx.fillStyle = night ? "rgba(16,22,48,0.45)" : "rgba(84,110,156,0.55)";
  for (let i = 0; i < peaks.length - 1; i += 2) {
    const [x, y] = peaks[i];
    const [nx, ny] = peaks[i + 1];
    const px = x - pan * 0.12;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(nx - pan * 0.12, ny);
    ctx.lineTo(px + 26, 500);
    ctx.closePath(); ctx.fill();
  }
  // Rock striations running down the lit faces.
  ctx.strokeStyle = night ? "rgba(200,212,245,0.16)" : "rgba(240,246,255,0.35)";
  ctx.lineWidth = 2;
  for (const [x, y] of peaks.filter((_, i) => i % 2 === 0)) {
    const px = x - pan * 0.12;
    for (const off of [-52, -26, 30]) {
      ctx.beginPath();
      ctx.moveTo(px + off * 0.35, y + 58);
      ctx.quadraticCurveTo(px + off * 0.8, y + 118, px + off, y + 168);
      ctx.stroke();
    }
  }
  ctx.fillStyle = night ? "#cdd8f2" : "#ffffff";
  for (const [x, y] of peaks.filter((_, i) => i % 2 === 0)) {
    const px = x - pan * 0.12;
    ctx.beginPath();
    ctx.moveTo(px - 34, y + 42); ctx.lineTo(px, y); ctx.lineTo(px + 34, y + 42);
    ctx.lineTo(px + 12, y + 30); ctx.lineTo(px, y + 44); ctx.lineTo(px - 14, y + 28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = night ? "rgba(150,168,215,0.8)" : "rgba(196,216,242,0.9)";
    ctx.beginPath();
    ctx.moveTo(px, y); ctx.lineTo(px + 34, y + 42); ctx.lineTo(px + 12, y + 30); ctx.lineTo(px, y + 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = night ? "#cdd8f2" : "#ffffff";
  }
  // Haze settling at the foot of the range.
  const haze = ctx.createLinearGradient(0, 440, 0, 520);
  haze.addColorStop(0, "rgba(255,224,180,0)");
  haze.addColorStop(1, night ? "rgba(90,100,150,0.35)" : "rgba(255,224,180,0.4)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 440, VIEW_W, 84);
}

function vistaLabel(ctx, x, y, text) {
  ctx.font = "bold 15px Georgia, serif";
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = "rgba(24,20,38,0.72)";
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17, w, 30, 9); ctx.fill();
  ctx.strokeStyle = "rgba(255,216,115,0.8)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#fff3c4"; ctx.textAlign = "center";
  ctx.fillText(text, x, y + 4);
  ctx.textAlign = "left";
}

function vistaMidHills(ctx, state, pan, night) {
  // Rolling middle hills carrying the shrine, watchtower and windmill.
  const hill = ctx.createLinearGradient(0, 420, 0, VIEW_H);
  if (night) { hill.addColorStop(0, "#2c4a42"); hill.addColorStop(1, "#1d332e"); }
  else { hill.addColorStop(0, "#79a55e"); hill.addColorStop(0.55, "#5d8a52"); hill.addColorStop(1, "#47703f"); }
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(-60, 580);
  ctx.quadraticCurveTo(240 - pan * 0.25, 428, 560 - pan * 0.25, 500);
  ctx.quadraticCurveTo(880 - pan * 0.25, 436, VIEW_W + 60, 556);
  ctx.lineTo(VIEW_W + 60, VIEW_H); ctx.lineTo(-60, VIEW_H);
  ctx.closePath(); ctx.fill();
  // Patchwork fields and meadows worked into the hillside.
  const plots = night
    ? ["rgba(120,140,90,0.16)", "rgba(90,120,80,0.18)", "rgba(150,140,90,0.12)"]
    : ["rgba(232,196,102,0.32)", "rgba(150,190,96,0.3)", "rgba(206,170,92,0.28)", "rgba(110,168,88,0.3)"];
  for (let i = 0; i < 14; i++) {
    const px = ((i * 173) % 1420) - 90 - pan * 0.25;
    const py = 498 + ((i * 47) % 96);
    ctx.fillStyle = plots[i % plots.length];
    ctx.beginPath();
    ctx.ellipse(px, py, 66 + ((i * 29) % 44), 15 + ((i * 13) % 9), -0.06, 0, Math.PI * 2);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.strokeStyle = night ? "rgba(200,190,140,0.18)" : "rgba(160,120,60,0.35)";
      ctx.lineWidth = 1.6;
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.moveTo(px - 52, py + r * 6);
        ctx.quadraticCurveTo(px, py + r * 6 - 5, px + 52, py + r * 6);
        ctx.stroke();
      }
    }
  }
  // Ember Village rooftops and chimney smoke on the left shoulder.
  for (const [hx, hy, s] of [[96, 516, 1], [152, 530, 0.8], [58, 538, 0.72], [196, 548, 0.62]]) {
    const px = hx - pan * 0.25;
    ctx.fillStyle = night ? "#3a3450" : "#e4d3ae";
    ctx.fillRect(px - 21 * s, hy - 20 * s, 42 * s, 26 * s);
    ctx.fillStyle = night ? "#54324a" : "#a84a3c";
    ctx.beginPath();
    ctx.moveTo(px - 27 * s, hy - 20 * s); ctx.lineTo(px, hy - 42 * s); ctx.lineTo(px + 27 * s, hy - 20 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd873";
    ctx.fillRect(px - 5 * s, hy - 12 * s, 10 * s, 11 * s);
    ctx.fillStyle = night ? "rgba(210,218,240,0.3)" : "rgba(250,244,230,0.55)";
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(px + 14 * s + k * 6 + Math.sin(state.t * 0.9 + hx + k) * 3, hy - 46 * s - k * 11, (5 + k * 2.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  vistaLabel(ctx, 112 - pan * 0.25, 438, "⌂ Ember Village");
  const shrineX = 330 - pan * 0.25, towerX = 640 - pan * 0.25, millX = 960 - pan * 0.25;
  // Shrine of Three Flames: stepped plinth, fluted pillars, architrave,
  // hanging banners and three lit braziers.
  ctx.fillStyle = night ? "#3c3c54" : "#847e72";
  ctx.fillRect(shrineX - 84, 498, 168, 12);
  ctx.fillRect(shrineX - 74, 486, 148, 13);
  for (let i = -1; i <= 1; i++) {
    const px = shrineX + i * 44;
    const stone = ctx.createLinearGradient(px - 12, 0, px + 12, 0);
    if (night) { stone.addColorStop(0, "#55556e"); stone.addColorStop(1, "#3a3a50"); }
    else { stone.addColorStop(0, "#b5aea0"); stone.addColorStop(0.55, "#9a958c"); stone.addColorStop(1, "#767064"); }
    ctx.fillStyle = stone;
    ctx.fillRect(px - 11, 412, 22, 76);
    ctx.strokeStyle = night ? "rgba(20,20,36,0.5)" : "rgba(90,84,70,0.55)";
    ctx.lineWidth = 1.6;
    for (const fx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(px + fx, 418); ctx.lineTo(px + fx, 482); ctx.stroke();
    }
    ctx.fillStyle = night ? "#4a4a63" : "#8d877a";
    ctx.fillRect(px - 15, 402, 30, 11);
    ctx.fillRect(px - 15, 484, 30, 8);
  }
  ctx.fillStyle = night ? "#4a4a63" : "#948e80";
  ctx.fillRect(shrineX - 72, 388, 144, 15);
  ctx.fillStyle = night ? "#5a5a76" : "#aaa394";
  ctx.fillRect(shrineX - 78, 380, 156, 9);
  ctx.fillStyle = "#b8302e";
  for (const bx of [shrineX - 58, shrineX + 44]) {
    const wave = Math.sin(state.t * 2.6 + bx) * 3;
    ctx.beginPath();
    ctx.moveTo(bx, 403); ctx.lineTo(bx + 14, 403);
    ctx.lineTo(bx + 14 + wave, 448); ctx.lineTo(bx + 7, 440); ctx.lineTo(bx + wave, 448);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd873";
    ctx.beginPath(); ctx.arc(bx + 7 + wave * 0.5, 420, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b8302e";
  }
  for (let i = -1; i <= 1; i++) {
    const fx = shrineX + i * 44, fy = 362 + Math.sin(state.t * 6 + i * 2) * 3;
    ctx.fillStyle = night ? "#3c3c54" : "#6e685c";
    ctx.beginPath();
    ctx.moveTo(fx - 13, 380); ctx.lineTo(fx + 13, 380); ctx.lineTo(fx + 6, 370); ctx.lineTo(fx - 6, 370);
    ctx.closePath(); ctx.fill();
    const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 42);
    fg.addColorStop(0, "rgba(255,220,150,0.95)"); fg.addColorStop(1, "rgba(255,150,60,0)");
    ctx.fillStyle = fg; ctx.fillRect(fx - 44, fy - 44, 88, 88);
    ctx.fillStyle = "#ffb84e";
    ctx.beginPath(); ctx.ellipse(fx, fy, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = night ? "rgba(255,216,115,0.05)" : "rgba(255,220,150,0.20)";
  ctx.beginPath();
  ctx.moveTo(-60, 520);
  ctx.quadraticCurveTo(400 - pan * 0.25, 452, VIEW_W + 60, 516);
  ctx.lineTo(VIEW_W + 60, 556);
  ctx.quadraticCurveTo(400 - pan * 0.25, 496, -60, 566);
  ctx.closePath(); ctx.fill();
  vistaLabel(ctx, shrineX, 318, "♨ Shrine of Three Flames");
  // Watchtower: stone foot, timber braces, battlement platform, pennant.
  ctx.fillStyle = night ? "#45455e" : "#8d877a";
  ctx.beginPath();
  ctx.moveTo(towerX - 26, 500); ctx.lineTo(towerX - 18, 462); ctx.lineTo(towerX + 18, 462); ctx.lineTo(towerX + 26, 500);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = night ? "rgba(20,20,36,0.5)" : "rgba(90,84,70,0.6)";
  ctx.lineWidth = 1.6;
  for (const ry of [474, 487]) {
    ctx.beginPath(); ctx.moveTo(towerX - 23, ry); ctx.lineTo(towerX + 23, ry); ctx.stroke();
  }
  ctx.fillStyle = night ? "#3c3350" : "#7a5c42";
  ctx.fillRect(towerX - 17, 404, 34, 62);
  ctx.strokeStyle = night ? "#2c2440" : "#5d4630";
  ctx.lineWidth = 4;
  for (const [y0, y1] of [[466, 432], [432, 466]]) {
    ctx.beginPath(); ctx.moveTo(towerX - 16, y0); ctx.lineTo(towerX + 16, y1); ctx.stroke();
  }
  ctx.fillStyle = night ? "#4c3c5e" : "#8a6a42";
  ctx.fillRect(towerX - 26, 396, 52, 10);
  for (let i = -2; i <= 2; i++) ctx.fillRect(towerX + i * 11 - 4, 386, 8, 11);
  ctx.beginPath();
  ctx.moveTo(towerX - 30, 390); ctx.lineTo(towerX, 344); ctx.lineTo(towerX + 30, 390);
  ctx.closePath(); ctx.fillStyle = night ? "#54324a" : "#a84a3c"; ctx.fill();
  ctx.strokeStyle = night ? "rgba(30,18,36,0.6)" : "rgba(120,50,40,0.65)";
  ctx.lineWidth = 2;
  for (const t of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(towerX - 30 * (1 - t), 390 - 46 * t);
    ctx.lineTo(towerX + 30 * (1 - t), 390 - 46 * t);
    ctx.stroke();
  }
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(towerX, 344); ctx.lineTo(towerX, 316); ctx.stroke();
  ctx.fillStyle = "#b8302e";
  const flutter = Math.sin(state.t * 5) * 4;
  ctx.beginPath();
  ctx.moveTo(towerX, 316); ctx.lineTo(towerX + 34, 323 + flutter); ctx.lineTo(towerX, 332);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd873"; ctx.fillRect(towerX - 6, 424, 12, 16);
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 2; ctx.strokeRect(towerX - 6, 424, 12, 16);
  ctx.beginPath(); ctx.moveTo(towerX, 424); ctx.lineTo(towerX, 440); ctx.stroke();
  vistaLabel(ctx, towerX, 290, "♞ Watchtower");
  // Windmill with turning sails.
  ctx.fillStyle = night ? "#4c4260" : "#e8dcc4";
  ctx.beginPath();
  ctx.moveTo(millX - 34, 512); ctx.lineTo(millX - 18, 402); ctx.lineTo(millX + 18, 402); ctx.lineTo(millX + 34, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = night ? "#54324a" : "#a84a3c";
  ctx.beginPath(); ctx.moveTo(millX - 26, 406); ctx.lineTo(millX, 368); ctx.lineTo(millX + 26, 406); ctx.closePath(); ctx.fill();
  // Stone skirt, door and lit windows on the mill body.
  ctx.fillStyle = night ? "#45455e" : "#9a958c";
  ctx.beginPath();
  ctx.moveTo(millX - 38, 514); ctx.lineTo(millX - 32, 486); ctx.lineTo(millX + 32, 486); ctx.lineTo(millX + 38, 514);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5d4630";
  ctx.beginPath(); ctx.roundRect(millX - 9, 476, 18, 34, 8); ctx.fill();
  ctx.fillStyle = "#ffd873";
  ctx.beginPath(); ctx.arc(millX + 4, 494, 2.4, 0, Math.PI * 2); ctx.fill();
  for (const wy of [430, 458]) {
    ctx.fillStyle = "#ffd873"; ctx.fillRect(millX - 6, wy, 12, 14);
    ctx.strokeStyle = "#7a5c42"; ctx.lineWidth = 2; ctx.strokeRect(millX - 6, wy, 12, 14);
  }
  ctx.strokeStyle = night ? "rgba(60,52,84,0.7)" : "rgba(170,150,116,0.8)";
  ctx.lineWidth = 2;
  for (const by of [420, 446, 472]) {
    ctx.beginPath(); ctx.moveTo(millX - 27, by); ctx.lineTo(millX + 27, by); ctx.stroke();
  }
  ctx.save();
  ctx.translate(millX, 398); ctx.rotate(state.t * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = night ? "#cfd6ee" : "#fff6e0";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(13, -14); ctx.lineTo(11, -66); ctx.lineTo(-3, -66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = night ? "rgba(90,100,140,0.8)" : "rgba(150,120,84,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(5, -64); ctx.stroke();
    for (const ry of [-24, -40, -54]) {
      ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(11, ry - 2); ctx.stroke();
    }
  }
  ctx.fillStyle = "#7a4a34";
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd873";
  ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  vistaLabel(ctx, millX, 300, "✦ Windmill Hill");
  // Mixed woodland on the hills: layered pines and round canopy trees,
  // nearer ones larger and darker so the slope gains depth.
  for (let i = 0; i < 34; i++) {
    const tx = ((i * 197) % 1500) - 110 - pan * 0.25;
    const ty = 492 + ((i * 61) % 104);
    const s = (0.55 + ((i * 37) % 10) / 13) * (0.75 + (ty - 492) / 220);
    ctx.fillStyle = "rgba(24,40,26,0.35)";
    ctx.beginPath(); ctx.ellipse(tx + 6 * s, ty + 3, 20 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    if (i % 3 === 2) {
      ctx.fillStyle = "#5d4630";
      ctx.fillRect(tx - 3 * s, ty - 22 * s, 6 * s, 22 * s);
      const canopy = night ? ["#274a34", "#2f563c", "#386344"] : ["#4a7d42", "#5c944e", "#74ac5c"];
      for (const [ox, oy, r, c] of [[-14, -30, 17, 0], [13, -32, 18, 0], [0, -46, 21, 1], [-6, -38, 13, 2]]) {
        ctx.fillStyle = canopy[c];
        ctx.beginPath(); ctx.arc(tx + ox * s, ty + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = night ? "rgba(255,200,120,0.5)" : "rgba(255,170,90,0.75)";
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(tx + (((i * 31 + k * 17) % 30) - 15) * s, ty - (28 + ((i + k * 13) % 22)) * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#4a3826";
      ctx.fillRect(tx - 2.6 * s, ty - 12 * s, 5.2 * s, 12 * s);
      const tiers = night ? ["#1d3a2c", "#244636", "#2c5240"] : ["#35603a", "#3f7444", "#4d8a50"];
      for (let t = 0; t < 3; t++) {
        const wHalf = (23 - t * 5.5) * s;
        const baseY = ty - t * 17 * s;
        ctx.fillStyle = tiers[t];
        ctx.beginPath();
        ctx.moveTo(tx, baseY - 34 * s);
        ctx.lineTo(tx - wHalf, baseY);
        ctx.quadraticCurveTo(tx, baseY - 7 * s, tx + wHalf, baseY);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = night ? "rgba(220,232,255,0.35)" : "rgba(255,240,200,0.5)";
      ctx.beginPath();
      ctx.moveTo(tx, ty - 68 * s); ctx.lineTo(tx - 6 * s, ty - 52 * s); ctx.lineTo(tx + 2 * s, ty - 54 * s);
      ctx.closePath(); ctx.fill();
    }
  }
}

function vistaSeaAndHarbor(ctx, state, pan, night) {
  // The Lantern Coast: sea, harbor roofs, the lighthouse and its beam.
  const seaY = 548;
  const g = ctx.createLinearGradient(0, seaY, 0, VIEW_H);
  g.addColorStop(0, night ? "#1d3a5e" : "#4d84a8");
  g.addColorStop(1, night ? "#12263f" : "#2e5f86");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(VIEW_W * 0.52 - pan * 0.35, seaY);
  ctx.quadraticCurveTo(VIEW_W * 0.78 - pan * 0.35, seaY - 26, VIEW_W + 60, seaY + 6);
  ctx.lineTo(VIEW_W + 60, VIEW_H); ctx.lineTo(VIEW_W * 0.44 - pan * 0.35, VIEW_H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,200,0.5)";
  for (let i = 0; i < 34; i++) {
    const wx = VIEW_W * 0.55 + ((i * 173) % 620) - pan * 0.35;
    const wy = seaY + 22 + ((i * 47) % 130);
    ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(state.t * 1.7 + i * 2.3));
    ctx.fillRect(wx, wy, 22, 2.6);
  }
  ctx.globalAlpha = 1;
  // Sun glitter path under the low sun, and foam along the shoreline.
  if (!night) {
    for (let i = 0; i < 26; i++) {
      const wy = seaY + 16 + i * 6;
      const spread = 26 + i * 4.6;
      const wx = VIEW_W * 0.72 - pan * 0.35 + Math.sin(i * 7.3 + state.t * 2) * spread * 0.4;
      ctx.fillStyle = `rgba(255,214,140,${0.5 - i * 0.014})`;
      ctx.fillRect(wx - spread / 2, wy, spread, 3);
    }
  }
  ctx.strokeStyle = "rgba(240,250,255,0.75)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(VIEW_W * 0.52 - pan * 0.35, seaY + 2);
  ctx.quadraticCurveTo(VIEW_W * 0.78 - pan * 0.35, seaY - 24, VIEW_W + 60, seaY + 8);
  ctx.stroke();
  ctx.strokeStyle = "rgba(240,250,255,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW_W * 0.54 - pan * 0.35, seaY + 16);
  ctx.quadraticCurveTo(VIEW_W * 0.8 - pan * 0.35, seaY - 6, VIEW_W + 60, seaY + 24);
  ctx.stroke();
  const lhX = 1128 - pan * 0.35, lhBase = 612;
  // Sweeping beam.
  const beamA = Math.sin(state.t * 0.45) * 0.5 - 0.35;
  ctx.save();
  ctx.translate(lhX, lhBase - 201); ctx.rotate(beamA);
  const bg = ctx.createLinearGradient(0, 0, -460, 0);
  bg.addColorStop(0, "rgba(255,236,170,0.55)"); bg.addColorStop(1, "rgba(255,236,170,0)");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-460, -52); ctx.lineTo(-460, 52); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Striped tower.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#c84a3c" : "#f4ead8";
    const wTop = 30 - i * 2.4, wBot = 30 - (i - 1) * 2.4;
    const yTop = lhBase - 34 * (i + 1), yBot = lhBase - 34 * i;
    ctx.beginPath();
    ctx.moveTo(lhX - wBot, yBot); ctx.lineTo(lhX - wTop, yTop);
    ctx.lineTo(lhX + wTop, yTop); ctx.lineTo(lhX + wBot, yBot);
    ctx.closePath(); ctx.fill();
  }
  // Gallery deck with railing, lamp room mullions, door and windows.
  ctx.fillStyle = "#3c3350";
  ctx.fillRect(lhX - 24, lhBase - 176, 48, 7);
  ctx.strokeStyle = "#3c3350"; ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(lhX + i * 7, lhBase - 176); ctx.lineTo(lhX + i * 7, lhBase - 188); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(lhX - 24, lhBase - 188); ctx.lineTo(lhX + 24, lhBase - 188); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(lhX, lhBase - 200, 3, lhX, lhBase - 200, 64);
  lampGlow.addColorStop(0, "rgba(255,236,170,0.9)"); lampGlow.addColorStop(1, "rgba(255,200,110,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lhX - 66, lhBase - 266, 132, 132);
  ctx.fillStyle = "#ffd873"; ctx.fillRect(lhX - 13, lhBase - 214, 26, 26);
  ctx.strokeStyle = "#3c3350"; ctx.lineWidth = 2.4; ctx.strokeRect(lhX - 13, lhBase - 214, 26, 26);
  ctx.beginPath(); ctx.moveTo(lhX, lhBase - 214); ctx.lineTo(lhX, lhBase - 188); ctx.stroke();
  ctx.fillStyle = "#3c3350";
  ctx.beginPath(); ctx.moveTo(lhX - 20, lhBase - 214); ctx.lineTo(lhX, lhBase - 242); ctx.lineTo(lhX + 20, lhBase - 214); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(lhX, lhBase - 246, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a3826";
  ctx.beginPath(); ctx.roundRect(lhX - 8, lhBase - 34, 16, 34, 7); ctx.fill();
  for (const wy of [lhBase - 84, lhBase - 128]) {
    ctx.fillStyle = "#ffd873"; ctx.fillRect(lhX - 5, wy, 10, 13);
    ctx.strokeStyle = "#7a5c42"; ctx.lineWidth = 1.8; ctx.strokeRect(lhX - 5, wy, 10, 13);
  }
  // Rocks and foam at the lighthouse foot.
  ctx.fillStyle = night ? "#33334c" : "#6e7a86";
  for (const [ox, s] of [[-40, 1], [34, 0.8], [-16, 0.6]]) {
    ctx.beginPath();
    ctx.moveTo(lhX + ox - 20 * s, lhBase + 8);
    ctx.quadraticCurveTo(lhX + ox, lhBase - 16 * s, lhX + ox + 22 * s, lhBase + 8);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "rgba(240,250,255,0.7)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(lhX, lhBase + 10, 58, 8, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  vistaLabel(ctx, lhX, lhBase - 288, "☀ Ember Lighthouse");
  // Harbor roofs + a sailboat on the water.
  ctx.fillStyle = night ? "#2c2c48" : "#8a6a52";
  for (let i = 0; i < 5; i++) {
    const hx = 790 + i * 56 - pan * 0.35, hy = 586 + (i % 2) * 14;
    ctx.fillRect(hx, hy, 42, 30);
    ctx.beginPath(); ctx.moveTo(hx - 5, hy); ctx.lineTo(hx + 21, hy - 22); ctx.lineTo(hx + 47, hy); ctx.closePath();
    ctx.fillStyle = night ? "#54324a" : "#a84a3c"; ctx.fill();
    ctx.fillStyle = "#ffd873"; ctx.fillRect(hx + 15, hy + 10, 11, 12);
    ctx.fillStyle = night ? "#2c2c48" : "#8a6a52";
  }
  vistaLabel(ctx, 900 - pan * 0.35, 532, "⚓ Lantern Harbor");
  // Pier posts, moored rowboats and a second sail far out.
  ctx.strokeStyle = "#5d4630"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(806 - pan * 0.35, 624); ctx.lineTo(806 - pan * 0.35, 652);
  ctx.moveTo(846 - pan * 0.35, 628); ctx.lineTo(846 - pan * 0.35, 656);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(782 - pan * 0.35, 622); ctx.lineTo(872 - pan * 0.35, 626); ctx.stroke();
  for (const [bx, by, s, hull] of [[1186, 600, 0.62, "#4a6a8a"], [700, 664, 0.8, "#7e3b2e"]]) {
    const px = bx - pan * 0.35 + Math.sin(state.t * 0.5 + bx) * 8;
    const py = by + Math.sin(state.t * 1.4 + bx) * 2.4;
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(px - 30 * s, py); ctx.lineTo(px + 34 * s, py); ctx.lineTo(px + 20 * s, py + 13 * s); ctx.lineTo(px - 18 * s, py + 13 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff6e0";
    ctx.beginPath();
    ctx.moveTo(px, py - 50 * s); ctx.lineTo(px, py - 3 * s); ctx.lineTo(px + 28 * s, py - 3 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(240,250,255,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py + 15 * s, 34 * s, 5 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  const boatX = 1010 - pan * 0.35 + Math.sin(state.t * 0.4) * 16, boatY = 652 + Math.sin(state.t * 1.6) * 3;
  ctx.fillStyle = "#7e3b2e";
  ctx.beginPath(); ctx.moveTo(boatX - 34, boatY); ctx.lineTo(boatX + 38, boatY); ctx.lineTo(boatX + 24, boatY + 15); ctx.lineTo(boatX - 22, boatY + 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff6e0";
  ctx.beginPath(); ctx.moveTo(boatX, boatY - 58); ctx.lineTo(boatX, boatY - 4); ctx.lineTo(boatX + 34, boatY - 4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(boatX - 3, boatY - 50); ctx.lineTo(boatX - 3, boatY - 4); ctx.lineTo(boatX - 27, boatY - 4); ctx.closePath(); ctx.fill();
}

function vistaRouteRoad(ctx, pan) {
  // The golden route winding from the keeper's hill to every landmark.
  ctx.strokeStyle = "rgba(255,216,115,0.9)";
  ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -pan * 0.2;
  ctx.beginPath();
  ctx.moveTo(430, VIEW_H + 10);
  ctx.quadraticCurveTo(500 - pan * 0.3, 620, 700 - pan * 0.3, 566);
  ctx.quadraticCurveTo(880 - pan * 0.3, 520, 960 - pan * 0.28, 500);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,216,115,0.6)"; ctx.lineWidth = 3.4; ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(700 - pan * 0.3, 566);
  ctx.quadraticCurveTo(520 - pan * 0.27, 528, 338 - pan * 0.25, 500);
  ctx.stroke();
  ctx.setLineDash([]);
}

function vistaForegroundKeeper(ctx, state) {
  // Foreground hill, lantern posts, signpost and the keeper from behind.
  const fg = ctx.createLinearGradient(0, 590, 0, VIEW_H);
  fg.addColorStop(0, "#3d633c");
  fg.addColorStop(0.5, "#2e4a30");
  fg.addColorStop(1, "#20361f");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-60, VIEW_H + 10);
  ctx.quadraticCurveTo(300, 596, 640, 648);
  ctx.quadraticCurveTo(980, 700, VIEW_W + 60, 664);
  ctx.lineTo(VIEW_W + 60, VIEW_H + 10);
  ctx.closePath(); ctx.fill();
  // Golden rim light along the hill crest.
  ctx.strokeStyle = "rgba(255,205,130,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, 668);
  ctx.quadraticCurveTo(300, 596, 640, 648);
  ctx.quadraticCurveTo(980, 700, VIEW_W + 60, 664);
  ctx.stroke();
  // Stepping-stone path up to the lookout.
  for (let i = 0; i < 7; i++) {
    const px = 470 + i * 34, py = 700 - i * 7;
    ctx.fillStyle = i % 2 ? "#8d877a" : "#7c7668";
    ctx.beginPath(); ctx.ellipse(px, py, 17 - i, 6, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,240,210,0.35)";
    ctx.beginPath(); ctx.ellipse(px - 4, py - 2, 9 - i * 0.6, 2.6, -0.08, 0, Math.PI * 2); ctx.fill();
  }
  // Split-rail fence trailing off both sides of the lookout.
  ctx.strokeStyle = "#5d4630";
  for (const [x0, y0, x1, y1] of [[-20, 676, 300, 640], [820, 682, 1300, 664]]) {
    ctx.lineWidth = 5;
    for (const off of [0, 16]) {
      ctx.beginPath(); ctx.moveTo(x0, y0 + off); ctx.lineTo(x1, y1 + off); ctx.stroke();
    }
    ctx.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      const px = x0 + (x1 - x0) * (i / 4);
      const py = y0 + (y1 - y0) * (i / 4);
      ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(px, py + 30); ctx.stroke();
    }
  }
  // Grass tufts, wildflowers and rocks in the near ground.
  for (let i = 0; i < 130; i++) {
    const gx = (i * 149) % VIEW_W, gy = 640 + ((i * 53) % 74);
    const sway = Math.sin(state.t * 1.6 + i * 1.3) * 2;
    ctx.strokeStyle = i % 4 ? "#4d7d48" : "#6fa05c";
    ctx.lineWidth = 2.2;
    for (const lean of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy + 10);
      ctx.quadraticCurveTo(gx + lean * 0.4, gy + 2, gx + lean + sway, gy - 6 - ((i * 7) % 6));
      ctx.stroke();
    }
    if (i % 5 === 0) {
      ctx.fillStyle = ["#ffb7c9", "#ffd873", "#c9b8ff", "#ffffff"][i % 4];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(gx + 8 + Math.cos(a) * 3.4, gy + 4 + Math.sin(a) * 3.4, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#e8a83c";
      ctx.beginPath(); ctx.arc(gx + 8, gy + 4, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const [rx, ry, s] of [[120, 706, 1], [700, 714, 0.8], [1180, 700, 1.15]]) {
    ctx.fillStyle = "#6e7a72";
    ctx.beginPath();
    ctx.moveTo(rx - 26 * s, ry); ctx.quadraticCurveTo(rx - 8 * s, ry - 22 * s, rx + 12 * s, ry - 14 * s);
    ctx.quadraticCurveTo(rx + 28 * s, ry - 6 * s, rx + 26 * s, ry);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,240,210,0.4)";
    ctx.beginPath(); ctx.ellipse(rx - 6 * s, ry - 14 * s, 11 * s, 4 * s, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const lx of [210, 1030]) {
    ctx.fillStyle = "#4a3826"; ctx.fillRect(lx, 606, 7, 74);
    const lg = ctx.createRadialGradient(lx + 3, 596, 2, lx + 3, 596, 58);
    lg.addColorStop(0, "rgba(255,224,150,0.95)"); lg.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = lg; ctx.fillRect(lx - 56, 538, 118, 118);
    ctx.fillStyle = "#ffd873"; ctx.fillRect(lx - 7, 584, 21, 26);
    ctx.strokeStyle = "#3c2c1c"; ctx.lineWidth = 2.4; ctx.strokeRect(lx - 7, 584, 21, 26);
  }
  // Signpost naming the road ahead.
  ctx.fillStyle = "#5d4630"; ctx.fillRect(560, 612, 8, 76);
  ctx.fillStyle = "#8a6a42";
  ctx.beginPath(); ctx.roundRect(486, 600, 196, 34, 7); ctx.fill();
  ctx.strokeStyle = "#5d4630"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#fff3c4"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("Shrine of Three Flames →", 584, 623);
  ctx.textAlign = "left";
  // The Lantern Keeper from behind: hooded cloak with folds and gold hem,
  // fluttering scarf, belt and satchel, sword at the hip, lantern raised.
  const kx = 408, ky = 632, sway = Math.sin(state.t * 1.8) * 2;
  ctx.fillStyle = "rgba(20,16,30,0.42)";
  ctx.beginPath(); ctx.ellipse(kx + 10, ky + 46, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Scarf tails streaming in the hill wind.
  ctx.fillStyle = "#e8a83c";
  for (const [len, droop] of [[86, 16], [66, 30]]) {
    const wave = Math.sin(state.t * 3.2 + len) * 7;
    ctx.beginPath();
    ctx.moveTo(kx - 12, ky - 54);
    ctx.quadraticCurveTo(kx - len * 0.55, ky - 58 + wave, kx - len, ky - 44 + droop + wave);
    ctx.quadraticCurveTo(kx - len * 0.55, ky - 44 + wave, kx - 10, ky - 40);
    ctx.closePath(); ctx.fill();
  }
  // Cloak body with a lit shoulder and shaded folds.
  const cloak = ctx.createLinearGradient(kx - 44, ky - 70, kx + 46, ky + 46);
  cloak.addColorStop(0, "#d6453e");
  cloak.addColorStop(0.5, "#b8302e");
  cloak.addColorStop(1, "#7e1f22");
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(kx - 42, ky + 44);
  ctx.quadraticCurveTo(kx - 38 + sway, ky - 48, kx - 6, ky - 64);
  ctx.quadraticCurveTo(kx + 30 + sway, ky - 58, kx + 38, ky - 18);
  ctx.quadraticCurveTo(kx + 44, ky + 16, kx + 42, ky + 44);
  ctx.quadraticCurveTo(kx, ky + 34, kx - 42, ky + 44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,18,20,0.65)";
  ctx.lineWidth = 3;
  for (const fx of [-24, -8, 10, 26]) {
    ctx.beginPath();
    ctx.moveTo(kx + fx * 0.55 + sway * 0.5, ky - 34);
    ctx.quadraticCurveTo(kx + fx, ky + 4, kx + fx * 1.25, ky + 40);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,190,130,0.75)";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(kx - 36 + sway, ky - 30);
  ctx.quadraticCurveTo(kx - 40, ky + 8, kx - 40, ky + 42);
  ctx.stroke();
  // Gold hem trim and a stitched lantern emblem on the back.
  ctx.strokeStyle = "#e8b84e"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(kx - 40, ky + 38);
  ctx.quadraticCurveTo(kx, ky + 28, kx + 40, ky + 38);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,216,115,0.9)"; ctx.lineWidth = 2.6;
  ctx.strokeRect(kx - 9, ky - 26, 18, 24);
  ctx.fillStyle = "#ffd873";
  ctx.beginPath(); ctx.arc(kx, ky - 14, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(kx, ky - 32); ctx.lineTo(kx, ky - 26); ctx.stroke();
  // Belt, satchel and potion flask.
  ctx.fillStyle = "#5d4630";
  ctx.fillRect(kx - 34, ky + 8, 68, 10);
  ctx.fillStyle = "#e8b84e"; ctx.fillRect(kx - 6, ky + 9, 12, 8);
  ctx.fillStyle = "#7a5c42";
  ctx.beginPath(); ctx.roundRect(kx + 20, ky + 16, 24, 26, 5); ctx.fill();
  ctx.fillStyle = "#5d4630"; ctx.fillRect(kx + 20, ky + 16, 24, 9);
  ctx.fillStyle = "#ffd873"; ctx.beginPath(); ctx.arc(kx + 32, ky + 28, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7ec8e3";
  ctx.beginPath(); ctx.arc(kx - 28, ky + 26, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(kx - 31, ky + 14, 6, 7);
  // Hood with a darker inner cowl and a hint of hair.
  ctx.fillStyle = "#a02828";
  ctx.beginPath();
  ctx.moveTo(kx - 24 + sway, ky - 58);
  ctx.quadraticCurveTo(kx - 26 + sway, ky - 92, kx + 4 + sway, ky - 104);
  ctx.quadraticCurveTo(kx + 26 + sway, ky - 94, kx + 24 + sway, ky - 58);
  ctx.quadraticCurveTo(kx + sway, ky - 46, kx - 24 + sway, ky - 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e1a1e";
  ctx.beginPath(); ctx.arc(kx + sway, ky - 70, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a2c20";
  ctx.beginPath(); ctx.arc(kx + sway, ky - 66, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,190,130,0.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(kx + sway, ky - 72, 26, Math.PI * 0.95, Math.PI * 1.55); ctx.stroke();
  ctx.fillStyle = "#e8a83c";
  ctx.beginPath(); ctx.ellipse(kx + sway, ky - 48, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Arm reaching out to the raised lantern.
  ctx.strokeStyle = "#8e2222"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(kx - 26, ky - 30); ctx.quadraticCurveTo(kx - 48, ky - 18, kx - 54, ky - 2); ctx.stroke();
  ctx.lineCap = "butt";
  // Sword resting at the right hip, blade catching the light.
  ctx.strokeStyle = "#e8eef7"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(kx + 36, ky + 12); ctx.lineTo(kx + 70, ky + 48); ctx.stroke();
  ctx.strokeStyle = "#e8b84e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(kx + 28, ky + 18); ctx.lineTo(kx + 42, ky + 4); ctx.stroke();
  ctx.strokeStyle = "#5d4630"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(kx + 34, ky + 10); ctx.lineTo(kx + 44, ky - 2); ctx.stroke();
  // The lantern itself: framed glass, bright core, hanging ring.
  const kg = ctx.createRadialGradient(kx - 54, ky + 8, 2, kx - 54, ky + 8, 84);
  kg.addColorStop(0, "rgba(255,230,160,0.95)"); kg.addColorStop(1, "rgba(255,170,70,0)");
  ctx.fillStyle = kg; ctx.fillRect(kx - 140, ky - 78, 172, 172);
  ctx.strokeStyle = "#3c2c1c"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(kx - 54, ky - 8, 6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = "#ffd873"; ctx.fillRect(kx - 66, ky - 2, 24, 30);
  ctx.fillStyle = "#fff3c4"; ctx.fillRect(kx - 60, ky + 3, 12, 20);
  ctx.strokeRect(kx - 66, ky - 2, 24, 30);
  ctx.beginPath(); ctx.moveTo(kx - 54, ky - 2); ctx.lineTo(kx - 54, ky + 28); ctx.stroke();
  ctx.fillStyle = "#3c2c1c";
  ctx.fillRect(kx - 69, ky - 7, 30, 6);
  ctx.fillRect(kx - 69, ky + 27, 30, 5);
}

export function drawHorizonVista(ctx, state) {
  const pan = clamp(state.vistaPan || 0, -260, 260);
  const ph = state.dayPhase ?? 0.78;
  const night = ph < 0.12 || ph > 0.93;
  vistaSky(ctx, state, pan);
  vistaPeaks(ctx, pan, night);
  vistaMidHills(ctx, state, pan, night);
  vistaSeaAndHarbor(ctx, state, pan, night);
  vistaRouteRoad(ctx, pan);
  vistaForegroundKeeper(ctx, state);
  // Soft vignette to seat the panorama like a painted backdrop.
  const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H * 0.46, VIEW_H * 0.42, VIEW_W / 2, VIEW_H * 0.52, VIEW_W * 0.72);
  vig.addColorStop(0, "rgba(24,16,36,0)");
  vig.addColorStop(1, "rgba(24,16,36,0.34)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Caption: where you stand and how to leave.
  ctx.fillStyle = "rgba(16,18,34,0.78)";
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 330, VIEW_H - 50, 660, 38, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,216,115,0.75)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#fff3c4"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(`${state.vista?.name || "Lookout"} · ←/→ pan the horizon · V return to the road`, VIEW_W / 2, VIEW_H - 25);
  ctx.textAlign = "left";
}
