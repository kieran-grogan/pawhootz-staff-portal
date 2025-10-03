# UI Standards

## Design tokens
Defined in `src/theme.ts` and applied globally through MUI’s `ThemeProvider`.

| Token | Value |
| --- | --- |
| `palette.primary.main` | `#003087` |
| `palette.primary.light` | `#004ca3` |
| `palette.primary.dark` | `#002766` |
| `palette.primary.contrastText` | `#ffffff` |
| `spacing` | base unit `4px` |
| `shape.borderRadius` | `10px` |
| `typography.h6` | weight `600`, letter spacing `0.02em` |

### Component defaults
- **Button**: bold (`fontWeight: 700`), medium size, no uppercase transform.
- **Card**: low elevation (`elevation: 2`), rounded corners.
- **Chip**: small size, medium weight, compact padding.
- **Alert**: dense layout with tightened padding.
- **Focus ring**: use `alpha(theme.palette.primary.main, 0.3)` around interactive elements on focus.

## Layout guidelines
- Mobile-first flex layouts; promote vertical stacking and touch-friendly spacing (use multiples of the 4px grid).
- Use `Container`/`Stack` from MUI for consistent spacing rather than custom CSS.
- Avoid hard-coded hex values—pull from the theme palette.

## Front Desk day view
Columns (rendered as stacked cards on mobile, table on desktop):
1. **Time** — event start time formatted as `h:mm a`.
2. **Client** — contact name with phone/email in subtitle.
3. **Pet(s)** — `PetChip` badges (falls back to “No pets linked”).
4. **Service** — event title or calendar label.
5. **Status** — `StatusBadge` with states Scheduled → Arrived → In Service → Completed.
6. **Actions** — quick buttons: *Check-In*, *In Service*, *Completed*, *Add Note*, *Follow-Up Task*.

## Empty/error/loading states
- **Loading**: use `Skeleton` components and subtle shimmer in rows/pet chips.
- **Empty**: display an illustrated card with “You’re all caught up” messaging and a button to refresh.
- **Error**: MUI `Alert` with retry action.
- **Status updates**: optimistic UI update, `Snackbar` confirmation, and a 5s undo option that deletes the most recent status note.

## Toast messaging
- Use `Snackbar` anchored bottom-right on desktop / full-width bottom on mobile.
- Message format: `Status changed to Arrived for <Client>` with optional Undo button.
- Auto-hide after 5 seconds unless undo is clicked.

## Accessibility
- Ensure all interactive cards and buttons are accessible via keyboard (`tabIndex`, `aria-label`).
- Respect reduced motion where possible (`prefers-reduced-motion`).
- Maintain sufficient contrast (>4.5:1) by using palette tokens.
