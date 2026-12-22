# Duo City

A small city building web game for 1 or 2 players on one screen, inspired by classic
city builders. It is a static site meant for `https://apexplay.github.io/duo-city/`.

## Work in a git worktree

Do every change in its own git worktree and branch, never in the main checkout. Only the
initial commit went straight to `main`.

```sh
git fetch origin
git worktree add .worktrees/<short-name> -b <short-name> origin/main
cd .worktrees/<short-name>
```

When the change is ready, push the branch and open a pull request if the user asks for one.
After it is merged, clean up from the main checkout:

```sh
git worktree remove .worktrees/<short-name>
git branch -d <short-name>
```

If `git worktree remove` or `git branch -d` refuses, there is unsaved or unmerged work. Look
at it before doing anything else, and do not force it.

## Commands

There is nothing to install. Node 22 or newer is enough.

- `npm start` serves the game at http://localhost:8000
- `npm run check` runs the file checks and the tests. It must pass before every commit.
- `npm test` runs only the tests

## Where things go

- `src/game.js` holds all rules and numbers, as pure functions. No DOM, timers, or randomness.
- `src/main.js` draws the state and turns input into moves. It holds no rules.
- `src/art.js` holds the tile pictures, as inline SVG.
- `tests/` covers the rules. `scripts/` holds the local server and the file checks.
- `docs/plans/` holds update plans written by `/plan-update`.

## Guidelines

- **Players are under 13.** No violence, scary or adult content, profanity, gambling, or ads.
  Messages are kind, also when a player loses or makes a mistake.
- **Players stay private.** No accounts, names, chat, tracking, or requests to other sites.
- **Both modes always work.** Test every change in 1 player and 2 player games.
- **Keep it simple.** Plain HTML, CSS, and JavaScript with no build step. Ask the user before
  adding a dependency.
- **Use relative paths.** The game is served from `/duo-city/`, so `/src/...` would break.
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
