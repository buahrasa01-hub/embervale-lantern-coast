// All drawing: the vale, its people and beasts, the HUD, the maps and the
// title screen. Pure canvas, every sprite procedural — no image files.

import {
  VIEW_W, VIEW_H, WORLD_W, WORLD_H, LANDMARKS, ROUTES, HOUSES,
  SHRINE_LANTERNS, landmark, clamp, dist,
} from "./config.js";

const TAU = Math.PI * 2;

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = "rgba(30,45,25,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.36, 0, 0, TAU);
  ctx.fill();
}

function lanternGlow(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(255,205,110,${alpha})`);
  g.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function drawHouse(ctx, h, t) {
  shadow(ctx, h.x + h.w / 2, h.y + h.h + 8, h.w * 0.58);
  ctx.fillStyle = h.wall;
  ctx.fillRect(h.x, h.y + 26, h.w, h.h - 26);
  ctx.fillStyle = "rgba(120,90,50,0.35)";
  ctx.fillRect(h.x, h.y + h.h - 12, h.w, 12);
  // Roof with a ridge highlight.
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - 12, h.y + 34);
  ctx.lineTo(h.x + h.w / 2, h.y - 26);
  ctx.lineTo(h.x + h.w + 12, h.y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 2, h.y - 26);
  ctx.lineTo(h.x + h.w + 12, h.y + 34);
  ctx.stroke();
  // Door, windows, a lit lantern by the step.
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(h.x + h.w / 2 - 13, h.y + h.h - 44, 26, 44);
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(h.x + 16, h.y + 46, 20, 20);
  ctx.fillRect(h.x + h.w - 36, h.y + 46, 20, 20);
  ctx.strokeStyle = "#6b4a2f";
  ctx.lineWidth = 2;
  ctx.strokeRect(h.x + 16, h.y + 46, 20, 20);
  ctx.strokeRect(h.x + h.w - 36, h.y + 46, 20, 20);
  lanternGlow(ctx, h.x + h.w / 2 + 24, h.y + h.h - 30, 46, 0.5 + Math.sin(t * 3 + h.x) * 0.08);
  ctx.fillStyle = "#ffca6a";
  ctx.beginPath();
  ctx.arc(h.x + h.w / 2 + 24, h.y + h.h - 30, 5, 0, TAU);
  ctx.fill();
  // Chimney smoke, three drifting puffs.
  ctx.fillStyle = "#8a7a68";
  ctx.fillRect(h.x + h.w - 30, h.y - 18, 14, 26);
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.16 + i / 3 + h.x * 0.001) % 1;
    ctx.fillStyle = `rgba(245,245,245,${0.5 * (1 - p)})`;
    ctx.beginPath();
    ctx.arc(h.x + h.w - 23 + p * 26, h.y - 26 - p * 52, 7 + p * 13, 0, TAU);
    ctx.fill();
  }
}

export function drawWindmill(ctx, t) {
  const m = landmark("windmill");
  shadow(ctx, m.x, m.y + 96, 74);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(m.x - 52, m.y + 96);
  ctx.lineTo(m.x - 30, m.y - 84);
  ctx.lineTo(m.x + 30, m.y - 84);
  ctx.lineTo(m.x + 52, m.y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a34a3a";
  ctx.beginPath();
  ctx.moveTo(m.x - 40, m.y - 80);
  ctx.lineTo(m.x, m.y - 128);
  ctx.lineTo(m.x + 40, m.y - 80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(m.x - 14, m.y + 52, 28, 44);
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(m.x - 10, m.y - 40, 20, 22);
  // Four sails turning slowly.
  ctx.save();
  ctx.translate(m.x, m.y - 66);
  ctx.rotate(t * 0.45);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#f4ead2";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -16);
    ctx.lineTo(14, -104);
    ctx.lineTo(0, -112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -112);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#6b4a2f";
  ctx.beginPath();
  ctx.arc(m.x, m.y - 66, 9, 0, TAU);
  ctx.fill();
}

export function drawLighthouse(ctx, t) {
  const m = landmark("lighthouse");
  shadow(ctx, m.x, m.y + 110, 66);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#e8e2d4" : "#c94f42";
    const wTop = 34 - i * 3;
    const wBot = 37 - i * 3;
    const y = m.y + 104 - i * 38;
    ctx.beginPath();
    ctx.moveTo(m.x - wBot, y);
    ctx.lineTo(m.x - wTop, y - 38);
    ctx.lineTo(m.x + wTop, y - 38);
    ctx.lineTo(m.x + wBot, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#33404f";
  ctx.fillRect(m.x - 24, m.y - 122, 48, 36);
  ctx.fillStyle = "#ffd873";
  ctx.fillRect(m.x - 15, m.y - 116, 30, 24);
  ctx.fillStyle = "#22303f";
  ctx.beginPath();
  ctx.moveTo(m.x - 30, m.y - 122);
  ctx.lineTo(m.x, m.y - 152);
  ctx.lineTo(m.x + 30, m.y - 122);
  ctx.closePath();
  ctx.fill();
  // The beam sweeps the coast.
  const a = t * 0.5;
  const grad = ctx.createRadialGradient(m.x, m.y - 104, 8, m.x, m.y - 104, 430);
  grad.addColorStop(0, "rgba(255,225,140,0.42)");
  grad.addColorStop(1, "rgba(255,225,140,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(m.x, m.y - 104);
  ctx.arc(m.x, m.y - 104, 430, a - 0.16, a + 0.16);
  ctx.closePath();
  ctx.fill();
  lanternGlow(ctx, m.x, m.y - 104, 90, 0.65);
}

export function drawShrine(ctx, lit, t) {
  const m = landmark("shrine");
  shadow(ctx, m.x, m.y + 60, 150);
  ctx.fillStyle = "#cfc4a8";
  ctx.beginPath();
  ctx.ellipse(m.x, m.y + 34, 190, 62, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#bcae8e";
  ctx.beginPath();
  ctx.ellipse(m.x, m.y + 26, 150, 48, 0, 0, TAU);
  ctx.fill();
  // Standing stones.
  for (let i = -2; i <= 2; i++) {
    const x = m.x + i * 74;
    const hgt = 96 - Math.abs(i) * 16;
    ctx.fillStyle = "#9a958a";
    ctx.beginPath();
    ctx.moveTo(x - 17, m.y + 30);
    ctx.lineTo(x - 13, m.y + 30 - hgt);
    ctx.quadraticCurveTo(x, m.y + 18 - hgt, x + 13, m.y + 30 - hgt);
    ctx.lineTo(x + 17, m.y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(x - 13, m.y + 30 - hgt, 7, hgt);
  }
  SHRINE_LANTERNS.forEach((l, i) => {
    ctx.fillStyle = "#5a4a38";
    ctx.fillRect(l.x - 4, l.y - 6, 8, 44);
    ctx.fillStyle = "#33404f";
    ctx.fillRect(l.x - 13, l.y - 34, 26, 30);
    if (lit[i]) {
      lanternGlow(ctx, l.x, l.y - 19, 96, 0.75 + Math.sin(t * 4 + i) * 0.1);
      ctx.fillStyle = "#ffd873";
      ctx.fillRect(l.x - 8, l.y - 29, 16, 20);
    } else {
      ctx.fillStyle = "#6a7684";
      ctx.fillRect(l.x - 8, l.y - 29, 16, 20);
    }
  });
}

export function drawCave(ctx, t) {
  const m = landmark("cave");
  shadow(ctx, m.x, m.y + 78, 150);
  ctx.fillStyle = "#7d7a74";
  ctx.beginPath();
  ctx.moveTo(m.x - 170, m.y + 78);
  ctx.quadraticCurveTo(m.x - 120, m.y - 120, m.x, m.y - 138);
  ctx.quadraticCurveTo(m.x + 130, m.y - 116, m.x + 170, m.y + 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8f8b82";
  ctx.beginPath();
  ctx.moveTo(m.x - 170, m.y + 78);
  ctx.quadraticCurveTo(m.x - 120, m.y - 120, m.x - 10, m.y - 136);
  ctx.lineTo(m.x - 30, m.y + 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#241f2e";
  ctx.beginPath();
  ctx.moveTo(m.x - 56, m.y + 78);
  ctx.quadraticCurveTo(m.x - 52, m.y - 44, m.x, m.y - 58);
  ctx.quadraticCurveTo(m.x + 52, m.y - 44, m.x + 56, m.y + 78);
  ctx.closePath();
  ctx.fill();
  // Crystal glints in the dark.
  for (let i = 0; i < 6; i++) {
    const gx = m.x - 36 + i * 15;
    const gy = m.y + 44 - (i % 3) * 22;
    ctx.fillStyle = `rgba(170,140,255,${0.55 + Math.sin(t * 2.4 + i * 1.7) * 0.35})`;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 13);
    ctx.lineTo(gx + 5, gy);
    ctx.lineTo(gx, gy + 9);
    ctx.lineTo(gx - 5, gy);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawTree(ctx, tree) {
  shadow(ctx, tree.x, tree.y + 6, tree.r * 0.9);
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(tree.x - 4, tree.y - 16, 8, 22);
  if (tree.pine) {
    const greens = ["#2f6b3e", "#35784a", "#2a5f38"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      const w = tree.r * (1.05 - i * 0.26);
      const y = tree.y - 14 - i * tree.r * 0.62;
      ctx.beginPath();
      ctx.moveTo(tree.x - w, y);
      ctx.lineTo(tree.x, y - tree.r * 1.05);
      ctx.lineTo(tree.x + w, y);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    const greens = ["#4d8a3d", "#5b9a46", "#6cab52"];
    const blobs = [[0, -34, 1], [-0.62, -18, 0.72], [0.62, -18, 0.72], [0, -52, 0.78]];
    blobs.forEach(([dx, dy, s], i) => {
      ctx.fillStyle = greens[(i + (tree.hue > 0.5 ? 1 : 0)) % 3];
      ctx.beginPath();
      ctx.arc(tree.x + dx * tree.r, tree.y + dy * (tree.r / 30), tree.r * s, 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(255,240,170,0.35)";
    ctx.beginPath();
    ctx.arc(tree.x - tree.r * 0.3, tree.y - tree.r * 1.5, tree.r * 0.34, 0, TAU);
    ctx.fill();
  }
}

export function drawRock(ctx, rock) {
  shadow(ctx, rock.x, rock.y + 5, rock.r);
  ctx.fillStyle = "#8f8b82";
  ctx.beginPath();
  ctx.moveTo(rock.x - rock.r, rock.y + 6);
  ctx.lineTo(rock.x - rock.r * 0.5, rock.y - rock.r * 0.8);
  ctx.lineTo(rock.x + rock.r * 0.3, rock.y - rock.r);
  ctx.lineTo(rock.x + rock.r, rock.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.moveTo(rock.x - rock.r * 0.5, rock.y - rock.r * 0.8);
  ctx.lineTo(rock.x + rock.r * 0.3, rock.y - rock.r);
  ctx.lineTo(rock.x + rock.r * 0.1, rock.y - rock.r * 0.2);
  ctx.closePath();
  ctx.fill();
}

export function drawCrystal(ctx, c, t) {
  const bob = Math.sin(t * 2 + c.x * 0.01) * 2;
  ctx.fillStyle = "rgba(150,115,240,0.85)";
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - c.s + bob);
  ctx.lineTo(c.x + c.s * 0.36, c.y + bob);
  ctx.lineTo(c.x, c.y + c.s * 0.5 + bob);
  ctx.lineTo(c.x - c.s * 0.36, c.y + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(230,215,255,0.9)";
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - c.s + bob);
  ctx.lineTo(c.x + c.s * 0.18, c.y - c.s * 0.2 + bob);
  ctx.lineTo(c.x, c.y + bob);
  ctx.lineTo(c.x - c.s * 0.18, c.y - c.s * 0.2 + bob);
  ctx.closePath();
  ctx.fill();
}

export function drawPickup(ctx, p, t) {
  if (p.taken) return;
  const bob = Math.sin(t * 3 + p.x * 0.02) * 3;
  if (p.kind === "herb") {
    lanternGlow(ctx, p.x, p.y - 8 + bob, 30, 0.55);
    ctx.strokeStyle = "#4d8a3d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 8);
    ctx.lineTo(p.x, p.y - 8 + bob);
    ctx.stroke();
    ctx.fillStyle = "#f2c94c";
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * 8, p.y - 12 + bob + Math.sin(a) * 8, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 12 + bob, 5, 0, TAU);
    ctx.fill();
  } else {
    lanternGlow(ctx, p.x, p.y - 6 + bob, 34, 0.5);
    drawCrystal(ctx, { x: p.x, y: p.y + bob, s: 17 }, t);
  }
}

function person(ctx, x, y, cloak, hood, t, moving) {
  shadow(ctx, x, y + 16, 20);
  const bob = moving ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 2) * 1.2;
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 16);
  ctx.quadraticCurveTo(x - 18, y - 18 - bob, x, y - 26 - bob);
  ctx.quadraticCurveTo(x + 18, y - 18 - bob, x + 16, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 16);
  ctx.quadraticCurveTo(x - 18, y - 18 - bob, x - 4, y - 24 - bob);
  ctx.lineTo(x - 4, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.arc(x, y - 26 - bob, 13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#f2cfa8";
  ctx.beginPath();
  ctx.arc(x, y - 23 - bob, 9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#2c2c34";
  ctx.beginPath();
  ctx.arc(x - 3.5, y - 24 - bob, 1.6, 0, TAU);
  ctx.arc(x + 3.5, y - 24 - bob, 1.6, 0, TAU);
  ctx.fill();
}

export function drawPlayer(ctx, p, t) {
  if (p.hurtT > 0 && Math.floor(t * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  person(ctx, p.x, p.y, "#2e3a5c", "#1f2947", t, p.moving);
  // The keeper's lantern at the belt.
  lanternGlow(ctx, p.x - 17, p.y + 2, 52, 0.6);
  ctx.fillStyle = "#ffca6a";
  ctx.fillRect(p.x - 21, p.y - 4, 8, 11);
  ctx.strokeStyle = "#33404f";
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x - 21, p.y - 4, 8, 11);
  // Sword toward the aim; a bright arc while swinging.
  const a = p.aim;
  if (p.swingT > 0) {
    const k = 1 - p.swingT / 0.22;
    const sweep = a - 1.15 + k * 2.3;
    ctx.fillStyle = "rgba(210,230,255,0.4)";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 8);
    ctx.arc(p.x, p.y - 8, 74, a - 1.15, sweep);
    ctx.closePath();
    ctx.fill();
    drawSword(ctx, p.x, p.y - 8, sweep);
  } else {
    drawSword(ctx, p.x + 13, p.y - 2, a * 0.25 + 0.9);
  }
  ctx.globalAlpha = 1;
}

function drawSword(ctx, x, y, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = "#dfe8f2";
  ctx.beginPath();
  ctx.moveTo(10, -3);
  ctx.lineTo(46, -2);
  ctx.lineTo(54, 0);
  ctx.lineTo(46, 2);
  ctx.lineTo(10, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c9a44c";
  ctx.fillRect(4, -7, 5, 14);
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(-6, -3, 10, 6);
  ctx.restore();
}

export function drawNpc(ctx, npc, t, near) {
  person(ctx, npc.x, npc.y, npc.color, npc.color, t + npc.x, false);
  if (near) {
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("!", npc.x, npc.y - 52 + Math.sin(t * 4) * 3);
  }
  ctx.font = "600 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20,26,20,0.55)";
  const w = ctx.measureText(npc.name).width + 14;
  ctx.fillRect(npc.x - w / 2, npc.y + 20, w, 19);
  ctx.fillStyle = "#fff7dd";
  ctx.fillText(npc.name, npc.x, npc.y + 34);
}

export function drawEnemy(ctx, e, t) {
  const flash = e.flashT > 0;
  shadow(ctx, e.x, e.y + e.radius * 0.8, e.radius);
  if (e.kind === "slime") {
    const squash = 1 + Math.sin(t * 6 + e.seed) * 0.12;
    ctx.fillStyle = flash ? "#ffffff" : "#62c370";
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.radius * squash, e.radius * 0.82 / squash, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.ellipse(e.x - 7, e.y - 8, 7, 5, -0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1e3a24";
    ctx.beginPath();
    ctx.arc(e.x - 6, e.y - 2, 2.6, 0, TAU);
    ctx.arc(e.x + 6, e.y - 2, 2.6, 0, TAU);
    ctx.fill();
  } else if (e.kind === "wolf") {
    const dir = e.face >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(dir, 1);
    ctx.fillStyle = flash ? "#ffffff" : "#5a4a42";
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 15, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(25, -9, 12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, -6);
    ctx.lineTo(46, -2);
    ctx.lineTo(32, 3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(17, -18);
    ctx.lineTo(21, -29);
    ctx.lineTo(26, -17);
    ctx.closePath();
    ctx.fill();
    // Thorn spikes along the back.
    ctx.fillStyle = flash ? "#ffffff" : "#3e332c";
    for (let i = 0; i < 5; i++) {
      const sx = -20 + i * 10;
      ctx.beginPath();
      ctx.moveTo(sx - 4, -11);
      ctx.lineTo(sx, -24 - (i % 2) * 4);
      ctx.lineTo(sx + 4, -11);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = flash ? "#ffffff" : "#4a3d36";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const trot = Math.sin(t * 11 + e.seed) * 7;
    ctx.beginPath();
    ctx.moveTo(-16, 10);
    ctx.lineTo(-18 + trot, 24);
    ctx.moveTo(16, 10);
    ctx.lineTo(18 - trot, 24);
    ctx.stroke();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath();
    ctx.arc(28, -11, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (e.kind === "wraith") {
    const hover = Math.sin(t * 3 + e.seed) * 5;
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = flash ? "#ffffff" : "#4a4470";
    ctx.beginPath();
    ctx.moveTo(e.x - 18, e.y + 24 + hover);
    ctx.quadraticCurveTo(e.x - 22, e.y - 26 + hover, e.x, e.y - 32 + hover);
    ctx.quadraticCurveTo(e.x + 22, e.y - 26 + hover, e.x + 18, e.y + 24 + hover);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(e.x + 12 - i * 8, e.y + 14 + hover + (i % 2) * 9);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#bfe8ff";
    ctx.beginPath();
    ctx.arc(e.x - 6, e.y - 16 + hover, 3, 0, TAU);
    ctx.arc(e.x + 6, e.y - 16 + hover, 3, 0, TAU);
    ctx.fill();
    lanternGlow(ctx, e.x, e.y + hover, 44, 0.25);
  } else if (e.kind === "golem") {
    const slam = e.slamT > 0 ? Math.sin((1 - e.slamT / 0.5) * Math.PI) : 0;
    ctx.fillStyle = flash ? "#ffffff" : "#7d7a74";
    ctx.beginPath();
    ctx.ellipse(e.x, e.y - 18, 46, 52, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#8f8b82";
    ctx.beginPath();
    ctx.arc(e.x, e.y - 84, 27, 0, TAU);
    ctx.fill();
    // Crystal heart and eyes.
    lanternGlow(ctx, e.x, e.y - 30, 70, 0.5);
    drawCrystal(ctx, { x: e.x, y: e.y - 30, s: 22 }, t);
    ctx.fillStyle = "#ffd873";
    ctx.beginPath();
    ctx.arc(e.x - 10, e.y - 88, 4, 0, TAU);
    ctx.arc(e.x + 10, e.y - 88, 4, 0, TAU);
    ctx.fill();
    // Arms; the right one rises before a slam.
    ctx.strokeStyle = flash ? "#ffffff" : "#6e6a64";
    ctx.lineWidth = 24;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.x - 42, e.y - 44);
    ctx.lineTo(e.x - 66, e.y + 22);
    ctx.moveTo(e.x + 42, e.y - 44);
    ctx.lineTo(e.x + 68, e.y + 22 - slam * 86);
    ctx.stroke();
    ctx.fillStyle = flash ? "#ffffff" : "#5f5b55";
    ctx.beginPath();
    ctx.arc(e.x - 68, e.y + 28, 19, 0, TAU);
    ctx.arc(e.x + 70, e.y + 28 - slam * 86, 21, 0, TAU);
    ctx.fill();
    if (e.slamT > 0.42) {
      ctx.strokeStyle = "rgba(255,190,90,0.8)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 34, 120, 40, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // Small hp bar once hurt (the boss gets the big one in the HUD).
  if (e.hp < e.maxHp && e.kind !== "golem") {
    ctx.fillStyle = "rgba(20,20,20,0.55)";
    ctx.fillRect(e.x - 24, e.y - e.radius - 24, 48, 6);
    ctx.fillStyle = "#e05a4e";
    ctx.fillRect(e.x - 23, e.y - e.radius - 23, 46 * clamp(e.hp / e.maxHp, 0, 1), 4);
  }
}

export function drawAmbient(ctx, state, cam) {
  const t = state.t;
  // Birds crossing the vale.
  ctx.strokeStyle = "rgba(40,50,60,0.75)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 613 + t * (26 + i * 3)) % (WORLD_W + 240)) - 120;
    const by = 260 + i * 240 + Math.sin(t * 0.7 + i * 2) * 36;
    if (bx < cam.x - 60 || bx > cam.x + VIEW_W + 60 || by < cam.y - 60 || by > cam.y + VIEW_H + 60) continue;
    const flap = Math.sin(t * 7 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
  // Butterflies over the meadows.
  const wingColors = ["#f2a65a", "#b48ce0", "#7fc3d9", "#e88bb0"];
  for (let i = 0; i < 16; i++) {
    const bx = 300 + ((i * 397) % 2700) + Math.sin(t * 0.9 + i * 2.4) * 46;
    const by = 420 + ((i * 271) % 1600) + Math.cos(t * 1.2 + i) * 34;
    if (bx < cam.x - 30 || bx > cam.x + VIEW_W + 30 || by < cam.y - 30 || by > cam.y + VIEW_H + 30) continue;
    const flap = Math.abs(Math.sin(t * 10 + i)) * 7 + 2;
    ctx.fillStyle = wingColors[i % 4];
    ctx.beginPath();
    ctx.ellipse(bx - flap / 2, by, flap / 2 + 2, 5, -0.5, 0, TAU);
    ctx.ellipse(bx + flap / 2, by, flap / 2 + 2, 5, 0.5, 0, TAU);
    ctx.fill();
  }
  // Fireflies drifting near the lanterns.
  for (let i = 0; i < 42; i++) {
    const fx = 240 + ((i * 173) % 3000) + Math.sin(t * 0.6 + i * 3.1) * 40;
    const fy = 300 + ((i * 229) % 1900) + Math.cos(t * 0.8 + i * 1.3) * 30;
    if (fx < cam.x || fx > cam.x + VIEW_W || fy < cam.y || fy > cam.y + VIEW_H) continue;
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.7));
    ctx.fillStyle = `rgba(255,230,150,${a})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, TAU);
    ctx.fill();
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(22,28,40,0.78)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,220,150,0.4)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0) {
    ctx.beginPath();
    ctx.roundRect(x + 1.5, y + 1.5, Math.max(h - 3, (w - 3) * clamp(frac, 0, 1)), h - 3, (h - 3) / 2);
    ctx.fill();
  }
}

export function drawHud(ctx, state) {
  const p = state.player;
  const quest = state.quest;
  panel(ctx, 18, 16, 292, 104);
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(`Lantern Keeper · Lv ${p.level}`, 34, 42);
  bar(ctx, 34, 52, 228, 15, p.hp / p.maxHp, "#e05a4e");
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxHp}`, 270, 64);
  bar(ctx, 34, 74, 228, 10, p.xp / p.xpNext, "#7fc3d9");
  ctx.fillStyle = "#dfe9f5";
  ctx.font = "13px Georgia, serif";
  ctx.fillText(`🪙 ${p.coins}   ❀ ${p.herbs}   ◆ ${p.crystals}   🧪 ${p.potions} (Q)`, 34, 106);

  // Quest tracker with the objective's distance.
  panel(ctx, VIEW_W - 372, 16, 354, 92);
  ctx.fillStyle = "#ffd873";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("✦ " + quest.title, VIEW_W - 354, 42);
  ctx.fillStyle = "#e8eef7";
  ctx.font = "13px Georgia, serif";
  wrapText(ctx, quest.hint, VIEW_W - 354, 64, 320, 17);
  if (quest.goal > 0) {
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.min(state.questCount, quest.goal)} / ${quest.goal}`, VIEW_W - 36, 42);
    ctx.textAlign = "left";
  }
  const target = landmark(quest.target);
  const d = Math.round(dist(p.x, p.y, target.x, target.y) / 10);
  ctx.fillStyle = "#bcd2ea";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(`→ ${target.name} · ${d} m`, VIEW_W - 354, 100);

  drawMinimap(ctx, state);

  // Boss bar.
  const boss = state.enemies.find((e) => e.kind === "golem" && e.hp > 0);
  if (boss && dist(p.x, p.y, boss.x, boss.y) < 640) {
    panel(ctx, VIEW_W / 2 - 260, VIEW_H - 86, 520, 54);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd873";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText("THE STONE WARDEN", VIEW_W / 2, VIEW_H - 62);
    bar(ctx, VIEW_W / 2 - 230, VIEW_H - 54, 460, 13, boss.hp / boss.maxHp, "#c94f42");
    ctx.textAlign = "left";
  }

  // Toast messages.
  if (state.toast && state.toastT > 0) {
    ctx.globalAlpha = clamp(state.toastT, 0, 1);
    panel(ctx, VIEW_W / 2 - 280, 132, 560, 46);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(state.toast, VIEW_W / 2, 161);
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  }

  if (state.dialogue) drawDialogue(ctx, state.dialogue);
  if (state.paused) {
    ctx.fillStyle = "rgba(10,14,24,0.55)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("Paused", VIEW_W / 2, VIEW_H / 2);
    ctx.font = "17px Georgia, serif";
    ctx.fillText("Press P to keep walking the coast", VIEW_W / 2, VIEW_H / 2 + 36);
    ctx.textAlign = "left";
  }
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawMinimap(ctx, state) {
  const w = 208;
  const h = 154;
  const x = VIEW_W - w - 18;
  const y = VIEW_H - h - 18;
  panel(ctx, x - 6, y - 6, w + 12, h + 12);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = "#6f9e4e";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#4d94b8";
  ctx.fillRect(x, y + h * 0.9, w, h * 0.1);
  ctx.fillRect(x + w * 0.93, y + h * 0.36, w * 0.07, h * 0.64);
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  const lake = landmark("lake");
  ctx.fillStyle = "#7fc3d9";
  ctx.beginPath();
  ctx.ellipse(sx(lake.x), sy(lake.y), 19, 12, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "rgba(220,196,154,0.9)";
  ctx.lineWidth = 2;
  for (const [a, b] of ROUTES) {
    const A = landmark(a);
    const B = landmark(b);
    ctx.beginPath();
    ctx.moveTo(sx(A.x), sy(A.y));
    ctx.lineTo(sx(B.x), sy(B.y));
    ctx.stroke();
  }
  // Golden route to the objective.
  const target = landmark(state.quest.target);
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(sx(state.player.x), sy(state.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const l of LANDMARKS) {
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(sx(l.x), sy(l.y), 3, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#2e3a5c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 5, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = "rgba(14,20,32,0.88)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 90;
  const y = 56;
  const w = VIEW_W - 180;
  const h = VIEW_H - 130;
  panel(ctx, x - 14, y - 14, w + 28, h + 28);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#7fae57");
  grad.addColorStop(1, "#5f8f4c");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#4d94b8";
  ctx.fillRect(x, y + h * 0.905, w, h * 0.095);
  ctx.fillRect(x + w * 0.935, y + h * 0.37, w * 0.065, h * 0.63);
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  const lake = landmark("lake");
  ctx.fillStyle = "#7fc3d9";
  ctx.beginPath();
  ctx.ellipse(sx(lake.x), sy(lake.y), 98, 46, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#dcc49a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const [a, b] of ROUTES) {
    const A = landmark(a);
    const B = landmark(b);
    ctx.beginPath();
    ctx.moveTo(sx(A.x), sy(A.y));
    ctx.lineTo(sx(B.x), sy(B.y));
    ctx.stroke();
  }
  const target = landmark(state.quest.target);
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(sx(state.player.x), sy(state.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = "center";
  for (const l of LANDMARKS) {
    lanternGlow(ctx, sx(l.x), sy(l.y), 34, 0.55);
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(sx(l.x), sy(l.y), 6, 0, TAU);
    ctx.fill();
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillStyle = "rgba(20,30,20,0.6)";
    const tw = ctx.measureText(l.name).width + 12;
    ctx.fillRect(sx(l.x) - tw / 2, sy(l.y) + 10, tw, 21);
    ctx.fillStyle = "#fff7dd";
    ctx.fillText(`${l.icon} ${l.name}`, sx(l.x), sy(l.y) + 25);
  }
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#2e3a5c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 9, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText("Embervale — The Lantern Coast", VIEW_W / 2, 40);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#bcd2ea";
  ctx.fillText("Golden dashes: your route · M closes the map", VIEW_W / 2, VIEW_H - 22);
  // Compass.
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("N ↑", VIEW_W - 118, 84);
  ctx.textAlign = "left";
}

function drawDialogue(ctx, d) {
  panel(ctx, VIEW_W / 2 - 380, VIEW_H - 168, 760, 118);
  ctx.fillStyle = "#ffd873";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText(d.name, VIEW_W / 2 - 348, VIEW_H - 132);
  ctx.fillStyle = "#f2f5fa";
  ctx.font = "17px Georgia, serif";
  wrapText(ctx, d.text, VIEW_W / 2 - 348, VIEW_H - 104, 696, 23);
  ctx.fillStyle = "#9fb6d4";
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("E — continue", VIEW_W / 2 + 348, VIEW_H - 64);
  ctx.textAlign = "left";
}

export function drawTitle(ctx, state) {
  const t = state.t;
  // Dusk wash over the living world behind the title.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, "rgba(24,32,58,0.62)");
  grad.addColorStop(0.55, "rgba(24,32,58,0.34)");
  grad.addColorStop(1, "rgba(16,20,36,0.72)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = "center";
  lanternGlow(ctx, VIEW_W / 2, 168, 210, 0.8);
  // A hanging lantern above the name.
  ctx.strokeStyle = "#d8c096";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW_W / 2, 58);
  ctx.lineTo(VIEW_W / 2, 104);
  ctx.stroke();
  ctx.fillStyle = "#33404f";
  ctx.fillRect(VIEW_W / 2 - 17, 104, 34, 42);
  ctx.fillStyle = "#ffd873";
  ctx.fillRect(VIEW_W / 2 - 11, 110, 22, 30);

  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 84px Georgia, serif";
  ctx.shadowColor = "rgba(255,180,80,0.65)";
  ctx.shadowBlur = 26;
  ctx.fillText("EMBERVALE", VIEW_W / 2, 248);
  ctx.shadowBlur = 0;
  ctx.font = "italic 30px Georgia, serif";
  ctx.fillStyle = "#ffd873";
  ctx.fillText("— The Lantern Coast —", VIEW_W / 2, 296);

  ctx.font = "18px Georgia, serif";
  ctx.fillStyle = "#e8eef7";
  ctx.fillText("The coast lanterns are fading. Walk the vale, light the shrine,", VIEW_W / 2, 348);
  ctx.fillText("and face the Stone Warden who guards the last flame.", VIEW_W / 2, 374);

  panel(ctx, VIEW_W / 2 - 330, 408, 660, 128);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#dfe9f5";
  const lines = [
    "WASD / arrows — walk the open world      Shift — sprint",
    "Mouse + click / Space — sword swing      E — talk · light lanterns",
    "Q — drink a potion      M — full map      P — pause",
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 444 + i * 30));

  const pulse = 0.72 + Math.sin(t * 3.2) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("Press Enter or click to begin", VIEW_W / 2, 596);
  ctx.globalAlpha = 1;
  ctx.font = "14px Georgia, serif";
  ctx.fillStyle = "#9fb6d4";
  ctx.fillText("An original open-world quest · village, harbor, windmill, lighthouse, shrine and crystal cave", VIEW_W / 2, 640);
  ctx.textAlign = "left";
}

export function drawVignette(ctx) {
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.86);
  g.addColorStop(0, "rgba(10,14,24,0)");
  g.addColorStop(1, "rgba(10,14,24,0.34)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export { HOUSES };
