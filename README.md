# Questlog · Tidepool Cove

An owner-only island habit tracker. Open Tasks under the status bar for today's progress, a daily challenge and one-off tasks. Tap Check-in to manage recurring habits or Focus to run a timer. The pencil edits the island and the cart opens the shop. Tap the campfire to write in the journal and the level meter for history and islander names.

## Saving

One player uses one database row. Keep Sites access owner-only. Never enable public access for a deployment. The access gate protects the app and its D1 database. Source code may be backed up separately on GitHub. No user records are committed.

A browser saves locally and checks the cloud on focus, reconnect and every 30 seconds in the foreground. Stale writes are rejected. Choose which version to keep if two devices changed the same save. The last discarded version is backed up under questlog-v1-backup. Avoid clearing site data until Synced appears. Local cache is visible to anyone using that browser profile.

Old progress loads without resetting the save. Previously earned bonuses convert once to a fixed starting allowance. Prior purchases, check-ins and island placements retain their values. Previous game data stays inert for compatibility. Only island activities earn new rewards. A finished focus session earns one XP per minute and a banana per five minutes, rounded down with a minimum of one. A daily challenge pays five bananas once per local date. Existing XP and level thresholds carry forward.

## Development

Use Node 24, npm ci, npm test and npm run build. The build embeds assets into a Worker and copies the database migration. Local Vite without a Worker runs in local-only mode. Run node check.mjs after building for the offline browser fixture. It expects Chromium at /usr/bin/chromium. The web app cannot enforce phone-wide app limits or install lock-screen widgets.

## Exploring the cove

Tap the gift for events, personal challenges, fishing and swimming. A rotating visitor has a daily request. Shore finds go into the collection book. Select a character to preview outfits. Every three days with two different assigned islanders raises their friendship levels.

The island name opens the map. Bridges cost 15 and 30 bananas. Drag or pinch to explore, then visit an island to build there. The shop includes 37 purchasable designs with 279 item and color combinations. Three offers rotate each week. The library starts a study timer, the gym starts a movement break, the fishing hut takes you fishing and the farm pays once after a daily check-in.

Set a quantity, unit and weekly target in the habit editor. Swipe right to finish or left to skip. Tap the calendar for the past five weeks. Weather is simulated locally. Audio depends on browser support and device settings.

## Daily use

Use the calendar on a habit to inspect individual dates. Other scheduled habits lists routines that are off today. The timer continues away from Focus. Return to Finish to collect credit. Duration presets only select the length. The Rain, Waves and Music soundtracks are separate.

An incoming cloud revision waits while a dialog, island edit, shore trip, focus setup or unfinished quick task is open. If both devices save changes, resolve the conflict using Choose a save. Avoid simultaneous editing in two tabs on the same device.

The public copy uses a placeholder project ID. Configure your own private Site before deploying.
