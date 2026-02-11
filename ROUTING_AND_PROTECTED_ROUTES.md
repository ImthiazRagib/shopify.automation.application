# Routing and Protected Routes Guide

## Overview

This application uses a dual-authentication system:

1. **Shopify OAuth** - Required for embedded app access
2. **QuickDropX Token** - Required for accessing protected content and API

## Architecture

### Route Structure

```
app/
├── routes/
│   ├── app.tsx                # Parent layout (Shopify auth)
│   ├── app._index.tsx         # Dashboard (QuickDropX auth optional)
│   ├── app.products.tsx       # Products (Protected)
│   ├── app.drafts.tsx         # Drafts (Protected)
│   └── app.marketplace.tsx    # Marketplace (Protected)
```

### Authentication Flow

```
User Visits Route
    ↓
Shopify Authenticates (Loader)
    ↓
Component Renders
    ↓
ProtectedRoute Checks QuickDropX Token
    ↓
   ┌─────────┴──────────┐
   │                    │
Token Exists      No Token
   │                    │
   ▼                    ▼
Render Content    Show Login Modal
```

## ProtectedRoute Component

### Location

`app/components/auth/ProtectedRoute.tsx`

### Props

```typescript
interface ProtectedRouteProps {
  children: ReactNode;
  shop: {
    myshopifyDomain: string;
    [key: string]: any;
  };
}
```

### Features

✅ **Token Detection** - Checks cookies for `access_token`
✅ **Query Param Handling** - Extracts token from URL
✅ **URL Cleanup** - Removes token from URL for security
✅ **Login Modal** - Shows modal instead of redirecting
✅ **Blurred Content** - Shows blurred content behind modal
✅ **Auto Refresh** - Re-checks token on window focus
✅ **Loading State** - Shows spinner while checking

### Usage

```typescript
import { ProtectedRoute } from "app/components/auth";

export default function MyPage() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <ProtectedRoute shop={shop}>
      <Page title="My Protected Content">
        {/* Your content here */}
      </Page>
    </ProtectedRoute>
  );
}
```

## Loader Pattern

### Standard Loader

Every protected route must:

1. Authenticate with Shopify
2. Return shop data

```typescript
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  return {
    shop: {
      myshopifyDomain: session.shop,
      id: session.id,
    },
  };
};
```

### Why Return Shop Data?

The `ProtectedRoute` component needs shop information to:

1. Generate clean Shopify admin redirect URLs
2. Pass correct shop domain to QuickDropX login
3. Maintain context when user returns from login

## Protected Routes Implementation

### Products Page (`app/routes/app.products.tsx`)

```typescript
import { ProtectedRoute } from "app/components/auth";
import { useLoaderData } from "react-router";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  return {
    shop: {
      myshopifyDomain: session.shop,
      id: session.id,
    },
  };
};

export default function Products() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <ProtectedRoute shop={shop}>
      <Page title="Products">
        {/* Products content */}
      </Page>
    </ProtectedRoute>
  );
}
```

**Features:**

- Full API integration with pagination
- Search with debouncing
- Loading and error states
- Data table with product information

### Drafts Page (`app/routes/app.drafts.tsx`)

```typescript
export default function DraftsPage() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <ProtectedRoute shop={shop}>
      <Page title="Drafts">
        {/* Drafts content */}
      </Page>
    </ProtectedRoute>
  );
}
```

**Features:**

- Draft product management
- Selection and pagination
- Mock data (will be API integrated)

### Marketplace Page (`app/routes/app.marketplace.tsx`)

```typescript
export default function MarketPlace() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <ProtectedRoute shop={shop}>
      <Page title="Marketplace">
        <div className="text-3xl">Coming Soon</div>
      </Page>
    </ProtectedRoute>
  );
}
```

## Authentication States

### 1. Initial Check (Loading)

```typescript
if (isChecking) {
  return (
    <Page fullWidth>
      <Spinner />
      Loading...
    </Page>
  );
}
```

### 2. No Token (Login Modal)

```typescript
if (!hasToken) {
  return (
    <>
      <LoginModal isOpen={true} onLoginClick={handleLoginClick} />
      <div style={{ filter: "blur(4px)", pointerEvents: "none" }}>
        {children}
      </div>
    </>
  );
}
```

### 3. Has Token (Render Content)

```typescript
return <>{children}</>;
```

## Token Handling

### From Cookies

```typescript
const checkToken = () => {
  const token = getAccessTokenFromCookie();
  setHasToken(!!token);
  setIsChecking(false);
};
```

### From Query Parameters

```typescript
useEffect(() => {
  const accessTokenFromQuery = searchParams.get("access_token");

  if (accessTokenFromQuery) {
    // Store in cookies
    setAccessTokenCookie(accessTokenFromQuery);
    setHasToken(true);

    // Remove from URL
    searchParams.delete("access_token");
    setSearchParams(searchParams, { replace: true });
  } else {
    checkToken();
  }
}, [searchParams, setSearchParams]);
```

### Window Focus Event

```typescript
useEffect(() => {
  const handleFocus = () => {
    checkToken();
  };

  window.addEventListener("focus", handleFocus);
  return () => window.removeEventListener("focus", handleFocus);
}, []);
```

## Login Flow

### 1. User Clicks "Login with QuickDropX"

```typescript
const handleLoginClick = () => {
  const shopifyRedirectUrl = getShopifyRedirectUrl(shop.myshopifyDomain, "app");

  const loginUrl = `${PLATFORM_URL}/login?shopify_redirect=${encodeURIComponent(shopifyRedirectUrl)}`;

  window.open(loginUrl, "_blank");
};
```

### 2. User Logs In at QuickDropX

- QuickDropX authenticates user
- Redirects back with `access_token` in URL

### 3. Token Captured and Stored

```typescript
// URL: https://shop.myshopify.com/admin/apps/myapp/app?access_token=xxx

useEffect(() => {
  const accessTokenFromQuery = searchParams.get("access_token");
  if (accessTokenFromQuery) {
    setAccessTokenCookie(accessTokenFromQuery);
    // Clean URL
    searchParams.delete("access_token");
    setSearchParams(searchParams, { replace: true });
  }
}, [searchParams]);
```

### 4. Modal Closes, Content Visible

The `hasToken` state updates, triggering re-render with content visible.

## URL Structure

### Clean Shopify URLs

Instead of using `window.location.href` (which may contain Cloudflare/proxy URLs), we construct clean Shopify admin URLs:

```typescript
// ❌ Bad: window.location.href
"https://cloudflare-proxy-xyz.workers.dev/...?shop=...";

// ✅ Good: Constructed URL
"https://admin.shopify.com/store/myshop/apps/myapp/app";
```

### Helper Function

```typescript
// app/utils/getShopifyRedirectUrl.ts
export function getShopifyRedirectUrl(
  shopDomain: string,
  appPath: string = "app",
): string {
  const shopName = shopDomain.replace(".myshopify.com", "");
  const appHandle = SHOPIFY_APP || "quickdropx";
  return `https://admin.shopify.com/store/${shopName}/apps/${appHandle}/${appPath}`;
}
```

## Error Handling

### Missing Shop Data

If a route doesn't return shop data:

```typescript
// ❌ Error: shop is undefined
export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return {}; // Missing shop!
};
```

**Solution:** Always return shop data:

```typescript
// ✅ Correct
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  return {
    shop: {
      myshopifyDomain: session.shop,
      id: session.id,
    },
  };
};
```

### API Authentication Errors

The `apiClient` handles 401 errors automatically:

```typescript
// app/utils/apiClient.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      cookie.remove("access_token", { path: "/" });
      const redirectUrl = `https://platform.quickdropx.com/login?redirect=${encodeURIComponent(window.location.href)}`;
      window.location.href = redirectUrl;
    }
    return Promise.reject(error);
  },
);
```

## Adding New Protected Routes

### Step 1: Create Route File

```typescript
// app/routes/app.mypage.tsx
import { ProtectedRoute } from "app/components/auth";
import { useLoaderData } from "react-router";
import { authenticate } from "app/shopify.server";
import type { LoaderFunctionArgs } from "react-router";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  return {
    shop: {
      myshopifyDomain: session.shop,
      id: session.id,
    },
  };
};

export default function MyPage() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <ProtectedRoute shop={shop}>
      <Page title="My Page">
        {/* Your content */}
      </Page>
    </ProtectedRoute>
  );
}
```

### Step 2: Add to Navigation

Update `app/routes/app.tsx` or your navigation component:

```typescript
<s-link href="/app/mypage">My Page</s-link>
```

### Step 3: Test

1. Navigate to `/app/mypage`
2. Should show login modal if no token
3. After login, should show content

## Testing

### Test Authentication Flow

```bash
# 1. Clear cookies
document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"

# 2. Navigate to protected route
window.location.href = "/app/products"

# Expected: Login modal appears

# 3. Click "Login with QuickDropX"
# Expected: New tab opens with QuickDropX login

# 4. After login
# Expected: Redirected back with token, modal closes
```

### Test Token Persistence

```bash
# 1. Login successfully
# 2. Refresh page
# Expected: No modal, content visible

# 3. Navigate to different protected route
# Expected: No modal, content visible
```

### Test Window Focus

```bash
# 1. Open protected route in Tab A (not logged in)
# 2. Login in Tab B
# 3. Switch back to Tab A
# Expected: Token detected, modal closes
```

## Security Considerations

### 1. Token in URL

✅ **Automatically removed from URL after capture**

```typescript
searchParams.delete("access_token");
setSearchParams(searchParams, { replace: true });
```

### 2. Cookie Settings

```typescript
cookie.set("access_token", token, {
  path: "/",
  expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  secure: true, // HTTPS only
  sameSite: "none", // Cross-domain
  httpOnly: false, // Accessible to JavaScript
});
```

### 3. Token Validation

- Server validates token on each API request
- 401 errors trigger automatic re-authentication
- Invalid tokens are cleared from cookies

## Best Practices

### ✅ Do

1. Always return shop data in loader
2. Pass shop prop to ProtectedRoute
3. Use useLoaderData to get shop data
4. Let ProtectedRoute handle auth
5. Use clean Shopify URLs for redirects

### ❌ Don't

1. Don't manually check tokens in components
2. Don't use window.location.href for redirects
3. Don't skip Shopify authentication in loader
4. Don't forget to wrap content with ProtectedRoute
5. Don't show your own loading/login UI

## Troubleshooting

### Issue: "shop is undefined"

**Cause:** Loader doesn't return shop data

**Solution:**

```typescript
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  return { shop: { myshopifyDomain: session.shop, id: session.id } };
};
```

### Issue: Login modal doesn't appear

**Cause:** ProtectedRoute not used or shop prop missing

**Solution:**

```typescript
<ProtectedRoute shop={shop}>
  {/* content */}
</ProtectedRoute>
```

### Issue: Token not persisting

**Cause:** Cookie settings incorrect

**Solution:** Check `sameSite: "none"` and `secure: true` in storage.ts

### Issue: Redirects to wrong URL

**Cause:** Using window.location.href instead of clean URL

**Solution:**

```typescript
const shopifyRedirectUrl = getShopifyRedirectUrl(shop.myshopifyDomain, "app");
```

## Related Documentation

- [PROTECTED_ROUTES.md](./PROTECTED_ROUTES.md) - Protected route system details
- [QUICKDROPX_AUTH.md](./QUICKDROPX_AUTH.md) - QuickDropX authentication
- [CLAUDE.md](./CLAUDE.md) - Project architecture
- [app/components/auth/ProtectedRoute.tsx](./app/components/auth/ProtectedRoute.tsx) - Component implementation
