# Duo City

A small, family-friendly city building game for the browser. Grow a town on your own, or
share one map with a friend and see whose city gets bigger.

## Play

Run `npm start` (Node 22 or newer, nothing to install) and open http://localhost:8000.

- The game starts in January 1900. A month takes 5 seconds, so a new year starts every 60 seconds.
- The clock stops while a pop-up is open or the page is out of sight.
- Each year you can build up to 3 things, always next to a road.
- Things you don't have enough money for yet are gray, and light up when you can pay for them.
- Buildings take time: a park 2 months, a home 3, a shop 4, a school 5, and a factory or an apartment 6. A bar under
  each one shows how far along it is, and it does nothing until it is ready. Roads are ready right
  away. Anything unfinished when the game ends is finished for the final score.
- Homes bring people: a house has room for 4 and costs $50, an apartment has room for 8 and costs $140.
- Shops, factories, and schools give them jobs. People and jobs both earn money, paid a little every month.
- Parks (+2) and schools (+1) add people to homes within 2 tiles, and factories (-2) take some away, no matter who owns them.
- A demand meter shows whether your town wants more homes, shops, or factories. It counts what is still being built.
- Points are 10 for each person and 5 for each person with a job.
- **1 player:** 20 years, with stars at 300, 600 and 900 points.
- **2 players:** share the screen for 12 years. Blue City builds from January to June and
  Red City from July to December. The most points wins.

Keys: arrows move around the map, Enter builds, and 1 to 8 pick a tool. Use the header toggles to switch `2.5D` / `Flat` view or `SFX` / `Muted`.

## Work on it

Read [CLAUDE.md](CLAUDE.md) first. Run `npm run check` before every commit.
