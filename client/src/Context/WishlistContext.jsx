import React, { createContext, useContext, useState, useEffect } from 'react';
import { axiosPrivate } from '../api/axios';
import { addToWish, getWishlistItems, removeFromWish } from '../api/Public/publicApi';
import { toast } from 'sonner';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch wishlist items from API
  const fetchWishlistItems = async () => {
    try {
      setLoading(true);
      const response = await getWishlistItems();
      
      setWishlistItems(response?.data);
      setWishlistCount(response?.data?.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add item to wishlist
  const addToWishlist = async (productVariantId) => {
    try {
      setLoading(true);
      await addToWish({ productVariantId });
      await fetchWishlistItems();
      toast.success('Item added to wishlist');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Remove item from wishlist
  const removeFromWishlist = async (itemId) => {
    try {
      setLoading(true);
      await removeFromWish(itemId);
     setWishlistItems(prevItems => prevItems.filter(item => item.id !== itemId));
      setWishlistCount(prevCount => prevCount - 1);
        toast.success('Item removed from wishlist');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productVariantId) => {
    return wishlistItems.some(item => item.productVariantId === productVariantId);
  };

  useEffect(() => {
    fetchWishlistItems();
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        loading,
        error,
        fetchWishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};