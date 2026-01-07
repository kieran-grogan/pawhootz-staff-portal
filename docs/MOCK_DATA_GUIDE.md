# Mock Data Guide

## Overview

This project includes a temporary mock data system for UI development and demonstration purposes. The mock data allows you to see how the interface looks and behaves with sample data before real API integration is complete.

## ⚠️ Important Notes

- **This is TEMPORARY** - All mock data will be removed when real API data is available
- Mock data is **disabled by default** - You must explicitly enable it
- Mock data is clearly marked in the code with `⚠️ TEMPORARY` comments
- Console warnings will appear when mock data is being used

## How to Enable Mock Data

1. Open `src/config/featureFlags.ts`
2. Set `enableMockData: true`:

```typescript
const featureFlags: FeatureFlags = {
  enableTimelineView: false,
  enableMockData: true, // ← Change this to true
};
```

3. Reload the application

## What Mock Data is Available

The mock data includes:

- **Appointments/Events**: 5 sample appointments (grooming, boarding, daycare, training)
- **Pets**: 5 sample pets with various characteristics and safety flags
- **Stays**: 2 active stays (boarding and daycare)
- **Contacts**: 5 sample contacts linked to appointments

## Files Involved

### Mock Data Files
- `src/utils/mockData.ts` - Contains all mock data definitions
  - **DELETE THIS FILE** when removing mock data

### Service Files (Modified)
- `services/staff-api.service.ts` - Functions check feature flag before API calls
  - `getAllLocationEvents()` - Returns mock appointments when enabled
  - `getActiveStays()` - Returns mock stays when enabled
  - `getContact()` - Returns mock contacts when enabled
  - `getPetRecord()` - Returns mock pets when enabled

### Configuration Files
- `src/config/featureFlags.ts` - Contains the `enableMockData` flag
  - **REMOVE** `enableMockData` from interface and config when cleaning up

## How to Remove Mock Data

When you're ready to remove mock data:

1. **Delete the mock data file**:
   ```bash
   rm src/utils/mockData.ts
   ```

2. **Remove feature flag** from `src/config/featureFlags.ts`:
   - Remove `enableMockData: boolean;` from `FeatureFlags` interface
   - Remove `enableMockData: false,` from `featureFlags` object

3. **Remove mock data checks** from `services/staff-api.service.ts`:
   - Search for `⚠️ TEMPORARY: Mock data`
   - Remove all `if (isFeatureEnabled('enableMockData'))` blocks
   - Remove the import: `import { mockAppointments, ... } from '@/utils/mockData';`

4. **Remove mock data check** from `src/pages/FrontDesk.tsx`:
   - Remove the `else if (isFeatureEnabled('enableMockData'))` block in the pets loading section

5. **Delete this guide**: `docs/MOCK_DATA_GUIDE.md`

## Testing with Mock Data

When mock data is enabled, you'll see:
- Console warnings: `⚠️ Using MOCK DATA for [function] - This is temporary for UI development`
- Sample appointments in the Front Desk queue
- Sample pets with various safety flags
- Sample active stays in the Active Stays page

## Mock Data Structure

### Appointments
- Include contact information, calendar details, and status
- Timestamps are relative to today (so they always appear in "today's" view)

### Pets
- Include breed, size, grooming details, safety flags
- Some pets have bite history, aggression flags, or private play requirements
- Vaccine status varies (Approved, Pending Review)

### Stays
- Include boarding and daycare examples
- Show check-in/check-out times
- Include room tier assignments and notes

## Best Practices

1. **Only enable for development** - Never enable mock data in production
2. **Document any changes** - If you add more mock data, document it here
3. **Keep it realistic** - Mock data should represent real-world scenarios
4. **Test edge cases** - Include examples with missing data, various statuses, etc.

