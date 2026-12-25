// Embervale — The Lantern Coast: world data.
// Everything in the vale is placed from these tables; the terrain painter,
// the quest chain and the map all read the same landmarks, so a place the
// map names is a place the player can walk to.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 3400;
export const WORLD_H = 2500;

export const LANDMARKS = [
  { id: "village", name: "Ember Village", x: 620, y: 1500, icon: "⌂" },
  { id: "harbor", name: "Lantern Harbor", x: 900, y: 2050, icon: "⚓" },
  { id: "windmill", name: "Windmill Hill", x: 1500, y: 1050, icon: "✦" },
  { id: "lighthouse", name: "Ember Lighthouse", x: 1440, y: 2040, icon: "☀" },
  { id: "shrine", name: "Shrine of Three Flames", x: 2300, y: 700, icon: "♨" },
  { id: "cave", name: "Crystal Cave", x: 2900, y: 520, icon: "◆" },
  { id: "lake", name: "Mirror Lake", x: 1750, y: 1750, icon: "≈" },
  { id: "grove", name: "Sunherb Grove", x: 1050, y: 760, icon: "❀" },
  { id: "market", name: "Lantern Market", x: 980, y: 1680, icon: "⚖" },
  { id: "ruins", name: "Old Ember Ruins", x: 420, y: 760, icon: "♜" },
  { id: "tower", name: "Watchtower", x: 1960, y: 560, icon: "♞" },
  { id: "falls", name: "Mirror Falls", x: 2140, y: 1500, icon: "≋" },
];

export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// Dashed route roads join the landmarks in walking order.
export const ROUTES = [
  ["village", "grove"],
  ["village", "harbor"],
  ["village", "windmill"],
  ["grove", "windmill"],
  ["windmill", "shrine"],
  ["windmill", "lake"],
  ["lake", "harbor"],
  ["harbor", "lighthouse"],
  ["shrine", "cave"],
  ["shrine", "lake"],
  ["village", "market"],
  ["market", "lake"],
  ["grove", "ruins"],
  ["windmill", "tower"],
  ["tower", "shrine"],
  ["lake", "falls"],
  ["falls", "shrine"],
];

// Fourteen townsfolk who wander the village, market and harbor lanes so
// the vale reads lived-in; each ambles around a home point on a slow loop.
export const TOWNSFOLK = [
  { x: 560, y: 1460, color: "#7a9e43" }, { x: 700, y: 1620, color: "#b85d7a" },
  { x: 820, y: 1520, color: "#4d7fb8" }, { x: 620, y: 1700, color: "#c98a3d" },
  { x: 930, y: 1640, color: "#8c5aa8" }, { x: 1030, y: 1720, color: "#3f8e7a" },
  { x: 980, y: 1580, color: "#a34a3a" }, { x: 1080, y: 1620, color: "#5da85d" },
  { x: 860, y: 2020, color: "#33404f" }, { x: 1020, y: 2080, color: "#b06a2c" },
  { x: 1180, y: 2020, color: "#7a4a8c" }, { x: 760, y: 2100, color: "#3f6d8e" },
  { x: 480, y: 1580, color: "#8c3f4d" }, { x: 1120, y: 1760, color: "#6e8c3a" },
];

export const HOUSES = [
  { x: 470, y: 1400, w: 120, h: 92, roof: "#a34a3a", wall: "#e8d7b5" },
  { x: 640, y: 1360, w: 104, h: 84, roof: "#7a4a8c", wall: "#f0e2c4" },
  { x: 790, y: 1440, w: 116, h: 90, roof: "#3f6d8e", wall: "#e4d3ae" },
  { x: 520, y: 1600, w: 108, h: 86, roof: "#b06a2c", wall: "#efe0bd" },
  { x: 720, y: 1620, w: 124, h: 96, roof: "#8c3f4d", wall: "#e9d8b8" },
  { x: 758, y: 1946, w: 110, h: 84, roof: "#3f6d8e", wall: "#e8d7b5" },
  { x: 1010, y: 2010, w: 96, h: 78, roof: "#a34a3a", wall: "#f0e2c4" },
  { x: 1210, y: 1948, w: 92, h: 76, roof: "#33404f", wall: "#e8d7b5" },
];

export const NPCS = [
  {
    id: "mira", name: "Mira the Herbalist", x: 700, y: 1520, color: "#5da85d",
    lines: [
      "The coast lanterns are fading, Keeper. Sunherbs first — five, from the grove north of here.",
      "Golden flowers, warm to the touch. Follow the dashed route on your map.",
    ],
  },
  {
    id: "tobin", name: "Tobin the Miller", x: 1520, y: 1130, color: "#c98a3d",
    lines: [
      "Thornwolves den along the windmill route. Clear three and the road breathes again.",
      "Aim with your mouse, swing with a click. Sprint with Shift when they circle you.",
    ],
  },
  {
    id: "sella", name: "Sella the Keeper", x: 1276, y: 2148, color: "#4d7fb8",
    lines: [
      "My lighthouse still burns, but the shrine flames are out. Light the three lanterns.",
      "The Stone Warden wakes when the third flame catches. Bring potions — Q drinks one.",
    ],
  },
  {
    id: "pip", name: "Pip the Fisher", x: 816, y: 2176, color: "#b85d7a",
    lines: [
      "Mirror Lake crystals fetch good coin. Slimes guard the shallows, mind your boots.",
      "Press M for the full map. The golden route always points at your task.",
    ],
  },
];

// The five-quest chain. `goal` is how many of `kind` finish the stage;
// `target` is the landmark the golden route points at.
export const QUESTS = [
  {
    title: "Gather 5 sunherbs for Mira",
    hint: "Golden flowers in Sunherb Grove, north of the village.",
    kind: "herb", goal: 5, target: "grove", reward: 30,
  },
  {
    title: "Drive off 3 thornwolves",
    hint: "They den along the windmill route, east of the grove.",
    kind: "wolf", goal: 3, target: "windmill", reward: 50,
  },
  {
    title: "Collect 4 lake crystals",
    hint: "Pale shards on the Mirror Lake shore, guarded by slimes.",
    kind: "crystal", goal: 4, target: "lake", reward: 60,
  },
  {
    title: "Light the 3 shrine lanterns",
    hint: "Press E beside each lantern at the Shrine of Three Flames.",
    kind: "lantern", goal: 3, target: "shrine", reward: 80,
  },
  {
    title: "Face the Stone Warden",
    hint: "The golem guards the shrine road. Keep moving, strike after its slam.",
    kind: "boss", goal: 1, target: "shrine", reward: 200,
  },
  {
    title: "The Lantern Coast shines again",
    hint: "Free roam: every lantern lit. Thank you for keeping the light.",
    kind: "done", goal: 0, target: "lighthouse", reward: 0,
  },
];

export const ENEMY_TYPES = {
  slime: { hp: 26, speed: 52, dmg: 6, xp: 14, coins: 5, radius: 20, aggro: 240 },
  wolf: { hp: 44, speed: 118, dmg: 10, xp: 26, coins: 9, radius: 22, aggro: 330 },
  wraith: { hp: 58, speed: 84, dmg: 13, xp: 40, coins: 16, radius: 21, aggro: 360 },
  golem: { hp: 340, speed: 46, dmg: 22, xp: 220, coins: 120, radius: 52, aggro: 520 },
};

// Where each enemy kind haunts the vale: [kind, centre landmark, count, spread]
export const SPAWNS = [
  ["slime", "grove", 4, 260],
  ["slime", "lake", 6, 340],
  ["wolf", "windmill", 6, 420],
  ["wolf", "grove", 3, 380],
  ["wraith", "cave", 5, 360],
  ["wraith", "shrine", 4, 420],
  ["slime", "harbor", 3, 300],
];

export const SHRINE_LANTERNS = [
  { x: 2190, y: 620 },
  { x: 2300, y: 540 },
  { x: 2410, y: 620 },
];

export const BOSS_SPAWN = { x: 2300, y: 880 };

// The Lantern Boat moored at Lantern Harbor's pier: board with E, sail the
// southern sea (and Mirror Lake) with WASD, dock again with E near shore.
export const BOAT_START = { x: 1010, y: 2332 };
export const PIER = { x: 946, y0: 2128, y1: 2368 };

// A tiny seeded RNG so the vale is the same vale on every visit.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const lerp = (a, b, t) => a + (b - a) * t;
