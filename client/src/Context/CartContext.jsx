import React, { createContext, useContext, useState, useEffect } from "react";
import {
  addItemToCart,
  deleteCartItem,
  fetchCartByCustomer,
  getProductDetails,
  updateCartItem,
} from "../api/Public/publicApi";
import { toast } from "sonner";
import useAuth from "../Hooks/useAuth";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartData, setCartData] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [guestCart, setGuestCart] = useState(() => {
    // Initialize guest cart from localStorage
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("guestCart");
      return savedCart
        ? JSON.parse(savedCart)
        : { items: [], total: 0, count: 0 };
    }
    return { items: [], total: 0, count: 0 };
  });

  useEffect(() => {
  if (user) {
    fetchCart();
    // Clear guest cart when user logs in
    setGuestCart({ items: [], total: 0, count: 0 });
    if (typeof window !== "undefined") {
      localStorage.removeItem("guestCart");
    }
  } else {
    // If user logs out, maintain guest cart
    setCartData(null);
    setCartCount(guestCart.count);
  }
}, [user]);

  useEffect(() => {
    // Save guest cart to localStorage whenever it changes
    if (!user && typeof window !== "undefined") {
      localStorage.setItem("guestCart", JSON.stringify(guestCart));
    }
  }, [guestCart, user]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await fetchCartByCustomer();
      setCartData(response.data.data);
      setCartCount(response.data.data?.cartSummery?.cartItemsCount || 0);
    } catch (error) {
      console.log("Error fetching cart:", error);
      toast.error("Failed to load cart data");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productVariantId, productSizeId, quantity = 1) => {
    setAddLoading(true);
    try {
      if (user) {
        try {
          const data = {
            productVariantId,
            quantity: quantity.toString(),
            productSizeId,
          };
          const response = await addItemToCart(data);
          await fetchCart();
          toast.success("Item added to cart");
          return { success: true, data: response.data };
        } catch (error) {
          console.log("Error adding to cart:", error);
          const message =
            error.response?.data?.message || "Failed to add item to cart";
          toast.error(message);
          return { success: false, message };
        }
      } else {
        // Guest user logic
        try {
          const res = await getProductDetails(productVariantId);
          const product = res.data?.data;
          console.log("product", product);

          const existingItemIndex = guestCart.items.findIndex(
            (item) =>
              item.productVariantId === productVariantId &&
              item.productSizeId === productSizeId
          );

          let updatedItems;
          if (existingItemIndex >= 0) {
            updatedItems = [...guestCart.items];
            const newQuantity =
              updatedItems[existingItemIndex].quantity + quantity;
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: newQuantity,
              priceAtAddition: product.finalPrice * newQuantity,
            };
          } else {
            const newItem = {
              id: `guest-${Date.now()}`,
              productVariantId,
              productSizeId,
              quantity,
              priceAtAddition: product.finalPrice * quantity,
              productVariant: product,
            };
            updatedItems = [...guestCart.items, newItem];
          }

          const newCount = updatedItems.length;

          const newTotal = updatedItems.reduce(
            (sum, item) => sum + item.priceAtAddition,
            0
          );

          setGuestCart({
            items: updatedItems,
            count: newCount,
            total: newTotal,
          });
          setCartCount(newCount);

          toast.success("Item added to cart");
          return { success: true };
        } catch (error) {
          console.log("Error adding to guest cart:", error);
          toast.error("Failed to add item to cart");
          return { success: false, message: error.message };
        }
      }
    } catch (error) {
      console.log("Error adding to cart:", error);
      const message =
        error.response?.data?.message ||
        (user
          ? "Failed to add item to cart"
          : "Failed to add item to guest cart");
      toast.error(message);
      return { success: false, message };
    } finally {
      setAddLoading(false);
    }
  };

  const updateItemQuantity = async (cartItemId, action) => {
    if (user) {
      if (!cartData) return { success: false, message: "Cart not loaded" };

      try {
        // Optimistically update the local state first
        setCartData((prev) => {
          if (!prev?.cart?.cartItems) return prev;

          const updatedItems = prev.cart.cartItems.map((item) => {
            if (item.id === cartItemId) {
              const newQuantity =
                action === "increment"
                  ? item.quantity + 1
                  : Math.max(1, item.quantity - 1);

              return {
                ...item,
                quantity: newQuantity,
                priceAtAddition: newQuantity * item.productVariant.finalPrice,
              };
            }
            return item;
          });

          // Calculate new grand total
          const newGrandTotal = updatedItems.reduce(
            (total, item) => total + item.priceAtAddition,
            0
          );

          return {
            ...prev,
            cart: {
              ...prev.cart,
              cartItems: updatedItems,
            },
            cartSummery: {
              ...prev.cartSummery,
              grandTotal: newGrandTotal,
            },
          };
        });

        // Then make the API call
        const data = {
          quantity: 1,
          action,
        };

        const res = await updateCartItem(cartData.cart.id, cartItemId, data);

        fetchCart();

        return { success: true };
      } catch (error) {
        console.error("Error updating cart item:", error);
        const message =
          error.response?.data?.message || "Failed to update item quantity";
        toast.error(message);
        await fetchCart();
        return { success: false, message };
      }
    } else {
      // Guest user logic
      try {
        const updatedItems = guestCart.items.map((item) => {
          if (item.id === cartItemId) {
            const newQuantity =
              action === "increment"
                ? item.quantity + 1
                : Math.max(1, item.quantity - 1);

            return {
              ...item,
              quantity: newQuantity,
              priceAtAddition: item.productVariant.finalPrice * newQuantity,
            };
          }
          return item;
        });

        const newCount = updatedItems.length;

        const newTotal = updatedItems.reduce(
          (sum, item) => sum + item.priceAtAddition,
          0
        );

        setGuestCart({
          items: updatedItems,
          count: newCount,
          total: newTotal,
        });
        setCartCount(newCount);

        return { success: true };
      } catch (error) {
        console.error("Error updating guest cart item:", error);
        toast.error("Failed to update item quantity");
        return { success: false, message: error.message };
      }
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (user) {
      try {
        // Optimistically update the local state first
        setCartData((prev) => {
          if (!prev?.cart?.cartItems) return prev;

          const updatedItems = prev.cart.cartItems.filter(
            (item) => item.id !== cartItemId
          );

          // Calculate new grand total
          const newGrandTotal = updatedItems.reduce(
            (total, item) => total + item.priceAtAddition,
            0
          );

          return {
            ...prev,
            cart: {
              ...prev.cart,
              cartItems: updatedItems,
            },
            cartSummery: {
              ...prev.cartSummery,
              cartItemsCount: prev.cartSummery.cartItemsCount - 1,
              grandTotal: newGrandTotal,
            },
          };
        });

        setCartCount((prev) => prev - 1);

        await deleteCartItem(cartItemId);

        fetchCart();

        toast.success("Item removed from cart");
        return { success: true };
      } catch (error) {
        console.log("Error removing from cart:", error);
        toast.error("Failed to remove item from cart");
        // Revert on error by fetching fresh data
        await fetchCart();
        return { success: false, message: error.message };
      }
    } else {
      // Guest user logic
      try {
        const updatedItems = guestCart.items.filter(
          (item) => item.id !== cartItemId
        );
        const newCount = updatedItems.length;

        const newTotal = updatedItems.reduce(
          (sum, item) => sum + item.priceAtAddition,
          0
        );

        setGuestCart({
          items: updatedItems,
          count: newCount,
          total: newTotal,
        });
        setCartCount(newCount);

        toast.success("Item removed from cart");
        return { success: true };
      } catch (error) {
        console.log("Error removing from guest cart:", error);
        toast.error("Failed to remove item from cart");
        return { success: false, message: error.message };
      }
    }
  };

  const isItemInCart = (productVariantId) => {
    if (user) {
      // For logged-in users
      return (
        cartData?.cart?.cartItems?.some(
          (item) => item.productVariant?.id === productVariantId
        ) || false
      );
    } else {
      // For guest users
      return guestCart.items.some(
        (item) => item.productVariantId === productVariantId
      );
    }
  };

  const getCurrentCart = () => {
    if (user) {
      return cartData;
    } else {
      return {
        cart: {
          cartItems: guestCart.items,
          id: "guest-cart",
        },
        cartSummery: {
          cartItemsCount: guestCart.count,
          grandTotal: guestCart.total,
        },
      };
    }
  };

  const buyNow = async (productVariantId, productSizeId, quantity = 1) => {
    if (!user) {
      toast.error("Please login to proceed with checkout");
      return { success: false, message: "User not logged in" };
    }

    try {
      // Clear the cart first
      if (cartData?.cart?.cartItems?.length > 0) {
        await Promise.all(
          cartData.cart.cartItems.map((item) => deleteCartItem(item.id))
        );
      }

      const data = {
        productVariantId,
        quantity: quantity.toString(),
        productSizeId,
      };

      const response = await addItemToCart(data);
      await fetchCart();
      return { success: true, data: response.data };
    } catch (error) {
      console.log("Error in buy now:", error);
      const message =
        error.response?.data?.message || "Failed to process your order";
      toast.error(message);
      return { success: false, message };
    }
  };

  const value = {
    cartData: getCurrentCart(),
    cartCount,
    loading,
    guestCart,
    addLoading,
    setCartData,
    setCartCount,
    addToCart,
    updateItemQuantity,
    removeFromCart,
    fetchCart,
    isItemInCart,
    buyNow,
    isGuest: !user,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return {
    ...context,
    buyNow: context.buyNow, // Make sure to expose the buyNow function
  };
};
