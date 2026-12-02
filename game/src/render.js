// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. The target word hangs at the top as big letter slots — filled slots green, the
// next letter to catch ringed in gold — so the goal is readable at a glance. Flat shapes
// and canvas text for the HUD, the tiles and the panels.

import { BASKET, FIELD, FONT, LIVES, PALETTE, TILE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL = { width: 680, top: 150, line: 32, bottom: 64 };
const SLOT = { size: 56, gap: 10, top: 78 };
const LIFE_SIZE = 20;
const LIFE_GAP = 8;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, ratio: 1 };
  const scoreLabel = cachedLabel('Score ');
  const levelLabel = cachedLabel('Level ');
  const wordsLabel = cachedLabel('Words ');
  const finalLabel = cachedLabel('Score ');
  const bestLabel = cachedLabel('Best ');
  const comboLabel = cachedLabel('Combo x');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.ratio = ratio;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** A browser x (CSS pixels) turned into a playfield x, for steering with the mouse. */
  function toFieldX(clientX) {
    return (clientX * view.ratio - view.x) / view.scale;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = `${weight ?? ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ?? ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  function drawSky(state) {
    context.fillStyle = PALETTE.sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Soft glow bands, so the rain reads against the dark sky.
    context.fillStyle = PALETTE.skyGlow;
    context.fillRect(0, 150, FIELD.width, 120);
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.groundLine;
    context.fillRect(0, FIELD.groundY, FIELD.width, 3);
  }

  function drawTiles(state) {
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      if (!tile.active) continue;
      roundRect(tile.x, tile.y, tile.width, tile.height, 9);
      context.fillStyle = PALETTE.tile;
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = PALETTE.tileEdge;
      context.stroke();
      context.textBaseline = 'middle';
      text(tile.letter, tile.x + tile.width / 2, tile.y + tile.height / 2 + 1, 34, PALETTE.tileLetter, 'center', 'bold ');
    }
  }

  function drawBasket(state) {
    const basket = state.basket;
    context.fillStyle = PALETTE.basketRim;
    context.fillRect(basket.x - 4, basket.y - 6, basket.width + 8, 10);
    roundRect(basket.x, basket.y, basket.width, basket.height, 8);
    context.fillStyle = PALETTE.basket;
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = PALETTE.basketRim;
    context.stroke();
    // The basket's weave: three short lines, so it reads as a basket, not a bar.
    context.strokeStyle = PALETTE.basketRim;
    context.lineWidth = 2;
    for (let line = 1; line <= 3; line += 1) {
      const x = basket.x + (basket.width * line) / 4;
      context.beginPath();
      context.moveTo(x, basket.y + 4);
      context.lineTo(x, basket.y + basket.height - 4);
      context.stroke();
    }
  }

  function drawSlots(state) {
    const word = state.word;
    const total = word.length * SLOT.size + (word.length - 1) * SLOT.gap;
    let x = (FIELD.width - total) / 2;
    context.textBaseline = 'middle';
    for (let index = 0; index < word.length; index += 1) {
      const done = index < state.filled;
      const next = index === state.filled;
      roundRect(x, SLOT.top, SLOT.size, SLOT.size, 9);
      context.fillStyle = done ? PALETTE.slotDone : PALETTE.slotEmpty;
      context.fill();
      context.lineWidth = next ? 4 : 2;
      context.strokeStyle = next ? PALETTE.slotNext : PALETTE.panelEdge;
      context.stroke();
      if (done) text(word[index], x + SLOT.size / 2, SLOT.top + SLOT.size / 2 + 1, 36, PALETTE.text, 'center', 'bold ');
      else if (next) text(word[index], x + SLOT.size / 2, SLOT.top + SLOT.size / 2 + 1, 36, PALETTE.slotNext, 'center', 'bold ');
      else text(word[index], x + SLOT.size / 2, SLOT.top + SLOT.size / 2 + 1, 36, PALETTE.muted, 'center');
      x += SLOT.size + SLOT.gap;
    }
    text('SPELL THIS WORD — catch its letters IN ORDER', FIELD.width / 2, SLOT.top - 16, 17, PALETTE.muted, 'center');
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 18, 28, PALETTE.text, 'left', 'bold ');
    text(levelLabel(state.level), FIELD.width / 2 - 130, 18, 28, PALETTE.text, 'center');
    text(wordsLabel(state.wordsDone), FIELD.width / 2 + 130, 18, 28, PALETTE.text, 'center');
    const firstLife = FIELD.width - 24 - LIVES * (LIFE_SIZE + LIFE_GAP) + LIFE_GAP;
    text('Lives', firstLife - 14, 18, 28, PALETTE.text, 'right');
    for (let life = 0; life < LIVES; life += 1) {
      context.fillStyle = life < state.lives ? PALETTE.danger : PALETTE.ground;
      context.beginPath();
      const cx = firstLife + life * (LIFE_SIZE + LIFE_GAP) + LIFE_SIZE / 2;
      const cy = 24 + LIFE_SIZE / 2;
      const s = LIFE_SIZE / 2;
      context.moveTo(cx, cy + s * 0.9);
      context.bezierCurveTo(cx - s * 1.2, cy, cx - s * 0.6, cy - s, cx, cy - s * 0.35);
      context.bezierCurveTo(cx + s * 0.6, cy - s, cx + s * 1.2, cy, cx, cy + s * 0.9);
      context.fill();
    }
    if (state.combo > 1) {
      text(comboLabel(state.combo), FIELD.width - 24, 56, 26, PALETTE.combo, 'right', 'bold ');
    }
  }

  function drawMessage(state) {
    if (state.messageLife <= 0 || state.message === '') return;
    context.globalAlpha = Math.min(1, state.messageLife);
    context.textBaseline = 'alphabetic';
    text(state.message, FIELD.width / 2, 178, 26, state.lives === 0 ? PALETTE.danger : PALETTE.text, 'center', 'bold ');
    context.globalAlpha = 1;
  }

  function drawPopups(state) {
    context.textBaseline = 'alphabetic';
    for (let index = 0; index < state.popups.length; index += 1) {
      const popup = state.popups[index];
      if (!popup.active) continue;
      context.globalAlpha = Math.min(1, popup.life);
      text(popup.text, popup.x, popup.y, 26, popup.color, 'center', 'bold ');
    }
    context.globalAlpha = 1;
  }

  function drawFlash(state) {
    if (state.flash <= 0) return;
    context.globalAlpha = state.flash * 0.9;
    context.fillStyle = PALETTE.danger;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    roundRect(x, y, PANEL.width, height, 14);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = PALETTE.panelEdge;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 76, 52, PALETTE.text, 'center', 'bold ');
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (line === '') continue;
      text(line, FIELD.width / 2, y + PANEL.top + index * PANEL.line, 21, line.startsWith('★') ? PALETTE.combo : PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 24, PALETTE.basket, 'center', 'bold ');
  }

  const TITLE_LINES = [
    'Letters rain from the sky. Catch them IN ORDER',
    'to spell the word at the top — decoys will try to trick you.',
    '★ Catch the next letter: points, and your combo grows.',
    'Wrong catch, or a needed letter hits the ground: −1 life.',
    'Missed letters rain again, so a word is always finishable.',
    '3 lives. Each finished word is a level up — longer words,',
    'faster rain. How many words can you spell?',
    'Move: ← → or A D, or the mouse. Pause: P. Restart: R.',
    '',
  ];
  const PAUSED_LINES = ['The rain will wait for you.'];
  const OVER_LINES = ['', '', '', ''];

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state);
    drawTiles(state);
    drawBasket(state);
    drawPopups(state);
    drawFlash(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[8] = best > 0 ? `Best score: ${best}` : '';
      drawPanel('WORDFALL', TITLE_LINES, 'Press Space or click to start');
      return;
    }
    drawHud(state);
    drawSlots(state);
    drawMessage(state);
    if (screen === SCREEN_PAUSED) drawPanel('Paused', PAUSED_LINES, 'Press P to resume');
    else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = bestLabel(best);
      OVER_LINES[2] = `Words spelled: ${state.wordsDone}   Best combo: x${state.bestCombo}`;
      OVER_LINES[3] = state.wordsDone === 0 ? 'No word finished — the rain wins this time.' : 'The rain wins this time. Play again?';
      drawPanel('Game over', OVER_LINES, 'Press Space or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toFieldX };
}
