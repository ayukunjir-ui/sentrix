# SENTRIX upgrade package

This package preserves the existing React/Vite frontend, Supabase client, FastAPI backend, and existing website/phishing/email analysis endpoints. It adds a responsive workspace selector, a persistent theme toggle, Learning Centre, SENTRIX AI knowledge assistant, SENTRIX GLOBAL telemetry shell, Security Centre, and a Supabase-backed manual Threat Monitor.

## Replace your local project safely

1. Back up your current `D:\SENTRIX\sentrix` folder.
2. Extract this ZIP. Its top-level folder is `sentrix/`.
3. Replace the contents of your local project with the extracted `sentrix/` contents, but do NOT overwrite your existing local `.env` files with examples. Keep your real environment files locally.
4. The ZIP intentionally excludes `.env`, `.git`, `node_modules`, `.venv`, caches and build output.
5. In `frontend/`, run `npm ci`, then `npm run build`.
6. In `backend/`, activate your existing virtual environment and run `python -m pytest tests -q`.

## Required database step

Before using persistent Threat Monitor watchlists and alert history, open the Supabase SQL Editor and run:

`supabase/migrations/20261217_threat_monitor.sql`

This migration creates `monitored_assets` and `threat_alerts` and adds row-level security policies scoped to the signed-in user or their business workspace membership. It assumes the existing `public.workspaces` and `public.workspace_members` tables have the `id`, `type`, `workspace_id`, and `user_id` fields already used by the current SENTRIX application. Review the SQL against your live schema before applying it.

## Feature status and honest limitations

- **Existing analyzers/authentication:** retained; backend source and existing API routes were not replaced.
- **Mobile workspace selector:** touch layout now stacks the cards and expands the selected workspace in normal document flow so the Continue button can be reached.
- **Light/dark theme:** user-selectable and saved in browser local storage. Dark remains the default. The new feature components support both; some legacy dashboard surfaces may need visual polish after a browser review.
- **Learning Centre:** nine written learning paths, lesson navigation, progress saved locally in the current browser, and a contextual knowledge check for the incident-response lesson. Progress is not yet synced between devices.
- **SENTRIX AI:** transparent curated cybersecurity knowledge assistant with available saved scan context. It is not yet connected to a generative AI model, and it does not claim to be.
- **Threat Monitor:** persistent personal/business watchlists, manual reassessment through the existing analyzer, latest result checkpoints, risk-level change detection, and alert history. It is NOT continuously scanning in the background.
- **Scheduled monitoring:** not active. To enable it, deploy a trusted scheduler/worker that authenticates, selects due assets, calls the existing assessment engine, writes results and alerts, and records execution timestamps. Do not expose an unauthenticated public scan-all endpoint.
- **SENTRIX GLOBAL:** interactive region selector and globe visual shell. Live threat intelligence, country heatmaps and request-origin/backend-region/scan-destination telemetry are NOT connected in this package. The UI explicitly labels those feeds unavailable rather than fabricating data.
- **Security Centre:** India cyber-fraud helpline 1930, official reporting portal, personal/business checklists, and direct links to AI and Learning Centre. A public project email is not configured; add a dedicated mailbox before publishing one.
- **Business analytics:** existing scan-history analytics remain. Employee-wide analytics require reliable workspace-scoped event telemetry and must not be inferred from a single user's scan history.

## Deployment

Set `VITE_API_BASE_URL` in the Render frontend environment to your deployed FastAPI backend URL. Keep existing Supabase URL and publishable key. Keep provider API keys and Supabase service-role key only in the backend environment. Redeploy backend and frontend after local build/tests and the database migration.

## Security reminder

The uploaded archive contained `.env` files and Git history. This upgrade package omits them. If any real secrets were included in the uploaded archive, rotate those credentials before the next deployment.
