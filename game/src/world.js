// The game's rules and state, with no drawing and no browser in it: the player's basket,
// the pool of falling letter tiles, the target word and its slots, waves, scoring, combo,
// lives and levels. step() advances one fixed step and returns what happened as bit flags,
// so the caller can react (sound, announcements, popups) without the world knowing about
// screens or sound. Nothing here allocates after createWorld returns.
//
// The twist: every wave carries exactly the letters of the target word, shuffled in with
// decoys, and they must be caught IN ORDER. A needed letter that hits the ground is not
// lost for good: it costs a life, then rains again in a later wave, so a word is always
// finishable — the pressure is lives and speed, not luck.

import { BASKET, DECOYS, FIELD, LEVEL, LIVES, POINTS, POOL_SIZE, POPUP_LIFE, TILE } from './config.js';
import { lengthForLevel, pickDecoyLetter, pickWord } from './words.js';

export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_MISSED = 4;
export const EVENT_WORD = 8;
export const EVENT_OVER = 16;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function shuffled(random, letters) {
  const array = letters.slice();
  for (let index = array.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = array[index];
    array[index] = array[other];
    array[other] = held;
  }
  return array;
}

export function createWorld(random) {
  const basket = { x: 0, y: FIELD.groundY - BASKET.height, width: BASKET.width, height: BASKET.height };
  const tiles = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    tiles.push({ active: false, letter: 'A', x: 0, y: 0, width: TILE.size, height: TILE.size, speed: 0, sway: 0, phase: 0 });
  }
  const popups = [];
  for (let index = 0; index < 8; index += 1) {
    popups.push({ active: false, text: '', x: 0, y: 0, life: 0, color: '#ffffff' });
  }
  const usedWords = new Set();
  const state = {
    basket,
    tiles,
    popups,
    score: 0,
    lives: LIVES,
    level: 1,
    combo: 0,
    bestCombo: 0,
    wordsDone: 0,
    word: '',
    filled: 0,
    spawnTimer: 0,
    wave: [],
    flash: 0,
    message: '',
    messageLife: 0,
  };

  function reset() {
    basket.x = (FIELD.width - basket.width) / 2;
    for (const tile of tiles) tile.active = false;
    for (const popup of popups) popup.active = false;
    usedWords.clear();
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.combo = 0;
    state.bestCombo = 0;
    state.wordsDone = 0;
    state.flash = 0;
    state.message = '';
    state.messageLife = 0;
    state.spawnTimer = 0.4;
    startWord();
  }

  /** The next letter the player must catch, or '' when the word is done. */
  function nextLetter() {
    return state.filled < state.word.length ? state.word[state.filled] : '';
  }

  /** Deal a new word and its wave: the word's letters, shuffled, plus decoys. */
  function startWord() {
    state.word = pickWord(random, lengthForLevel(state.level), usedWords);
    state.filled = 0;
    dealWave();
  }

  /**
   * Fill the wave with the word's letters still to catch, shuffled, plus fresh decoys.
   * Called when a word starts and whenever the wave runs dry, so the rain never stops
   * while a word is unfinished.
   */
  function dealWave() {
    const letters = state.word.slice(state.filled).split('');
    const decoyCount = Math.min(DECOYS.max, DECOYS.base + DECOYS.perLevel * (state.level - 1));
    const avoid = new Set(letters);
    for (let index = 0; index < decoyCount; index += 1) letters.push(pickDecoyLetter(random, avoid));
    state.wave = shuffled(random, letters);
  }

  function freeTile() {
    for (let index = 0; index < tiles.length; index += 1) if (!tiles[index].active) return tiles[index];
    return null;
  }

  function freePopup() {
    for (let index = 0; index < popups.length; index += 1) if (!popups[index].active) return popups[index];
    return popups[0];
  }

  function showPopup(text, x, y, color) {
    const popup = freePopup();
    popup.active = true;
    popup.text = text;
    popup.x = x;
    popup.y = y;
    popup.life = POPUP_LIFE;
    popup.color = color;
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.combo = 0;
    state.flash = 0.35;
    state.message = reason;
    state.messageLife = 2.2;
    if (state.lives === 0) return EVENT_OVER;
    return 0;
  }

  function spawnTile() {
    if (state.wave.length === 0) dealWave();
    const tile = freeTile();
    if (tile === null) return;
    tile.active = true;
    tile.letter = state.wave.pop();
    tile.width = TILE.size;
    tile.height = TILE.size;
    tile.x = random() * (FIELD.width - tile.width);
    tile.y = -tile.height;
    tile.speed = TILE.speed + TILE.speedPerLevel * (state.level - 1) + random() * TILE.speedJitter;
    tile.sway = 24 + random() * 30;
    tile.phase = random() * Math.PI * 2;
  }

  function spawnInterval() {
    return Math.max(TILE.minInterval, TILE.interval * TILE.intervalScale ** (state.level - 1));
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 (left, still, right); `pointerX` is the mouse
   * x in field coordinates, or null when the mouse is not steering. With `harmless` set (the
   * title screen's backdrop) tiles fall but nothing is caught, scored or lost.
   */
  function step(dt, direction, pointerX, harmless) {
    let events = 0;
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.messageLife > 0) state.messageLife = Math.max(0, state.messageLife - dt);
    for (const popup of popups) {
      if (!popup.active) continue;
      popup.life -= dt;
      popup.y -= 34 * dt;
      if (popup.life <= 0) popup.active = false;
    }

    if (pointerX === null) {
      basket.x = Math.min(FIELD.width - basket.width, Math.max(0, basket.x + direction * BASKET.speed * dt));
    } else {
      basket.x = Math.min(FIELD.width - basket.width, Math.max(0, pointerX - basket.width / 2));
    }

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnTile();
      state.spawnTimer += spawnInterval();
    }

    for (let index = 0; index < tiles.length; index += 1) {
      const tile = tiles[index];
      if (!tile.active) continue;
      tile.y += tile.speed * dt;
      tile.x += Math.sin(tile.phase + tile.y / 90) * tile.sway * dt;
      if (tile.x < 0) tile.x = 0;
      if (tile.x > FIELD.width - tile.width) tile.x = FIELD.width - tile.width;

      if (tile.y > FIELD.groundY) {
        tile.active = false;
        if (harmless) continue;
        if (tile.letter === nextLetter()) {
          // A needed letter that got away rains again later, after costing a life.
          state.wave.push(tile.letter);
          events |= EVENT_MISSED | loseLife(`MISSED ${tile.letter}! It rains again — 1 life lost.`);
          showPopup(`MISSED ${tile.letter}`, tile.x, FIELD.groundY - 70, '#e5534b');
          if (state.lives === 0) return events | EVENT_OVER;
        }
        continue;
      }

      if (harmless || !overlaps(tile, basket)) continue;
      tile.active = false;
      if (tile.letter === nextLetter()) {
        state.filled += 1;
        state.combo += 1;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        const points = POINTS.perCatch * Math.min(state.combo, POINTS.comboCap);
        state.score += points;
        state.message = state.combo > 1 ? `Caught ${tile.letter}! Combo x${state.combo}` : `Caught ${tile.letter}!`;
        state.messageLife = 2.5;
        showPopup(`+${points}`, tile.x + tile.width / 2, tile.y, '#58c184');
        events |= EVENT_CORRECT;
        if (state.filled >= state.word.length) {
          const bonus = POINTS.wordBonus + POINTS.wordBonusPerLevel * (state.level - 1);
          state.score += bonus;
          state.wordsDone += 1;
          state.level = Math.min(LEVEL.max, state.wordsDone + 1);
          state.message = `Word complete! +${bonus} bonus`;
          state.messageLife = 2.4;
          showPopup(`WORD! +${bonus}`, FIELD.width / 2, 300, '#f2c94c');
          events |= EVENT_WORD;
          startWord();
        }
      } else {
        events |= EVENT_WRONG | loseLife(`WRONG LETTER! You caught ${tile.letter}, needed ${nextLetter()}.`);
        showPopup('WRONG!', tile.x + tile.width / 2, tile.y, '#e5534b');
        if (state.lives === 0) return events | EVENT_OVER;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, nextLetter };
}
