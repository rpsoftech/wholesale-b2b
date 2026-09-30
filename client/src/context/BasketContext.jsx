import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { basketApi } from "../api/basket";
import { useRetailerAuth } from "./RetailerAuthContext";

const BasketContext = createContext(null);

const EMPTY_BASKET = {
  id: null,
  items: [],
  itemCount: 0,
  totalQuantity: 0,
  status: "ACTIVE",
};

/**
 * Retailer-only basket state. Loads the active basket once the retailer
 * session is known and APPROVED — everyone else gets an empty stub so calls
 * to add/remove never throw. Optimistic UI is intentional: the API is fast
 * but every mutation rolls back on failure with a toast.
 */
export function BasketProvider({ children }) {
  const { retailer, loading: authLoading } = useRetailerAuth();
  const navigate = useNavigate();
  const [basket, setBasket] = useState(EMPTY_BASKET);
  const [loading, setLoading] = useState(false);

  const canUseBasket = Boolean(retailer && retailer.status === "APPROVED");

  const refresh = useCallback(async () => {
    if (!canUseBasket) {
      setBasket(EMPTY_BASKET);
      return EMPTY_BASKET;
    }
    setLoading(true);
    try {
      const data = await basketApi.get();
      setBasket(data);
      return data;
    } catch (err) {
      // Don't toast on initial load — basket is not critical to the page
      console.error("[basket] load failed:", err?.message);
      setBasket(EMPTY_BASKET);
      return EMPTY_BASKET;
    } finally {
      setLoading(false);
    }
  }, [canUseBasket]);

  // Load once auth resolves; clear when retailer logs out.
  useEffect(() => {
    if (authLoading) return;
    refresh();
  }, [authLoading, refresh, retailer?.id, retailer?.status]);

  const addItem = useCallback(
    // remark left undefined → the server keeps any remark already on that item.
    async ({ variantId, quantity = 1, remark }) => {
      if (!retailer) {
        toast.error("Please sign in to add items");
        throw new Error("not_authenticated");
      }
      if (retailer.status !== "APPROVED") {
        toast.error("Your account needs KYC approval to raise enquiries");
        throw new Error("not_approved");
      }
      try {
        const item = await basketApi.addItem({ variantId, quantity, remark });
        // Re-fetch to keep the count + totals exact (cheaper than reconciling
        // optimistically because the server applies upsert-increment logic).
        await refresh();
        toast.success("Added to enquiry basket", {
          action: { label: "View basket", onClick: () => navigate("/portal/basket") },
        });
        return item;
      } catch (err) {
        toast.error(err?.message || "Could not add to basket");
        throw err;
      }
    },
    [retailer, refresh, navigate]
  );

  const updateItem = useCallback(
    async (id, patch) => {
      const prev = basket;
      // Optimistic
      setBasket((b) => ({
        ...b,
        items: b.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        totalQuantity: b.items.reduce(
          (s, i) => s + (i.id === id ? patch.quantity ?? i.quantity : i.quantity),
          0
        ),
      }));
      try {
        await basketApi.updateItem(id, patch);
        await refresh();
      } catch (err) {
        setBasket(prev);
        toast.error(err?.message || "Could not update item");
        throw err;
      }
    },
    [basket, refresh]
  );

  const removeItem = useCallback(
    async (id) => {
      const prev = basket;
      setBasket((b) => {
        const items = b.items.filter((i) => i.id !== id);
        return {
          ...b,
          items,
          itemCount: items.length,
          totalQuantity: items.reduce((s, i) => s + i.quantity, 0),
        };
      });
      try {
        await basketApi.removeItem(id);
      } catch (err) {
        setBasket(prev);
        toast.error(err?.message || "Could not remove item");
        throw err;
      }
    },
    [basket]
  );

  const clear = useCallback(async () => {
    const prev = basket;
    setBasket(EMPTY_BASKET);
    try {
      await basketApi.clear();
    } catch (err) {
      setBasket(prev);
      toast.error(err?.message || "Could not clear basket");
      throw err;
    }
  }, [basket]);

  const value = useMemo(
    () => ({
      basket,
      items: basket.items,
      count: basket.itemCount,
      totalQuantity: basket.totalQuantity,
      loading,
      canUseBasket,
      refresh,
      addItem,
      updateItem,
      removeItem,
      clear,
    }),
    [basket, loading, canUseBasket, refresh, addItem, updateItem, removeItem, clear]
  );

  return (
    <BasketContext.Provider value={value}>{children}</BasketContext.Provider>
  );
}

export function useBasket() {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside <BasketProvider>");
  return ctx;
}
