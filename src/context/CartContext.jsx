
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ambil Cart dari Laravel API
  const fetchCart = async () => {
    const response = await api.get("/cart");

    const items = response.data.items || [];
    setCart(items);

    return items;
  };

  // Ambil data ketika pengguna sudah login
  useEffect(() => {
    let active = true;

    const loadCart = async () => {
      if (authLoading) return;

      if (!user) {
        setCart([]);
        return;
      }

      try {
        setLoading(true);

        const response = await api.get("/cart");

        if (active) {
          setCart(response.data.items || []);
        }
      } catch (error) {
        console.error(
          "Gagal mengambil Cart:",
          error.response?.data || error.message
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  // Tambah produk ke Cart
  const addToCart = async (product) => {
    if (!user) {
      throw new Error("Silakan login untuk menambahkan produk ke keranjang.");
    }

    if (!product?.id) {
      throw new Error("ID produk tidak valid.");
    }

    await api.post("/cart", {
      product_id: product.id,
      quantity: 1,
    });

    await fetchCart();
  };

  // Hapus produk berdasarkan ID produk
  const removeFromCart = async (productId) => {
    const item = cart.find(
      (item) => String(item.id) === String(productId)
    );

    if (!item?.cart_item_id) {
      throw new Error("Item keranjang tidak ditemukan.");
    }

    await api.delete(`/cart/${item.cart_item_id}`);

    setCart((prev) =>
      prev.filter(
        (item) => String(item.id) !== String(productId)
      )
    );
  };

  // Update jumlah produk berdasarkan ID produk
  const updateQuantity = async (productId, quantity) => {
    const item = cart.find(
      (item) => String(item.id) === String(productId)
    );

    if (!item?.cart_item_id) {
      throw new Error("Item keranjang tidak ditemukan.");
    }

    const newQuantity = Math.max(1, Number(quantity) || 1);

    await api.put(`/cart/${item.cart_item_id}`, {
      quantity: newQuantity,
    });

    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Kosongkan Cart
  const clearCart = async () => {
    await api.delete("/cart");
    setCart([]);
  };

  // Total jumlah produk
  const totalItems = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // Total harga
  const totalPrice = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalItems,
        totalPrice,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart harus digunakan di dalam CartProvider"
    );
  }

  return context;
}
