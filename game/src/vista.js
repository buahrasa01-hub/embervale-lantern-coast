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
  if (night) { g.addColorStop(0, "#141c38"); g.addColorStop(0.6, "#2c3a63"); g.addColorStop(1, "#7a5a78"); }
  else { g.addColorStop(0, "#7fb2dd"); g.addColorStop(0.45, "#f2c98a"); g.addColorStop(0.8, "#ffb877"); g.addColorStop(1, "#ffd9a0"); }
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
  // Cloud bands and birds.
  ctx.fillStyle = night ? "rgba(220,228,255,0.16)" : "rgba(255,244,224,0.55)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 330 - pan * 0.08 + state.t * 6) % (VIEW_W + 420)) - 210;
    const cy = 60 + (i % 3) * 62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 8, 110, 15, 0, 0, Math.PI * 2);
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
  // Far snow range: Frostpeak and the Crystal Highland on the horizon.
  ctx.fillStyle = night ? "#2a3560" : "#8fa8c8";
  ctx.beginPath();
  ctx.moveTo(-80 - pan * 0.12, 500);
  const peaks = [[60, 300], [210, 392], [360, 252], [520, 380], [690, 292], [850, 398], [1010, 272], [1180, 386], [1360, 318]];
  for (const [x, y] of peaks) ctx.lineTo(x - pan * 0.12, y);
  ctx.lineTo(VIEW_W + 80, 500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = night ? "#cdd8f2" : "#ffffff";
  for (const [x, y] of peaks.filter((_, i) => i % 2 === 0)) {
    const px = x - pan * 0.12;
    ctx.beginPath();
    ctx.moveTo(px - 34, y + 42); ctx.lineTo(px, y); ctx.lineTo(px + 34, y + 42);
    ctx.lineTo(px + 12, y + 30); ctx.lineTo(px, y + 44); ctx.lineTo(px - 14, y + 28);
    ctx.closePath(); ctx.fill();
  }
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
  ctx.fillStyle = night ? "#27403c" : "#5d8a52";
  ctx.beginPath();
  ctx.moveTo(-60, 580);
  ctx.quadraticCurveTo(240 - pan * 0.25, 428, 560 - pan * 0.25, 500);
  ctx.quadraticCurveTo(880 - pan * 0.25, 436, VIEW_W + 60, 556);
  ctx.lineTo(VIEW_W + 60, VIEW_H); ctx.lineTo(-60, VIEW_H);
  ctx.closePath(); ctx.fill();
  const shrineX = 330 - pan * 0.25, towerX = 640 - pan * 0.25, millX = 960 - pan * 0.25;
  // Shrine of Three Flames: three pillars, three lit flames.
  ctx.fillStyle = night ? "#4a4a63" : "#9a958c";
  for (let i = -1; i <= 1; i++) ctx.fillRect(shrineX + i * 44 - 11, 408, 22, 78);
  ctx.fillRect(shrineX - 66, 486, 132, 14);
  for (let i = -1; i <= 1; i++) {
    const fx = shrineX + i * 44, fy = 396 + Math.sin(state.t * 6 + i * 2) * 3;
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
  vistaLabel(ctx, shrineX, 372, "♨ Shrine of Three Flames");
  // Watchtower.
  ctx.fillStyle = night ? "#3c3350" : "#7a5c42";
  ctx.fillRect(towerX - 17, 404, 34, 92);
  ctx.beginPath();
  ctx.moveTo(towerX - 30, 408); ctx.lineTo(towerX, 362); ctx.lineTo(towerX + 30, 408);
  ctx.closePath(); ctx.fillStyle = night ? "#54324a" : "#a84a3c"; ctx.fill();
  ctx.fillStyle = "#ffd873"; ctx.fillRect(towerX - 6, 424, 12, 16);
  vistaLabel(ctx, towerX, 336, "♞ Watchtower");
  // Windmill with turning sails.
  ctx.fillStyle = night ? "#4c4260" : "#e8dcc4";
  ctx.beginPath();
  ctx.moveTo(millX - 34, 512); ctx.lineTo(millX - 18, 402); ctx.lineTo(millX + 18, 402); ctx.lineTo(millX + 34, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = night ? "#54324a" : "#a84a3c";
  ctx.beginPath(); ctx.moveTo(millX - 26, 406); ctx.lineTo(millX, 368); ctx.lineTo(millX + 26, 406); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(millX, 398); ctx.rotate(state.t * 0.55);
  ctx.fillStyle = night ? "#cfd6ee" : "#fff6e0";
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(13, -14); ctx.lineTo(11, -66); ctx.lineTo(-3, -66);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  vistaLabel(ctx, millX, 300, "✦ Windmill Hill");
  // Pine silhouettes scattered on the hills.
  ctx.fillStyle = night ? "#1d3028" : "#3c6b3e";
  for (let i = 0; i < 26; i++) {
    const tx = ((i * 197) % 1500) - 110 - pan * 0.25;
    const ty = 500 + ((i * 61) % 90);
    const s = 0.7 + ((i * 37) % 10) / 14;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 52 * s); ctx.lineTo(tx - 20 * s, ty); ctx.lineTo(tx + 20 * s, ty);
    ctx.closePath(); ctx.fill();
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
  const lhX = 1128 - pan * 0.35, lhBase = 612;
  // Sweeping beam.
  const beamA = Math.sin(state.t * 0.45) * 0.5 - 0.35;
  ctx.save();
  ctx.translate(lhX, lhBase - 168); ctx.rotate(beamA);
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
  ctx.fillStyle = "#ffd873"; ctx.fillRect(lhX - 13, lhBase - 196, 26, 26);
  ctx.fillStyle = "#3c3350";
  ctx.beginPath(); ctx.moveTo(lhX - 20, lhBase - 196); ctx.lineTo(lhX, lhBase - 224); ctx.lineTo(lhX + 20, lhBase - 196); ctx.closePath(); ctx.fill();
  vistaLabel(ctx, lhX, lhBase - 252, "☀ Ember Lighthouse");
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
  ctx.strokeStyle = "rgba(255,216,115,0.55)"; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(700 - pan * 0.3, 566);
  ctx.quadraticCurveTo(520 - pan * 0.27, 528, 338 - pan * 0.25, 500);
  ctx.stroke();
}

function vistaForegroundKeeper(ctx, state) {
  // Foreground hill, lantern posts, signpost and the keeper from behind.
  ctx.fillStyle = "#2e4a30";
  ctx.beginPath();
  ctx.moveTo(-60, VIEW_H + 10);
  ctx.quadraticCurveTo(300, 596, 640, 648);
  ctx.quadraticCurveTo(980, 700, VIEW_W + 60, 664);
  ctx.lineTo(VIEW_W + 60, VIEW_H + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3c6b3e";
  for (let i = 0; i < 90; i++) {
    const gx = (i * 149) % VIEW_W, gy = 648 + ((i * 53) % 64);
    ctx.fillRect(gx, gy, 3, 11);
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
  // The Lantern Keeper, cloak and lantern, looking over the vale.
  const kx = 408, ky = 632, sway = Math.sin(state.t * 1.8) * 2;
  ctx.fillStyle = "rgba(20,16,30,0.4)";
  ctx.beginPath(); ctx.ellipse(kx, ky + 42, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b8302e";
  ctx.beginPath();
  ctx.moveTo(kx - 40, ky + 42);
  ctx.quadraticCurveTo(kx - 34 + sway, ky - 52, kx, ky - 66);
  ctx.quadraticCurveTo(kx + 34 + sway, ky - 52, kx + 40, ky + 42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8e2222";
  ctx.beginPath(); ctx.arc(kx + sway, ky - 72, 25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8eef7"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(kx + 34, ky + 6); ctx.lineTo(kx + 72, ky + 44); ctx.stroke();
  const kg = ctx.createRadialGradient(kx - 52, ky + 2, 2, kx - 52, ky + 2, 74);
  kg.addColorStop(0, "rgba(255,230,160,0.95)"); kg.addColorStop(1, "rgba(255,170,70,0)");
  ctx.fillStyle = kg; ctx.fillRect(kx - 128, ky - 74, 152, 152);
  ctx.fillStyle = "#ffd873"; ctx.fillRect(kx - 63, ky - 12, 22, 28);
  ctx.strokeStyle = "#3c2c1c"; ctx.lineWidth = 2.6; ctx.strokeRect(kx - 63, ky - 12, 22, 28);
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
  // Caption: where you stand and how to leave.
  ctx.fillStyle = "rgba(16,18,34,0.78)";
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 330, VIEW_H - 50, 660, 38, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,216,115,0.75)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#fff3c4"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(`${state.vista?.name || "Lookout"} · ←/→ pan the horizon · V return to the road`, VIEW_W / 2, VIEW_H - 25);
  ctx.textAlign = "left";
}
