---
name: optimize
description: Scan the Metrocity repo for ways to make the game more efficient and its checks and tests better. Use for /optimize, or when the user asks what could be faster, simpler, or better tested.
argument-hint: "[area, such as speed, tests, or code]"
---

# Find improvements

Area to focus on: $ARGUMENTS

If no area is given, cover all of them. This skill reports. Do not change files until the user
picks what to do.

## 1. Measure first

Run `npm run check` and note the result, the time it takes, and the size it prints. Then read
the code in `src/`, `tests/`, and `scripts/`.

## 2. Look for

- **Speed:** repeated work in `render()` or in the rules, large files, slow loading
- **Code:** duplicate or unused code, rules that leaked out of `src/game.js`, functions that
  are hard to follow
- **Tests:** rules with no test, tests that would still pass if the rule broke. To see what is
  not covered, run `node --test --experimental-test-coverage tests/*.test.js`.
- **Checks:** mistakes that `scripts/check.mjs` could catch, and checks that would be worth
  running in a browser or on every pull request
- **Workflow:** steps in `CLAUDE.md` or the skills that are wrong, missing, or could be a script

Prove each finding. Measure the slow part, or break the rule in a scratch worktree and show
that no test fails. Drop anything you cannot show, and anything a player or developer would
never notice. Finding little is a fine result.

## 3. Report

List at most 5 findings, best value first. For each one give:

- what is wrong and where, as `file:line`
- the proof
- the fix, and whether it is small, medium, or large

Suggest which one to start with, and ask which the user wants. Make the chosen changes in a
git worktree, as `CLAUDE.md` describes, and measure again afterwards to show the difference.
Then go through its finishing checklist.
