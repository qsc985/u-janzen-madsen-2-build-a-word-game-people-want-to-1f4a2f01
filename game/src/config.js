// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Wordfall: letters rain from the sky and the player catches them, in order, to spell the
// target word shown at the top. A wrong catch or a dropped needed letter costs a life.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BASKET = {
  width: 110,
  height: 26,
  speed: 640,
};

export const LIVES = 3;

/** A falling letter tile. */
export const TILE = {
  size: 54,
  speed: 150,
  speedPerLevel: 22,
  speedJitter: 60,
  /** Seconds between spawns; shrinks as the level rises. */
  interval: 0.85,
  intervalScale: 0.93,
  minInterval: 0.34,
};

/** How many decoy letters (not in the target word) each wave carries, by level. */
export const DECOYS = { base: 3, perLevel: 1, max: 9 };

/** Points: each correct catch pays 10 times the current combo streak (capped). */
export const POINTS = { perCatch: 10, comboCap: 5, wordBonus: 50, wordBonusPerLevel: 10 };

/** One word finished is one level up; words get longer as the level rises. */
export const LEVEL = { max: 12 };

/** How many falling tiles can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 48;

/** Seconds a floating "+20" or "WRONG!" message stays on screen. */
export const POPUP_LIFE = 1.4;

export const PALETTE = {
  backdrop: '#10182b',
  sky: '#182238',
  skyGlow: '#1f2c4a',
  ground: '#2b3a5e',
  groundLine: '#3d5178',
  basket: '#f2c94c',
  basketRim: '#d9a521',
  tile: '#f7f3e8',
  tileEdge: '#c9c2ab',
  tileLetter: '#1c2438',
  slotEmpty: '#2c3a5c',
  slotNext: '#f2c94c',
  slotDone: '#58c184',
  text: '#f2f0e6',
  muted: '#9aa7c4',
  danger: '#e5534b',
  good: '#58c184',
  combo: '#ff9f43',
  panel: '#1c2740',
  panelEdge: '#3d5178',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordfall.best';
