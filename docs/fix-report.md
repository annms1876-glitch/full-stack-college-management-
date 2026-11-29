# CampusPulse repair and visual-review report

## What was fixed

- Faculty and Admin now support an explicit `?demo=1` review mode in production builds as well as Vite development. The mode creates no Supabase client, performs no Clerk sign-in, and keeps every live write behind the existing `live()` guard.
- The Admin demo course enrolment now uses the real sample student ID (`demo-student-1`), so the course count and student records agree.
- The local walkthrough now documents one combined build-and-serve command and same-origin URLs for Student, Faculty, and Admin.
- The repository's existing `manus-routes.json` remains the route discovery manifest for all portal areas.
- Faculty sign-in can retry Clerk/Supabase client initialization after an initial startup failure instead of reusing a rejected promise forever.
- Admin failed data loads no longer leave sample rows presented as live records, and search redraws preserve keyboard focus and selection.
- New Student study-resource uploads and doubt attachments use private `campus-notes` storage with row-linked reads and short-lived signed links. The migration does not move existing files: legacy objects in public `campus-uploads` remain public until separately migrated and revoked.
- Student study and doubt flows use trusted profile data and keep post/story media on its existing public `campus-uploads` path.
- The Student homepage now includes an accessible, responsive walkthrough backed by an editable 15-second HyperFrames composition.

## How to review locally

From the repository root:

```bash
npm ci
npm run preview
```

Then open:

- Student: `http://127.0.0.1:3000/`
- Faculty demo: `http://127.0.0.1:3000/faculty/?demo=1`
- Admin demo: `http://127.0.0.1:3000/admin/?demo=1`

Representative nested routes are `/faculty/attendance?demo=1`, `/faculty/assignments?demo=1`, `/admin/student-records?demo=1`, and `/admin/faculty-management?demo=1`.

## Visual evidence

The Student landing page rendered successfully in the managed preview:

![Student landing page preview](assets/student-home-preview.png)

HTTP checks also returned 200 for Student, Faculty, Admin, nested Faculty/Admin routes, portal assets, `/api/config`, and `/manus-routes.json`. The managed screenshot/browser capture timed out on Faculty and Admin after the server and assets were proven healthy, so those two visual captures are intentionally **not claimed as verified** here. Use the preview URLs above to inspect them directly.

## Checks run

- `npm test`: 15 API tests and 79 security/regression tests passed.
- `npm run scan:secrets`: passed for 151 source/document files; heuristic scan, not a guarantee.
- `npm run build:vercel`: Student, Faculty, and Admin production builds completed successfully.
- `git diff --check`: passed.
- Walkthrough MP4: confirmed as a valid 15-second video asset.

## Not verified

Live Clerk sign-in, live Supabase reads/writes, RLS behavior against a real project, and the final Faculty/Admin screenshot capture were not verified in this credential-free sandbox. The Supabase CLI and `psql` were unavailable, so the SQL/pgTAP tests were not executed and the new migration has not been applied to a live project. Legacy public study/doubt objects have not been moved or revoked.
