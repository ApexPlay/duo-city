# Metrocity

A small, family-friendly city building game for the browser. Grow a town on your own, or
share one map with a friend and see whose city gets bigger.

## Play

Run `npm start` (Node 22 or newer, nothing to install) and open http://localhost:8000.

- The game starts in January 1900. A month takes 5 seconds, so a new year starts every 60 seconds.
- The clock stops while a pop-up is open or the page is out of sight.
- Each year you can build up to 3 things, always next to a road. Roads cost money but don't count, so you can lay them
  even when no builds are left.
- Things you don't have enough money for yet are gray, and light up when you can pay for them.
- Buildings take time: a park 2 months, a home, windmill, or farm 3, a shop or water wheel 4, a school, mine, or bank 5, and a factory or an apartment 6. A bar under
  each one shows how far along it is, and it does nothing until it is ready. Roads and bridges are ready right
  away. Anything unfinished when the game ends is finished for the final score.
- Homes bring people: a house has room for 4 and costs $50, an apartment has room for 8 and costs $140.
- Shops, windmills, water wheels, factories, schools, farms, mines, and banks give them jobs. People and jobs both earn money, paid a little every month.
- Parks (+2), schools (+1), and windmills (+1) add people to homes within 2 tiles, and factories (-2) take some away, no matter who owns them.
- A water wheel costs $80 and goes on land right beside the river, next to a road. It makes hydro power, has 2 jobs that pay
  $6 a year each, and adds 2 people to every home that touches one of its sides, no matter who owns it.
- Windmills and water wheels grind wheat: each one earns $5 a year extra for every farm on the map.
  With 2 players the cities share the wheat, whoever built the farm.
- Two new civic buildings join the school: the Library (level 2) and the Clinic (level 3). Each gives nearby homes 1 more person and some jobs.
- Four more buildings: a **Duplex** (level 2, $90, 4 months) has room for 6. A **Cafe** (level 1, $80, 3 months) has 2 jobs at $6 a year and adds
  1 person to each home it touches. A **Bandstand** (level 2, $60, 2 months) adds 1 person to homes up to 3 tiles away. A **Lumber Mill**
  (level 2, $80, 4 months) has 4 jobs at $6 a year and needs at least 4 trees within 2 tiles when it is placed.
- The Town Hall (Civic, level 3, $280) takes 8 months, has 4 jobs at $6 a year and gives nearby homes 1 more person. One for each city.
- The Mayor's face sits beside the advice. After each turn a small **Mayor's Report** shows money earned, the change in people, the next goal and a few words from a townsperson. It never holds up the game, and **Report** under Menu turns it off.
- A Mayor in a top hat walks each town, visits newly finished buildings and waves on a new level and at the end of a year.
- Now and then a small bubble floats over somebody. Point at a person (or tap one on a road) to see who they are. A clicked building says what residents think of it, and tapping a demand bar gives the real numbers behind it.
- A 1 player town can be named on the start screen (optional, up to 24 characters). Tap the name in the top bar to change it.
- Each building button shows how many you have built. **Map**, `2.5D`, `Day`, `SFX`, **Report**, **Finish game** and **New game** are under **Menu**.
- Cities have levels. A city grows from level 1 to 4 as more people live in it (12, 30, and 60 people), and each level unlocks
  buildings: schools, windmills, mines, water wheels, duplexes, bandstands, and lumber mills at level 2; factories, apartments, and Level Up at level 3; banks at level 4.
  Locked buttons stay readable and say what they need.
- Tap the level on your city card to see what each level opens and how to level up a building.
- Level up your finished windmills, water wheels, mines, farms, shops, and parks for $100 and one build each. The old building keeps
  working until the new one is ready:

  | From | To | Months | Jobs | Also |
  | --- | --- | --- | --- | --- |
  | Windmill | Mega Turbine | 4 | 2 at $8 a year | +2 people for homes within 2 tiles, instead of +1 |
  | Water Wheel | Hydro Plant | 5 | 4 at $7 a year | +3 people for homes it touches, instead of +2 |
  | Mine | Deep Mine | 5 | 7 at $6 a year | Counts as 2 mines, so it can supply 2 factories |
  | Farm | Greenhouse Farm | 4 | 7 at $7 a year | Counts as 2 farms for grinding wheat |
  | Shop | Market | 4 | 7 at $7 a year | Still counts as a shop for events and Busy Shops |
  | Park | Grand Park | 3 | none | +3 people for homes within 2 tiles, instead of +2 |

- A bank costs $250 and has 4 jobs that pay $5 a year each. It changes nothing for homes nearby.
- The Upgrades tab is a skill tree. Each city buys its own upgrades and keeps them for the whole game, and they don't use up a build.
  Better Paving costs $75 and makes that city's roads and bridges cost $5 instead of $10.
  The others help only the city that buys them. A city picks one of each pair, and the other closes for that game:

  | Pick one | City level | Cost | Effect |
  | --- | --- | --- | --- |
  | Garden Homes or Busy Shops | 2 | $75 | Houses +1 person, or shops and markets +2 jobs |
  | Clean Factories or Big Shifts | 3 | $100 | Factories take 1 person (not 2) from homes nearby, or +3 jobs |
  | Rooftop Homes or Night Crew | 4 | $150 | Apartments +2 people, or a 4th build each turn at double price |
  | Builders' Guild (no last year only) | 4 | $1000, $2000, $4000 | Each step is 1 more build every turn |
- Build a road across the river to place a bridge. Buildings cannot sit on water.
- Town News highlights fun milestones as your city grows.
- Pick a named map or a random one on the start screen. A random map has a straight river, one road, and new land every game.
  - **Twin Valley:** two mountain ridges with passes, and pine woods along them.
  - **Quiet Creek:** a narrow winding creek through a deep forest. It has no boats.
  - **Busy Crossing:** a second road meets the main one near the bridge, with open room around it.
- Every map has 18 patches of crops, 10 of coal and 10 of iron, scattered at least 3 tiles from the starting roads.
  Only a farm fits on crops, and only a mine on coal or iron. Both need a road next to them, and roads go around patches.
- A coal mine and an iron mine together earn a factory $60 a year extra. Two factories need two of each mine.
  With 2 players the cities share: every pair of mines supplies one factory in each city, whoever built them.
- A random map also has 42 mountains; named maps have their own number and places. Nothing can be built on them, not even a road, until someone picks Clear and
  demolishes them for $40. That works without a road, doesn't use up a build, and can't be undone. About 1 in 4 has
  copper ($10), silver ($20), or gold ($30) inside. Every patch can be reached without demolishing.
- A demand meter shows whether your town wants more homes, shops, or factories. It counts what is still being built.
- The view starts close up on your town. With a building picked, the spots it fits are bright. Point at one (on a phone, press and hold it) to see what it costs and gives. The demand meter also says in words what your town wants.
- Build cards show a picture and a price, or a lock and a level. Point at a card, a number or a demand bar (on a phone, press and hold it) to read its name and what it does.
- Points are 10 for each person and 5 for each person with a job.
- Trees and flowers grow around the map. They are just for show, and you can build right over them. A factory makes
  the ones touching it (corners too) wither from the day it is placed: over a year they turn black and fade away.
  Clear the factory in time and they recover.
- Parks next to a factory wither the same way. They stay on the map, but after a year they no longer add people to homes.
  They grow back when there is no factory next to them anymore.
- Cars drive on the roads, and now and then a semi-truck. They are just for show.
- People walk from home to work and back. After work, some stop to admire a park, windmill, or water wheel near their
  way home. They wait for cars before they cross. This is just for show too.
- Pick the length on the start screen: **20 years** or **Keep going**, which has no last year. The choice is remembered on this device.
- **1 player:** 20 years, with stars at 300, 600 and 900 points. With Keep going the points and stars go on, and Town News cheers 100, 200, 400 and 800 people.
- **2 players:** share the screen for 12 years. Blue City builds from January to June and
  Red City from July to December. The most points wins. With Keep going the game is as long as you like: the cards
  say who leads, and **Finish game** names the winner after Red's next turn ends. (The 2 player button is hidden for now.)
- When a timed game ends, **Keep playing** carries on with the same city. The stars or the winner stay.
- The city is saved on this device at the end of every turn and when you leave the page. **Continue** on the start screen opens it again, and a new game asks before replacing it.

Keys: arrows move around the map, Enter builds, `Z` (or `Ctrl+Z`) undoes, and `1` to `5` (`6` on the Work tab) pick a tool in the open tab, `U` picks Level Up, and `Backspace` picks Clear. Use the **Town / Work / Civic** tabs to switch tool groups and **Upgrades** for the skill tree, **End year / End turn** to finish early, and the toggles under **Menu** for `Flat` / `2.5D` or `SFX` / `Muted`. Tap any existing building to inspect it.

## Work on it

Read [CLAUDE.md](CLAUDE.md) first. Run `npm run check` before every commit.
