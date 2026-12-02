// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot, so the
// frame is what a short game really looks like and the same seed always gives the same
// frame. The play pilot chases the lowest falling tile carrying the next needed letter
// and the scene stops just after a catch, so the frame shows fresh feedback (a "+20"
// popup and the caught-letter message) with more letters still falling. The end pilot
// plays well for a while, then stands still, so needed letters hit the ground and the
// lives run out, as a hurried player is caught out.

import { EVENT_CORRECT, EVENT_OVER, EVENT_WRONG } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 40;
const PLAY_MIN_SECONDS = 8;
const PLAY_MIN_SCORE = 20;
const END_PLAY_SECONDS = 12;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The lowest falling tile carrying the letter the word needs next, or null. */
function nextNeededTile(state, needed) {
  let found = null;
  for (let index = 0; index < state.tiles.length; index += 1) {
    const tile = state.tiles[index];
    if (!tile.active || tile.letter !== needed) continue;
    if (found === null || tile.y > found.y) found = tile;
  }
  return found;
}

/** Steer toward the next needed letter; park under the centre when none is falling. */
function autopilot(state, needed) {
  const tile = nextNeededTile(state, needed);
  const basket = state.basket;
  const centre = basket.x + basket.width / 2;
  const target = tile === null ? 640 : tile.x + tile.width / 2;
  if (target > centre + 10) return 1;
  if (target < centre - 10) return -1;
  return 0;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / SAMPLE; index += 1) world.step(SAMPLE, 0, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / SAMPLE; index += 1) {
    const elapsed = index * SAMPLE;
    const direction = name === 'end' && elapsed >= END_PLAY_SECONDS ? 0 : autopilot(world.state, world.nextLetter());
    const events = world.step(SAMPLE, direction, null, false);
    if (events & EVENT_OVER) break;
    // A wrong catch in the play scene would end the frame on a red flash; the pilot only
    // chases needed letters, so a wrong catch means a decoy drifted into the basket.
    if (name === 'play' && events & EVENT_WRONG) break;
    if (name === 'play' && events & EVENT_CORRECT && elapsed >= PLAY_MIN_SECONDS && world.state.score >= PLAY_MIN_SCORE) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
