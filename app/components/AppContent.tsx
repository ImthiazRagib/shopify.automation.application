/* eslint-disable @typescript-eslint/no-explicit-any */
import { useStore } from 'app/context/StoreContext';
import { getStores } from 'app/services/store.api';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast'
import { Outlet } from 'react-router'

const AppContent = ({ storeShop }: any) => {
    const { setStoreId } = useStore();
    useEffect(() => {
        const fetchStores = async () => {
            const { data } = await getStores()
            console.log(data, storeShop);

            const activeStore = data?.find((item: any) => {
                if (item.platformType === "SHOPIFY") {
                    return item.platformData.shopId === storeShop?.shopId;
                }
                return false;
            });
            setStoreId(activeStore?._id);
        }
        fetchStores()
    }, [])
    return (
        <>
            <Toaster
                position="top-center"
                reverseOrder={false}
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: "#363636",
                        color: "#fff",
                        fontSize: "14px",
                        borderRadius: "8px",
                        padding: "12px 16px",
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
            <s-app-nav>
                <s-link href="/app">Dashboard</s-link>
                <s-link href="/app/marketplace">Marketplace</s-link>
                <s-link href="/app/products">Products</s-link>
                <s-link href="/app/drafts">Drafts</s-link>
            </s-app-nav>
            <Outlet context={{ shop: storeShop }} />
        </>
    )
}

export default AppContent