# Early years edition on the fork

[Play and hosting guide](../../early-years/README.md)

This branch adds an independent, browser-only activity under `early-years/`. The existing product specifications describe the original multiplayer game. This activity leaves its packages, deployment, progress and API unchanged.

- `game.ts` owns the seeded puzzle generator and local authority. Only a visit, an offered answer, a transition, a settings choice or a companion selection can change the round. The client consumes the outcomes. A completed heart persists on leaving a round. A replay never removes a friend.
- `app.ts` renders the question and handles controls, speech and local save data under `pebble-bay-v1`. No names are requested. `island.ts`, `figures.ts` and `world.ts` draw the original 3D map. `icons.ts` supplies the controls and countable fruit.
- `build.mjs` assembles the single file published from `docs/`. Its inputs are the edition sources and the shared dependencies. Keep the generated page in sync and verify it through `play.mjs`. The game checks also include a deterministic sweep in `game.test.mjs`.
