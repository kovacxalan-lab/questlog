# Questlog

Single-player quests, XP, streaks and rewards. Requires an owner-only Sites deployment. Never enable public access or share the deployment. The access gate protects the entire app including the single-player D1 database. Source code may be backed up separately on GitHub. No user records are committed.

Use Node 24, npm ci, npm test and npm run build. The build embeds the Vite assets in a Worker and copies the database migration. Local Vite without a Worker runs in local-only mode.

Changes save locally immediately. A foreground tab checks the cloud on focus, reconnect and every 30 seconds. Stale writes are rejected and conflicting versions require a choice. The last discarded version is backed up in localStorage under questlog-v1-backup. Avoid clearing site data until Synced appears. Local cache is visible to anyone using that browser profile.

The public copy uses a placeholder project ID. Configure your own private Site before deploying.
