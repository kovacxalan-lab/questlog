# Tidepool Cove design review

The island is the main screen. The UI follows the control placement shown in the [Monke phone listing](https://apps.apple.com/us/app/monke-habit-game/id6755640836). The [public focus timer](https://staymonke.com/focus) informed the intention field. Questlog keeps its original capybara, visitors and island drawings. The app uses locally bundled Fredoka and DM Sans, dark translucent utility panels, paper check-in pages, coral actions and blue focus controls.

## Screen review against No AI Design Slop

| Screen | Finding and change |
| --- | --- |
| Island | Old tabs and extra corner buttons competed with the main actions. Centered the meter and task switch, kept settings and sound on the upper right, and placed Check-in over Focus between the pencil and cart. |
| Tasks | A full page hid the island. Moved today's counts, changeable challenge and task list into a scrollable panel with inline entry and an optional Later list. Kept the bottom controls active. |
| Check-in | Repeated mascot poses made the rows hard to scan. Added activity-specific art, seven-day markers, minimums and distinct To do, Done and Skipped views. The date arrows open history. |
| Habit editor | Numeric XP options hid the difference in effort. Named four difficulty choices and showed their banana values. Group, weekday and islander options live with the habit. |
| Task editor | A separate wizard interrupted quick capture. Put substeps and Today or Later in a single dialog. |
| Focus | The campsite and timer competed for attention. Centered a close-up on the resident, dimmed the scene, and isolated the countdown, Stop and Pause controls. |
| Shop | The cards collapsed on small screens. Made the two-column catalog scroll inside its own window, preserved each drawing's size, and placed style previews before purchase. |
| Island editor | A toolbar covering the whole map made precise placement difficult. Kept selection local and put resize, flip, undo and storage along the bottom. |
| Profile | Multiple progression pages duplicated the same numbers. The level meter opens one view with islander names, unlock requirements, XP and the last week of activity. |
| Journal and settings | An extra permanent journal control cluttered the dock. Tap the fire or use Settings. Sound, evening lighting and vibration are optional. |
| Island map | Permanent zoom controls crowded the beach. The island name opens the map with centering, bridge prices and travel. |
| Events | Transparent space behind the visitor made the title overlap the island controls. Events now use the same opaque paper as Check-in. Each reward has one claim control. |
| Shore | A passive reward gave no indication of when the fish bit. One button changes from waiting to reeling in. It stays ready until tapped. |
| Collection and wardrobe | Outfit names alone made colors difficult to compare. The character previews the hat and scarf together before saving. |
| Habit history | A full graph on every card obscured the next habit. The calendar opens a 35-day view and the relevant daily or weekly streak. |
| Building tools | An immediate charge for a copy would make Undo confusing. Copies stay in the draft and show a total before payment. |
| Lighting | Two switches allowed an ambiguous combination. A single menu now selects local time, day or night. |

## Version 10 polish review

| Screen | What interfered with use and what changed |
| --- | --- |
| Island | The focus shortcut always said Resume. It now shows the countdown while running, Resume when paused and Finish when ready. |
| Tasks | Checking a step moved the list and completing the parent could leave open steps. The list keeps its position and asks before finishing remaining steps. |
| Check-in | The floating plus covered the last action. Add habit now sits beside the balance, with smaller controls on narrow phones. Off-day schedules remain accessible. |
| Habit editor | A long stack of settings and a floating Save button obscured the schedule. The target and weekly schedule come first, with optional settings in one expandable section. |
| History | Anonymous heatmap squares relied on desktop hover. Dated cells now reveal details on tap or keyboard activation. |
| Focus | The campsite could hide the resident, duration buttons could submit the form and pausing replayed the entrance. The study scene is framed separately, presets show the estimated reward and the timer updates in place. |
| Shop | Tabs shrank into each other and jumped back to the first category. Each label keeps its width, the active tab stays visible and discounted prices have a distinct background. |
| Island editor | The visual grid missed the snap points. Both use the same diamonds. Dragging updates the selected object, and an unsaved copy can be removed without charge. |
| Map | Zoom buttons competed for width and destinations lacked a location cue. The controls share the available space and the current island is marked Here. |
| Events | Identical cards and small reward labels obscured available actions. Dividers separate requests and earned rewards have a distinct Claim button. |
| Shore | A trip had no obvious exit. The close button leaves before collection and retains the daily opportunity. |
| Profile and wardrobe | Portraits ignored equipped outfits. The collection now reflects saved hats and scarves. |
| Settings and journal | Long entries could scroll the close control out of reach. Dialog headings stay visible and incoming cloud updates wait while a dialog is open. |
