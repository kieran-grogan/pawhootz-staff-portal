# Login Troubleshooting Guide

## Issue: Can't Get Past Login Screen

### Quick Fix: Enable Dev Bypass

The login screen has a **"Dev sign in (bypass OAuth)"** button that should appear automatically in development mode. If it's not showing, you need to enable it.

#### Option 1: Create `.env.local` file (Recommended)

Create a file named `.env.local` in the project root:

```env
VITE_DEV_BYPASS_OAUTH=true
```

Then restart your dev server (`npm run dev`).

#### Option 2: Use OAuth (Production Method)

If you have GoHighLevel OAuth credentials configured, click the main "Sign in" button to use the OAuth flow.

### Styling Changes

The login screen styling was recently updated with a more modern Material-UI design. This is **intentional** and includes:
- Gradient backgrounds
- Animated elements
- Updated typography
- Enhanced visual hierarchy

If the styling looks broken:
1. Clear your browser cache
2. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
3. Check browser console for CSS errors

### Common Issues

#### 1. Dev Bypass Button Not Showing
- **Cause**: Environment variable not set
- **Fix**: Create `.env.local` with `VITE_DEV_BYPASS_OAUTH=true`

#### 2. Login Button Does Nothing
- **Cause**: OAuth credentials not configured
- **Fix**: Use dev bypass OR configure OAuth credentials in `.env.local`:
  ```env
  VITE_GHL_CLIENT_ID=your_client_id
  VITE_GHL_CLIENT_SECRET=your_client_secret
  VITE_APP_REDIRECT_URI=http://localhost:3001/callback
  ```

#### 3. Redirect Loop
- **Cause**: Authentication state issue
- **Fix**: 
  1. Clear localStorage: Open browser console and run:
     ```javascript
     localStorage.clear();
     location.reload();
     ```
  2. Check that `StaffAuthProvider` is wrapping the app in `src/main.tsx`

#### 4. Console Errors
- Check browser console (F12) for specific error messages
- Common errors:
  - `Location ID not found` → Dev bypass not working, check `.env.local`
  - `OAuth error` → Check OAuth credentials
  - `Network error` → Check internet connection and API endpoints

### Testing Dev Bypass

1. Create `.env.local` in project root:
   ```env
   VITE_DEV_BYPASS_OAUTH=true
   ```

2. Restart dev server:
   ```bash
   npm run dev
   ```

3. You should see **"Dev sign in (bypass OAuth)"** button on login screen

4. Click it to bypass OAuth and go directly to the app

### Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_DEV_BYPASS_OAUTH` | Enable dev bypass (set to `true`) | For dev bypass |
| `VITE_GHL_CLIENT_ID` | GoHighLevel OAuth client ID | For OAuth |
| `VITE_GHL_CLIENT_SECRET` | GoHighLevel OAuth client secret | For OAuth |
| `VITE_APP_REDIRECT_URI` | OAuth redirect URI | For OAuth |
| `VITE_DEV_GHL_ACCESS_TOKEN` | Dev access token (optional) | Optional |
| `VITE_DEV_GHL_LOCATION_ID` | Dev location ID (optional) | Optional |

### Still Having Issues?

1. Check browser console for errors
2. Verify `.env.local` file exists and is in project root
3. Restart dev server after creating/modifying `.env.local`
4. Clear browser cache and localStorage
5. Try incognito/private browsing mode

