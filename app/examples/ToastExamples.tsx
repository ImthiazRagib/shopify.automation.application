/**
 * Example component demonstrating toast notifications
 * This file is for reference only - you can delete it or use it as a template
 */

import { useState } from "react";
import { Button, Page, Layout, Card, ButtonGroup } from "@shopify/polaris";
import {
  showSuccess,
  showError,
  showLoading,
  showInfo,
  showWarning,
  dismissToast,
  showPromise,
  dismissAllToasts,
} from "app/utils/toast";
import { getProducts, updateProductNote } from "app/services/products.api";

export default function ToastExamples() {
  const [loadingToastId, setLoadingToastId] = useState<string | null>(null);

  // Example 1: Basic toasts
  const handleBasicToasts = () => {
    showSuccess("This is a success message!");
  };

  const handleErrorToast = () => {
    showError("This is an error message!");
  };

  const handleInfoToast = () => {
    showInfo("This is an info message!");
  };

  const handleWarningToast = () => {
    showWarning("This is a warning message!");
  };

  // Example 2: Loading toast with manual dismiss
  const handleLoadingToast = () => {
    const toastId = showLoading("Processing your request...");
    setLoadingToastId(toastId);

    // Simulate long operation
    setTimeout(() => {
      dismissToast(toastId);
      showSuccess("Processing complete!");
      setLoadingToastId(null);
    }, 3000);
  };

  // Example 3: Promise toast (automatic loading/success/error)
  const handlePromiseToast = async () => {
    const promise = new Promise((resolve) => {
      setTimeout(() => resolve({ count: 42 }), 2000);
    });

    showPromise(promise, {
      loading: "Fetching data...",
      success: (data: any) => `Loaded ${data.count} items!`,
      error: "Failed to fetch data",
    });
  };

  // Example 4: Real API call with automatic error handling
  const handleApiCall = async () => {
    try {
      // This will show automatic error toast if it fails
      // No need to manually handle errors!
      const result = await getProducts({ page: 1, limit: 10 });
      showSuccess(`Loaded ${result.data.length} products!`);
    } catch (error) {
      // Error toast is already shown automatically by apiClient
      // Only add custom handling if needed
      console.error("Error:", error);
    }
  };

  // Example 5: Update operation with toast
  const handleUpdate = async () => {
    const promise = updateProductNote("test-product-id", "Updated note");

    showPromise(promise, {
      loading: "Updating product...",
      success: "Product updated!",
      error: "Failed to update product",
    });

    try {
      await promise;
      // Handle success (e.g., refresh data, navigate, etc.)
    } catch (error) {
      // Error already shown by promise toast and apiClient
    }
  };

  // Example 6: Dismiss all toasts
  const handleDismissAll = () => {
    dismissAllToasts();
    showInfo("All toasts dismissed!");
  };

  return (
    <Page title="Toast Notification Examples">
      <Layout>
        <Layout.Section>
          <Card>
            <div style={{ padding: "16px" }}>
              <h2 style={{ marginBottom: "16px" }}>Basic Toast Types</h2>
              <ButtonGroup>
                <Button onClick={handleBasicToasts}>Success Toast</Button>
                <Button onClick={handleErrorToast} tone="critical">
                  Error Toast
                </Button>
                <Button onClick={handleInfoToast}>Info Toast</Button>
                <Button onClick={handleWarningToast}>Warning Toast</Button>
              </ButtonGroup>
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <div style={{ padding: "16px" }}>
              <h2 style={{ marginBottom: "16px" }}>Loading & Promise Toasts</h2>
              <ButtonGroup>
                <Button onClick={handleLoadingToast}>
                  Loading Toast (3s)
                </Button>
                <Button onClick={handlePromiseToast}>Promise Toast</Button>
                {loadingToastId && (
                  <Button
                    onClick={() => {
                      dismissToast(loadingToastId);
                      setLoadingToastId(null);
                    }}
                  >
                    Dismiss Loading
                  </Button>
                )}
              </ButtonGroup>
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <div style={{ padding: "16px" }}>
              <h2 style={{ marginBottom: "16px" }}>API Calls with Toasts</h2>
              <ButtonGroup>
                <Button onClick={handleApiCall} variant="primary">
                  Fetch Products (GET)
                </Button>
                <Button onClick={handleUpdate} variant="primary">
                  Update Product (PUT)
                </Button>
              </ButtonGroup>
              <p style={{ marginTop: "12px", fontSize: "14px", color: "#666" }}>
                Note: API errors are handled automatically! Check the console
                for network activity.
              </p>
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <div style={{ padding: "16px" }}>
              <h2 style={{ marginBottom: "16px" }}>Toast Management</h2>
              <Button onClick={handleDismissAll} tone="critical">
                Dismiss All Toasts
              </Button>
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <div style={{ padding: "16px" }}>
              <h2 style={{ marginBottom: "16px" }}>📚 Documentation</h2>
              <p style={{ marginBottom: "12px" }}>
                For complete documentation and more examples, see:
              </p>
              <ul style={{ marginLeft: "20px" }}>
                <li>
                  <code>TOAST_GUIDE.md</code> - Complete usage guide
                </li>
                <li>
                  <code>app/utils/toast.ts</code> - Toast utility functions
                </li>
                <li>
                  <code>app/utils/apiClient.ts</code> - API error handling
                </li>
              </ul>
            </div>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
