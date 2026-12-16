# Questlog · Tidepool Cove

Check in from a living campsite, spend the resulting coins on something visible, and return tomorrow to the place you made. The home screen needs to work one-handed between activities. Habits and Focus stay within thumb reach. Tapping the campfire opens the journal, the tent starts focus setup, and Mango opens Progress.

## Reference study

Reviewed the [Monke iPhone and iPad listings](https://apps.apple.com/us/app/monke-habit-game/id6755640836), release history through 1.6.0, [public reviews](https://apps.apple.com/us/app/monke-habit-game/id6755640836?see-all=reviews), [developer site](https://staymonke.com/) and [focus planner](https://staymonke.com/focus). These are public sources. The paid app was not accessed.

- The seven phone images place actionable controls around a world, with dedicated views for check-ins, tasks, the shop and a dimmed focus session. The four tablet views emphasize open water, short task lists and quieter habit sheets.
- The release history describes moving, storing and flipping scenery, a journal at the bonfire, focus breaks and character progression. Later releases supersede parts of the promotional images, including the old Goals view.
- Reviewers mention building up trees over time, wanting a reason to tap characters, and the subscription barrier. Questlog keeps its earned currency, adds interactive objects and unlocks visitors through ordinary use.
- The public planner pairs a session intention with a timer. Questlog keeps its 5, 15 and 25 minute choices and records the intention with each finished session.

The capybara, visitors, sand and vegetation in cove.js are original vector artwork. No reference images, branding or private data ship with the code.

## Design system

Use Fredoka for headings, game controls and numerals, with DM Sans for reading. Ink defines silhouettes and touch targets. Paper backgrounds keep list views quiet. Coral marks check-ins, blue marks focus, and green indicates progress. The reusable tokens and responsive rules are in tide.css over the original layout primitives in style.css. The sea and fire move subtly. Reduced motion keeps them still. The existing 3D Trail remains a separate activity with its own scenery and an HTML fallback.

## No AI Design Slop review

| View | Finding and change |
| --- | --- |
| Island | A dashboard would obscure the campsite. Kept only live stats and the main actions around the shore. |
| Edit island | Repeated handles hid small objects. Highlighted only the selection and put undo, flip and storage in one toolbar. |
| Island shop | Oversized coin art competed with the items. Reduced price icons and separated visitor milestones from purchases. |
| Habits | The large rank banner displaced check-ins. Reduced it to a single row and kept filters above the list. |
| Tasks | The full editor slowed capture. Added inline entry and put today's bonus beside its action. |
| Focus | The old opponent panel competed with the timer. Kept the campsite visible behind one timer and a short payout summary. |
| Journal | A separate feed made writing harder to find. Put today's entry first and collapsed earlier dates. |
| More | Secondary actions crowded the dock. Kept the older game modes in a short list with named destinations. |
| Trail | The dark board footer clashed with the new page. Matched its fade and roll controls to the paper palette. |
| Village | The old neon skyline overwhelmed the buildings. Switched to coastal colors and retained the real upgrade stages. |
| Album | Gear had too many competing accents. Kept one paper background and explicit lock and equip labels. |
| Season | The weekly goal blended into the tier list. Isolated the weekly artwork and end date above the progress meter. |
| Progress | XP alone hid focus work. Added recorded minutes, average duration and recent intentions. |
| Ranks | Repeated badge cards made it hard to spot the current level. Kept one large preview and discrete earned, current and locked states. |
| Rewards | Item prices and spending history looked alike. Kept redemption buttons beside available rewards and placed spending below. |
| Settings and editors | A persistent cloud label took space from the island. Kept normal status in Settings and surfaced warnings separately. |

Run npm test and npm run build followed by node check.mjs on Linux with Chromium installed at /usr/bin/chromium. The checks use synthetic progress in an offline Worker fixture.
