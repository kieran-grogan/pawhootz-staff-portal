# Environment Setup Instructions

## Current Status

✅ `.env.local` file exists  
✅ `VITE_DEV_BYPASS_OAUTH=true` is set  
❌ `VITE_GHL_CLIENT_ID` is **missing** (causing OAuth error)  
❌ `VITE_GHL_CLIENT_SECRET` is **missing** (causing OAuth error)

## Required Environment Variables

Your `.env.local` file should contain the following variables:

```env
# OAuth Configuration (Required for production OAuth login)
VITE_GHL_CLIENT_ID=your_client_id_here
VITE_GHL_CLIENT_SECRET=your_client_secret_here
VITE_APP_REDIRECT_URI=http://localhost:3001/callback

# Dev Bypass (Optional - for local development without OAuth)
VITE_DEV_BYPASS_OAUTH=true
```

## How to Fix the Login Issues

### Option 1: Use OAuth (Production Method)

1. **Get your OAuth credentials from GoHighLevel:**
   - Go to your GoHighLevel Marketplace
   - Find your app "Pawhootz"
   - Copy the Client ID and Client Secret

2. **Update `.env.local`:**
   ```env
   VITE_GHL_CLIENT_ID=your_actual_client_id
   VITE_GHL_CLIENT_SECRET=your_actual_client_secret
   VITE_APP_REDIRECT_URI=http://localhost:3001/callback
   VITE_DEV_BYPASS_OAUTH=false
   ```

3. **Restart your dev server:**
   ```bash
   # Stop the current server (Ctrl+C)
   npm run dev
   ```

4. **Click "Sign in with GoHighLevel"** - This will now work and show:
   - Install Confirmation page
   - Permissions page
   - Account Selection page
   - Then redirects to "Choose your station" page

### Option 2: Use Dev Bypass (Development Method)

1. **Ensure `.env.local` has:**
   ```env
   VITE_DEV_BYPASS_OAUTH=true
   ```

2. **Restart your dev server:**
   ```bash
   # Stop the current server (Ctrl+C)
   npm run dev
   ```

3. **Hard refresh your browser** (Ctrl+Shift+R or Cmd+Shift+R)

4. **Look for the "Dev sign in (bypass OAuth)" button** - This should be the primary button when dev bypass is enabled

## Troubleshooting

### Dev Bypass Button Not Showing

If the dev bypass button doesn't appear after restarting:

1. **Verify the dev server is running in development mode:**
   - Check that you're running `npm run dev` (not `npm run build` or `npm start`)
   - The URL should be `http://localhost:3001`

2. **Check browser console:**
   - Open DevTools (F12)
   - Look for any errors
   - Check if `import.meta.env.DEV` is `true`

3. **Verify `.env.local` syntax:**
   - No quotes around values: `VITE_DEV_BYPASS_OAUTH=true` (not `"true"`)
   - No spaces: `VITE_DEV_BYPASS_OAUTH=true` (not `VITE_DEV_BYPASS_OAUTH = true`)

### OAuth Still Shows "appId must be a valid app id"

This means `VITE_GHL_CLIENT_ID` is empty or not being loaded:

1. **Verify `.env.local` has the correct variable name:**
   - Must start with `VITE_` prefix
   - Must be exactly: `VITE_GHL_CLIENT_ID` (case-sensitive)

2. **Restart the dev server** - Vite only loads env vars on startup

3. **Check for typos** in the `.env.local` file

## File Location

Your `.env.local` file should be in the project root:
```
StrategixPets-Staff-Portal-Template/
  ├── .env.local          ← Here
  ├── package.json
  ├── vite.config.ts
  └── ...
```

## Important Notes

- **Never commit `.env.local` to git** - It contains sensitive credentials
- **Restart required**: Vite only reads environment variables when the dev server starts
- **Browser cache**: Hard refresh (Ctrl+Shift+R) may be needed after env changes
- **Production**: Use your hosting platform's environment variable settings (Vercel, Netlify, etc.)

