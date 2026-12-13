# roguelike-deckbuilder-20261213

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/lynFu/roguelike-deckbuilder-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/lynFu/roguelike-deckbuilder-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ashen Arcana** — a roguelike deckbuilder in a candle-lit reliquary. Climb a
branching map of battles, elites, chapels, shops and strange events; read each
enemy's intent before it lands; spend 3 energy a turn on a hand drawn from your
deck; draft new cards (or skip to stay lean), collect relics, upgrade at rest
sites — and face the Cinder Abbess at the top. 24 cards with burn / weak /
vulnerable / strength / thorns synergies, 6 hand-painted foes, seeded runs,
particles, screen shake and synthesized sound. Built with PixiJS, all art
painted in code, no assets, no network.

Controls: click a card, then its target (or keys 1–9); E / Space ends the turn;
Esc cancels targeting. Click glowing rooms on the map to choose your road.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in program (copies `game/` and `screenshots/` to the output dir and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=mpd17n5r&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
