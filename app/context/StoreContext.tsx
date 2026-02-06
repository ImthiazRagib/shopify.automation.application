import {
    createContext,
    useContext,
    useState,
    ReactNode,
} from "react";

type StoreContextType = {
    storeId: string | null;
    setStoreId: (id: string | null) => void;
};

const StoreContext = createContext<StoreContextType | undefined>(
    undefined
);

export const StoreProvider = ({
    children,
}: {
    children: ReactNode;
}) => {
    const [storeId, setStoreId] = useState<string | null>(null);

    return (
        <StoreContext.Provider value={{ storeId, setStoreId }}>
            {children}
        </StoreContext.Provider>
    );
};

export const useStore = () => {
    const context = useContext(StoreContext);

    if (!context) {
        throw new Error("useStore must be used within StoreProvider");
    }

    return context;
};
