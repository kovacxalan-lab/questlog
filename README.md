# Questlog

Single-player quests, XP, streaks and rewards. Requires an owner-only Sites deployment. Never enable public access or share the deployment. The access gate protects the entire app including the single-player D1 database. Source code may be backed up separately on GitHub. No user records are committed.

Use Node 24, npm ci, npm test and npm run build. The build embeds the Vite assets in a Worker and copies the database migration. Local Vite without a Worker runs in local-only mode.

Changes save locally immediately. A foreground tab checks the cloud on focus, reconnect and every 30 seconds. Stale writes are rejected and conflicting versions require a choice. The last discarded version is backed up in localStorage under questlog-v1-backup. Avoid clearing site data until Synced appears. Local cache is visible to anyone using that browser profile.

The public copy uses a placeholder project ID. Configure your own private Site before deploying.
## Trail

Each completed quest advances one space. Spaces 3, 6 and 9 award two coins each. The twelfth space closes the lap and awards another ten. Completing three quests on a local day adds three coins. Completing quests on four distinct days of a Monday–Sunday week adds eight. Bonuses include previous completions and are recalculated on undo. Earned coins pay for your own rewards or permanent companions in Rewards. No cash purchases.
## Village and expeditions

Each quest also grants a bankable die. Roll for one to six extra steps with equal odds. Laps, boss defeats, weekly event wins and monthly tiers award chests. Each chest grants four coins and one unowned item until the twelve equipment and relic slots are filled. Unspent rolls, chests and collectibles carry over. Existing completions count toward rolls and milestones.

The Village tab contains three plots with three levels each. Open Album to view companions, equip a crown, cape and staff, and spend coins on focus training. Focus sessions last 5, 15 or 25 minutes. Return and tap Finish after the countdown. Each minute deals one damage plus a flat training bonus per session. Every 60 damage clears a boss and pays twelve coins. Focus coins multiply up to three times within a day.

One of your active quests rotates into the daily mission for two extra coins. Weekly events rotate between quest count, XP and active days. The free pass starts each calendar month. Earned rewards persist. No ads, purchases, AI calls or external game services are involved.

## Tidepool Cove

Open the island at the site root. The pencil opens the layout editor. Drag a prop or select one and tap a destination. Keyboard users can move a focused prop with the arrow keys. Done saves the layout. Stored decorations return through the island shop at no charge. Three check-ins attract a puffin and 25 completed focus minutes attract a turtle. Existing check-ins and focus sessions count.

Daily journal entries, focus notes and saved layouts use the same local and owner-only cloud save as game progress. Paused sessions retain the remaining duration. The browser does not block apps or install OS widgets. The Trail, Village, Album and Season are available under More.
