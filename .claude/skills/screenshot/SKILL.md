---
name: screenshot
description: Build a populated two-player Metrocity town in headless Edge and take PNG screenshots (2.5D, Flat, night, scenery) at desktop 1366x768 and phone 390x844. Use to check any visible change (art, HUD, map, layout).
---

From the root of the checkout or worktree, in the background:

```bash
node --experimental-websocket .claude/skills/screenshot/shot.mjs <output-folder>
```

Put the output folder outside the repo (the scratchpad), then Read every PNG: a run without errors does not mean it looks right.

- Starts the game from this checkout (adds and removes a `tools/serve.js` shim that `launch()` needs), starts a 2 player Twin Valley game and builds a town with the game's own `act()` on both sides of the road: houses, apartments, shops, banks, parks, schools, libraries, clinics, a factory, windmill, water wheel, farms and mines, with three buildings left under construction.
- Writes `desktop-*` and `phone-*` for `2.5d`, `2.5d-scenery` (mountain, forest and river corner), `2.5d-night` and `flat`, and prints page errors and console errors.
- Uses `launch()` from `settlers-game/.claude/skills/headless.mjs` (override with `HEADLESS=<path>`; Edge with `EDGE=<path>`), which closes Edge however the run ends. It waits if another `shot-` Edge run is open. If the run was hard-killed, `node <that headless.mjs>` sweeps leftovers.
- main.js keeps its state private, so the script appends a `window.__duo` hook to the served file only; nothing in the repo changes.
