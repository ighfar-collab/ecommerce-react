
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ambil Wishlist dari Laravel API
  const fetchWishlist = async () => {
    const response = await api.get("/wishlist");

    const items = response.data.items || [];
    setWishlist(items);

    return items;
  };

  // Ambil data ketika pengguna sudah login
  useEffect(() => {
    let active = true;

    const loadWishlist = async () => {
      if (authLoading) return;

      if (!user) {
        setWishlist([]);
        return;
      }

      try {
        setLoading(true);

        const response = await api.get("/wishlist");

        if (active) {
          setWishlist(response.data.items || []);
        }
      } catch (error) {
        console.error(
          "Gagal mengambil Wishlist:",
          error.response?.data || error.message
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadWishlist();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  // Periksa apakah produk sudah ada di Wishlist
  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) => String(item.id) === String(productId)
    );
  };

  // Tambah atau hapus Wishlist
  const toggleWishlist = async (product) => {
    if (!user) {
      throw new Error("Silakan login untuk menggunakan Wishlist.");
    }

    if (!product?.id) {
      throw new Error("ID produk tidak valid.");
    }

    const exists = isWishlisted(product.id);

    if (exists) {
      await api.delete(`/wishlist/${product.id}`);

      setWishlist((prev) =>
        prev.filter(
          (item) => String(item.id) !== String(product.id)
        )
      );
    } else {
      await api.post("/wishlist", {
        product_id: product.id,
      });

      await fetchWishlist();
    }
  };

  // Hapus produk dari Wishlist
  const removeFromWishlist = async (productId) => {
    await api.delete(`/wishlist/${productId}`);

    setWishlist((prev) =>
      prev.filter(
        (item) => String(item.id) !== String(productId)
      )
    );
  };

  // Kosongkan Wishlist
  const clearWishlist = async () => {
    await api.delete("/wishlist");
    setWishlist([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        fetchWishlist,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist harus digunakan di dalam WishlistProvider"
    );
  }

  return context;
}

