# Champion Dog Products – Staff Portal

> **Master Project Document**  
> _Product requirements • Directory map • Task tracker_

---

## 1. Product Requirements Document (PRD)

### 1.1 Purpose
A secure, internal web portal that allows Champion Dog Products staff to authenticate with the company's GoHighLevel (GHL) account, review customer/pet information, manage notes & timeline events, and view a shared calendar.

### 1.2 Target Users
• Customer-service representatives  
• Groomers & trainers  
• Supervisors / managers

### 1.3 Functional Requirements
| ID | Requirement |
|----|-------------|
| **F-01** | Staff authenticate via OAuth2 Authorisation-Code flow (GHL). |
| **F-02** | Access & refresh tokens are stored securely and auto-refreshed. |
| **F-03** | Auth-gated dashboard; unauthenticated users are redirected to login. |
| **F-04** | Responsive sidebar navigation (Dashboard • Calendar • Logout). |
| **F-05** | Timeline of events + event cards; staff can add notes. |
| **F-06** | Pet profile modal for quick customer context. |
| **F-07** | Calendar page/view (stubbed; to be implemented). |
| **F-08** | Robust error handling during OAuth flow with retry. |

### 1.4 Non-Functional Requirements
| Category | Requirement |
|----------|-------------|
| Security | HTTPS only; OAuth PKCE or client-secret per GHL; no secrets in repo. |
| Performance | FCP < 2 s on broadband; code-splitting & lazy loading heavy comps. |
| Accessibility | WCAG 2.1 AA; proper aria attributes (MUI complies by default). |
| Maintainability | Typescript 5; ESLint+Prettier; directory map auto-generated. |

### 1.5 Tech Stack
* **Frontend:** React 18, Vite, TypeScript, React-Router-DOM v6, Material-UI
* **HTTP:** Axios
* **Date/Time:** Day.js
* **Tooling:** ESLint, Prettier, Husky, lint-staged

### 1.6 High-Level Architecture
```
[ GoHighLevel OAuth & REST ]
           ▲
           │ axios
┌──────────┴──────────┐
│   /services/*.ts    │
└──────────┬──────────┘
           │ context
┌──────────▼──────────┐
│ StaffAuthContext    │
└──────┬────────┬─────┘
       │        │
┌──────▼───┐┌───▼────┐
│ Layout   ││ Routes │
└────┬─────┘└───┬────┘
     │          │
     ▼          ▼
  MUI UI   Components & Pages
```

### 1.7 Dependencies Matrix
| Package | Needed ver. | Status |
|---------|-------------|--------|
| react, react-dom | ^18 | ✅ installed |
| react-router-dom | ^6 | ✅ installed |
| @mui/material, @mui/icons-material, @emotion/react, @emotion/styled | ^5 | ✅ installed |
| axios | ^1 | ✅ installed |
| dayjs | ^1 | ✅ installed |
| @mui/x-date-pickers | ^6 | ✅ installed |
| date-fns | ^2 | ✅ installed |
| vite, @vitejs/plugin-react | latest | ✅ installed |
| typescript | latest | ✅ installed |
| eslint, prettier, husky, lint-staged | tooling | 🚫 missing |

---

## 2. Live Directory Map `(auto-generated)`
> Update this section whenever files are added/removed, or run the **gen:dirmap** script (see §4).

```
.
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── calendars.json
├── oauth.json
├── Procfile
├── components
│   ├── StaffLogin.tsx
│   ├── StaffLayout.tsx
│   ├── PetProfileModal.tsx
│   ├── OAuthCallback.tsx
│   ├── NotesModal.tsx
│   ├── EventTimeline.tsx
│   ├── EventCard.tsx
│   └── AddNoteModal.tsx
├── contexts
│   └── StaffAuthContext.tsx
├── pages
│   ├── login.tsx
│   ├── dashboard.tsx
│   ├── calendar.tsx
│   └── callback.tsx
├── services
│   ├── oauth.service.ts
│   └── staff-api.service.ts
├── src
│   ├── main.tsx
│   ├── App.tsx
│   └── types
│       └── api.types.ts
└── DIRECTORY_MAP.md (this file)
```

---

## 3. Task Tracker
_Status legend →_ **[ ] pending** · **[x] complete**

| ID | File / Path | Description | Status |
|----|-------------|-------------|--------|
| T-01 | `package.json` | Project metadata & dependencies | [x] |
| T-02 | `vite.config.ts` | Vite + React config | [x] |
| T-03 | `tsconfig.json` | TypeScript compiler settings | [x] |
| T-04 | `src/main.tsx` | Vite entry – mounts `<App />` | [x] |
| T-05 | `src/App.tsx` | App routes (login, dashboard, calendar, callback) | [x] |
| T-06 | `pages/calendar.tsx` | Calendar page component | [x] |
| T-07 | `components/CalendarView.tsx` | Calendar UI | [ ] |
| T-08 | `contexts/StaffAuthContext.tsx` | Auth context & token refresh | [x] |
| T-09 | `services/oauth.service.ts` | OAuth utilities | [x] |
| T-10 | `services/staff-api.service.ts` | Staff API wrapper | [x] |
| T-11 | `.env.example` | Sample environment variables | [ ] |
| T-12 | `.husky/pre-commit` | Pre-commit hook → gen dirmap + lint | [ ] |
| T-13 | `scripts/gen-dirmap.js` | Node script to rebuild map | [ ] |
| T-14 | `README.md` | Setup & run instructions | [ ] |

> When a task is finished:
> 1. **Move status** → `[x]`,  
> 2. **Add file** to the directory map above.

---

## 4. Maintaining the Directory Map automatically
1. Install helper:  
   ```bash
   npm install --save-dev directory-tree-cli
   ```
2. Add script to **package.json**:  
   ```json
   {
     "scripts": {
       "gen:dirmap": "directory-tree . --depth 2 --extensions ts,tsx,js,json --output DIRECTORY_MAP.md --format markdown"
     }
   }
   ```
3. (Optional) Hook into Git pre-commit (see **T-12**) so commits always contain an up-to-date map.

---

## 5. Next Steps
1. Scaffold build system (tasks T-01 → T-05).  
2. Implement Calendar components (T-06, T-07).  
3. Create env sample + security hardening (T-11).  
4. Add automation scripts & hooks (T-12, T-13).  
5. Publish **README.md** with full installation guide (T-14).

---

> _This file is the single source of truth for project status. Keep it synchronized to ensure seamless hand-offs between AI agents and human contributors._