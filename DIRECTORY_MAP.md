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
| **F-09** | Pet status icons on appointment cards showing key information. |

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
│   ├── AddNoteModal.tsx
│   ├── CalendarView.tsx
│   └── PetIcons.tsx
├── contexts
│   └── StaffAuthContext.tsx
├── pages
│   ├── login.tsx
│   ├── dashboard.tsx
│   ├── calendar.tsx
│   └── callback.tsx
├── services
│   ├── oauth.service.ts
│   ├── staff-api.service.ts
│   └── pet-icons.service.ts
├── src
│   ├── main.tsx
│   ├── App.tsx
│   ├── theme.ts
│   ├── components
│   │   ├── ErrorBoundary.tsx
│   │   ├── PetChips.tsx
│   │   ├── StatusBadge.tsx
│   │   └── TaskDrawer.tsx
│   ├── contexts
│   │   └── StaffAuthContext.tsx
│   ├── pages
│   │   ├── FrontDesk.tsx
│   │   └── RoleChooser.tsx
│   ├── types
│   │   └── api.types.ts
│   └── utils
│       └── customElementGuard.ts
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
| T-07 | `components/CalendarView.tsx` | Modern calendar UI with mobile-first design | [x] |
| T-08 | `contexts/StaffAuthContext.tsx` | Auth context & token refresh | [x] |
| T-09 | `services/oauth.service.ts` | OAuth utilities | [x] |
| T-10 | `services/staff-api.service.ts` | Staff API functions | [x] |
| T-11 | `components/StaffLayout.tsx` | Modern app layout with mobile navigation | [x] |
| T-12 | `components/StaffLogin.tsx` | Modern login page with animations | [x] |
| T-13 | `pages/dashboard.tsx` | Modern dashboard with stats cards and task management | [x] |
| T-14 | `README.md` | Setup & run instructions | [ ] |
| T-15 | `components/OAuthCallback.tsx` | Fix OAuth callback duplicate requests in React StrictMode | [x] |
| T-16 | `services/staff-api.service.ts` | Enhanced calendar API functions (admin view, groups, filters) | [x] |
| T-17 | **UI/UX Modernization** | Complete mobile-first redesign with contemporary patterns | [x] |
| T-18 | `components/StaffLayout.tsx` | Mobile-first navigation with gradients and animations | [x] |
| T-19 | `components/StaffLogin.tsx` | Modern login with floating animations and features list | [x] |
| T-20 | `components/CalendarView.tsx` | Advanced calendar with filters, animations, and responsive design | [x] |
| T-21 | `pages/dashboard.tsx` | Modern dashboard with stats cards, task management, and timeline | [x] |
| T-22 | `components/EventTimeline.tsx` | Modern timeline with enhanced visual hierarchy and animations | [x] |
| T-23 | `components/PetIcons.tsx` | Pet status icons component with Gingr-style indicators | [x] |
| T-24 | `services/pet-icons.service.ts` | Pet data fetching and appointment-pet matching logic | [x] |
| T-25 | `components/EventCard.tsx` | Enhanced appointment cards with pet icons integration | [x] |
| T-26 | `components/PetProfileModal.tsx` | Enhanced pet profile modal with icon field filtering (show only "yes" values) | [x] |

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
1. **Pet Icon Schema Implementation**: Add icon fields to the pet custom object schema in GoHighLevel to match the Gingr system icons.
2. **Field Mapping Configuration**: Update the pet-icons service with the actual field names once the icon fields are added to the pet schema.
3. **Calendar View Integration**: Add pet icons to calendar appointment displays.
4. **Testing & Validation**: Test the pet name extraction and matching logic with real appointment data.
5. **Performance Optimization**: Implement proper caching and error handling for pet data fetching.

## 6. Recent Updates
- **Pet Profile Modal Enhancement**: Successfully implemented filtering for icon fields to only display those with "yes" values, significantly cleaning up the UI by hiding unnecessary "no" values.
- **Bug Fix - Console Errors**: Fixed critical runtime errors causing blank redirect screens:
  - **Theme Configuration**: Enhanced MUI theme with complete palette structure to prevent `contrastText` undefined errors
  - **Custom Element Guard**: Added protection against `mce-autosize-textarea` redefinition conflicts
  - **Error Boundary**: Implemented comprehensive error boundary for graceful error handling
  - **Safe Theme Access**: Updated components to use safe theme property access patterns

---

## 7. Pet Icons Implementation Notes

### 7.1 Current Status
The pet icons system has been implemented with the following components:
- **PetIcons Component**: Displays pet status icons based on the Gingr system images
- **Pet Icons Service**: Handles pet-appointment matching and data fetching
- **EventCard Integration**: Shows pet icons on appointment cards

### 7.2 Icon Categories Implemented
Based on the Gingr system images provided:
- **Time-based**: Two Hour Dog, One Hour Dog, Three Hour Dog, Four Hour Dog
- **Behavioral**: Fighter, Small Dog Play Group, Large Dog Playgroup, Humper Status
- **Training/Services**: First Time Grooming, Training Client, Board and Train, Yellow Training
- **Special Care**: Needs to be Muzzled, Needs Meds, Needs to be Cage Dry, Medical conditions
- **Status/Alerts**: Yellow Flagged, Red Flagged, Late to Appointments, No Call No Show
- **Special Services**: Discount, Gets a Kong, Gets a Treat, Rewards Member
- **Accommodation**: No Bed/Blanket, Grooming Waitlist, Mobile Waitlist

### 6.3 Technical Implementation
- **Smart Pet Matching**: Extracts pet names from appointment titles and matches to associated pets
- **Caching System**: Reduces API calls by caching pet data and associations
- **Multiple Display Variants**: Chip, icon, and minimal display options
- **Responsive Design**: Adapts to different screen sizes and contexts

### 6.4 Configuration Required
To complete the implementation, the following schema additions are needed in GoHighLevel:
1. Add boolean/text fields to the `custom_objects.pets` schema for each icon type
2. Update the field mapping in `pet-icons.service.ts` with actual field names
3. Configure the pet association system if not already set up

---

> _This file is the single source of truth for project status. Keep it synchronized to ensure seamless hand-offs between AI agents and human contributors._