// The word list: plain, familiar English words, grouped by length, all original to this
// game (no borrowed word lists). pickWord hands out a fresh word of the length the level
// calls for and never repeats a word inside one game.

const WORDS_BY_LENGTH = {
  4: [
    'RAIN', 'LEAF', 'MOON', 'STAR', 'FISH', 'BIRD', 'CAKE', 'BOOK', 'SONG', 'WIND',
    'FIRE', 'SNOW', 'KITE', 'FROG', 'BEAR', 'LION', 'PEAR', 'PLUM', 'ROSE', 'TIDE',
    'WOLF', 'DUCK', 'COAT', 'BOAT', 'ROAD', 'CAMP', 'DRUM', 'FLIP', 'GLOW', 'HILL',
  ],
  5: [
    'APPLE', 'RIVER', 'CLOUD', 'BRAVE', 'DANCE', 'EAGLE', 'FLAME', 'GRAPE', 'HONEY',
    'IVORY', 'JELLY', 'KOALA', 'LEMON', 'MANGO', 'NIGHT', 'OCEAN', 'PIANO', 'QUEEN',
    'ROBIN', 'SUGAR', 'TIGER', 'VELVET', 'WHALE', 'YOUTH', 'ZEBRA', 'MAPLE',
    'STONE', 'BREAD', 'LIGHT', 'PRISM',
  ],
  6: [
    'BANANA', 'CASTLE', 'FOREST', 'GARDEN', 'HARBOUR', 'ISLAND', 'JUNGLE', 'KITTEN',
    'LANTERN', 'MEADOW', 'NUGGET', 'ORANGE', 'PIRATE', 'QUARTZ', 'RABBIT', 'SADDLE',
    'TURTLE', 'VOYAGE', 'WALNUT', 'YELLOW', 'ZIPPER', 'BRIDGE', 'CANDLE', 'DESERT',
    'EMBERS', 'FALCON', 'GUITAR', 'HAMLET', 'DOLPHIN', 'MELODY',
  ],
  7: [
    'BALLOON', 'CASCADE', 'DIAMOND', 'ECLIPSE', 'FIREFLY', 'GIRAFFE', 'HARVEST',
    'JOURNEY', 'KINGDOM', 'LEOPARD', 'MORNING', 'NETWORK', 'OCTOPUS', 'PENGUIN',
    'RAINBOW', 'SAPPHIRE', 'THUNDER', 'UNICORN', 'VIOLIN', 'CAPTAIN', 'SEASIDE',
    'CANYONS', 'DESKTOP', 'FESTIVAL',
    'GATEWAY', 'HOLIDAY', 'JIGSAWS', 'LIBRARY', 'MUSTARD',
  ],
  8: [
    'ADVENTURE', 'BUTTERFLY', 'CHOCOLATE', 'DANDELION', 'ELEPHANT', 'FESTIVAL',
    'GARDENIA', 'KANGAROO', 'LIGHTNING', 'MOONLIGHT', 'PINEAPPLE', 'QUICKSAND',
    'STARLIGHT', 'TROMBONE', 'UNDERDOG', 'WATERFALL', 'ZEPPELIN', 'BACKPACK',
    'CARNIVAL', 'DAFFODIL', 'FIREWORK', 'HIGHLAND', 'AVALANCHE',
    'CROSSING', 'DISCOVER', 'EVERGREEN', 'FOOTBALL', 'GRAPEVINE',
  ],
};

/** The alphabet a decoy letter is drawn from. */
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * The word length for a level: 4 letters at level 1, one more each level, capped at 8.
 */
export function lengthForLevel(level) {
  return Math.min(8, 3 + level);
}

/**
 * A word of `length` letters the game has not used yet. `used` is the set of words already
 * played this game; the word is added to it. Falls back to any word of that length when the
 * list runs out.
 */
export function pickWord(random, length, used) {
  const list = WORDS_BY_LENGTH[length] ?? WORDS_BY_LENGTH[8];
  const fresh = list.filter((word) => !used.has(word));
  const pool = fresh.length > 0 ? fresh : list;
  const word = pool[Math.floor(random() * pool.length)];
  used.add(word);
  return word;
}

/** A random decoy letter: any letter except the ones in `avoid`. */
export function pickDecoyLetter(random, avoid) {
  let letter = LETTERS[Math.floor(random() * LETTERS.length)];
  while (avoid.has(letter)) letter = LETTERS[Math.floor(random() * LETTERS.length)];
  return letter;
}
