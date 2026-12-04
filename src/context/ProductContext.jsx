
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import api from "../services/api";

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 8,
  });

  // Menyimpan filter terakhir
  const filtersRef = useRef({
    search: "",
    category: "All",
    page: 1,
  });

  // Mencegah respons request lama menimpa hasil terbaru
  const requestId = useRef(0);

  // GET PRODUCTS
  const fetchProducts = useCallback(async (filters = {}) => {
    const currentFilters = {
      ...filtersRef.current,
      ...filters,
    };

    filtersRef.current = currentFilters;

    const currentRequest = ++requestId.current;

    try {
      setLoading(true);
      setError("");

      const params = {
        search: currentFilters.search?.trim() || "",
        category:
          currentFilters.category &&
          currentFilters.category !== "All"
            ? currentFilters.category
            : "",
        page: currentFilters.page || 1,
        per_page: 8,
      };

      console.log("PRODUCT PARAMS:", params);

      const response = await api.get("/products", {
        params,
      });

      console.log("PRODUCT API RESPONSE:", response.data);

      // Format Laravel:
      // response.data.data.data
      const result = response.data;

      let productData = [];
      let pageData = {};

      if (Array.isArray(result?.data?.data)) {
        productData = result.data.data;
        pageData = result.data;
      } else if (Array.isArray(result?.data)) {
        productData = result.data;
      } else if (Array.isArray(result)) {
        productData = result;
      }

      // Abaikan respons request lama
      if (currentRequest !== requestId.current) {
        return;
      }

      console.log("PRODUCT DATA:", productData);

      setProducts(productData);

      setPagination({
        current_page: pageData.current_page || 1,
        last_page: pageData.last_page || 1,
        total: pageData.total || productData.length,
        per_page: pageData.per_page || 8,
      });
    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      console.error(
        "FETCH PRODUCTS ERROR:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        "Gagal mengambil data produk dari server."
      );

      setProducts([]);
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  // CREATE PRODUCT
  const addProduct = async (productData) => {
    try {
      await api.post("/products", productData);

      await fetchProducts({
        ...filtersRef.current,
        page: 1,
      });

      return true;
    } catch (err) {
      console.error(
        "ADD PRODUCT ERROR:",
        err.response?.data || err.message
      );
      throw err;
    }
  };

  // UPDATE PRODUCT
  const updateProduct = async (id, productData) => {
    try {
      await api.put(`/products/${id}`, productData);

      await fetchProducts(filtersRef.current);

      return true;
    } catch (err) {
      console.error(
        "UPDATE PRODUCT ERROR:",
        err.response?.data || err.message
      );
      throw err;
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);

      await fetchProducts(filtersRef.current);

      return true;
    } catch (err) {
      console.error(
        "DELETE PRODUCT ERROR:",
        err.response?.data || err.message
      );
      throw err;
    }
  };

  // LOAD INITIAL PRODUCTS
  useEffect(() => {
    fetchProducts({
      search: "",
      category: "All",
      page: 1,
    });
  }, [fetchProducts]);

  const value = {
    products,
    loading,
    error,
    pagination,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error(
      "useProducts harus digunakan di dalam ProductProvider"
    );
  }

  return context;
}

