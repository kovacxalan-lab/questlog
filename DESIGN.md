# Questlog visual system

The field suit, relay towers and terrain give the daily log a place in the same world as the game. The artwork lives in illustration/courier.svg, horizon.js and art.js. The landscape uses a fixed random seed so it stays still during interactions. Game state controls the position marker, equipped items, building stages and opponent. No external art requests are needed.

DM Sans carries headings, reading and controls. Anton sets rank names and the focus timer. IBM Plex Mono displays measurements and rewards. Lime marks actions and current position. Orange highlights focus battles and streaks. A yellow target identifies the daily bonus. Shared tokens and reduced-motion behavior live in style.css.

## No AI Design Slop review

| View | Issue and change |
| --- | --- |
| Quests | The rank name competed with the artwork. Paired the emblem and name above a single XP meter and gave the quest list quieter headings. |
| Rank overview | Repeated badges would be hard to distinguish by color alone. Each rank has its own silhouette and written status. Moved the next XP goal up beside the selected emblem on phones. |
| Trail | Repeated tiles hid the active square. Reserved lime for the courier and current tile, rotated the view to keep the courier visible, and reduced the burst so it leaves the landing readable. |
| Village | Plain plus signs looked like inactive controls. Replaced them with muted silhouettes of each future structure. |
| Album | Identical recolored gems made relics hard to identify. Drew a separate silhouette for each, with names and explicit lock states. |
| Focus | The timer and opponent had similar weight. Separated the countdown from the opponent art and health meter. |
| Season | The weekly goal blended into the recurring monthly list. Gave the event its own orbital graphic and closing date. |
| Progress | The weekly chart gave no sense of the next milestone. Added one compact rank link with the remaining XP above the chart. |
| Rewards | The action label wrapped on phones. Kept the button on one line and let the balance wrap separately. |
| Settings and editors | The small header hid save problems. Kept sync status in settings and made warnings available above phone navigation. |

Run npm run build followed by node check.mjs on Linux with Chromium installed at /usr/bin/chromium. The checks use a synthetic save and serve assets directly from the built Worker in the test harness.


## Trail rendering

The Trail loads Three.js on demand. The courier, relay station, die, coins and terrain use original geometry in expedition.js and ridge.js. Passing a checkpoint changes progress through the same saved roll as before. Practice plays locally and never saves. Reduced motion skips the throw and camera sequence. Without WebGL 2 the HTML trail retains the same controls and progress.
