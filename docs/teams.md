# Teams

Six teams of 4–5. Each team owns a vertical slice: events, API, screens, tests.

| Team | Owns | Starts with |
|---|---|---|
| **Platform** | `packages/events`, event bus, auth, CI, DB migrations | GitHub OAuth, LISTEN/NOTIFY bus, outbox, lint |
| **Messaging** | channels, threads, reactions, realtime | channels as events, threads, reactions, message projection |
| **Attendance** | class sessions, check-in, instructor confirmation, report | `attendance.checked_in` endpoint + screen |
| **Tasks** | assignments, submissions, GitHub PR webhook | `task.submitted` from a GitHub webhook |
| **Points & Notifications** | 🏆 extra points, push notifications | points from reactions, Web Push |
| **App shell** | PWA install, navigation, design system, offline cache | React Router tabs, theme, deploy |

Fill in your team members in `.github/CODEOWNERS` (GitHub usernames) in your first PR.

## Rules between teams

- Talk through events and HTTP, never through each other's tables.
- Need an event another team owns? Open an issue with their label.
- Every PR needs an approval from **another** team.

## Milestones

1. **M1 — Hello event** (this week): everyone merged one PR. Event catalog drafted.
2. **M2 — Walking skeleton**: login, channels, messages, check-in work end to end, installed on a phone.
3. **M3 — Class pilot**: one real lab runs on app-ata (fake data off, roster on).
4. **M4 — Replace Slack**: attendance, submissions, points move from Slack to app-ata.
