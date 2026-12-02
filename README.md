[![Word game on make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Play the word game](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/play.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/qsc985/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/qsc985/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordfall — catch the letters, spell the word

A small, complete, original browser word game. Letters rain from the sky and you catch
them — **in order** — to spell the word at the top of the screen.

## The twist

Every falling wave carries exactly the letters of the target word, shuffled in with
decoy letters. You have to read the rain, steer under the *next* letter the word needs,
and ignore the look-alikes. A wrong catch costs a life — and so does letting a needed
letter hit the ground. But a missed letter is not lost for good: it rains again in a
later wave, so a word is always finishable. The pressure is lives and speed, not luck.

- Catch the next letter: points, and your combo grows (up to ×5 per catch).
- Finish a word: bonus points, a level up, a longer word, faster rain.
- 3 lives. Wrong catch or dropped needed letter: −1 life. Game over at 0.

## How to play

- Move the basket: `←` `→` or `A` `D`, or steer with the mouse.
- Start / restart: `Space` or click. Restart from game over: `R`. Pause: `P`.
- The word hangs at the top as letter slots: green slots are filled, the gold-ringed
  slot is the letter to catch next. The message line under it tells you every catch,
  miss and bonus as it happens.

## Run it

No build step, no network, no install. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

## Files

- `game/index.html` — the page; `game/src/main.js` — boot and the game loop.
- `game/src/world.js` — rules and state (waves, catching, scoring, lives, levels).
- `game/src/words.js` — the word list and word picker.
- `game/src/render.js` — canvas drawing: field, slots, HUD, panels.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — sounds synthesized live with WebAudio (no audio files).
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded RNG (repeatable screenshot scenes).
- `game/src/shots.js` — the staged screenshot scenes and their autopilot.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
