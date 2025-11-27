# Toast Notification Guide

This guide explains how to use toast notifications throughout the application.

## 📦 What's Installed

We're using **react-hot-toast** - a lightweight, customizable toast notification library that works great with React and Shopify apps.

## 🎨 Setup

The toast provider is already configured in `app/routes/app.tsx` with custom styling to match the app's theme.

## 🚀 Usage

### Import the Toast Utilities

```typescript
import {
  showSuccess,
  showError,
  showLoading,
  showInfo,
  showWarning,
  handleApiError,
  handleApiSuccess,
  showPromise
} from "app/utils/toast";
```

### Basic Toast Types

#### Success Toast
```typescript
showSuccess("Operation completed successfully!");
```

#### Error Toast
```typescript
showError("Something went wrong!");
```

#### Loading Toast
```typescript
const toastId = showLoading("Processing...");
// Later, dismiss it
dismissToast(toastId);
```

#### Info Toast
```typescript
showInfo("Please note this important information");
```

#### Warning Toast
```typescript
showWarning("This action cannot be undone");
```

## 🔄 API Response Handling

### Automatic Error Handling

The API client (`app/utils/apiClient.ts`) automatically shows error toasts for all failed API requests. You don't need to manually handle errors in most cases.

```typescript
// ❌ Don't do this (redundant):
try {
  await getProducts();
} catch (error) {
  showError("Failed to fetch products"); // Already handled automatically!
}

// ✅ Do this instead:
try {
  await getProducts();
  // Handle success if needed
} catch (error) {
  // Error toast is shown automatically
  // Only add custom error handling if you need special logic
}
```

### Success Handling

For mutation operations (POST, PUT, DELETE), success toasts are already added in the service files:

```typescript
// Already implemented in app/services/products.api.ts
await updateProductNote(productId, note);
// Shows: "Product note updated successfully!"
```

### Custom API Response Handling

If you need custom handling:

```typescript
import { handleApiSuccess, handleApiError } from "app/utils/toast";

try {
  const response = await apiClient.post("/custom-endpoint", data);
  handleApiSuccess(response.data, "Custom success message");
} catch (error) {
  handleApiError(error, "Custom error message");
}
```

### Disable Automatic Toast for Specific Requests

If you want to handle the error yourself without showing an automatic toast:

```typescript
try {
  const response = await apiClient.get("/endpoint", {
    // @ts-ignore
    skipToast: true  // Disables automatic error toast
  });
} catch (error) {
  // Handle error manually
  showError("My custom error message");
}
```

## 🎯 Promise Toast (Automatic Loading/Success/Error)

For operations that take time, use `showPromise` to automatically show loading, success, and error states:

```typescript
import { showPromise } from "app/utils/toast";

const promise = apiClient.post("/process-data", data);

showPromise(promise, {
  loading: "Processing your data...",
  success: "Data processed successfully!",
  error: "Failed to process data"
});
```

Or with dynamic messages:

```typescript
showPromise(fetchData(), {
  loading: "Fetching data...",
  success: (data) => `Successfully loaded ${data.count} items`,
  error: (err) => `Error: ${err.message}`
});
```

## 📝 Examples by Use Case

### 1. Form Submission

```typescript
import { showPromise } from "app/utils/toast";

const handleSubmit = async (formData) => {
  const promise = updateProductDetails(productId, formData);

  showPromise(promise, {
    loading: "Saving product...",
    success: "Product saved successfully!",
    error: "Failed to save product"
  });

  try {
    await promise;
    // Navigate or do something after success
    navigate("/products");
  } catch (error) {
    // Error toast already shown by showPromise
  }
};
```

### 2. Delete Confirmation

```typescript
const handleDelete = async (id) => {
  try {
    await deleteProduct(id);
    showSuccess("Product deleted successfully!");
  } catch (error) {
    // Error toast shown automatically by apiClient
  }
};
```

### 3. Bulk Operations

```typescript
const handleBulkUpdate = async (items) => {
  const toastId = showLoading(`Updating ${items.length} items...`);

  try {
    const results = await Promise.all(
      items.map(item => updateProduct(item.id, item.data))
    );

    dismissToast(toastId);
    showSuccess(`Successfully updated ${results.length} items!`);
  } catch (error) {
    dismissToast(toastId);
    showError("Failed to update some items");
  }
};
```

### 4. File Upload Progress

```typescript
const handleUpload = async (file) => {
  const toastId = showLoading("Uploading file...");

  try {
    const result = await uploadFile(file);
    dismissToast(toastId);
    showSuccess("File uploaded successfully!");
    return result;
  } catch (error) {
    dismissToast(toastId);
    // Error toast shown automatically, but you can add custom handling
  }
};
```

### 5. In React Router Actions

```typescript
// app/routes/some-route.tsx
import { redirect } from "react-router";
import type { Route } from "./+types/route";
import { showSuccess } from "app/utils/toast";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  try {
    await updateProduct(formData.get("id"), formData);
    // Note: Toast might not show if redirecting immediately
    // Better to show toast in the component after redirect
    return redirect("/products?success=true");
  } catch (error) {
    // Error toast shown automatically
    return { error: "Failed to update product" };
  }
}
```

### 6. In Components with useEffect

```typescript
useEffect(() => {
  const loadData = async () => {
    try {
      const data = await getDashboard(params);
      setData(data);
      // No need for success toast for GET requests usually
    } catch (error) {
      // Error toast shown automatically
    }
  };

  loadData();
}, [params]);
```

## 🎨 Custom Styling

To customize toast appearance globally, edit the `toastOptions` in `app/routes/app.tsx`:

```typescript
<Toaster
  position="top-center"
  toastOptions={{
    duration: 4000,
    style: {
      background: "#363636",
      color: "#fff",
      // Add more custom styles
    },
    success: {
      duration: 3000,
      iconTheme: {
        primary: "#10b981",
        secondary: "#fff",
      },
    },
    error: {
      duration: 4000,
      iconTheme: {
        primary: "#ef4444",
        secondary: "#fff",
      },
    },
  }}
/>
```

## 🔧 Available Toast Functions

| Function | Purpose | Example |
|----------|---------|---------|
| `showSuccess(message)` | Show success notification | `showSuccess("Saved!")` |
| `showError(message)` | Show error notification | `showError("Failed to save")` |
| `showLoading(message)` | Show loading notification | `const id = showLoading("Loading...")` |
| `showInfo(message)` | Show info notification | `showInfo("Did you know...")` |
| `showWarning(message)` | Show warning notification | `showWarning("Be careful!")` |
| `dismissToast(id)` | Dismiss specific toast | `dismissToast(toastId)` |
| `dismissAllToasts()` | Dismiss all toasts | `dismissAllToasts()` |
| `handleApiError(error, defaultMsg?)` | Handle API errors with appropriate toast | `handleApiError(err)` |
| `handleApiSuccess(response, defaultMsg?)` | Handle API success with toast | `handleApiSuccess(res, "Done!")` |
| `showPromise(promise, messages)` | Show loading/success/error for promise | See examples above |
| `showCustom(message, options)` | Show fully custom toast | `showCustom("Hi", { icon: "👋" })` |

## ✅ Best Practices

1. **Don't show toasts for GET requests** - Users don't need confirmation that data was fetched
2. **Always show toasts for mutations** - Confirm POST, PUT, DELETE operations
3. **Use promise toasts for long operations** - Keeps users informed during processing
4. **Keep messages concise** - Aim for under 60 characters
5. **Be specific** - "Product updated" is better than "Success"
6. **Don't stack too many toasts** - Dismiss previous toasts when appropriate
7. **Automatic error handling is on** - No need to manually show error toasts for API calls

## 🐛 Troubleshooting

### Toast not showing?
1. Check that the `<Toaster />` component is rendered in `app/routes/app.tsx`
2. Verify you're importing from `app/utils/toast`
3. Check browser console for errors

### Toast showing twice?
- Make sure you're not calling `showError` manually when the API client already shows it automatically
- Use `skipToast: true` in API config if you want manual control

### Toast position wrong?
- Adjust the `position` prop on the `<Toaster />` component in `app/routes/app.tsx`

## 📚 Additional Resources

- [react-hot-toast Documentation](https://react-hot-toast.com/)
- Toast utility source: `app/utils/toast.ts`
- API client integration: `app/utils/apiClient.ts`
