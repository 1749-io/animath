# Pebble Bay

Pebble Bay is a small, single-player number adventure for children aged four and up. It lives on the `early-years` branch of [1749-io/animath](https://github.com/1749-io/animath/tree/early-years). [Ulf's Animath](https://github.com/ulfaslak/animath) inspired the idea of exploring with animals and answering maths questions. This edition has its own game code, island and figures. The original client and server are separate.

## Join an animal

Open [the downloaded HTML file](https://github.com/1749-io/animath/raw/refs/heads/early-years/docs/index.html) in a modern browser. Tap an animal or the yellow button. Each correct answer fills one heart. Collect three and the animal walks with you. The book lets you choose another friend. You can replay any animal.

Tap each apple to put a number on it. A second tap repeats that number. Wrong answers cost no hearts. There is no time limit. Use the speaker to mute sound or to hear a question again. Speech depends on the voices available on the device. With no WebGL 2 the game falls back to a simple animal picker.

The cog opens **Grown-ups**. Choose **Add** for sums only or keep **Mix** for one of each activity per visit. Change **Up to 5** to **Up to 10** when the child is ready. The limit applies to answers, including the total of a sum.

| Activity | What the child does |
| --- | --- |
| Count | Match a set of apples to a number. Dots under the answer choices help. |
| Next | Find the next counting number. A new green apple shows what one more looks like. |
| Add | Combine the red and green groups, then complete an equation such as 2 + 3 = 5. |

Tab and Enter select controls. Arrow keys move on the island. Use the digit keys for answers, with 0 for 10. Escape returns to the map.

Progress and choices are kept in this browser when local storage is available. Opening a local copy and playing on a website can have separate saves. No account, adverts, analytics, multiplayer or game server are required. Browser speech services and web hosts have their own data handling policies.

## Why start with five?

In England, [Reception usually starts after a child's fourth birthday](https://www.gov.uk/schools-admissions/school-starting-age). The Department for Education's [Development Matters guidance](https://www.gov.uk/government/publications/development-matters--2/development-matters#mathematics) encourages depth with small quantities, one more and one less, and exploring ways to compose numbers to ten. Here a grown-up can start with five and use real objects alongside the game.

The four nations have distinct curricula. See [Scotland's Early Level benchmarks](https://education.gov.scot/nih/Documents/EarlyLevelBenchmarksAllAreas_.pdf), [Progression step 1 in Wales](https://hwb.gov.wales/curriculum-for-wales/areas-of-learning-and-experience/mathematics-and-numeracy/descriptions-of-learning/) and [Northern Ireland's counting games](https://www.nidirect.gov.uk/articles/counting-games-your-child). These activities practise a small part of early maths. There is no pass mark or school assessment.

## Publish for free on GitHub Pages

1. On the public fork, open [Settings → Pages](https://github.com/1749-io/animath/settings/pages).
2. Choose **Deploy from a branch**, select **early-years** and **/docs**, then **Save**.
3. Wait for the Pages build and use the URL shown by GitHub. The standard project address is [https://1749-io.github.io/animath/](https://1749-io.github.io/animath/). A custom organisation domain can change it.

Only `docs/` belongs on the site. The HTML file contains the game, the font and the dependency notices. No deployment credentials, API, Docker service, domain purchase or separate build workflow are needed. Future pushes to that folder on the selected branch update the public site.

GitHub documents [free availability for public repositories and visitor IP logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [branch publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). If Pages is disabled by organisation policy, the downloaded file still works.

## Rebuild and verify

Run these from the repository root with Node 26 and pnpm 12.4.1. The build uses the versions of Three.js, Nunito and esbuild already pinned in the workspace.

```sh
pnpm install --frozen-lockfile
pnpm -F @mathgame/client exec tsc --noEmit -p ../../early-years/tsconfig.json
node --test early-years/game.test.mjs
node early-years/build.mjs
node early-years/play.mjs
```

Set `CHROMIUM` to an installed Chromium executable if Playwright's expected browser is unavailable. The browser check opens the built file by default. Set `GAME_URL` to test a hosted copy and `SHOTS` to save screenshots locally. Include the rebuilt `docs/index.html` when changing the game. No upstream game assets are bundled.
