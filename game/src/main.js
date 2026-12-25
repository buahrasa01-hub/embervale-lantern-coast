// EMBERVALE — The Lantern Coast: a complete open-world quest game.
// 14 landmarks · 4 settlements · 3 biomes (snow, dune, crystal) · 10 quests
// (5 main + 5 side) · 4 branching choices · 5 endings · 6 named NPCs +
// 22 townsfolk · 36 lantern shards · sailboat + lantern cart + road traffic
// · 43 foes of 5 kinds + Stone Warden boss · day/night cycle · horizon
// vista lookouts (V) · parchment world map with fast travel (M) · save /
// continue · synthesized audio. WASD walk, Shift sprint, mouse sword,
// E talk/sail/drive, Q potion, H HUD, P pause, wheel zoom.
// Files: config.js world data · world.js terrain · render.js sprites/HUD/
// maps · vista.js horizon lookouts · main.js state, input, combat, quests.

import {
  VIEW_W, VIEW_H, WORLD_W, WORLD_H, NPCS, QUESTS, ENEMY_TYPES, SPAWNS,
  SHRINE_LANTERNS, BOSS_SPAWN, HOUSES, TOWNSFOLK, BOAT_START, PIER, LANDMARKS,
  SIDE_QUESTS, CHOICES, ENDINGS, CART_START, TRAFFIC, landmark, makeRng, clamp, dist,
} from "./config.js";
import { paintTerrain, scatter, makePickups } from "./world.js";
import {
  drawHouse, drawWindmill, drawLighthouse, drawShrine, drawCave, drawTree,
  drawRock, drawCrystal, drawPickup, drawPlayer, drawNpc, drawEnemy,
  drawAmbient, drawHud, drawFullMap, drawTitle, drawVignette,
  drawHarbor, drawBoat, drawLandmarkSigns, drawLighting, drawTownsfolk, townsfolkPos, drawCart,
} from "./render.js";
import { LOOKOUTS, nearestLookout, drawHorizonVista } from "./vista.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const rng = makeRng(987654321);

const terrain = paintTerrain();
const scenery = scatter();

const state = {
  mode: "title", // title | play
  t: 0,
  dayPhase: 0.78, // golden hour; a full day/night cycle takes ~6 minutes
  zoom: 1,
  prompt: "",
  boat: { x: BOAT_START.x, y: BOAT_START.y, angle: -0.12, aboard: false },
  cart: { x: CART_START.x, y: CART_START.y, face: 1, aboard: false, moving: false },
  traffic: TRAFFIC.map(([a, b, off], i) => ({ a, b, u: off, dir: i % 2 ? -1 : 1, x: 0, y: 0, face: 1, moving: true })),
  sideQuests: SIDE_QUESTS.map((s) => ({ ...s, count: 0, done: false })),
  choicesMade: {}, choice: null, kindness: 0, ending: null, visited: new Set(),
  paused: false,
  showMap: false,
  hudMode: 0, // 0 full HUD, 1 lite HUD (H toggles)
  vista: null, vistaPan: 0, vistaSeen: new Set(),
  questIndex: 0,
  questCount: 0,
  lit: [false, false, false],
  toast: "",
  toastT: 0,
  dialogue: null,
  dialogueStep: 0,
  particles: [],
  floaters: [],
  pickups: makePickups(),
  enemies: [],
  player: {
    x: 620, y: 1560, hp: 100, maxHp: 100, level: 1, xp: 0, xpNext: 60,
    coins: 12, herbs: 0, crystals: 0, shards: 0, potions: 2,
    aim: 0, swingT: 0, swingCd: 0, hurtT: 0, moving: false, face: 1,
  },
};

Object.defineProperty(state, "quest", { get: () => QUESTS[state.questIndex] });

function spawnEnemies() {
  state.enemies = [];
  let seed = 1;
  for (const [kind, where, count, spread] of SPAWNS) {
    const c = landmark(where);
    for (let i = 0; i < count; i++) {
      let x = clamp(c.x + (rng() - 0.5) * spread * 2, 80, WORLD_W - 80);
      let y = clamp(c.y + (rng() - 0.5) * spread * 1.5, 80, WORLD_H - 200);
      for (let tries = 0; tries < 24 && blocked(x, y); tries++) {
        x = clamp(c.x + (rng() - 0.5) * spread * 2, 80, WORLD_W - 80);
        y = clamp(c.y + (rng() - 0.5) * spread * 1.5, 80, WORLD_H - 200);
      }
      const base = ENEMY_TYPES[kind];
      state.enemies.push({
        kind, x, y, homeX: x, homeY: y,
        hp: base.hp, maxHp: base.hp, radius: base.radius,
        seed: seed++ * 1.37, flashT: 0, hitCd: 0, slamT: 0, slamCd: 0, face: 1,
      });
    }
  }
  const boss = ENEMY_TYPES.golem;
  state.enemies.push({
    kind: "golem", x: BOSS_SPAWN.x, y: BOSS_SPAWN.y,
    homeX: BOSS_SPAWN.x, homeY: BOSS_SPAWN.y,
    hp: boss.hp, maxHp: boss.hp, radius: boss.radius,
    seed: 99, flashT: 0, hitCd: 0, slamT: 0, slamCd: 0, face: 1, awake: false,
  });
}
spawnEnemies();

// ---------- tiny synth: no audio files, just oscillators ----------
let audio = null;
function blip(freq, dur = 0.09, type = "sine", gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}

// ---------- input ----------
const keys = new Set();
const mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false };

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * VIEW_W;
  mouse.y = ((e.clientY - r.top) / r.height) * VIEW_H;
}
canvas.addEventListener("mousemove", toCanvas);
canvas.addEventListener("mousedown", (e) => {
  toCanvas(e);
  mouse.down = true;
  if (state.mode === "title") startGame();
  else if (state.showMap) {
    // Parchment map geometry mirrors drawFullMap: click a landmark to travel.
    const mx = 84, my = 58, mw = VIEW_W - 168, mh = VIEW_H - 132;
    for (const lm of LANDMARKS) {
      const lx = mx + (lm.x / WORLD_W) * mw, ly = my + (lm.y / WORLD_H) * mh;
      if (Math.hypot(mouse.x - lx, mouse.y - ly) < 34) { fastTravelToLandmark(lm); break; }
    }
  }
});
window.addEventListener("mouseup", () => { mouse.down = false; });
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (state.mode === "title" && (k === "enter" || k === " ")) { startGame(); return; }
  if (k === "p") state.paused = !state.paused;
  if (k === "m") state.showMap = !state.showMap;
  if (k === "h") { state.hudMode = state.hudMode ? 0 : 1; toast(state.hudMode ? "Lite HUD — H for full HUD" : "Full HUD — H for lite HUD"); }
  if (k === "v") toggleVistaLookout();
  if (k === "escape" && state.vista) state.vista = null;
  if (state.ending && k === "enter") { state.ending = null; toast("Free roam: the Lantern Coast is yours"); return; }
  if (state.choice && (k === "1" || k === "2")) { resolveChoice(k === "1"); return; }
  if (k === "e") interact();
  if (k === "q") drinkPotion();
  keys.add(k);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => { keys.clear(); mouse.down = false; });
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  state.zoom = clamp(state.zoom * (e.deltaY < 0 ? 1.09 : 0.92), 0.72, 1.3);
}, { passive: false });

function startGame() {
  state.mode = "play";
  if (loadGame()) toast("Welcome back, Lantern Keeper — your road is saved");
  else toast("Talk to Mira — sail the boat or drive the Lantern Cart (E)");
  blip(660, 0.14, "triangle", 0.06);
}

function toggleVistaLookout() {
  if (state.vista) { state.vista = null; return; }
  const near = nearestLookout(state.player);
  if (near.d > 300) {
    toast(`Vista lookouts: Windmill Hill, Watchtower, Lighthouse, Frostpeak — stand there, press V`);
    return;
  }
  state.vista = near;
  state.vistaPan = 0;
  if (!state.vistaSeen.has(near.id)) {
    state.vistaSeen.add(near.id);
    gainXp(25);
    toast(`✦ Discovery: ${near.name} (${state.vistaSeen.size}/${LOOKOUTS.length} lookouts) +25 XP`);
  }
  blip(880, 0.18, "triangle", 0.05);
}

function fastTravelToLandmark(lm) {
  // From the parchment map (M): click a visited landmark to ride the
  // lantern road there. Unvisited places must be reached on foot first.
  if (!state.visited.has(lm.id)) { toast(`${lm.name} — reach it on foot or by boat first`); return; }
  state.player.x = lm.x; state.player.y = lm.y + 90;
  state.boat.aboard = false; state.cart.aboard = false;
  state.showMap = false;
  burst(lm.x, lm.y + 60, "#ffd873", 26, 170);
  toast(`✦ Lantern road to ${lm.name}`);
  blip(990, 0.16, "triangle", 0.05);
}

function saveGame() {
  try {
    const p = state.player;
    localStorage.setItem("embervale-save", JSON.stringify({
      x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp, level: p.level, xp: p.xp,
      coins: p.coins, herbs: p.herbs, crystals: p.crystals, shards: p.shards,
      potions: p.potions, questIndex: state.questIndex, questCount: state.questCount,
      lit: state.lit, kindness: state.kindness, visited: [...state.visited],
      vistaSeen: [...state.vistaSeen],
      side: state.sideQuests.map((q) => ({ count: q.count, done: q.done })),
    }));
  } catch { /* private mode: the road goes on without a save */ }
}

function loadGame() {
  try {
    const raw = localStorage.getItem("embervale-save");
    if (!raw) return false;
    const d = JSON.parse(raw), p = state.player;
    Object.assign(p, { x: d.x, y: d.y, hp: d.hp, maxHp: d.maxHp, level: d.level,
      xp: d.xp, coins: d.coins, herbs: d.herbs, crystals: d.crystals,
      shards: d.shards, potions: d.potions });
    state.questIndex = d.questIndex; state.questCount = d.questCount;
    state.lit = d.lit; state.kindness = d.kindness || 0;
    state.visited = new Set(d.visited || []);
    state.vistaSeen = new Set(d.vistaSeen || []);
    (d.side || []).forEach((q, i) => { if (state.sideQuests[i]) Object.assign(state.sideQuests[i], q); });
    return true;
  } catch { return false; }
}

function toast(text) {
  state.toast = text;
  state.toastT = 4.2;
}

function burst(x, y, color, n = 14, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const v = speed * (0.35 + rng() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0.55 + rng() * 0.4, maxLife: 0.95, color, r: 2 + rng() * 3.4,
    });
  }
}

function floater(x, y, text, color = "#fff3c4") {
  state.floaters.push({ x, y, text, color, life: 1.15 });
}

// ---------- quests ----------
function questProgress(kind) {
  const q = state.quest;
  if (q.kind !== kind) return;
  state.questCount++;
  if (state.questCount >= q.goal) {
    state.player.coins += q.reward;
    state.player.potions += 1;
    burst(state.player.x, state.player.y - 30, "#ffd873", 30, 180);
    blip(880, 0.2, "triangle", 0.07);
    setTimeout(() => blip(1174, 0.24, "triangle", 0.06), 130);
    state.questIndex = Math.min(state.questIndex + 1, QUESTS.length - 1);
    state.questCount = 0;
    const next = state.quest;
    toast(next.kind === "done"
      ? "✦ The Lantern Coast shines again — you win!"
      : `Quest complete! +${q.reward} coins · Next: ${next.title}`);
    if (next.kind === "boss") wakeBoss();
    // Retroactive credit: lanterns lit (or the Warden felled) before their
    // quest stage arrived still count, so exploring early never softlocks.
    if (next.kind === "lantern") {
      state.questCount = state.lit.filter(Boolean).length;
      if (state.questCount >= next.goal) questProgress("lantern");
    } else if (next.kind === "boss") {
      const boss = state.enemies.find((e) => e.kind === "golem");
      if (boss && boss.hp <= 0) {
        questProgress("boss");
        if (state.pendingEnding) { state.pendingEnding = false; state.ending = computeEnding(); }
      }
    }
  } else {
    toast(`${q.title}: ${state.questCount} / ${q.goal}`);
  }
}

function sideProgress(kind, amount = 1) {
  for (const s of state.sideQuests) {
    if (s.done || s.kind !== kind) continue;
    s.count += amount;
    if (s.count >= s.goal) {
      s.done = true;
      state.player.coins += s.reward;
      toast(`✦ ${s.title} complete! +${s.reward} coins`);
      blip(1046, 0.2, "triangle", 0.06);
    }
  }
}
function offerChoice(npcId) {
  const c = CHOICES.find((x) => x.npc === npcId);
  if (c && !state.choicesMade[npcId]) state.choice = c;
}
function resolveChoice(kindChoice) {
  const c = state.choice;
  if (!c) return;
  state.choicesMade[c.npc] = kindChoice ? "a" : "b";
  if (kindChoice) { state.kindness++; gainXp(40); toast(`✦ ${c.title}: kindness chosen (${state.kindness}/4)`); }
  else if (c.npc === "yara") { state.player.potions += 2; toast("✦ Beacon oil saved: +2 potions"); }
  else { const gain = c.npc === "omar" ? 100 : 80; state.player.coins += gain; toast(`✦ ${c.title}: +${gain} coins`); }
  state.choice = null;
  blip(880, 0.18, "triangle", 0.06);
}
function computeEnding() {
  const side = state.sideQuests.filter((s) => s.done).length;
  if (state.kindness >= 3 && state.player.shards >= 24 && side >= 3) return ENDINGS[0];
  if (state.kindness >= 3) return ENDINGS[1];
  if (side >= 4) return ENDINGS[2];
  if (state.player.coins >= 350) return ENDINGS[3];
  return ENDINGS[4];
}
function wakeBoss() {
  const boss = state.enemies.find((e) => e.kind === "golem");
  if (boss) {
    boss.awake = true;
    toast("The Stone Warden wakes at the shrine road!");
  }
}

function gainXp(amount) {
  queueMicrotask(saveGame);
  const p = state.player;
  p.xp += amount;
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext;
    p.level++;
    p.xpNext = Math.round(p.xpNext * 1.55);
    p.maxHp += 16;
    p.hp = p.maxHp;
    burst(p.x, p.y - 24, "#7fc3d9", 34, 190);
    floater(p.x, p.y - 64, `LEVEL ${p.level}!`, "#bfe8ff");
    blip(1046, 0.22, "triangle", 0.07);
  }
}

// ---------- interaction ----------
function nearestNpc() {
  let best = null;
  let bestD = 92;
  for (const npc of NPCS) {
    const d = dist(state.player.x, state.player.y, npc.x, npc.y);
    if (d < bestD) { best = npc; bestD = d; }
  }
  return best;
}

function isWater(x, y) {
  if (y > 2288 || x > 3246) return true;
  const lake = landmark("lake");
  const dx = (x - lake.x) / 302;
  const dy = (y - lake.y) / 188;
  return dx * dx + dy * dy < 1;
}

function interact() {
  if (state.mode !== "play" || state.paused) return;
  const p = state.player;
  // The Lantern Boat: board at the pier, dock near any shore.
  if (state.boat.aboard) {
    // Step ashore: search north/east/west for the nearest walkable point.
    for (const [ox, oy] of [[0, -120], [0, -180], [-130, -60], [130, -60], [0, 130]]) {
      const tx = state.boat.x + ox;
      const ty = state.boat.y + oy;
      if (!blocked(tx, ty) && !isWater(tx, ty)) {
        state.boat.aboard = false;
        p.x = tx;
        p.y = ty;
        toast("Docked. The Lantern Boat waits where you left her");
        blip(520, 0.12, "triangle", 0.05);
        return;
      }
    }
    toast("Too far from shore to dock — sail closer to land");
    return;
  }
  if (dist(p.x, p.y, state.boat.x, state.boat.y) < 150) {
    state.boat.aboard = true;
    p.x = state.boat.x;
    p.y = state.boat.y - 6;
    state.dialogue = null;
    toast("⛵ Sailing the Lantern Coast — WASD to sail, E to dock");
    blip(660, 0.16, "triangle", 0.06);
    return;
  }
  // Shrine lanterns first: they are the quest.
  for (let i = 0; i < SHRINE_LANTERNS.length; i++) {
    const l = SHRINE_LANTERNS[i];
    if (!state.lit[i] && dist(p.x, p.y, l.x, l.y) < 86) {
      state.lit[i] = true;
      burst(l.x, l.y - 20, "#ffd873", 36, 170);
      blip(784, 0.26, "sine", 0.08);
      questProgress("lantern");
      if (state.lit.every(Boolean) && state.quest.kind === "boss") wakeBoss();
      return;
    }
  }
  if (state.cart.aboard) {
    state.cart.aboard = false;
    p.x = state.cart.x; p.y = state.cart.y + 58;
    toast("Hopped off the Lantern Cart");
    return;
  }
  if (dist(p.x, p.y, state.cart.x, state.cart.y) < 110) {
    state.cart.aboard = true; state.dialogue = null;
    toast("🛒 Driving the Lantern Cart — WASD to drive, E to hop off");
    blip(660, 0.14, "triangle", 0.05);
    return;
  }
  const npc = nearestNpc();
  if (npc) {
    offerChoice(npc.id);
    if (state.dialogue && state.dialogue.id === npc.id) {
      state.dialogueStep++;
      if (state.dialogueStep >= npc.lines.length) {
        state.dialogue = null;
        state.dialogueStep = 0;
      } else {
        state.dialogue.text = npc.lines[state.dialogueStep];
      }
    } else {
      state.dialogueStep = 0;
      state.dialogue = { id: npc.id, name: npc.name, text: npc.lines[0], color: npc.color };
    }
    blip(520, 0.07, "sine", 0.04);
  }
}

function drinkPotion() {
  const p = state.player;
  if (state.mode !== "play" || p.potions <= 0 || p.hp >= p.maxHp) return;
  p.potions--;
  p.hp = Math.min(p.maxHp, p.hp + 55);
  burst(p.x, p.y - 20, "#8ce08c", 20, 120);
  floater(p.x, p.y - 58, "+55 HP", "#b8f0b8");
  blip(440, 0.16, "sine", 0.06);
}

// ---------- combat ----------
function swing() {
  const p = state.player;
  if (p.swingCd > 0) return;
  p.swingT = 0.22;
  p.swingCd = 0.34;
  blip(300 + rng() * 120, 0.06, "sawtooth", 0.02);
  const reach = 86;
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > reach + e.radius) continue;
    let da = Math.atan2(e.y - p.y, e.x - p.x) - p.aim;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    if (Math.abs(da) > 1.25) continue;
    const dmg = 16 + p.level * 4 + Math.round(rng() * 8);
    e.hp -= dmg;
    e.flashT = 0.12;
    floater(e.x, e.y - e.radius - 30, String(dmg), "#ffffff");
    burst(e.x, e.y, e.kind === "golem" ? "#c9b8ff" : "#ffd0a8", 10, 150);
    if (e.kind !== "golem") {
      e.x += Math.cos(p.aim) * 26;
      e.y += Math.sin(p.aim) * 26;
    }
    if (e.hp <= 0) killEnemy(e);
  }
}

function killEnemy(e) {
  const base = ENEMY_TYPES[e.kind];
  state.player.coins += base.coins;
  gainXp(base.xp);
  burst(e.x, e.y, "#ffe9a8", 26, 190);
  floater(e.x, e.y - 44, `+${base.coins} 🪙`, "#ffd873");
  blip(220, 0.18, "square", 0.035);
  if (e.kind === "wolf") questProgress("wolf");
  sideProgress(e.kind);
  if (e.kind === "frostimp" || e.kind === "scorpion") sideProgress("biomefoe");
  if (e.kind === "golem") {
    burst(e.x, e.y - 40, "#ffd873", 90, 300);
    if (state.quest.kind === "boss" || state.quest.kind === "done") {
      questProgress("boss");
      state.ending = computeEnding();
    } else {
      state.pendingEnding = true; // felled early: ending waits for its quest
      toast("The Stone Warden falls — the shrine lanterns still call");
    }
  }
  // Gentle respawn far from the player keeps the vale alive (not the boss).
  if (e.kind !== "golem") {
    setTimeout(() => {
      e.hp = e.maxHp;
      e.x = e.homeX;
      e.y = e.homeY;
    }, 45000);
  }
}

function hurtPlayer(dmg, fromX, fromY) {
  const p = state.player;
  if (p.hurtT > 0) return;
  p.hp -= dmg;
  p.hurtT = 0.65;
  burst(p.x, p.y - 14, "#e05a4e", 12, 140);
  blip(160, 0.16, "square", 0.045);
  const a = Math.atan2(p.y - fromY, p.x - fromX);
  const kx = p.x + Math.cos(a) * 30, ky = p.y + Math.sin(a) * 30;
  if (!blocked(kx, p.y) || state.boat.aboard) p.x = kx;
  if (!blocked(p.x, ky) || state.boat.aboard) p.y = ky;
  if (p.hp <= 0) {
    p.hp = p.maxHp;
    p.coins = Math.max(0, p.coins - 15);
    p.x = 620;
    p.y = 1560;
    state.boat.aboard = false;
    state.cart.aboard = false;
    toast("The lanterns carry you home to Ember Village (−15 coins)");
  }
}

// ---------- update ----------
function blocked(x, y) {
  if (x < 46 || y < 60 || x > WORLD_W - 46 || y > WORLD_H - 46) return true;
  const onPier = Math.abs(x - PIER.x) < 40 && y > PIER.y0 - 10 && y < PIER.y1;
  if (!onPier && y > 2306 && x < 3180) return true; // southern sea: sail it
  if (x > 3180) return true; // eastern sea
  const lake = landmark("lake");
  const dx = (x - lake.x) / 300;
  const dy = (y - lake.y) / 185;
  if (dx * dx + dy * dy < 1) return true;
  for (const h of HOUSES) {
    if (x > h.x - 8 && x < h.x + h.w + 8 && y > h.y + 18 && y < h.y + h.h + 6) return true;
  }
  return false;
}

function update(dt) {
  if (state.vista) {
    state.t += dt;
    if (keys.has("arrowleft") || keys.has("a")) state.vistaPan -= 190 * dt;
    if (keys.has("arrowright") || keys.has("d")) state.vistaPan += 190 * dt;
    state.vistaPan = clamp(state.vistaPan, -260, 260);
    return;
  }
  state.t += dt;
  state.dayPhase = (state.dayPhase + dt / 360) % 1;
  if (state.toastT > 0) state.toastT -= dt;
  const p = state.player;
  if (state.mode !== "play" || state.paused) return;

  // Movement, 8 directions, sprint on Shift.
  let mx = 0;
  let my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;
  const len = Math.hypot(mx, my) || 1;
  const sprint = keys.has("shift") ? 1.55 : 1;
  p.moving = mx !== 0 || my !== 0;
  if (state.cart.aboard) {
    const speed = 440 * sprint;
    state.cart.moving = p.moving;
    if (p.moving) {
      const nx = state.cart.x + (mx / len) * speed * dt;
      const ny = state.cart.y + (my / len) * speed * dt;
      if (!blocked(nx, state.cart.y)) state.cart.x = nx;
      if (!blocked(state.cart.x, ny)) state.cart.y = ny;
      if (mx !== 0) state.cart.face = mx;
      if (rng() < 0.6) state.particles.push({ x: state.cart.x - state.cart.face*50, y: state.cart.y + 24,
        vx: -mx*40, vy: -18, life: 0.6, maxLife: 0.6, color: "#d8c096", r: 3 + rng()*3 });
    }
    p.x = state.cart.x; p.y = state.cart.y - 30; p.face = state.cart.face;
  } else if (state.boat.aboard) {
    // Sailing: faster than walking, confined to water, with a foam wake.
    const speed = 348 * sprint;
    if (p.moving) {
      const nx = state.boat.x + (mx / len) * speed * dt;
      const ny = state.boat.y + (my / len) * speed * dt;
      const sailOk = (x, y) => x > 70 && x < WORLD_W - 60 && y > 90 &&
        y < WORLD_H - 56 && isWater(x, y);
      if (sailOk(nx, state.boat.y)) state.boat.x = nx;
      if (sailOk(state.boat.x, ny)) state.boat.y = ny;
      const targetAngle = Math.atan2(my, mx) * 0.32;
      state.boat.angle += (targetAngle - state.boat.angle) * Math.min(1, dt * 4);
      if (rng() < 0.75) {
        state.particles.push({
          x: state.boat.x - 70 + (rng() - 0.5) * 40,
          y: state.boat.y + 26 + (rng() - 0.5) * 16,
          vx: -mx * 46 + (rng() - 0.5) * 30, vy: 22 + rng() * 26,
          life: 0.8, maxLife: 0.8, color: "#eaf6ff", r: 2.6 + rng() * 3.6,
        });
      }
    } else {
      state.boat.angle += (-0.06 + Math.sin(state.t * 0.9) * 0.035 - state.boat.angle) * Math.min(1, dt * 2);
    }
    state.boat.y += Math.sin(state.t * 1.7) * 5 * dt;
    p.x = state.boat.x;
    p.y = state.boat.y - 14;
    p.face = mx !== 0 ? mx : p.face;
  } else if (p.moving) {
    const speed = 238 * sprint;
    const nx = p.x + (mx / len) * speed * dt;
    const ny = p.y + (my / len) * speed * dt;
    if (!blocked(nx, p.y)) p.x = nx;
    if (!blocked(p.x, ny)) p.y = ny;
    if (mx !== 0) p.face = mx;
    if (state.dialogue) state.dialogue = null;
  }
  // Context prompt for the boat.
  state.prompt = state.boat.aboard || state.cart.aboard
    ? ""
    : dist(p.x, p.y, state.cart.x, state.cart.y) < 110
      ? "E — Drive the Lantern Cart 🛒"
      : dist(p.x, p.y, state.boat.x, state.boat.y) < 150
        ? "E — Board the Lantern Boat ⛵"
        : "";
  // Traffic carts trundle the roads; landmark visits feed the explorer quest.
  for (const tc of state.traffic) {
    tc.u += tc.dir * dt * 0.022;
    if (tc.u > 1) { tc.u = 1; tc.dir = -1; }
    if (tc.u < 0) { tc.u = 0; tc.dir = 1; }
    const A = landmark(tc.a), B = landmark(tc.b);
    tc.x = A.x + (B.x - A.x) * tc.u;
    tc.y = A.y + (B.y - A.y) * tc.u + Math.sin(state.t * 2 + tc.u * 9) * 6;
    tc.face = (B.x - A.x) * tc.dir >= 0 ? 1 : -1;
  }
  for (const l of LANDMARKS) {
    if (!state.visited.has(l.id) && dist(p.x, p.y, l.x, l.y) < 240) {
      state.visited.add(l.id);
      sideProgress("visit");
    }
  }

  const cam = camera();
  p.aim = Math.atan2(mouse.y / state.zoom + cam.y - (p.y - 8),
    mouse.x / state.zoom + cam.x - p.x);
  p.swingT = Math.max(0, p.swingT - dt);
  p.swingCd = Math.max(0, p.swingCd - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  if (!state.boat.aboard && !state.cart.aboard && (mouse.down || keys.has(" "))) swing();

  // Pickups.
  for (const item of state.pickups) {
    if (item.taken) continue;
    if (dist(p.x, p.y, item.x, item.y) < 42) {
      item.taken = true;
      if (item.kind === "herb") {
        p.herbs++;
        burst(item.x, item.y - 10, "#f2c94c", 16, 120);
        floater(item.x, item.y - 40, "+1 sunherb", "#ffe9a8");
        questProgress("herb");
      } else if (item.kind === "shard") {
        p.shards++;
        p.coins += 5;
        burst(item.x, item.y - 10, "#ffd873", 20, 140);
        floater(item.x, item.y - 40, `✦ lantern shard ${p.shards}/36`, "#ffe9a8");
        sideProgress("shard");
      } else {
        p.crystals++;
        burst(item.x, item.y - 10, "#b48ce0", 16, 120);
        floater(item.x, item.y - 40, "+1 crystal", "#dcc8ff");
        questProgress("crystal");
      }
      blip(990, 0.1, "sine", 0.05);
      setTimeout(() => { item.taken = false; }, 60000);
    }
  }

  // Enemies: wander home, chase in aggro range, bite on contact.
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    e.flashT = Math.max(0, e.flashT - dt);
    e.hitCd = Math.max(0, e.hitCd - dt);
    const base = ENEMY_TYPES[e.kind];
    const d = dist(p.x, p.y, e.x, e.y);
    // The Warden sleeps until the third shrine flame catches (wakeBoss).
    const awake = e.kind !== "golem" || e.awake;
    if (awake && d < base.aggro && d > e.radius + 26) {
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      e.x += Math.cos(a) * base.speed * dt;
      e.y += Math.sin(a) * base.speed * dt;
      e.face = Math.cos(a) >= 0 ? 1 : -1;
    } else if (e.kind !== "golem") {
      const a = state.t * 0.4 + e.seed * 7;
      const tx = e.homeX + Math.cos(a) * 60;
      const ty = e.homeY + Math.sin(a * 1.3) * 44;
      e.x += (tx - e.x) * dt * 0.5;
      e.y += (ty - e.y) * dt * 0.5;
    }
    if (e.kind === "golem" && awake) {
      e.slamCd = Math.max(0, e.slamCd - dt);
      if (e.slamT > 0) {
        e.slamT -= dt;
        // Damage lands at the END of the 0.5s telegraph ring, not the start.
        if (e.slamT <= 0.08 && e.slamT + dt > 0.08 && d < 150) {
          hurtPlayer(base.dmg, e.x, e.y);
          burst(e.x, e.y + 36, "#c9b183", 30, 220);
        }
      } else if (d < 170 && e.slamCd <= 0) {
        e.slamT = 0.5;
        e.slamCd = 2.4;
      }
    } else if (!state.boat.aboard && !state.cart.aboard && d < e.radius + 30 && e.hitCd <= 0) {
      e.hitCd = 0.9;
      hurtPlayer(base.dmg, e.x, e.y);
    }
  }

  // Particles and floaters.
  for (const pt of state.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 260 * dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  for (const f of state.floaters) {
    f.life -= dt;
    f.y -= 42 * dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
}

function viewSize() {
  return { vw: VIEW_W / state.zoom, vh: VIEW_H / state.zoom };
}

function camera() {
  const p = state.player;
  const { vw, vh } = viewSize();
  if (state.mode === "title") {
    // Slow pan across Lantern Harbor and the lighthouse for the backdrop.
    const x = 1170 + Math.sin(state.t * 0.06) * 260 - vw / 2;
    const y = 2070 + Math.cos(state.t * 0.045) * 130 - vh / 2;
    return {
      x: clamp(x, 0, WORLD_W - vw),
      y: clamp(y, 0, WORLD_H - vh),
    };
  }
  return {
    x: clamp(p.x - vw / 2, 0, WORLD_W - vw),
    y: clamp(p.y - vh / 2, 0, WORLD_H - vh),
  };
}

// ---------- draw ----------
function draw() {
  const cam = camera();
  const { vw, vh } = viewSize();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(terrain, cam.x, cam.y, vw, vh, 0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-cam.x, -cam.y);

  // Water sparkles.
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 60; i++) {
    const sx = 200 + ((i * 271) % 3000);
    const sy = 2280 + ((i * 137) % 190);
    if (sx < cam.x || sx > cam.x + vw || sy < cam.y || sy > cam.y + vh) continue;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(state.t * 1.8 + i * 2.1));
    ctx.globalAlpha = tw * 0.7;
    ctx.fillRect(sx, sy, 16, 2.4);
  }
  ctx.globalAlpha = 1;

  for (const item of state.pickups) {
    if (item.x > cam.x - 60 && item.x < cam.x + vw + 60 &&
        item.y > cam.y - 60 && item.y < cam.y + vh + 60) {
      drawPickup(ctx, item, state.t);
    }
  }

  // Y-sorted actors and scenery so the keeper walks behind rooftops' eaves
  // and in front of trunks the way a top-down vale should read.
  const drawables = [];
  for (const h of HOUSES) drawables.push({ y: h.y + h.h, fn: () => drawHouse(ctx, h, state.t) });
  drawables.push({ y: landmark("windmill").y + 96, fn: () => drawWindmill(ctx, state.t) });
  drawables.push({ y: landmark("lighthouse").y + 110, fn: () => drawLighthouse(ctx, state.t) });
  drawables.push({ y: landmark("shrine").y + 60, fn: () => drawShrine(ctx, state.lit, state.t) });
  drawables.push({ y: landmark("cave").y + 78, fn: () => drawCave(ctx, state.t) });
  drawables.push({ y: PIER.y1 - 30, fn: () => drawHarbor(ctx, state.t) });
  drawables.push({ y: state.boat.y + 44, fn: () => drawBoat(ctx, state.boat, state.t) });
  drawables.push({ y: state.cart.y + 30, fn: () => drawCart(ctx, state.cart, state.t) });
  for (const tc of state.traffic) {
    if (tc.x < cam.x - 120 || tc.x > cam.x + vw + 120 || tc.y < cam.y - 120 || tc.y > cam.y + vh + 120) continue;
    drawables.push({ y: tc.y + 30, fn: () => drawCart(ctx, tc, state.t, true) });
  }
  for (const tree of scenery.trees) {
    if (tree.x < cam.x - 90 || tree.x > cam.x + vw + 90 ||
        tree.y < cam.y - 130 || tree.y > cam.y + vh + 90) continue;
    drawables.push({ y: tree.y, fn: () => drawTree(ctx, tree) });
  }
  for (const rock of scenery.rocks) {
    if (rock.x < cam.x - 70 || rock.x > cam.x + vw + 70 ||
        rock.y < cam.y - 70 || rock.y > cam.y + vh + 70) continue;
    drawables.push({ y: rock.y, fn: () => drawRock(ctx, rock) });
  }
  for (const c of scenery.crystals) {
    if (c.x < cam.x - 70 || c.x > cam.x + vw + 70 ||
        c.y < cam.y - 70 || c.y > cam.y + vh + 70) continue;
    drawables.push({ y: c.y, fn: () => drawCrystal(ctx, c, state.t) });
  }
  TOWNSFOLK.forEach((f, i) => {
    const fp = townsfolkPos(f, state.t, i);
    if (fp.x < cam.x - 80 || fp.x > cam.x + vw + 80 ||
        fp.y < cam.y - 100 || fp.y > cam.y + vh + 80) return;
    drawables.push({ y: fp.y, fn: () => drawTownsfolk(ctx, f, state.t, i) });
  });
  const near = state.mode === "play" ? nearestNpc() : null;
  if (state.mode === "play") {
    for (const npc of NPCS) {
      drawables.push({ y: npc.y, fn: () => drawNpc(ctx, npc, state.t, near === npc) });
    }
  }
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    if (e.x < cam.x - 140 || e.x > cam.x + vw + 140 ||
        e.y < cam.y - 160 || e.y > cam.y + vh + 140) continue;
    drawables.push({ y: e.y, fn: () => drawEnemy(ctx, e, state.t) });
  }
  if (state.mode === "play") {
    drawables.push({
      y: state.boat.aboard ? state.boat.y + 46 : state.cart.aboard ? state.cart.y + 32 : state.player.y,
      fn: () => drawPlayer(ctx, state.player, state.t),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  drawLandmarkSigns(ctx, cam, vw, vh);

  // Objective marker: a bobbing golden diamond over the quest target.
  if (state.mode === "play" && state.quest.kind !== "done") {
    const target = landmark(state.quest.target);
    const bobY = Math.sin(state.t * 3.4) * 8;
    ctx.fillStyle = "#ffd873";
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 118 + bobY);
    ctx.lineTo(target.x + 15, target.y - 94 + bobY);
    ctx.lineTo(target.x, target.y - 70 + bobY);
    ctx.lineTo(target.x - 15, target.y - 94 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a6a1c";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const pt of state.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.font = "bold 16px Georgia, serif";
  for (const f of state.floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";

  drawAmbient(ctx, state, cam, vw, vh);
  ctx.restore();

  // Soft cloud shadows drifting over everything.
  ctx.fillStyle = "rgba(30,45,70,0.10)";
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 520 + state.t * 14) % (VIEW_W + 560)) - 280;
    const cy = 90 + i * 170;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 240, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.vista) { drawHorizonVista(ctx, state); drawHud(ctx, state); return; }
  drawLighting(ctx, state, cam, state.zoom);
  if (state.mode === "title") drawTitle(ctx, state);
  else if (state.showMap) drawFullMap(ctx, state);
  else drawHud(ctx, state);
}

// ---------- screenshot staging: ?shot=harbor|village|combat|map|title ----------
// Deterministic scenes so the entry's screenshots are real renders of play:
// the boat under sail past the lighthouse, the village at golden hour,
// the Stone Warden fight with Windmill Hill and the shrine in frame, the map.
function stageShot(name) {
  const p = state.player;
  state.dayPhase = 0.78; // golden hour for every staged frame
  if (name === "title") {
    state.mode = "title";
    state.t = 12.4;
    state.zoom = 0.94;
    state.boat.x = 826;
    state.boat.y = 2346;
    return;
  }
  state.mode = "play";
  state.t = 8.2;
  state.hudMode = 1; // lite HUD: quest + boss stay, the world gets the frame
  state.player.xp = 34; state.player.xpNext = 60;
  if (name === "vista") {
    // Horizon lookout over the whole vale: peaks, shrine, windmill,
    // harbor and lighthouse on one golden route — the cover frame.
    state.zoom = 1;
    p.x = 1500; p.y = 1050; p.level = 4; p.hp = 128; p.maxHp = 148;
    p.coins = 164; p.herbs = 4; p.crystals = 3; p.shards = 14; p.potions = 3;
    state.questIndex = 3; state.questCount = 1;
    state.lit = [true, false, false];
    state.sideQuests[0].count = 6;
    state.vista = { id: "windmill", name: "Windmill Hill Lookout" };
    state.vistaPan = -40;
    state.vistaSeen = new Set(["windmill", "lighthouse"]);
  } else if (name === "harbor") {
    // Aboard the Lantern Boat, sailing east past pier, harbor and lighthouse.
    state.zoom = 0.8;
    state.boat.aboard = true;
    state.boat.x = 1168;
    state.boat.y = 2386;
    state.boat.angle = -0.05;
    p.x = state.boat.x;
    p.y = state.boat.y - 14;
    p.aim = 0.2;
    p.level = 3;
    p.hp = 118;
    p.maxHp = 132;
    p.coins = 96;
    p.herbs = 5;
    p.crystals = 2;
    p.shards = 9;
    state.questIndex = 2;
    state.questCount = 2;
    state.sideQuests[0].count = 4;
    toast("⛵ Sailing the Lantern Coast — E to dock");
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: state.boat.x - 60 - i * 9, y: state.boat.y + 30 + Math.sin(i) * 9,
        vx: -30, vy: 14, life: 0.9, maxLife: 0.9, color: "#eaf6ff", r: 3 + (i % 4),
      });
    }
  } else if (name === "village") {
    state.zoom = 1.14;
    p.x = 606;
    p.y = 1576;
    p.aim = -0.45;
    p.moving = true;
    state.questIndex = 0;
    state.questCount = 2;
    p.herbs = 2;
    state.dialogue = {
      id: "mira", name: "Mira the Herbalist", color: NPCS[0].color,
      text: NPCS[0].lines[0],
    };
    burst(p.x + 60, p.y - 50, "#ffd873", 16, 110);
  } else if (name === "combat") {
    // Zoomed out: Windmill Hill left, the shrine and Stone Warden right,
    // the keeper mid-swing against thornwolves between them.
    state.zoom = 0.84;
    p.x = 2076;
    p.y = 984;
    p.aim = -0.18;
    p.swingT = 0.13;
    p.moving = true;
    p.level = 5;
    p.hp = 104;
    p.maxHp = 164;
    p.coins = 212;
    p.herbs = 5;
    p.crystals = 4;
    p.shards = 17;
    p.potions = 3;
    state.questIndex = 4;
    state.questCount = 0;
    state.sideQuests[0].count = 8; state.sideQuests[0].done = true;
    state.sideQuests[1].count = 3;
    p.shards = 23;
    state.lit = [true, true, true];
    const boss = state.enemies.find((e) => e.kind === "golem");
    boss.x = 2348;
    boss.y = 968;
    boss.hp = 218;
    boss.awake = true;
    boss.slamT = 0.46;
    const wolves = state.enemies.filter((e) => e.kind === "wolf").slice(0, 3);
    wolves[0].x = p.x + 138;
    wolves[0].y = p.y - 52;
    wolves[0].hp = 22;
    wolves[0].face = -1;
    wolves[1].x = p.x + 216;
    wolves[1].y = p.y + 64;
    wolves[1].face = -1;
    wolves[2].x = p.x - 168;
    wolves[2].y = p.y + 84;
    wolves[2].face = 1;
    const wraith = state.enemies.find((e) => e.kind === "wraith");
    wraith.x = p.x - 118;
    wraith.y = p.y - 196;
    wraith.hp = 34;
    burst(p.x + 104, p.y - 44, "#ffd0a8", 22, 180);
    burst(boss.x, boss.y - 60, "#c9b8ff", 18, 150);
    floater(p.x + 150, p.y - 128, "31", "#ffffff");
    floater(boss.x, boss.y - 210, "SLAM!", "#ffd873");
  } else if (name === "cart") {
    state.zoom = 0.92;
    state.cart.aboard = true; state.cart.x = 1080; state.cart.y = 1660; state.cart.face = 1; state.cart.moving = true;
    p.x = state.cart.x; p.y = state.cart.y - 30; p.level = 4; p.shards = 14; p.coins = 160;
    state.questIndex = 1; state.questCount = 1;
    state.sideQuests[0].count = 6;
    toast("🛒 Driving the Lantern Cart — E to hop off");
  } else if (name === "dunes") {
    state.zoom = 0.95; p.x = 2680; p.y = 2020; p.aim = 0.4; p.swingT = 0.13; p.level = 6;
    p.hp = 130; p.maxHp = 180; p.shards = 27; p.coins = 300;
    state.questIndex = 3; state.questCount = 2; state.lit = [true, true, false];
    state.choice = CHOICES[3];
    const sc = state.enemies.filter((e) => e.kind === "scorpion").slice(0, 3);
    sc[0].x = p.x + 170; sc[0].y = p.y - 40; sc[0].face = -1;
    sc[1].x = p.x + 260; sc[1].y = p.y + 90; sc[1].face = -1;
    sc[2].x = p.x - 220; sc[2].y = p.y + 60;
  } else if (name === "frost") {
    state.zoom = 0.95; p.x = 2500; p.y = 420; p.level = 5; p.shards = 20;
    state.questIndex = 2; state.questCount = 3;
    const fi = state.enemies.filter((e) => e.kind === "frostimp").slice(0, 3);
    fi[0].x = p.x + 180; fi[0].y = p.y - 60;
    fi[1].x = p.x - 200; fi[1].y = p.y + 40;
    fi[2].x = p.x + 90; fi[2].y = p.y + 150;
  } else if (name === "map") {
    state.zoom = 1;
    p.x = 620;
    p.y = 1560;
    state.questIndex = 3;
    state.questCount = 1;
    state.lit = [true, false, false];
    state.visited = new Set(["village", "harbor", "market", "grove", "windmill", "lighthouse"]);
    p.level = 4; p.shards = 14;
    state.showMap = true;
  }
  update(0.016);
  // update() advances the clock a hair; pin the staged light again.
  // Varied light per frame: night harbor, golden village, noon boss.
  state.dayPhase = name === "harbor" ? 0.95 : name === "combat" ? 0.62 : 0.78;
  if (name === "harbor") state.toastT = 4.2;
}

window.__embervale = { state, interact, resolveChoice, computeEnding, sideProgress, questProgress, toggleVistaLookout, fastTravelToLandmark, saveGame, loadGame };
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
