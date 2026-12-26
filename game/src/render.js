// All drawing: the vale, its people and beasts, the HUD, the maps and the
// title screen. Pure canvas, every sprite procedural — no image files.

import {
  VIEW_W, VIEW_H, WORLD_W, WORLD_H, LANDMARKS, ROUTES, HOUSES,
  SHRINE_LANTERNS, landmark, clamp, dist,
} from "./config.js";

const TAU = Math.PI * 2;

function shadow(ctx, x, y, rx) {
  // Long golden-hour shadow thrown east of every actor and building.
  ctx.fillStyle = "rgba(46,38,52,0.30)";
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.55, y + rx * 0.10, rx * 1.25, rx * 0.34, 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(30,45,25,0.22)";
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
  shadow(ctx, h.x + h.w / 2, h.y + h.h + 10, h.w * 0.62);
  // Stone foundation + timber-framed walls.
  ctx.fillStyle = "#9a8d78";
  ctx.fillRect(h.x - 3, h.y + h.h - 16, h.w + 6, 16);
  ctx.fillStyle = h.wall;
  ctx.fillRect(h.x, h.y + 26, h.w, h.h - 26);
  const wallGrad = ctx.createLinearGradient(h.x, h.y, h.x + h.w, h.y);
  wallGrad.addColorStop(0, "rgba(255,190,110,0.30)");
  wallGrad.addColorStop(0.6, "rgba(255,190,110,0)");
  wallGrad.addColorStop(1, "rgba(60,50,80,0.18)");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(h.x, h.y + 26, h.w, h.h - 26);
  ctx.strokeStyle = "rgba(107,74,47,0.75)";
  ctx.lineWidth = 4;
  ctx.strokeRect(h.x + 2, h.y + 28, h.w - 4, h.h - 30);
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 3, h.y + 28); ctx.lineTo(h.x + h.w / 3, h.y + h.h - 2);
  ctx.moveTo(h.x + (2 * h.w) / 3, h.y + 28); ctx.lineTo(h.x + (2 * h.w) / 3, h.y + h.h - 2);
  ctx.stroke();
  // Shingled roof: two slopes, ridge cap, rows of shingle lines.
  const roofGrad = ctx.createLinearGradient(h.x, h.y - 30, h.x, h.y + 38);
  roofGrad.addColorStop(0, h.roof);
  roofGrad.addColorStop(1, "rgba(40,26,40,0.55)");
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - 14, h.y + 36);
  ctx.lineTo(h.x + h.w / 2, h.y - 32);
  ctx.lineTo(h.x + h.w + 14, h.y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = roofGrad;
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 2, h.y - 32);
  ctx.lineTo(h.x + h.w + 14, h.y + 36);
  ctx.lineTo(h.x + h.w / 2, h.y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const yy = h.y - 32 + i * 17;
    const inset = (h.w / 2 + 14) * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(h.x + h.w / 2 - inset, yy);
    ctx.lineTo(h.x + h.w / 2 + inset, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,215,150,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h.x - 14, h.y + 36);
  ctx.lineTo(h.x + h.w / 2, h.y - 32);
  ctx.stroke();
  // Arched door, glowing cross windows with flower boxes.
  ctx.fillStyle = "#5d3f27";
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 2 - 14, h.y + h.h);
  ctx.lineTo(h.x + h.w / 2 - 14, h.y + h.h - 34);
  ctx.quadraticCurveTo(h.x + h.w / 2, h.y + h.h - 52, h.x + h.w / 2 + 14, h.y + h.h - 34);
  ctx.lineTo(h.x + h.w / 2 + 14, h.y + h.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd873";
  ctx.beginPath();
  ctx.arc(h.x + h.w / 2 + 8, h.y + h.h - 22, 3, 0, TAU);
  ctx.fill();
  for (const wx of [h.x + 15, h.x + h.w - 37]) {
    lanternGlow(ctx, wx + 11, h.y + 57, 42, 0.45);
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(wx, h.y + 46, 22, 22);
    ctx.strokeStyle = "#6b4a2f";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(wx, h.y + 46, 22, 22);
    ctx.beginPath();
    ctx.moveTo(wx + 11, h.y + 46); ctx.lineTo(wx + 11, h.y + 68);
    ctx.moveTo(wx, h.y + 57); ctx.lineTo(wx + 22, h.y + 57);
    ctx.stroke();
    ctx.fillStyle = "#7a4a2f";
    ctx.fillRect(wx - 2, h.y + 68, 26, 7);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#e88bb0", "#f2d06b", "#e05a4e", "#ffffff"][i];
      ctx.beginPath();
      ctx.arc(wx + 3 + i * 6, h.y + 67, 3.4, 0, TAU);
      ctx.fill();
    }
  }
  // Lantern post by the step + stepping stones.
  lanternGlow(ctx, h.x + h.w / 2 + 27, h.y + h.h - 32, 58, 0.6 + Math.sin(t * 3 + h.x) * 0.1);
  ctx.strokeStyle = "#33404f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h.x + h.w / 2 + 27, h.y + h.h);
  ctx.lineTo(h.x + h.w / 2 + 27, h.y + h.h - 38);
  ctx.stroke();
  ctx.fillStyle = "#ffd873";
  ctx.fillRect(h.x + h.w / 2 + 21, h.y + h.h - 44, 12, 15);
  ctx.lineWidth = 2;
  ctx.strokeRect(h.x + h.w / 2 + 21, h.y + h.h - 44, 12, 15);
  ctx.fillStyle = "rgba(160,140,105,0.8)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2 + (i % 2 ? 8 : -8), h.y + h.h + 10 + i * 13, 11, 5, 0, 0, TAU);
    ctx.fill();
  }
  // Chimney with drifting smoke.
  ctx.fillStyle = "#8a7a68";
  ctx.fillRect(h.x + h.w - 30, h.y - 22, 15, 30);
  ctx.fillStyle = "#6e6050";
  ctx.fillRect(h.x + h.w - 33, h.y - 26, 21, 7);
  for (let i = 0; i < 3; i++) {
    const pp = (t * 0.16 + i / 3 + h.x * 0.001) % 1;
    ctx.fillStyle = `rgba(250,244,235,${0.5 * (1 - pp)})`;
    ctx.beginPath();
    ctx.arc(h.x + h.w - 22 + pp * 34, h.y - 32 - pp * 58, 7 + pp * 14, 0, TAU);
    ctx.fill();
  }
}


export function drawWindmill(ctx, t) {
  const m = landmark("windmill");
  ctx.save();
  ctx.translate(m.x, m.y + 96);
  ctx.scale(1.32, 1.32);
  ctx.translate(-m.x, -(m.y + 96));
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
  ctx.restore();
}

export function drawLighthouse(ctx, t) {
  const m = landmark("lighthouse");
  ctx.save();
  ctx.translate(m.x, m.y + 110);
  ctx.scale(1.34, 1.34);
  ctx.translate(-m.x, -(m.y + 110));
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
  ctx.restore();
}

export function drawShrine(ctx, lit, t) {
  const m = landmark("shrine");
  ctx.save();
  ctx.translate(m.x, m.y + 40);
  ctx.scale(1.12, 1.12);
  ctx.translate(-m.x, -(m.y + 40));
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
  ctx.restore();
}

export function drawCave(ctx, t) {
  const m = landmark("cave");
  ctx.save();
  ctx.translate(m.x, m.y + 78);
  ctx.scale(1.22, 1.22);
  ctx.translate(-m.x, -(m.y + 78));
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
  ctx.restore();
}


export function drawTree(ctx, tree) {
  shadow(ctx, tree.x, tree.y + 8, tree.r * 0.95);
  // Tapered trunk with two branches.
  ctx.fillStyle = "#5d3f27";
  ctx.beginPath();
  ctx.moveTo(tree.x - 6, tree.y + 10);
  ctx.lineTo(tree.x - 3, tree.y - 22);
  ctx.lineTo(tree.x + 3, tree.y - 22);
  ctx.lineTo(tree.x + 6, tree.y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#5d3f27";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tree.x, tree.y - 16);
  ctx.lineTo(tree.x - tree.r * 0.42, tree.y - tree.r * 0.85);
  ctx.moveTo(tree.x, tree.y - 18);
  ctx.lineTo(tree.x + tree.r * 0.4, tree.y - tree.r * 0.95);
  ctx.stroke();
  if (tree.pine) {
    const greens = ["#26563a", "#2f6b45", "#37804f", "#43965c"];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = greens[i];
      const w = tree.r * (1.12 - i * 0.24);
      const y = tree.y - 12 - i * tree.r * 0.55;
      ctx.beginPath();
      ctx.moveTo(tree.x - w, y);
      ctx.quadraticCurveTo(tree.x - w * 0.4, y - tree.r * 0.5, tree.x, y - tree.r * 1.02);
      ctx.quadraticCurveTo(tree.x + w * 0.4, y - tree.r * 0.5, tree.x + w, y);
      ctx.quadraticCurveTo(tree.x, y + tree.r * 0.22, tree.x - w, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,205,130,0.22)";
    ctx.beginPath();
    ctx.ellipse(tree.x - tree.r * 0.34, tree.y - tree.r * 1.55, tree.r * 0.2, tree.r * 0.42, 0.5, 0, TAU);
    ctx.fill();
  } else {
    const pal = tree.autumn
      ? ["#b85c2e", "#cf7434", "#e09543", "#eab154"]
      : ["#3d7a35", "#4d8f3e", "#5ea34a", "#74b85a"];
    const blobs = [
      [0, -1.15, 1.0], [-0.68, -0.72, 0.74], [0.68, -0.72, 0.74],
      [-0.38, -1.5, 0.72], [0.4, -1.48, 0.7], [0, -1.78, 0.66],
      [-0.85, -1.05, 0.55], [0.85, -1.05, 0.55],
    ];
    blobs.forEach(([dx, dy, sc], i) => {
      ctx.fillStyle = pal[(i + (tree.hue > 0.5 ? 1 : 0)) % 4];
      ctx.beginPath();
      ctx.arc(tree.x + dx * tree.r, tree.y + dy * tree.r, tree.r * sc * 0.72, 0, TAU);
      ctx.fill();
    });
    // Golden rim light on the sun side + fruit dots.
    ctx.fillStyle = "rgba(255,214,140,0.26)";
    ctx.beginPath();
    ctx.arc(tree.x - tree.r * 0.52, tree.y - tree.r * 1.62, tree.r * 0.34, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tree.autumn ? "#fff3c4" : "#e05a4e";
    for (let i = 0; i < 5; i++) {
      const a = tree.hue * 9 + i * 1.7;
      ctx.beginPath();
      ctx.arc(tree.x + Math.cos(a) * tree.r * 0.62,
        tree.y - tree.r * 1.2 + Math.sin(a) * tree.r * 0.5, 3, 0, TAU);
      ctx.fill();
    }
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
  } else if (p.kind === "shard") {
    lanternGlow(ctx, p.x, p.y - 10 + bob, 42, 0.8);
    ctx.fillStyle = "#ffd873";
    ctx.strokeStyle = "#8a6a1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 26 + bob);
    ctx.lineTo(p.x + 9, p.y - 10 + bob);
    ctx.lineTo(p.x, p.y + 6 + bob);
    ctx.lineTo(p.x - 9, p.y - 10 + bob);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    lanternGlow(ctx, p.x, p.y - 6 + bob, 34, 0.5);
    drawCrystal(ctx, { x: p.x, y: p.y + bob, s: 17 }, t);
  }
}


function person(ctx, x, y, cloak, hood, t, moving, scale = 1.45) {
  shadow(ctx, x, y + 22 * scale * 0.72, 24 * scale * 0.72);
  const bob = moving ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 2) * 1.6;
  const step = moving ? Math.sin(t * 9) * 9 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Boots stepping under the cloak hem.
  ctx.fillStyle = "#3a2c20";
  ctx.beginPath();
  ctx.ellipse(-7 + step * 0.6, 17, 6, 3.6, 0, 0, TAU);
  ctx.ellipse(7 - step * 0.6, 17, 6, 3.6, 0, 0, TAU);
  ctx.fill();
  // Flowing cloak with a sunlit fold and a dark trailing edge.
  const cg = ctx.createLinearGradient(-20, -30, 20, 20);
  cg.addColorStop(0, cloak);
  cg.addColorStop(1, "rgba(20,16,34,0.88)");
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-19, 18);
  ctx.quadraticCurveTo(-22, -16 - bob, -8, -27 - bob);
  ctx.quadraticCurveTo(0, -32 - bob, 8, -27 - bob);
  ctx.quadraticCurveTo(22, -16 - bob, 19, 18);
  ctx.quadraticCurveTo(10, 13, 0, 18);
  ctx.quadraticCurveTo(-10, 13, -19, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = cg;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(2, -30 - bob);
  ctx.quadraticCurveTo(22, -16 - bob, 19, 18);
  ctx.quadraticCurveTo(10, 13, 2, 18);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,214,150,0.4)";
  ctx.beginPath();
  ctx.moveTo(-19, 18);
  ctx.quadraticCurveTo(-22, -16 - bob, -8, -27 - bob);
  ctx.lineTo(-3, -25 - bob);
  ctx.quadraticCurveTo(-13, -8 - bob, -11, 16);
  ctx.closePath();
  ctx.fill();
  // Gold clasp, belt and satchel.
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(-13, -2 - bob * 0.4, 26, 5);
  ctx.fillStyle = "#ffd873";
  ctx.fillRect(-3, -2 - bob * 0.4, 6, 5);
  ctx.beginPath();
  ctx.arc(0, -19 - bob, 4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(9, 2 - bob * 0.4, 10, 11);
  ctx.fillStyle = "#5d3f27";
  ctx.fillRect(9, 2 - bob * 0.4, 10, 4);
  // Hood, hair, face.
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.arc(0, -30 - bob, 15, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, -34 - bob);
  ctx.quadraticCurveTo(0, -52 - bob, 13, -34 - bob);
  ctx.quadraticCurveTo(0, -42 - bob, -13, -34 - bob);
  ctx.fill();
  ctx.fillStyle = "#f2cfa8";
  ctx.beginPath();
  ctx.arc(0, -27 - bob, 10.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#4a3220";
  ctx.beginPath();
  ctx.arc(0, -32 - bob, 10, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(0, -38 - bob, -10, -32 - bob);
  ctx.fill();
  ctx.fillStyle = "#2c2c34";
  ctx.beginPath();
  ctx.arc(-4, -27 - bob, 1.9, 0, TAU);
  ctx.arc(4, -27 - bob, 1.9, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#a86a4a";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -23 - bob, 3.4, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = "rgba(240,140,120,0.55)";
  ctx.beginPath();
  ctx.arc(-7.5, -23.5 - bob, 2.8, 0, TAU);
  ctx.arc(7.5, -23.5 - bob, 2.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}



export function drawPlayer(ctx, p, t) {
  if (p.hurtT > 0 && Math.floor(t * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  // Hero ring so the keeper reads instantly in any frame.
  ctx.strokeStyle = "rgba(255,216,115,0.75)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 27, 34, 12, 0, 0, TAU);
  ctx.stroke();
  person(ctx, p.x, p.y, "#b8302e", "#7e1f22", t, p.moving, 1.62);
  // Big belt lantern with a strong warm halo.
  const sway = Math.sin(t * 3.2) * 3;
  lanternGlow(ctx, p.x - 30 + sway, p.y + 4, 96, 0.85);
  ctx.strokeStyle = "#33404f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x - 18, p.y - 12);
  ctx.lineTo(p.x - 30 + sway, p.y - 8);
  ctx.stroke();
  ctx.fillStyle = "#ffd873";
  ctx.fillRect(p.x - 38 + sway, p.y - 9, 16, 22);
  ctx.strokeStyle = "#33404f";
  ctx.lineWidth = 2.6;
  ctx.strokeRect(p.x - 38 + sway, p.y - 9, 16, 22);
  ctx.fillStyle = "#fff6d8";
  ctx.fillRect(p.x - 32 + sway, p.y - 3, 4, 10);
  // Sword toward the aim; a bright wide arc while swinging.
  const a = p.aim;
  if (p.swingT > 0) {
    const k = 1 - p.swingT / 0.22;
    const sweep = a - 1.25 + k * 2.5;
    const arcGrad = ctx.createRadialGradient(p.x, p.y - 14, 12, p.x, p.y - 14, 112);
    arcGrad.addColorStop(0, "rgba(255,240,190,0.75)");
    arcGrad.addColorStop(1, "rgba(160,200,255,0.05)");
    ctx.fillStyle = arcGrad;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 14);
    ctx.arc(p.x, p.y - 14, 112, a - 1.25, sweep);
    ctx.closePath();
    ctx.fill();
    drawSword(ctx, p.x, p.y - 14, sweep, 1.5);
  } else {
    drawSword(ctx, p.x + 22, p.y - 4, a * 0.25 + 0.85, 1.45);
  }
  ctx.globalAlpha = 1;
}


function drawSword(ctx, x, y, a, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#eef4fc";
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
  person(ctx, npc.x, npc.y, npc.color, npc.color, t + npc.x, false, 1.45);
  if (near) {
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("!", npc.x, npc.y - 78 + Math.sin(t * 4) * 3);
  }
  ctx.font = "600 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(20,26,20,0.55)";
  const w = ctx.measureText(npc.name).width + 14;
  ctx.fillRect(npc.x - w / 2, npc.y + 30, w, 19);
  ctx.fillStyle = "#fff7dd";
  ctx.fillText(npc.name, npc.x, npc.y + 44);
}

// Ambient townsfolk ambling their lanes (no name plate: the named four
// keep theirs). Position is a slow deterministic loop around home.
export function townsfolkPos(f, t, i) {
  return {
    x: f.x + Math.cos(t * 0.11 + i * 1.7) * 86,
    y: f.y + Math.sin(t * 0.09 + i * 2.3) * 52,
  };
}
export function drawTownsfolk(ctx, f, t, i) {
  const p = townsfolkPos(f, t, i);
  person(ctx, p.x, p.y, f.color, f.color, t + i * 3, true, 1.22);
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
    ctx.scale(dir * 1.35, 1.35);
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
  } else if (e.kind === "frostimp") {
    const hover = Math.sin(t*5+e.seed)*4;
    ctx.fillStyle = flash ? "#ffffff" : "#a8d4ea";
    ctx.beginPath(); ctx.ellipse(e.x, e.y+hover, 19, 23, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#eef4fb";
    for (const dx of [-13,0,13]) { ctx.beginPath(); ctx.moveTo(e.x+dx-6,e.y-16+hover); ctx.lineTo(e.x+dx,e.y-36+hover); ctx.lineTo(e.x+dx+6,e.y-16+hover); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#1e3a4a";
    ctx.beginPath(); ctx.arc(e.x-6,e.y-4+hover,3,0,TAU); ctx.arc(e.x+6,e.y-4+hover,3,0,TAU); ctx.fill();
    lanternGlow(ctx, e.x, e.y+hover, 46, 0.3);
  } else if (e.kind === "scorpion") {
    const dir = e.face>=0?1:-1; ctx.save(); ctx.translate(e.x,e.y); ctx.scale(dir*1.3,1.3);
    ctx.fillStyle = flash ? "#ffffff" : "#b85d3a";
    ctx.beginPath(); ctx.ellipse(0,0,26,14,0,0,TAU); ctx.fill();
    ctx.strokeStyle = flash ? "#ffffff" : "#8c3f22"; ctx.lineWidth=7; ctx.lineCap="round";
    ctx.beginPath(); ctx.moveTo(-22,-4); ctx.quadraticCurveTo(-44,-30,-28,-44); ctx.stroke();
    ctx.fillStyle="#e05a4e"; ctx.beginPath(); ctx.arc(-27,-46,6,0,TAU); ctx.fill();
    ctx.strokeStyle="#8c3f22"; ctx.lineWidth=5;
    for (let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(-12+i*13,10); ctx.lineTo(-18+i*13,24); ctx.stroke(); }
    ctx.fillStyle="#ffd873"; ctx.beginPath(); ctx.arc(20,-5,3,0,TAU); ctx.fill();
    ctx.restore();
  } else if (e.kind === "golem") {
    ctx.save();
    ctx.translate(e.x, e.y + 40);
    ctx.scale(1.35, 1.35);
    ctx.translate(-e.x, -(e.y + 40));
    const slam = e.slamT > 0 ? Math.sin((1 - e.slamT / 0.5) * Math.PI) : 0;
    ctx.fillStyle = flash ? "#ffffff" : "#665f6e";
    ctx.beginPath();
    ctx.ellipse(e.x, e.y - 18, 48, 54, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(30,26,44,0.65)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "rgba(94,163,74,0.8)";
    for (const [mx, my, mr] of [[-30, -52, 13], [26, -62, 10], [-40, -8, 9]]) {
      ctx.beginPath();
      ctx.arc(e.x + mx, e.y + my, mr, 0, TAU);
      ctx.fill();
    }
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
    if (e.slamT > 0) { // telegraph ring for the whole wind-up
      ctx.strokeStyle = "rgba(255,190,90,0.8)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 34, 150, 50, 0, 0, TAU);
      ctx.stroke();
    }
  }
  if (e.kind === "golem") ctx.restore();
  // Small hp bar once hurt (the boss gets the big one in the HUD).
  if (e.hp < e.maxHp && e.kind !== "golem") {
    ctx.fillStyle = "rgba(20,20,20,0.55)";
    ctx.fillRect(e.x - 24, e.y - e.radius - 24, 48, 6);
    ctx.fillStyle = "#e05a4e";
    ctx.fillRect(e.x - 23, e.y - e.radius - 23, 46 * clamp(e.hp / e.maxHp, 0, 1), 4);
  }
}

export function drawAmbient(ctx, state, cam, vw = VIEW_W, vh = VIEW_H) {
  const t = state.t;
  // Birds crossing the vale.
  ctx.strokeStyle = "rgba(40,50,60,0.75)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 613 + t * (26 + i * 3)) % (WORLD_W + 240)) - 120;
    const by = 260 + i * 240 + Math.sin(t * 0.7 + i * 2) * 36;
    if (bx < cam.x - 60 || bx > cam.x + vw + 60 || by < cam.y - 60 || by > cam.y + vh + 60) continue;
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
    if (bx < cam.x - 30 || bx > cam.x + vw + 30 || by < cam.y - 30 || by > cam.y + vh + 30) continue;
    const flap = Math.abs(Math.sin(t * 10 + i)) * 7 + 2;
    ctx.fillStyle = wingColors[i % 4];
    ctx.beginPath();
    ctx.ellipse(bx - flap / 2, by, flap / 2 + 2, 5, -0.5, 0, TAU);
    ctx.ellipse(bx + flap / 2, by, flap / 2 + 2, 5, 0.5, 0, TAU);
    ctx.fill();
  }
  // Golden leaves and petals on the evening breeze.
  for (let i = 0; i < 34; i++) {
    const lx = ((i * 331 + t * (34 + (i % 5) * 7)) % (WORLD_W + 160)) - 80;
    const ly = 240 + ((i * 197) % 1950) + Math.sin(t * 1.4 + i * 2.2) * 30;
    if (lx < cam.x - 30 || lx > cam.x + vw + 30 || ly < cam.y - 30 || ly > cam.y + vh + 30) continue;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(t * 1.6 + i);
    ctx.fillStyle = i % 3 ? "rgba(238,176,84,0.85)" : "rgba(240,170,190,0.85)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 3, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // Fireflies drifting near the lanterns.
  for (let i = 0; i < 42; i++) {
    const fx = 240 + ((i * 173) % 3000) + Math.sin(t * 0.6 + i * 3.1) * 40;
    const fy = 300 + ((i * 229) % 1900) + Math.cos(t * 0.8 + i * 1.3) * 30;
    if (fx < cam.x || fx > cam.x + vw || fy < cam.y || fy > cam.y + vh) continue;
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.7));
    ctx.fillStyle = `rgba(255,230,150,${a})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, TAU);
    ctx.fill();
  }
}


function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(10,14,24,0.35)";
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 5, w, h, 13);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "rgba(38,44,66,0.88)");
  g.addColorStop(1, "rgba(20,26,42,0.88)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 13);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,216,115,0.65)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,243,196,0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 10);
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
  const lite = state.hudMode === 1; // H: lite HUD keeps quest + boss, frees the world
  panel(ctx, 18, 16, lite ? 236 : 292, lite ? 62 : 104);
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(`Lantern Keeper · Lv ${p.level}`, 34, 42);
  bar(ctx, 34, 52, lite ? 172 : 228, 15, p.hp / p.maxHp, "#e05a4e");
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxHp}`, lite ? 246 : 302, 64);
  ctx.textAlign = "left";
  if (!lite) bar(ctx, 34, 74, 228, 10, p.xp / p.xpNext, "#7fc3d9");
  ctx.fillStyle = "#dfe9f5";
  ctx.font = "13px Georgia, serif";
  if (!lite) ctx.fillText(`🪙 ${p.coins}  ❀ ${p.herbs}  ◆ ${p.crystals}  ✦ ${p.shards ?? 0}/36  🧪 ${p.potions} (Q)`, 34, 106);

  // Quest tracker with the objective's distance.
  panel(ctx, VIEW_W - 372, 16, 354, lite ? 74 : 116);
  ctx.fillStyle = "#ffd873";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("✦ " + quest.title, VIEW_W - 354, 42);
  ctx.fillStyle = "#e8eef7";
  ctx.font = "13px Georgia, serif";
  if (!lite) wrapText(ctx, quest.hint, VIEW_W - 354, 64, 320, 17);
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
  ctx.fillText(`→ ${target.name} · ${d} m`, VIEW_W - 354, lite ? 68 : 100);
  const side = (state.sideQuests || []).find((s) => !s.done);
  ctx.fillStyle = "#bfe8ff"; ctx.font = "12px Georgia, serif";
  if (!lite) ctx.fillText(side ? `${side.title}: ${Math.min(side.count, side.goal)}/${side.goal} · quests ${(state.sideQuests||[]).filter(s=>s.done).length + Math.min(state.questIndex,5)}/10`
    : "All 10 quests complete ✦", VIEW_W - 354, 120);

  if (!lite) drawMinimap(ctx, state);

  // Day clock + compact controls, bottom-left.
  const ph = state.dayPhase ?? 0.78;
  const phaseName = ph < 0.12 ? "🌙 Night" : ph < 0.3 ? "🌅 Dawn"
    : ph < 0.62 ? "☀ Day" : ph < 0.88 ? "🌇 Golden hour" : "🌆 Dusk";
  if (!state.dialogue && !lite) panel(ctx, 18, VIEW_H - 64, 356, 46);
  if (!state.dialogue && !lite) {
    ctx.fillStyle = "#ffd873";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText(phaseName, 34, VIEW_H - 36);
    ctx.fillStyle = "#dfe9f5";
    ctx.font = "13px Georgia, serif";
    ctx.fillText(state.boat?.aboard
      ? "WASD sail · E dock · M map"
      : state.cart?.aboard ? "WASD drive cart · E hop off · M map"
      : "WASD · Shift sprint · Click sword", 148, VIEW_H - 36);
  }
  // Context prompt (boat boarding etc.).
  if (state.prompt) {
    ctx.font = "bold 17px Georgia, serif";
    const pw = ctx.measureText(state.prompt).width + 44;
    panel(ctx, VIEW_W / 2 - pw / 2, VIEW_H - 128, pw, 44);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3c4";
    ctx.fillText(state.prompt, VIEW_W / 2, VIEW_H - 100);
    ctx.textAlign = "left";
  }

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
  if (state.choice) {
    panel(ctx, VIEW_W/2-340, VIEW_H-240, 680, 150);
    ctx.textAlign="center"; ctx.fillStyle="#ffd873"; ctx.font="bold 22px Georgia, serif";
    ctx.fillText("✦ Choice: " + state.choice.title, VIEW_W/2, VIEW_H-196);
    ctx.fillStyle="#fff3c4"; ctx.font="18px Georgia, serif";
    ctx.fillText("[1] " + state.choice.a, VIEW_W/2, VIEW_H-152);
    ctx.fillText("[2] " + state.choice.b, VIEW_W/2, VIEW_H-116);
    ctx.textAlign="left";
  }
  if (state.ending) {
    ctx.fillStyle="rgba(10,14,24,0.72)"; ctx.fillRect(0,0,VIEW_W,VIEW_H);
    panel(ctx, VIEW_W/2-380, 190, 760, 300);
    ctx.textAlign="center"; lanternGlow(ctx, VIEW_W/2, 270, 160, 0.8);
    ctx.fillStyle="#ffd873"; ctx.font="bold 40px Georgia, serif";
    ctx.fillText(state.ending.title, VIEW_W/2, 300);
    ctx.fillStyle="#fff3c4"; ctx.font="20px Georgia, serif";
    wrapText(ctx, state.ending.text, VIEW_W/2, 352, 640, 28);
    ctx.font="16px Georgia, serif"; ctx.fillStyle="#bcd2ea";
    ctx.fillText(`Shards ${state.player.shards}/36 · Side quests ${state.sideQuests.filter(s=>s.done).length}/5 · Kind choices ${state.kindness}/4`, VIEW_W/2, 428);
    ctx.fillText("Press Enter — free roam the Lantern Coast", VIEW_W/2, 462);
    ctx.textAlign="left";
  }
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

function mapIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2.4;
  if (id === "village") {
    ctx.fillStyle = "#e8d7b5"; ctx.fillRect(-13, -2, 26, 15);
    ctx.fillStyle = "#a34a3a";
    ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(0, -16); ctx.lineTo(16, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6b4a2f"; ctx.fillRect(-4, 3, 8, 10);
  } else if (id === "harbor") {
    ctx.strokeStyle = "#2f5d7d";
    ctx.beginPath(); ctx.arc(0, -11, 5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 13);
    ctx.moveTo(-11, 4); ctx.quadraticCurveTo(-11, 14, 0, 14);
    ctx.quadraticCurveTo(11, 14, 11, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(8, -1); ctx.stroke();
  } else if (id === "windmill") {
    ctx.fillStyle = "#e8dcc0";
    ctx.beginPath(); ctx.moveTo(-8, 15); ctx.lineTo(-4, -6); ctx.lineTo(4, -6); ctx.lineTo(8, 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a6a44";
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(0, -9);
      ctx.lineTo(Math.cos(a) * 16, -9 + Math.sin(a) * 16); ctx.stroke();
    }
  } else if (id === "lighthouse") {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? "#e8e2d4" : "#c94f42";
      ctx.fillRect(-7 + i, 12 - (i + 1) * 9, 14 - i * 2, 9);
    }
    ctx.fillStyle = "#ffd873"; ctx.fillRect(-5, -21, 10, 7);
    ctx.fillStyle = "#33404f";
    ctx.beginPath(); ctx.moveTo(-8, -21); ctx.lineTo(0, -28); ctx.lineTo(8, -21); ctx.closePath(); ctx.fill();
  } else if (id === "shrine") {
    ctx.fillStyle = "#9a958a";
    for (const dx of [-13, 0, 13]) ctx.fillRect(dx - 4, dx === 0 ? -16 : -10, 8, dx === 0 ? 28 : 22);
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.arc(0, 2, 5, 0, TAU); ctx.fill();
  } else if (id === "cave") {
    ctx.fillStyle = "#7d7a74";
    ctx.beginPath(); ctx.moveTo(-17, 13); ctx.quadraticCurveTo(0, -20, 17, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#241f2e";
    ctx.beginPath(); ctx.moveTo(-7, 13); ctx.quadraticCurveTo(0, -8, 7, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b48ce0";
    ctx.beginPath(); ctx.moveTo(11, -4); ctx.lineTo(15, 4); ctx.lineTo(11, 10); ctx.lineTo(7, 4); ctx.closePath(); ctx.fill();
  } else if (id === "lake") {
    ctx.strokeStyle = "#2f7da8";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-15, -6 + i * 8);
      ctx.quadraticCurveTo(-7, -11 + i * 8, 0, -6 + i * 8);
      ctx.quadraticCurveTo(7, -1 + i * 8, 15, -6 + i * 8);
      ctx.stroke();
    }
  } else if (id === "market") {
    ctx.fillStyle = "#b85d7a";
    ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(0, -16); ctx.lineTo(16, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8d7b5"; ctx.fillRect(-12, -4, 24, 16);
    ctx.fillStyle = "#ffd873"; ctx.fillRect(-3, 2, 6, 6);
  } else if (id === "ruins") {
    ctx.fillStyle = "#9a958a";
    ctx.fillRect(-14, -8, 7, 20); ctx.fillRect(-3, -16, 7, 28); ctx.fillRect(8, -4, 7, 16);
    ctx.fillStyle = "#7d7a74"; ctx.fillRect(-16, -18, 32, 5);
  } else if (id === "tower") {
    ctx.fillStyle = "#8f8b82"; ctx.fillRect(-7, -14, 14, 28);
    ctx.fillStyle = "#a34a3a";
    ctx.beginPath(); ctx.moveTo(-11, -14); ctx.lineTo(0, -24); ctx.lineTo(11, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd873"; ctx.fillRect(-3, -8, 6, 7);
  } else if (id === "falls") {
    ctx.strokeStyle = "#5ea6c4"; ctx.lineWidth = 3.4;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath(); ctx.moveTo(dx, -16);
      ctx.quadraticCurveTo(dx + 4, 0, dx, 12); ctx.stroke();
    }
    ctx.fillStyle = "#8fd0e4";
    ctx.beginPath(); ctx.ellipse(0, 14, 15, 5, 0, 0, TAU); ctx.fill();
  } else if (id === "frostpeak") {
    ctx.strokeStyle="#7fc3d9"; ctx.lineWidth=3;
    for (let i=0;i<3;i++){ const a=i*Math.PI/3; ctx.beginPath(); ctx.moveTo(-Math.cos(a)*14,-Math.sin(a)*14); ctx.lineTo(Math.cos(a)*14,Math.sin(a)*14); ctx.stroke(); }
  } else if (id === "dunes") {
    ctx.fillStyle="#ffb84d"; ctx.beginPath(); ctx.arc(0,-6,9,0,TAU); ctx.fill();
    ctx.strokeStyle="#c98a3d"; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.moveTo(-16,12); ctx.quadraticCurveTo(0,2,16,12); ctx.stroke();
  } else { // grove
    ctx.fillStyle = "#f2c94c";
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8 - 4, 6, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.arc(0, -4, 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#4d8a3d";
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 15); ctx.stroke();
  }
  ctx.restore();
}

function paintMapBase(ctx, x, y, w, h, detailed) {
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  // Parchment land with mottled texture.
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#a9bd6d");
  grad.addColorStop(0.5, "#8fae5c");
  grad.addColorStop(1, "#7d9c52");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(238,244,251,0.85)"; ctx.fillRect(x + w*0.52, y, w*0.48, h*0.22);
  ctx.fillStyle = "rgba(224,185,110,0.8)"; ctx.fillRect(x + w*0.66, y + h*0.63, w*0.34, h*0.27);
  ctx.fillStyle = "rgba(154,134,196,0.45)"; ctx.fillRect(x + w*0.75, y, w*0.25, h*0.3);
  let seed = 4242;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < (detailed ? 420 : 90); i++) {
    ctx.fillStyle = i % 3 ? "rgba(240,225,170,0.09)" : "rgba(90,120,55,0.11)";
    ctx.beginPath();
    ctx.ellipse(x + rnd() * w, y + rnd() * h, 8 + rnd() * (detailed ? 46 : 16),
      5 + rnd() * 22, rnd() * 3, 0, TAU);
    ctx.fill();
  }
  if (detailed) {
    // Patchwork fields and meadows so the vale reads as lived-in land,
    // not empty green: wheat, fallow and pasture plots around the routes.
    const plots = ["rgba(222,184,92,0.28)", "rgba(176,150,84,0.25)",
      "rgba(126,168,84,0.3)", "rgba(196,170,96,0.24)"];
    for (let i = 0; i < 46; i++) {
      const px = x + rnd() * w * 0.94;
      const py = y + rnd() * h * 0.8;
      if (py > sy(2180)) continue;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((rnd() - 0.5) * 0.7);
      ctx.fillStyle = plots[i % plots.length];
      ctx.fillRect(-26 - rnd() * 34, -13 - rnd() * 16, 52 + rnd() * 68, 26 + rnd() * 32);
      ctx.strokeStyle = "rgba(110,88,48,0.35)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-26, -13, 52, 26);
      ctx.restore();
    }
  }
  // Forest clusters + highland mountains.
  const treeN = detailed ? 340 : 34;
  for (let i = 0; i < treeN; i++) {
    const tx = x + rnd() * w * 0.96;
    const ty = y + rnd() * h * 0.86;
    if (ty > sy(2220)) continue;
    ctx.fillStyle = i % 6 === 0 ? "#c98a3d" : "#3d7a35";
    ctx.beginPath();
    ctx.moveTo(tx, ty - (detailed ? 11 : 6));
    ctx.lineTo(tx - (detailed ? 7 : 4), ty + 5);
    ctx.lineTo(tx + (detailed ? 7 : 4), ty + 5);
    ctx.closePath(); ctx.fill();
  }
  if (detailed) {
    for (let i = 0; i < 16; i++) {
      const mx = sx(2050 + rnd() * 1250);
      const my = sy(120 + rnd() * 760);
      ctx.fillStyle = "#8f8b82";
      ctx.beginPath();
      ctx.moveTo(mx - 22, my + 14); ctx.lineTo(mx, my - 24); ctx.lineTo(mx + 22, my + 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(mx - 8, my - 10); ctx.lineTo(mx, my - 24); ctx.lineTo(mx + 8, my - 10);
      ctx.quadraticCurveTo(mx, my - 4, mx - 8, my - 10); ctx.fill();
    }
  }
  // Sea with wave marks and a sandy coast.
  const seaGrad = ctx.createLinearGradient(x, sy(2240), x, y + h);
  seaGrad.addColorStop(0, "#5aa3c4");
  seaGrad.addColorStop(1, "#2f6d96");
  ctx.fillStyle = "#e3cd96";
  ctx.fillRect(x, sy(2206), w, h - (sy(2206) - y));
  ctx.fillRect(sx(3146), sy(930), w - (sx(3146) - x), h - (sy(930) - y));
  ctx.fillStyle = seaGrad;
  ctx.fillRect(x, sy(2276), w, h - (sy(2276) - y));
  ctx.fillRect(sx(3216), sy(980), w - (sx(3216) - x), h - (sy(980) - y));
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = detailed ? 2.4 : 1.4;
  for (let i = 0; i < (detailed ? 70 : 16); i++) {
    const wx = x + rnd() * w;
    const wy = sy(2310) + rnd() * (h - (sy(2310) - y) - 8);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 9, wy - 4, wx + 19, wy);
    ctx.stroke();
  }
  // Mirror Lake + river.
  const lake = landmark("lake");
  ctx.fillStyle = "#e3cd96";
  ctx.beginPath();
  ctx.ellipse(sx(lake.x), sy(lake.y), w * 0.098, h * 0.082, 0, 0, TAU);
  ctx.fill();
  const lg = ctx.createRadialGradient(sx(lake.x), sy(lake.y), 6, sx(lake.x), sy(lake.y), w * 0.09);
  lg.addColorStop(0, "#8fd0e4");
  lg.addColorStop(1, "#478fb5");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(sx(lake.x), sy(lake.y), w * 0.09, h * 0.074, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#5ea6c4";
  ctx.lineWidth = detailed ? 7 : 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sx(2520), sy(980));
  ctx.bezierCurveTo(sx(2260), sy(1120), sx(2320), sy(1380), sx(2060), sy(1520));
  ctx.quadraticCurveTo(sx(1940), sy(1620), sx(lake.x + 110), sy(lake.y - 70));
  ctx.stroke();
  // Roads: brown casing, parchment centre, dashed travel line.
  for (const [a, b] of ROUTES) {
    const A = landmark(a);
    const B = landmark(b);
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = detailed ? 9 : 4;
    ctx.beginPath(); ctx.moveTo(sx(A.x), sy(A.y)); ctx.lineTo(sx(B.x), sy(B.y)); ctx.stroke();
    ctx.strokeStyle = "#e8d5a8";
    ctx.lineWidth = detailed ? 6 : 2.6;
    ctx.beginPath(); ctx.moveTo(sx(A.x), sy(A.y)); ctx.lineTo(sx(B.x), sy(B.y)); ctx.stroke();
  }
  return { sx, sy };
}

function drawMinimap(ctx, state) {
  const w = 224;
  const h = 166;
  const x = VIEW_W - w - 18;
  const y = VIEW_H - h - 18;
  panel(ctx, x - 6, y - 6, w + 12, h + 12);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();
  const { sx, sy } = paintMapBase(ctx, x, y, w, h, false);
  const target = landmark(state.quest.target);
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.lineDashOffset = -state.t * 22;
  ctx.beginPath();
  ctx.moveTo(sx(state.player.x), sy(state.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const l of LANDMARKS) mapIcon(ctx, l.id, sx(l.x), sy(l.y), 0.52);
  // Player: red-cloak marker with a white ring; boat marker when sailing.
  ctx.fillStyle = state.boat?.aboard ? "#7e3b2e" : "#b8302e";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 6.5, 0, TAU);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd873";
  ctx.beginPath();
  ctx.arc(sx(target.x), sy(target.y), 4 + Math.sin(state.t * 5) * 1.4, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText("EMBERVALE · M", x + 4, y - 12);
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = "rgba(14,20,32,0.9)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 84;
  const y = 58;
  const w = VIEW_W - 168;
  const h = VIEW_H - 132;
  panel(ctx, x - 14, y - 14, w + 28, h + 28);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.clip();
  const { sx, sy } = paintMapBase(ctx, x, y, w, h, true);
  // Golden route to the objective, animated.
  const target = landmark(state.quest.target);
  ctx.strokeStyle = "rgba(120,85,20,0.85)";
  ctx.lineWidth = 7;
  ctx.setLineDash([13, 10]);
  ctx.lineDashOffset = -state.t * 30;
  ctx.beginPath();
  ctx.moveTo(sx(state.player.x), sy(state.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke();
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(sx(state.player.x), sy(state.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  // Region names in faded cartouche lettering, under the medallions.
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(74,56,32,0.78)";
  ctx.font = "italic bold 21px Georgia, serif";
  ctx.fillText("T h e   T h o r n w o o d", sx(820), sy(430));
  ctx.fillText("Crystal Highlands", sx(2960), sy(980));
  ctx.fillText("W i n d m i l l   F i e l d s", sx(1560), sy(1420));
  ctx.fillText("F r o s t p e a k   S n o w f i e l d s", sx(2580), sy(150));
  ctx.fillText("E m b e r   D u n e s", sx(2780), sy(1720));
  ctx.fillStyle = "rgba(247,236,210,0.75)";
  ctx.font = "italic bold 23px Georgia, serif";
  ctx.fillText("~  T h e   L a n t e r n   C o a s t  ~", sx(1700), sy(2405));
  // Landmark medallions with pictorial icons + parchment labels.
  ctx.textAlign = "center";
  for (const l of LANDMARKS) {
    const lx = sx(l.x);
    const ly = sy(l.y);
    lanternGlow(ctx, lx, ly, 44, 0.5);
    ctx.fillStyle = "#f7ecd2";
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(lx, ly, 24, 0, TAU);
    ctx.fill(); ctx.stroke();
    mapIcon(ctx, l.id, lx, ly + 2, 0.92);
    ctx.font = "bold 16px Georgia, serif";
    const tw = ctx.measureText(l.name).width + 18;
    ctx.fillStyle = "rgba(247,236,210,0.94)";
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2, ly + 28, tw, 24, 7);
    ctx.fill();
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#4a3820";
    ctx.fillText(l.name, lx, ly + 45);
  }
  // Quest target pulse + player marker.
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(sx(target.x), sy(target.y), 32 + Math.sin(state.t * 5) * 5, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = "#b8302e";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 11, 0, TAU);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillText(state.boat?.aboard ? "⛵ You (sailing)" : "You", sx(state.player.x), sy(state.player.y) - 20);
  ctx.restore();
  // Cartouche title, legend, compass rose.
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 27px Georgia, serif";
  ctx.shadowColor = "rgba(255,180,80,0.6)";
  ctx.shadowBlur = 14;
  ctx.fillText("✦ Embervale — The Lantern Coast ✦", VIEW_W / 2, 40);
  ctx.shadowBlur = 0;
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#bcd2ea";
  ctx.fillText(`Golden dashes: route to ${target.name} · Click a visited landmark to fast-travel · M closes the map`,
    VIEW_W / 2, VIEW_H - 22);
  const cx = VIEW_W - 128;
  const cy = 120;
  ctx.fillStyle = "rgba(247,236,210,0.92)";
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#b8302e";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 7, cy); ctx.lineTo(cx - 7, cy);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a3820";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText("N", cx, cy - 34);
  ctx.font = "12px Georgia, serif";
  ctx.fillText("S", cx, cy + 24);
  ctx.textAlign = "left";
}



function drawDialogue(ctx, d) {
  const w = 640;
  const x = VIEW_W / 2 - w / 2;
  const y = VIEW_H - 132;
  panel(ctx, x, y, w, 100);
  // Portrait medallion.
  lanternGlow(ctx, x + 52, y + 50, 52, 0.55);
  ctx.fillStyle = d.color || "#5da85d";
  ctx.beginPath();
  ctx.arc(x + 52, y + 50, 34, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "#f2cfa8";
  ctx.beginPath();
  ctx.arc(x + 52, y + 44, 17, 0, TAU);
  ctx.fill();
  ctx.fillStyle = d.color || "#5da85d";
  ctx.beginPath();
  ctx.arc(x + 52, y + 38, 18, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 52, y + 22, x + 34, y + 38);
  ctx.fill();
  ctx.fillStyle = "#2c2c34";
  ctx.beginPath();
  ctx.arc(x + 46, y + 45, 2.4, 0, TAU);
  ctx.arc(x + 58, y + 45, 2.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#ffd873";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText(d.name, x + 104, y + 34);
  ctx.fillStyle = "#f2f5fa";
  ctx.font = "16px Georgia, serif";
  wrapText(ctx, d.text, x + 104, y + 60, w - 140, 21);
  ctx.fillStyle = "#9fb6d4";
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("E — continue", x + w - 22, y + 88);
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
    "E at pier — sail boat · E at cart — drive · 1/2 — choices (5 endings)",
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
  ctx.fillText("10 quests · 14 landmarks · 4 settlements · snow, dunes & crystal biomes · 36 shards", VIEW_W / 2, 640);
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

// ---------- harbor, boat, signs, lighting (round-2 iteration) ----------
import { PIER } from "./config.js";

function barrel(ctx, x, y) {
  shadow(ctx, x, y + 14, 15);
  ctx.fillStyle = "#8a6238";
  ctx.beginPath();
  ctx.ellipse(x, y, 14, 17, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#5d3f27";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 13, 5, 0, 0, TAU);
  ctx.ellipse(x, y + 8, 13, 5, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = "#c9a44c";
  ctx.beginPath();
  ctx.ellipse(x, y - 16, 11, 4.5, 0, 0, TAU);
  ctx.fill();
}

function crate(ctx, x, y, s = 30) {
  shadow(ctx, x + s / 2, y + s + 4, s * 0.55);
  ctx.fillStyle = "#a87c48";
  ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = "#6e4f2a";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, s, s);
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y); ctx.lineTo(x, y + s);
  ctx.stroke();
}

export function drawHarbor(ctx, t) {
  const hb = landmark("harbor");
  // Wooden pier reaching into the sea, planks + posts + rope rail.
  shadow(ctx, PIER.x, PIER.y1 + 6, 60);
  ctx.fillStyle = "#8a6238";
  ctx.fillRect(PIER.x - 34, PIER.y0, 68, PIER.y1 - PIER.y0);
  for (let y = PIER.y0 + 8; y < PIER.y1; y += 22) {
    ctx.fillStyle = (y / 22) % 2 ? "#966e40" : "#7d5830";
    ctx.fillRect(PIER.x - 34, y, 68, 18);
    ctx.strokeStyle = "rgba(60,40,20,0.5)";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(PIER.x - 34, y, 68, 18);
  }
  ctx.fillStyle = "#5d3f27";
  for (let y = PIER.y0 + 16; y < PIER.y1; y += 56) {
    ctx.beginPath();
    ctx.arc(PIER.x - 40, y, 7, 0, TAU);
    ctx.arc(PIER.x + 40, y, 7, 0, TAU);
    ctx.fill();
  }
  // Lantern posts along the pier and the harbour apron.
  for (const [lx, ly] of [
    [PIER.x - 44, PIER.y0 + 60], [PIER.x + 44, PIER.y0 + 150],
    [PIER.x - 44, PIER.y1 - 40], [hb.x - 170, hb.y + 70], [hb.x + 190, hb.y + 60],
  ]) {
    lanternGlow(ctx, lx, ly - 46, 74, 0.75 + Math.sin(t * 3.4 + lx) * 0.12);
    ctx.strokeStyle = "#33404f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, ly - 52);
    ctx.stroke();
    ctx.fillStyle = "#ffd873";
    ctx.fillRect(lx - 8, ly - 65, 16, 20);
    ctx.strokeStyle = "#33404f";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(lx - 8, ly - 65, 16, 20);
  }
  // Crates, barrels, coiled rope, fish nets on the apron.
  crate(ctx, hb.x - 150, hb.y + 6, 36);
  crate(ctx, hb.x - 112, hb.y + 16, 28);
  crate(ctx, hb.x - 140, hb.y - 26, 28);
  barrel(ctx, hb.x + 150, hb.y + 26);
  barrel(ctx, hb.x + 182, hb.y + 38);
  barrel(ctx, PIER.x + 52, PIER.y0 + 34);
  ctx.strokeStyle = "#c9b183";
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(hb.x + 96, hb.y + 92, 24 - i * 6, 10 - i * 2.5, 0, 0, TAU);
    ctx.stroke();
  }
  // Two moored fishing boats bobbing beside the pier.
  drawBoatHull(ctx, PIER.x - 108, PIER.y1 - 66 + Math.sin(t * 1.6) * 4, 0.5, 0.72, "#3f6d8e", t, false);
  drawBoatHull(ctx, PIER.x + 128, PIER.y1 - 130 + Math.cos(t * 1.4) * 4, -0.4, 0.62, "#a34a3a", t, false);
  // Bunting between two poles over the apron.
  ctx.strokeStyle = "#5d3f27";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hb.x - 190, hb.y - 6); ctx.lineTo(hb.x - 190, hb.y - 104);
  ctx.moveTo(hb.x + 210, hb.y - 6); ctx.lineTo(hb.x + 210, hb.y - 104);
  ctx.stroke();
  ctx.strokeStyle = "rgba(70,55,35,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hb.x - 190, hb.y - 104);
  ctx.quadraticCurveTo(hb.x + 10, hb.y - 62, hb.x + 210, hb.y - 104);
  ctx.stroke();
  const flagColors = ["#e05a4e", "#ffd873", "#5ea34a", "#4d94b8", "#b48ce0"];
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11;
    const fx = hb.x - 190 + u * 400;
    const fy = hb.y - 104 + Math.sin(u * Math.PI) * 34;
    ctx.fillStyle = flagColors[i % 5];
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy);
    ctx.lineTo(fx + 10, fy);
    ctx.lineTo(fx, fy + 20 + Math.sin(t * 4 + i) * 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBoatHull(ctx, x, y, angle, scale, hullColor, t, withSail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Wake / waterline foam.
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 16, 86, 24, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 20, 108, 32, 0, 0, TAU);
  ctx.stroke();
  // Hull: curved bow to the right, plank stripes, gold trim.
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(-78, -16);
  ctx.quadraticCurveTo(-84, 22, -34, 34);
  ctx.lineTo(46, 34);
  ctx.quadraticCurveTo(88, 20, 96, -22);
  ctx.quadraticCurveTo(40, -4, -10, -6);
  ctx.quadraticCurveTo(-52, -8, -78, -16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(40,26,16,0.55)";
  ctx.lineWidth = 3;
  for (const yy of [4, 16, 27]) {
    ctx.beginPath();
    ctx.moveTo(-72, yy - 8);
    ctx.quadraticCurveTo(0, yy + 4, 82, yy - 14);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffd873";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-78, -16);
  ctx.quadraticCurveTo(0, -2, 96, -22);
  ctx.stroke();
  // Deck + bench + cargo.
  ctx.fillStyle = "#c9a468";
  ctx.beginPath();
  ctx.ellipse(2, -6, 66, 13, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#8a6238";
  ctx.fillRect(-52, -12, 30, 8);
  barrel(ctx, -62, -14);
  if (withSail) {
    // Mast, boom, cream sail with a red lantern emblem, pennant.
    ctx.strokeStyle = "#5d3f27";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, -8);
    ctx.lineTo(6, -168);
    ctx.moveTo(6, -34);
    ctx.lineTo(-72, -22);
    ctx.stroke();
    const billow = Math.sin(t * 1.8) * 7;
    ctx.fillStyle = "#f7ecd2";
    ctx.beginPath();
    ctx.moveTo(12, -164);
    ctx.quadraticCurveTo(-52 + billow, -110, -68, -28);
    ctx.quadraticCurveTo(-26, -40, 12, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(201,79,66,0.16)";
    ctx.beginPath();
    ctx.moveTo(12, -164);
    ctx.quadraticCurveTo(-30 + billow, -110, -40, -34);
    ctx.lineTo(12, -36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(138,106,68,0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, -164);
    ctx.quadraticCurveTo(-52 + billow, -110, -68, -28);
    ctx.stroke();
    // Lantern emblem on the sail.
    lanternGlow(ctx, -22, -96, 44, 0.5);
    ctx.fillStyle = "#b8302e";
    ctx.beginPath();
    ctx.arc(-22, -96, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffd873";
    ctx.fillRect(-27, -104, 10, 15);
    ctx.fillStyle = "#7e1f22";
    ctx.fillRect(-29, -108, 14, 4);
    // Fore sail.
    ctx.fillStyle = "#efe0bd";
    ctx.beginPath();
    ctx.moveTo(14, -158);
    ctx.quadraticCurveTo(52, -96, 84, -30);
    ctx.quadraticCurveTo(44, -38, 14, -36);
    ctx.closePath();
    ctx.fill();
    // Pennant streaming.
    ctx.fillStyle = "#e05a4e";
    ctx.beginPath();
    ctx.moveTo(6, -168);
    ctx.quadraticCurveTo(34, -174 + Math.sin(t * 6) * 4, 52, -164 + Math.sin(t * 6 + 1) * 5);
    ctx.quadraticCurveTo(30, -160, 6, -156);
    ctx.closePath();
    ctx.fill();
    // Bow lantern.
    lanternGlow(ctx, 92, -30, 66, 0.85);
    ctx.fillStyle = "#ffd873";
    ctx.fillRect(86, -41, 12, 16);
    ctx.strokeStyle = "#33404f";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(86, -41, 12, 16);
  }
  ctx.restore();
}

export function drawBoat(ctx, boat, t) {
  drawBoatHull(ctx, boat.x, boat.y, boat.angle, 1.12, "#7e3b2e", t, true);
}

// Wooden name-boards at every landmark so places announce themselves.
export function drawLandmarkSigns(ctx, cam, vw, vh) {
  ctx.textAlign = "center";
  for (const l of LANDMARKS) {
    const off = {
      windmill: [0, 150], harbor: [-196, 66],
      village: [0, 182], lake: [-420, 40], shrine: [-308, 118], cave: [0, 128],
      lighthouse: [130, 152], market: [0, 120], ruins: [0, 110],
      tower: [0, 130], falls: [0, 120],
    }[l.id] || [0, 96];
    const sx = l.x + off[0];
    const sy = l.y + off[1];
    if (sx < cam.x - 160 || sx > cam.x + vw + 160 || sy < cam.y - 80 || sy > cam.y + vh + 80) continue;
    ctx.font = "bold 19px Georgia, serif";
    const label = `${l.icon} ${l.name}`;
    const w = ctx.measureText(label).width + 34;
    shadow(ctx, sx, sy + 26, w * 0.42);
    ctx.fillStyle = "#6e4f2a";
    ctx.fillRect(sx - 4, sy + 8, 8, 26);
    ctx.fillStyle = "#8a6238";
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, sy - 20, w, 34, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffd873";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fff3c4";
    ctx.fillText(label, sx, sy + 4);
  }
  ctx.textAlign = "left";
}

// Golden-hour wash + a slow day/night cycle. state.dayPhase: 0 dawn,
// 0.5 noon, 0.78 golden hour, 0.92 dusk, 1.0/0 night.
export function drawLighting(ctx, state, cam, zoom) {
  const ph = state.dayPhase ?? 0.78;
  // Warm wash strongest at golden hour.
  const golden = Math.max(0, 1 - Math.abs(ph - 0.78) / 0.3);
  const wash = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
  wash.addColorStop(0, `rgba(255,176,92,${0.07 + golden * 0.14})`);
  wash.addColorStop(0.55, `rgba(255,150,80,${golden * 0.08})`);
  wash.addColorStop(1, `rgba(70,60,130,${0.06 + golden * 0.10})`);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Low sun glow in the west.
  if (golden > 0.05) {
    const sun = ctx.createRadialGradient(90, 120, 10, 90, 120, 560);
    sun.addColorStop(0, `rgba(255,214,140,${0.36 * golden})`);
    sun.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Night darkness, then lantern halos punched back in additively.
  const night = ph > 0.88 ? Math.min(1, (ph - 0.88) / 0.1)
    : ph < 0.12 ? Math.max(0, 1 - ph / 0.12) : 0;
  if (night > 0.02) {
    ctx.fillStyle = `rgba(14,20,46,${night * 0.52})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.globalCompositeOperation = "lighter";
    const glowAt = (wx, wy, r, a) => {
      const x = (wx - cam.x) * zoom;
      const y = (wy - cam.y) * zoom;
      if (x < -r || x > VIEW_W + r || y < -r || y > VIEW_H + r) return;
      lanternGlow(ctx, x, y, r * zoom, a * night);
    };
    glowAt(state.player.x, state.player.y, 190, 0.85);
    const lh = landmark("lighthouse");
    glowAt(lh.x, lh.y - 150, 240, 0.9);
    SHRINE_LANTERNS.forEach((l, i) => { if (state.lit[i]) glowAt(l.x, l.y - 20, 170, 0.85); });
    for (const h of HOUSES) glowAt(h.x + h.w / 2, h.y + h.h - 30, 120, 0.6);
    ctx.globalCompositeOperation = "source-over";
  }
  drawVignette(ctx);
}

// Lantern Cart (rideable) + traffic carts on the roads.
export function drawCart(ctx, cart, t, traffic=false) {
  const dir = cart.face >= 0 ? 1 : -1;
  shadow(ctx, cart.x, cart.y + 26, 52);
  ctx.save(); ctx.translate(cart.x, cart.y); ctx.scale(dir, 1);
  lanternGlow(ctx, 34, -34, 54, 0.55);
  ctx.fillStyle = traffic ? "#7a5a8c" : "#8c4a2e";
  ctx.beginPath(); ctx.roundRect(-52, -26, 104, 38, 10); ctx.fill();
  ctx.fillStyle = traffic ? "#a884c4" : "#c98a3d";
  ctx.beginPath(); ctx.roundRect(-58, -52, 116, 30, 14); ctx.fill();
  ctx.fillStyle = "#e8d7b5"; ctx.fillRect(-40, -46, 80, 16);
  ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(48, 2); ctx.lineTo(86, 14); ctx.stroke();
  const spin = t * (cart.moving ? 9 : 0.6);
  for (const wx of [-34, 36]) {
    ctx.fillStyle = "#4a3220"; ctx.beginPath(); ctx.arc(wx, 18, 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#d8c096"; ctx.lineWidth = 3;
    for (let i=0;i<3;i++){ const a=spin+i*Math.PI*2/3;
      ctx.beginPath(); ctx.moveTo(wx,18); ctx.lineTo(wx+Math.cos(a)*15, 18+Math.sin(a)*15); ctx.stroke(); }
  }
  ctx.fillStyle = "#33404f"; ctx.fillRect(28, -66, 14, 20);
  ctx.fillStyle = "#ffd873"; ctx.fillRect(31, -62, 8, 12);
  ctx.restore();
}
