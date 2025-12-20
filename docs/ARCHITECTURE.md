# PawHootz Staff Portal Architecture

## Overview
The PawHootz Staff Portal is a single page application deployed on Vercel. It relies entirely on GoHighLevel/LeadConnector REST APIs for data. There is **no custom backend or database**—all state beyond the current session is persisted using HighLevel entities such as Notes or Tasks.

```
+-------------+       +---------------+       +-------------------+
|   Browser   | 1. OAuth redirect    | 2. Tokens saved in LS   |
|  (Vercel)   | -------------------->| StaffAuthContext       |
+-------------+                      +---------------+        |
       |                                   |                  |
       | 3. Protected routes check         |                  |
       v                                   v                  |
+-------------+       +---------------+       +-------------------+
|   Router    | ----> | Protected UI  | ----> | services/http.ts  |
| (React-Router)      | (Role-aware)  |       |  (Axios w/ tokens)|
+-------------+       +---------------+       +-------------------+
                                                          |
                                                          v
                                             +-------------------------+
                                             | LeadConnector REST APIs |
                                             +-------------------------+
```

### Authentication flow
1. User taps **Login**, launching the OAuth consent screen.
2. After authorization, LeadConnector redirects back to `/callback` (set via `VITE_APP_REDIRECT_URI`; defaults to `${window.location.origin}/callback`).
3. `OAuthCallback` exchanges the code for tokens and stores them via `saveTokens`.
4. `StaffAuthContext` reads tokens on boot, exposing `isLoggedIn`, `locationId`, `companyId`, and the persisted `role`.
5. Protected routes (`/dashboard`, `/frontdesk`, `/calendar`) check `isLoggedIn`; role-specific views also assert `role`.
6. Feature pages request data through `services/staff-api.service.ts`, which wraps the REST calls.

### Local dev (optional OAuth bypass)
- Set `VITE_DEV_BYPASS_OAUTH=1` to show a "Dev sign in (bypass OAuth)" button on the login screen.
- If `VITE_DEV_GHL_ACCESS_TOKEN` is also set, the app will auto-bootstrap a session on startup (no redirect to the OAuth consent screen).
- Configure the injected tenant via `VITE_DEV_GHL_LOCATION_ID` (defaults to `dSMazNc3NkiqdkOVHX1x`).

### Routing model
- The app is an SPA; `vercel.json` rewrites everything to `/index.html` so React Router controls navigation.
- After `/callback`, users land on `/select-role` to choose between the Front Desk and Groomer surfaces.
- When a role is remembered, `/callback` redirects straight to `/frontdesk` or `/dashboard`.

### Data flow
- `StaffAuthContext` provides auth metadata and the selected role.
- Feature hooks/pages call into `services/staff-api.service.ts`, which relies on a shared Axios instance (`services/http.ts`) that injects bearer tokens and per-endpoint API versions.
- Normalizers adapt LeadConnector responses for UI (e.g., event lists always return `{ events: Event[] }`, pets are normalized to `{ id, name, breed, flags, notes }`).
- Front Desk status changes are saved as contact notes with a `[STATUS]` prefix.

### Key constraints
- **No server DB**: all persistence must use LeadConnector objects (Notes/Tasks/Custom Objects).
- **Keep OAuth callback route stable**: `/callback` must remain a client-side route for the deployed SPA.
- **SPA routing only**: keep navigation client-side; rewrites handle hard refreshes.

## Modules
- `src/contexts/StaffAuthContext.tsx`: exposes auth state, location/company IDs, and persisted role helpers.
- `src/pages/RoleChooser.tsx`: post-login landing that remembers the user’s preferred role.
- `src/pages/FrontDesk.tsx`: front desk day view with appointments, pet chips, and status actions.
- `services/http.ts`: shared Axios client with version header mapping.
- `services/staff-api.service.ts`: event, contact, pet, note, and task APIs, returning normalized data.
- `src/theme.ts`: design tokens consumed by all MUI components.

## Deployment
- Vercel runs `vite build` and serves the generated SPA.
- Environment variables (client ID, redirect URI, etc.) are provided at build time; no runtime secrets live in the repo.
- The app depends on LeadConnector scopes already provisioned; new scopes are out of scope for this iteration.
