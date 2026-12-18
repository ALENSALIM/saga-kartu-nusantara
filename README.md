# Saga Kartu Nusantara — Duel Penjaga Selat

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ALENSALIM/saga-kartu-nusantara/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ALENSALIM/saga-kartu-nusantara/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original, complete card duel for the [make.fun](https://make.fun) "best
card game" bounty. You are the **Penjaga Selat**, keeper of the lighthouse;
**Raja Arus**, king of the strait currents, has risen to challenge you.

## The duel

- **30 life** each, a **5-card hand**, **4 board slots**, and energy that
  refills every turn — 3 at first, +1 max every other round, up to 6.
- An original **24-card deck**: Nusantara guardians (Garuda Muda, Naga Laut,
  Harimau Bayang, Kura Raksasa, Gajah Purba…), strait magic (Ombak Balik,
  Hujan Panah, Kabut Selat, Berkah Leluhur…) and heirloom relics
  (Lentera Selat, Keris Pusaka). Every card is drawn in code as inline SVG —
  no image files, no network.
- **Keywords:** *Cepat* (swift — attacks the turn it is played), *Penjaga*
  (guard — must be attacked first), *Hisap* (drain — heals your hero).
  Summoning sickness, fog sleep, and fatigue when the deck runs out.
- **Raja Arus thinks:** he checks for lethal, removes your biggest threat
  with spells, sweeps wide boards, fogs heavy boards, develops his own, and
  takes favourable trades before going face. He is deterministic per seed.
- Title screen with how-to-play, a teak-and-batik table with both hands,
  readable costs/attack/health, visible life totals and energy pips,
  floating damage numbers, card shake/flash/death animations, a win screen
  (trophy, stars by remaining life, duel stats), a loss screen (cracked
  shield, rematch), pause, mute and restart.
- **Keyboard + mouse:** click cards and targets; `←`/`→`/`Tab` choose a
  card, `Enter` plays it, `E` ends the turn, `Esc` cancels, `P` pauses,
  `M` mutes. Sounds are WebAudio synth (draw, play thock, hit, heal chime,
  win fanfare) — no audio files.
- `?seed=N` replays a duel exactly; the rules engine is a pure reducer
  (`game/src/engine.js`), so illegal plays are rejected by rule, not by UI.

## Run it

Open `game/index.html` in desktop Chrome — it plays fully offline.
The entry program (Node 22) writes `game/`, `screenshots/` and
`dossier.json` to `/output`, deterministically:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — entry program; `vendor/makefun-game.ts` — kit library, unchanged
- `game/index.html`, `game/style.css` — the table
- `game/src/cards.js` — the 24-card set · `engine.js` — pure rules reducer
- `game/src/ai.js` — Raja Arus · `art.js` — SVG emblems · `audio.js` — synth sfx
- `game/src/main.js` — UI, animation, keyboard/mouse, screens
- `screenshots/` — title, mid-duel table, win and loss screens (1280×720)

MIT licensed. Built for [make.fun](https://make.fun).
