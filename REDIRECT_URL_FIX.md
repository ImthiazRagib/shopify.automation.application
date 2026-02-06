# Redirect URL Fix - Clean Shopify Admin URLs

## Problem

When using `window.location.href` in an embedded Shopify app, you get long, irrelevant URLs like:

```
https://cdn.shopify.com/shopifycloud/web/assets/v1/vite/client/some-long-hash.js?shop=...&embedded=1&...
```

Or Cloudflare proxy URLs instead of the clean Shopify admin URL:

```
https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app
```

## Solution

Created a helper function `getShopifyRedirectUrl()` that constructs clean Shopify admin URLs from the shop domain.

### Implementation

**File:** `app/utils/getShopifyRedirectUrl.ts`

```typescript
getShopifyRedirectUrl(shopDomain: string, appPath: string = "app"): string
```

**How it works:**

1. Takes the shop's myshopify domain (e.g., `"quickdropx-2.myshopify.com"`)
2. Extracts the shop name (e.g., `"quickdropx-2"`)
3. Gets app handle from environment or default (`"quickdropx-frontend"`)
4. Constructs clean URL:
   ```
   https://admin.shopify.com/store/{shop-name}/apps/{app-handle}/{path}
   ```

### Usage in Dashboard

**File:** `app/routes/app._index.tsx`

```typescript
const handleLoginClick = () => {
  // Get clean Shopify admin URL (not Cloudflare or proxy URL)
  const shopifyRedirectUrl = getShopifyRedirectUrl(shop.myshopifyDomain, "app");

  // Result: "https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app"

  const loginUrl = `${platformUrl}/login?shopify_redirect=${encodeURIComponent(shopifyRedirectUrl)}`;
  window.open(loginUrl, "_blank");
};
```

## Environment Variables

Add to your `.env` file:

```env
# Your app's handle from Shopify Partners dashboard
SHOPIFY_APP_HANDLE=quickdropx-frontend

# QuickDropX platform URL
PLATFORM_URL=https://platform.quickdropx.com

# For development, use localhost
# PLATFORM_URL=http://localhost:3000
```

### Finding Your App Handle

1. Go to your Shopify Partners dashboard
2. Open your app
3. Look at the URL or app settings
4. The handle is the URL-friendly name (e.g., `quickdropx-frontend`)

## How the Flow Works

### 1. User Clicks "Login with QuickDropX"

```
┌─────────────────────────────────────────────┐
│ Shopify App Dashboard                       │
│ URL: [long cloudflare/proxy URL]           │
│                                             │
│ [Login with QuickDropX] ← User clicks      │
└─────────────────────────────────────────────┘
                    ↓
        Constructs clean URL:
  "https://admin.shopify.com/store/
   quickdropx-2/apps/quickdropx-frontend/app"
```

### 2. Redirects to QuickDropX Login

```
┌─────────────────────────────────────────────┐
│ Opens new tab:                              │
│                                             │
│ http://localhost:3000/login (dev)          │
│ OR                                          │
│ https://platform.quickdropx.com/login      │
│                                             │
│ Query params:                               │
│ ?shopify_redirect=https%3A%2F%2Fadmin...   │
└─────────────────────────────────────────────┘
```

### 3. After Login, Redirect Back

Your platform should redirect to:

```
https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app?access_token=xyz123
```

### 4. App Detects Token

```typescript
useEffect(() => {
  const accessTokenFromQuery = searchParams.get("access_token");

  if (accessTokenFromQuery) {
    // Store in cookies
    setAccessTokenCookie(accessTokenFromQuery);

    // Remove from URL (security)
    searchParams.delete("access_token");
    setSearchParams(searchParams, { replace: true });

    // Show dashboard
    setHasToken(true);
  }
}, [searchParams]);
```

## Testing

### Test 1: Check Generated URL

```javascript
// In browser console (when logged into Shopify app)
const shop = { myshopifyDomain: "quickdropx-2.myshopify.com" };
const getShopifyRedirectUrl = (domain, path) => {
  const shopName = domain.replace(".myshopify.com", "");
  const appHandle = "quickdropx-frontend";
  return `https://admin.shopify.com/store/${shopName}/apps/${appHandle}/${path}`;
};
// Expected: "https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app"
```

### Test 2: Full Authentication Flow

1. **Clear any existing token:**

   ```javascript
   document.cookie =
     "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
   location.reload();
   ```

2. **Click "Login with QuickDropX"**
   - Check browser console for logs:
     ```
     Shopify redirect URL: https://admin.shopify.com/store/...
     Redirecting to login: http://localhost:3000/login?shopify_redirect=...
     ```

3. **Verify the URL is clean**
   - Should NOT contain Cloudflare URLs
   - Should NOT contain long proxy URLs
   - Should be clean Shopify admin URL

4. **After login, verify redirect**
   - Your platform redirects to the clean URL with token
   - Token is stored in cookies
   - URL is cleaned (token removed)
   - Dashboard appears

### Test 3: Manual Token Set (Quick Test)

```javascript
// Navigate to clean URL with token
window.location.href =
  "https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app?access_token=test_token_123";
```

Should:

1. Store token in cookies
2. Remove token from URL
3. Show dashboard

## Backend Integration

### What Your Platform Needs to Do

1. **Receive the redirect URL:**

   ```
   GET /login?shopify_redirect=https%3A%2F%2Fadmin.shopify.com%2Fstore%2F...
   ```

2. **After successful login:**

   ```typescript
   // Decode the redirect URL
   const shopifyRedirect = decodeURIComponent(req.query.shopify_redirect);

   // Generate access token
   const accessToken = generateJWT(user);

   // Redirect back with token
   res.redirect(`${shopifyRedirect}?access_token=${accessToken}`);
   ```

### Example Backend Code (Node.js)

```javascript
app.get("/login", (req, res) => {
  const { shopify_redirect } = req.query;

  // Store redirect URL in session
  req.session.shopifyRedirect = shopify_redirect;

  // Show login form
  res.render("login");
});

app.post("/login", async (req, res) => {
  // Authenticate user
  const user = await authenticateUser(req.body);

  if (user) {
    // Generate token
    const token = generateJWT(user);

    // Get redirect URL from session
    const redirectUrl = req.session.shopifyRedirect;

    // Redirect back with token
    res.redirect(`${redirectUrl}?access_token=${token}`);
  }
});
```

## Troubleshooting

### Issue: Still Getting Long URLs

**Check:**

1. Make sure you're calling `getShopifyRedirectUrl()` and NOT using `window.location.href`
2. Verify `shop.myshopifyDomain` is available in your component
3. Check the console logs for the generated URL

### Issue: Redirect Not Working

**Check:**

1. Verify `SHOPIFY_APP_HANDLE` matches your actual app handle
2. Check if shop name extraction is correct
3. Ensure the constructed URL is valid Shopify admin URL format

### Issue: Token Not Being Stored

**Check:**

1. Verify the token is in the query param `?access_token=...`
2. Check cookie settings (secure, sameSite)
3. Look for browser console errors
4. Verify cookies are enabled

### Issue: Environment Variables Not Working

**Check:**

1. `.env` file is in project root
2. Variables are loaded: `console.log(process.env.SHOPIFY_APP_HANDLE)`
3. Restart dev server after changing `.env`
4. In production, set environment variables in hosting platform

## Key Files

- `app/utils/getShopifyRedirectUrl.ts` - Helper function
- `app/routes/app._index.tsx` - Dashboard with redirect logic
- `app/utils/storage.ts` - Cookie management (updated with sameSite: none)
- `.env` - Environment variables

## Benefits

✅ **Clean URLs** - No more Cloudflare or proxy URLs
✅ **Consistent** - Always generates the same format
✅ **Secure** - Token removed from URL after storing
✅ **Environment-Aware** - Different URLs for dev/prod
✅ **Maintainable** - Single source of truth for URL construction
✅ **Debuggable** - Console logs show exact URLs being used

## Production Deployment

1. **Set environment variables:**

   ```env
   SHOPIFY_APP_HANDLE=quickdropx-frontend
   PLATFORM_URL=https://platform.quickdropx.com
   NODE_ENV=prod
   ```

2. **Verify redirect URL format:**
   - Should be: `https://admin.shopify.com/store/{shop}/apps/{handle}/app`
   - NOT: Cloudflare URLs, proxy URLs, or localhost

3. **Test the flow:**
   - Click login button
   - Check console for redirect URL
   - Verify login works
   - Confirm token is stored and URL is cleaned

4. **Monitor:**
   - Check server logs for redirect URLs
   - Verify users can successfully authenticate
   - Monitor cookie storage success rate
