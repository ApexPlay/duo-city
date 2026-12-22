---
name: plan-update
description: Plan an update to the Metrocity game before any code is written. Use for /plan-update followed by an idea, such as "/plan-update Bigger City", or when the user asks to plan a new feature or rule change.
argument-hint: <idea for the update>
---

# Plan a game update

The idea: $ARGUMENTS

If the idea is empty, ask what the update should be and stop there. This skill ends with a
plan. Do not change the game until the user approves it.

## 1. Look at the game as it is

Read `CLAUDE.md`, `src/game.js`, the parts of `src/main.js` the idea touches, and any related
plan in `docs/plans/`. Base the plan on the code, not on memory.

## 2. Settle what the idea means

Take the most likely reading and the smallest version that would be fun to play. Ask the user
only about choices that would change the plan a lot, at most 3, all at once, each with your
suggestion. For "Bigger City", one such choice is a larger map for everyone or a map size
option on the menu.

## 3. Write the plan

Work in a git worktree, as `CLAUDE.md` describes, and write `docs/plans/<short-name>.md`:

- **Goal:** what players will notice, in one or two sentences
- **How it plays:** the new rules and numbers, in 1 player and in 2 player games
- **Changes:** which files change and how, in the order to build them
- **Balance:** the effect on costs, income, star goals, game length, and going first or second
- **Tests:** the cases to add, and what to try by hand on a phone and a laptop
- **Not included:** good ideas left for later

Leave out sections that have nothing to say. Split the plan into steps if it is too big for
one pull request, with the game playable after each step.

Check the plan against the guidelines in `CLAUDE.md`, above all that it suits players under
13, collects nothing about them, and works in both modes.

## 4. Hand it over

Give the user a short summary, the path to the plan, and any open choice. Ask if they want it
built. Once they approve, build it in the same worktree and go
through the finishing checklist in `CLAUDE.md`.
