# Metrocity

A small city building web game for 1 or 2 players on one screen, inspired by classic
city builders. It is a static site meant for `https://apexplay.github.io/metrocity/`.

## Work in a git worktree

Do every change in its own git worktree and branch, never in the main checkout. Only the
initial commit went straight to `main`.

```sh
git fetch origin
git worktree add .worktrees/<short-name> -b <short-name> origin/main
cd .worktrees/<short-name>
```

When the work is done, go through the finishing checklist.

## Finishing checklist

Do these steps in order. A step is done only when its result is true, not when you have tried
it. If one fails, fix the cause and start again from step 1. If you can't fix it, stop and tell
the user which step failed and why.

1. **Catch up with `main`.** Other work may have landed since you started. Run
   `git fetch origin` and `git merge origin/main`, and resolve any conflicts.
2. **Update what goes with the change.** Rule changes have tests. `README.md`, this file, and
   the plan in `docs/plans/` still match the game. If players will notice the change, raise the
   version (see Version number) above the one on `main`.
3. **Run `npm run check`.** It passes with no failures.
4. **Play it.** If anything players see or do has changed, run `npm start` and play a 1 player
   and a 2 player game to the end, at phone and laptop size, with no errors in the console.
5. **Commit and push.** `git status` shows nothing left over, and the branch is on GitHub.
6. **Open a pull request into `main`.** Say what players will notice and what you tested.
7. **Merge it yourself.** The user has approved this for finished work, so don't wait for them,
   unless they asked to see this change first. If `main` has moved since step 1, go back to
   step 1. Use a merge commit, not a squash. Never push straight to `main`.
8. **Check the live game.** Merging puts the change live. Wait a few minutes, then make sure it
   is at https://apexplay.github.io/metrocity/ and the game still starts. If the change broke
   the game, revert it with a new pull request right away.
9. **Clean up.** From the main checkout:

   ```sh
   git pull --ff-only
   git worktree remove .worktrees/<short-name>
   git branch -d <short-name>
   ```

   If one of the last two refuses, there is unsaved or unmerged work. Look at it, and do not force it.
10. **Report.** Tell the user what changed, with links to the live game and the pull request.

## Version number

The menu and the game show the version below the title, as `x.y.z`. It is written in `package.json` and
`index.html`, and `npm run check` fails if they differ. Raise it once per pull request:

- **z** for fixes and small touch-ups: 1.2.0 becomes 1.2.1
- **y** for something new to see or do: 1.2.1 becomes 1.3.0
- **x** only when the user asks for it: 1.3.0 becomes 2.0.0

Changes players can't notice, such as docs or tests, keep the same version.

## Commands

There is nothing to install. Node 22 or newer is enough.

- `npm start` serves the game at http://localhost:8000
- `npm run check` runs the file checks and the tests. It must pass before every commit.
- `npm test` runs only the tests

## Where things go

- `src/game.js` holds all rules and numbers, as pure functions. No DOM, timers, or randomness.
- `src/maps.js` holds the size of the land, the water, the first roads, and what differs on each named map, as pure data.
  Never change the water, ridges or seed of a released map: saved cities keep only its id. Add a new id instead.
- `src/main.js` draws the state and turns input into moves. It holds no rules.
- `src/hud.js` holds the short texts of the phone HUD (demand hint, small clock), as pure functions. The phone layout itself is the last section of `styles.css`.
- `src/help.js` holds the starting view spot, the build preview and the demand sentence, as pure functions; `src/hold.js` is press and hold on touch screens. Their styles are in `help.css`.
- `src/hint.js` is the hover text of the compact icons. Give an element `data-hint` (first line is the name) instead of `title`, and an
  `aria-label`. Add a `data-hint-key` if a redraw makes the element anew. It shows on hover, keyboard focus, and press and hold.
- `bars.css` is the look of the top bar and the bottom dock. It loads last, on top of `styles.css`.
- `src/save.js` turns a game into the text kept on the device and back, as pure functions. Change `SAVE_VERSION` when the
  shape of the state changes. `src/chart.js` draws the end chart and keeps its points few.
- `src/streets.js` works out who works where and how they walk there, as pure functions.
- `src/people.js` moves and draws the people on the sidewalks. They never change the rules.
- `src/art.js` holds the tile pictures, as inline SVG: buildings, terrain, trees, mountains and small props.
- `tests/` covers the rules. `scripts/` holds the local server and the file checks.
- `docs/plans/` holds update plans written by `/plan-update`.

## Guidelines

- **Players are under 13.** No violence, scary or adult content, profanity, gambling, or ads.
  Messages are kind, also when a player loses or makes a mistake.
- **Players stay private.** No accounts, names, chat, tracking, or requests to other sites.
- **Both modes always work.** Test every change in 1 player and 2 player games.
- **Keep it simple.** Plain HTML, CSS, and JavaScript with no build step. Ask the user before
  adding a dependency.
- **Use relative paths.** The game is served from `/metrocity/`, so `/src/...` would break.
- **Land comes from a seed.** `newGame(mode, seed)` lays out the patches, the mountains (with the ore
  inside them), and the plants, so the same seed always gives the same map. `src/main.js` picks a random seed. Without one the land is bare, which keeps tests simple.
- **Buildings take time.** A building does nothing until `isBuilt` says so. Roads are instant.
  While a building levels up, the old one keeps working, so ask `working` which type counts right now.
- **Rule changes need tests** in `tests/game.test.js`. If you change costs, pay, or starting
  money, check that neither player gets an edge from going first or second.
- **Everyone can play.** Everything works by touch, mouse, and keyboard, on a phone and on a
  laptop. Color is never the only clue, and screen
  readers get a text label for every tile.
- **Our own name and art.** Do not use names, logos, or art from SimCity or other games.

## Skills

- `/plan-update <idea>` plans a game update, for example `/plan-update Bigger City`
- `/optimize [area]` looks for ways to make the game or its checks better

Improve this file and the skills when something in them turns out to be wrong or missing.
