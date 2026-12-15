# Questlog visual system

The field suit, relay towers and terrain give the daily log a place in the same world as the game. The artwork lives in illustration/courier.svg, horizon.js and art.js. The landscape uses a fixed random seed so it stays still during interactions. Game state controls the position marker, equipped items, building stages and opponent. No external art requests are needed.

DM Sans carries reading and controls. Anton sets ranks and major headings. IBM Plex Mono displays measurements and rewards. Lime marks actions and current position. Orange highlights focus battles and streaks. A yellow target identifies the daily bonus. Shared tokens and reduced-motion behavior live in style.css.

## No AI Design Slop review

| View | Issue and change |
| --- | --- |
| Quests | The banner crowded long ranks on narrow screens. Reframed the visor, reduced long rank sizes and used inline category marks on phones. |
| Trail | Repeated tiles competed with the player. Reserved solid lime for the current position and subdued completed steps. |
| Village | Plain plus signs looked like inactive controls. Replaced them with muted silhouettes of each future structure. |
| Album | Identical recolored gems made relics hard to identify. Drew a separate silhouette for each, with names and explicit lock states. |
| Focus | The timer and opponent had similar weight. Separated the countdown from the opponent art and health meter. |
| Season | The weekly goal blended into the recurring monthly list. Gave the event its own orbital graphic and closing date. |
| Progress | Seven identical panels obscured the weekly pattern. Plotted XP from actual completions and used a simple list for detail. |
| Rewards | The action label wrapped on phones. Kept the button on one line and let the balance wrap separately. |
| Settings and editors | The small header hid save problems. Kept sync status in settings and made warnings available above phone navigation. |

Run npm run build followed by node check.mjs on Linux with Chromium installed at /usr/bin/chromium. The checks use a synthetic save and serve assets directly from the built Worker in the test harness.
