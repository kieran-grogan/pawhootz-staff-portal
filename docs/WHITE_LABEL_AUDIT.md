# White Label Audit â€“ `champs-staff`

## How to Read This Doc
- **Scope**: All occurrences of legacy Champion Dog Products / Champs branding, hard-coded IDs, colors, assets, and copy that block white-label reuse.
- **Columns**: `Location` values use repository-relative paths with 1-based line numbers to speed up refactors.
- **Actions**: Treat each row as a required work item. Nothing here is optional if you want true white labeling.

---

## 1. Legacy Brand Names & Copy

| Location | Issue | Action |
| --- | --- | --- |
| `index.html:7` | Document `<title>` is `Champion Staff Portal`. | Replace with dynamic client/app title drawn from config. |
| `package.json:2` | NPM package name `champion-staff-portal`. | Rename package and sync lockfile once naming strategy is decided. |
| `components/StaffLayout.tsx:106` | Logo `alt="Champion Dog Products"`. | Source alt text from config. |
| `components/StaffLayout.tsx:121` | Heading text hard-coded to `CHAMPION`. | Parameterize company short name. |
| `components/StaffLayout.tsx:128` | Caption `Dog Products`. | Move to configurable tagline. |
| `components/StaffLayout.tsx:412` | App bar text `Champion Staff Portal`. | Inject brand-neutral portal name. |
| `components/StaffLogin.tsx:169` | Hero heading `Champion Dog Products`. | Replace with client-provided company name. |
| `components/StaffLogin.tsx:389` | Warning copy references `Champion Dog Products`. | Externalize to config/locale. |
| `components/StaffLogin.tsx:294` | CTA text `Sign in with GoHighLevel`. | Consider configurable provider label if messaging should vary per client. |
| `components/StaffLogin.tsx:317` | â€œPORTAL FEATURESâ€ list copy tailored to Champion workflow. | Move to config/localization so feature list can be customized per client. |
| `src/pages/RoleChooser.tsx:34` | Role subtitles/descriptions reference specific operations (â€œBuilt for tabletsâ€, etc.). | Externalize to configurable copy to match each clientâ€™s terminology. |
| `DIRECTORY_MAP.md:1` & `DIRECTORY_MAP.md:11` | Project doc still branded to Champion Dog Products. | Update or regenerate after rebrand. |
| `docs/ARCHITECTURE.md:1` & `docs/ARCHITECTURE.md:4` | Architecture notes call the build â€œChamps Staff Portalâ€. | Update documentation to generic terminology. |
| `customFields.json:1287` | Custom field question mentions â€œChampion Puppy Trainingâ€. | Create white-label template and/or annotate for per-client override. |

---

## 2. Logos & External Assets

| Location | Asset | Action |
| --- | --- | --- |
| `components/StaffLayout.tsx:105` | Avatar `src="https://storage.googleapis.com/msgsndr/mGAU84INytusQO0Fo5P9/media/67dd91d1e4e645daae873fe7.png"`. | Swap for configurable logo URL(s); avoid embedding previous client storage bucket. |
| `components/StaffLogin.tsx:110` | Same Google Cloud Storage logo. | Same as above. |

---

## 3. Hard-Coded Domains & Environment Defaults

| Location | Issue | Action |
| --- | --- | --- |
| `services/oauth.service.ts:6` | Redirect URI must match the current environment. | Prefer `VITE_APP_REDIRECT_URI`; otherwise fall back to `${window.location.origin}/callback` (no tenant-specific hard-coded domain). |
| `vercel.json` | Neutral rewrite, no action now but ensure deployment metadata updated when app is renamed. |

---

## 4. Legacy IDs, Location Metadata & Data Dumps

These files contain real Champion Dog Products IDs (e.g. `mGAU84INytusQO0Fo5P9`) and custom-object schemas (`reports_from_champs`, `champ_bucks`, etc.). They must be purged or templatized before onboarding new clients.

| File | Examples of Legacy Data | Recommendation |
| --- | --- | --- |
| `associations` / `associations.json` / `associationsSchema.json` | Association IDs (`67ec210e35f5b25402d79de4`), keys `reports_from_champs`, locationId `mGAU84INytusQO0Fo5P9`. | Move to client-provided config or seed scripts; document required per-client IDs. |
| `services/staff-api.service.ts:48` | `CONTACT_PET_ASSOCIATION_ID = '67ec210e35f5b25402d79de4'` hard-codes Champion association. | Read association IDs from config/env; avoid leaking previous tenant IDs in source. |
| `customFields.json` | Numerous `locationId` entries, field keys like `contact.champ_bucks`, training copy referencing Champion. | Replace with schema template; flag champion-specific fields for review. |
| `petFields`, `petObjectSchema.json` | Hard-coded Champion location IDs and icon field keys. | Same treatmentâ€”convert to schema mapping configuration. |
| `associationsSchema.json` | Duplicate of above; ensure sanitized. |
| `objects.json`, `contacts.json`, `calendars.json` | Full LeadConnector API responses tied to previous tenant. | Confirm purpose. If only reference, redact IDs; if runtime data, replace with sample or fetch dynamically. |

> âš ï¸ These JSON assets likely contain sensitive client identifiers. Decide whether to delete, anonymize, or replace with per-client seed instructions.

---

## 5. Color Palette & Styling Tokens

### 5.1 Theme Tokens
`src/theme.ts` defines Champion blue/pink palette:
- Primary: `#003087`, light `#004ca3`, dark `#002766`
- Secondary: `#f50057`, plus Material defaults

### 5.2 Hard-Coded Hex Values per Module

| Module | Hex Values Detected | Notes |
| --- | --- | --- |
| `components/StaffLayout.tsx` | â€” | Drawer, nav, and logout controls now draw from `theme.customGradients.drawer`, `theme.customGradients.surface`, and palette overlays; no inline hex codes remain. |
| `components/StaffLogin.tsx` | â€” | Login surface now uses theme-configured gradients and palette tokens; ensure `colors.gradients.surface` (and success palette) reflect client branding. |
| `components/CalendarView.tsx` | `#002766`, `#003087`, `#0052a3`, `#0066cc`, `#039be5`, `#10b981`, `#1e293b`, `#2e7d32`, `#334155`, `#374151`, `#475569`, `#6366f1`, `#64748b`, `#6b7280`, `#8b5cf6`, `#ef4444`, `#f59e0b`, `#ffffff` | Extensive gradients and event chips. |
| `components/EventCard.tsx` | â€” | âœ… Updated to use theme palette/gradients (no hard-coded hex). |
| `components/EventTimeline.tsx` | â€” | âœ… Updated to use theme palette/gradients (no hard-coded hex). |
| `components/PetProfileModal.tsx` | â€” | Status chips, badges, and headers now use palette-driven alphas; no inline hex codes remain. |
| `components/PetIcons.tsx` | â€” | âœ… Icon colors now resolved via theme palette/alpha blends (still static mapping of icon keysâ€”future enhancement: move mapping to config). |
| `components/CalendarView.tsx` | Additional `rgba(0,48,135,â€¦)` values encoded inside gradients. |
| `pages/dashboard.tsx` | â€” | KPI cards, task surfaces, and refresh controls now draw from the shared theme palette and `clientConfig.colors.accents`. **Action:** Keep teal (`accents[0]`) and indigo (`accents[3]`) slots populated when onboarding new clients, or adjust the dashboard surfaces to match the target brand palette. |
| `src/components/BoardingCapacityPanel.tsx` | â€” | Boarding wing definitions now read from `clientConfig.modules.boarding.calendars`; gradients and status chips derive from the theme palette + accent tokens. **Action:** Supply per-tenant calendar IDs, labels, and (optional) icon/color overrides via the config file to ensure data loads for each client. |
| `src/pages/FrontDesk.tsx` | â€” | Hero gradient, chips, and queue cards now consume `theme.customGradients.frontDeskHero` plus white alpha overlays; no inline Champion blues remain. |
| `src/pages/RoleChooser.tsx` | `#004ca3`, `#f5f5f5`, `#fafafa`, `#ffffff` | Background gradient fallback. |
| `services/staff-api.service.ts:603` | `#039be5` (used in UI service data) | Verify any leftover UI color logic in services. |

**Action:** Centralize these colors in the forthcoming client config or theme override; avoid embedding Champion hex codes directly in JSX.

---

## 6. Metadata & Miscellaneous References

| Location | Detail | Action |
| --- | --- | --- |
| `package-lock.json` | Mirrors Champion package name. | Regenerate after renaming package. |
| `Procfile` | Neutral, but ensure dyno name aligns once app renamed (optional). |
| `DIRECTORY_MAP.md` task list | Mentions â€œChampionâ€ across roadmap tasks. | Update to generic language or regenerate post-rebrand. |

---

## 7. Recommended Client Configuration Blueprint

Create a single source of truth (e.g. `src/config/clientConfig.ts` or JSON loaded at build) with the following shape:

```ts
export interface ClientBrandingConfig {
  appName: string;            // "Staff Portal", per client suffix/prefix optional
  companyName: string;        // e.g. "Champion Dog Products"
  shortName: string;          // e.g. "Champion"
  tagline?: string;           // "Dog Products"
  logo: {
    light: string;
    dark?: string;
    altText: string;
  };
  colors: {
    primary: { main: string; light: string; dark: string; contrastText: string };
    secondary: { main: string; light?: string; dark?: string; contrastText?: string };
    accents: string[];        // Additional brand-specific HEX palette
    gradients: Record<string, string>; // Named gradients used across components
  };
  oauth: {
    redirectUri: string;
    clientId?: string;
    tenantLocationId?: string; // LeadConnector location
    associations: Record<string, string>;
    customFieldKeys: Record<string, string>;
  };
  copy: {
    loginHeadline: string;
    loginBlurb: string;
    authWarning: string;
  };
  featureFlags?: Record<string, boolean>;
}
```

Usage guidelines:
1. Import the config into theme creation to map palette + gradients.
2. Replace all hard-coded copy in `StaffLayout`, `StaffLogin`, nav labels, etc., with config-driven values.
3. Load per-client schema identifiers (association IDs, custom field keys) from config instead of JSON dumps.
4. Provide a `config/README.md` instructing future teams how to populate new client values.
5. Keep `colors.accents` populated (teal + indigo at minimum) so dashboard surfaces and status chips have the expected tokens; adjust the dashboard palette if a client needs a different accent set.
6. Populate `modules.boarding.calendars` with each tenantâ€™s boarding calendar IDs, labels, icon preference, and optional color overrides to keep the Boarding Capacity panel functional post-rebrand.
7. Define `colors.gradients.frontDeskHero` (or rely on theme fallbacks) to control the Front Desk hero banner without editing component code.
8. Update `colors.gradients.surface` (and supporting palette shades) so the Staff Login hero renders with on-brand backgrounds for each tenant.

---

## 8. Next Steps Checklist

1. **Create client config module** and wire it into `theme.ts`, `StaffLayout`, `StaffLogin`, and any component reading brand copy or colors.
2. **Scrub data assets**: either delete Champion-specific JSON snapshots or replace with sanitized templates plus documentation for recreating them per client.
3. **Rename package & deployment artifacts** to neutral names (npm package, Vercel project, environment variables).
4. **Update documentation** (`DIRECTORY_MAP.md`, `ARCHITECTURE.md`, onboarding docs) to remove Champion-specific language.
5. **QA after refactor**: verify no JSX contains `Champion`, `Champs`, or legacy hex values via `rg 'Champion'` and `rg '#003087'` sweeps.

Once the above is complete, the codebase will be fully white-label ready for rapid client onboarding.

---

## 9. Component Parameterization Map

| Component / Module | Config Inputs Needed | Notes |
| --- | --- | --- |
| `src/theme.ts` | `colors.primary`, `colors.secondary`, shared accent palette. | Build the MUI theme entirely from config to eliminate inline hex codes elsewhere. |
| `components/StaffLayout.tsx` | `logo` (light/dark), `companyName`, `shortName`, `tagline`, `appName`. | Drawer gradients and CTA hover states should pull from theme tokens or explicit gradient map in config. |
| `components/StaffLogin.tsx` | `logo`, `companyName`, `copy.loginHeadline`, `copy.loginBlurb`, `copy.authWarning`, `copy.featureList[]`, `colors.gradients.login`. | Data-URI background dot pattern embeds `#003087`; regenerate via config or swap for CSS using theme tokens. |
| `components/CalendarView.tsx` | `colors.accents`, `colors.gradients.calendar`, optional `copy.emptyState`. | Centralize calendar status colors to prevent mismatched hues across clients. |
| `components/PetIcons.tsx` | `branding.petIconPalette`, `schema.iconFieldKeys`. | Allow per-client icon labels, colors, and LeadConnector field mapping. |
| `src/pages/RoleChooser.tsx` | `copy.roleCards[role]` (title, subtitle, description, segment label). | Enables renaming roles or adjusting messaging per client. |
| `services/staff-api.service.ts` & `services/pet-icons.service.ts` | `oauth.locationId`, association IDs, custom field keys. | Replace constants with config-driven values and document required client metadata. |
| `services/oauth.service.ts` | `oauth.redirectUri`, `clientId`, `clientSecret`. | Enforce required env variables; no Champion fallback URIs. |
| `index.html` / build metadata | `appName`, favicon paths. | Inject via Vite HTML plugin or post-build script using config. |

## 10. Implementation Progress Snapshot

- src/config/clientConfig.ts now defines the shared branding config with neutral defaults.
- src/theme.ts, components/StaffLayout.tsx, components/StaffLogin.tsx, and src/pages/RoleChooser.tsx read palette, copy, and assets from the shared config.
- components/EventCard.tsx and components/EventTimeline.tsx now consume theme palette/gradients instead of hard-coded hex values.
- components/NotesModal.tsx and components/PetProfileModal.tsx source headers, borders, and status chips from the shared theme.
- components/PetIcons.tsx uses the theme palette (info/success/warning/etc.) for icon colors.
- pages/dashboard.tsx routes KPI cards and task surfaces through the theme palette plus clientConfig.colors.accents.
- src/components/BoardingCapacityPanel.tsx resolves calendars (IDs, labels, icons, palette) from clientConfig.modules.boarding; gradients derive from the theme/accent palette.
- src/pages/FrontDesk.tsx sources its hero gradient from the shared theme (rontDeskHero) and uses theme alpha overlays/shadows.
- components/StaffLayout.tsx uses theme/config gradients and alpha overlays for the drawer, navigation, and sign-out controls.
- Tooling: added "engines.node": ">=20" to package.json, created .nvmrc with 22, and created a local env file with Vite-exposed OAuth vars (VITE_GHL_CLIENT_ID, VITE_GHL_CLIENT_SECRET, VITE_APP_REDIRECT_URI=http://localhost:3001/callback).
- Remaining items: convert any lingering gradient literals in components/CalendarView.tsx and remove Champion fallback in services/oauth.service.ts.



