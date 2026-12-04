
import React, { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import api from "../services/api";
import "./Home.css";

const CATEGORIES = [
  "All",
  "Fashion",
  "Shoes",
  "Accessories",
  "Electronics",
];

const PER_PAGE = 8;

function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: currentPage,
          per_page: PER_PAGE,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (category !== "All") {
          params.category = category;
        }

        const response = await api.get("/products", {
          params,
          signal: controller.signal,
        });

        const result = response.data;

        // Format API Laravel:
        // response.data.data.data = daftar produk
        // response.data.data.current_page = halaman aktif

        const pagination = result?.data;

        const productList = Array.isArray(pagination)
          ? pagination
          : Array.isArray(pagination?.data)
          ? pagination.data
          : [];

        setProducts(productList);

        setCurrentPage(
          Number(pagination?.current_page) || 1
        );

        setLastPage(
          Number(pagination?.last_page) || 1
        );

        setTotalProducts(
          Number(pagination?.total) || productList.length
        );
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }

        console.error("Gagal mengambil produk:", err);

        setProducts([]);
        setLastPage(1);
        setTotalProducts(0);

        setError(
          err.response?.data?.message ||
          err.message ||
          "Gagal mengambil data produk. Silakan coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      controller.abort();
    };
  }, [search, category, currentPage, retry]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setCurrentPage(1);
  };

  const handleCategory = (selectedCategory) => {
    setCategory(selectedCategory);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setCurrentPage(1);
  };

  const handleRetry = () => {
    setRetry((value) => value + 1);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage((page) => page - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < lastPage) {
      setCurrentPage((page) => page + 1);
    }
  };

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">
              Welcome to ShopPro
            </span>

            <h1>
              Discover Your
              <br />
              <span>Perfect Style</span>
            </h1>

            <p>
              Temukan berbagai produk berkualitas
              dengan harga terbaik hanya di ShopPro.
            </p>

            <a href="#products" className="hero-button">
              Belanja Sekarang
            </a>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">

            <div className="feature-item">
              <div className="feature-icon">🚚</div>
              <div>
                <h4>Free Shipping</h4>
                <p>Pengiriman mudah</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">💳</div>
              <div>
                <h4>Secure Payment</h4>
                <p>Pembayaran aman</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">⭐</div>
              <div>
                <h4>Best Quality</h4>
                <p>Produk berkualitas</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">🎧</div>
              <div>
                <h4>24/7 Support</h4>
                <p>Layanan pelanggan</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-subtitle">
                Our Collection
              </span>

              <h2>Featured Products</h2>

              <p>
                Temukan produk pilihan terbaik untuk Anda.
              </p>
            </div>
          </div>

          {/* SEARCH */}
          <div className="product-toolbar">

            <div className="search-box">
              <input
                type="text"
                placeholder="Cari produk..."
                value={search}
                onChange={handleSearch}
              />

              <span className="search-icon">🔍</span>
            </div>

            <button
              type="button"
              className="reset-button"
              onClick={handleReset}
            >
              Reset Filter
            </button>

          </div>

          {/* CATEGORIES */}
          <div className="category-list">
            {CATEGORIES.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => handleCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {/* PRODUCT COUNT */}
          {!loading && !error && (
            <div className="product-count">
              Menampilkan {products.length} dari{" "}
              {totalProducts} produk
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Memuat produk...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="error-state">
              <div className="error-icon">⚠️</div>

              <h3>Gagal Memuat Produk</h3>

              <p>{error}</p>

              <button
                type="button"
                className="retry-button"
                onClick={handleRetry}
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* PRODUCT GRID */}
          {!loading && !error && products.length > 0 && (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && products.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📦</div>

              <h3>Produk Tidak Ditemukan</h3>

              <p>
                Coba gunakan kata kunci atau kategori lainnya.
              </p>

              <button
                type="button"
                className="retry-button"
                onClick={handleReset}
              >
                Lihat Semua Produk
              </button>
            </div>
          )}

          {/* PAGINATION */}
          {!loading &&
            !error &&
            products.length > 0 &&
            lastPage > 1 && (
              <div className="pagination">

                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentPage <= 1}
                >
                  ← Previous
                </button>

                <span>
                  Halaman {currentPage} dari {lastPage}
                </span>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentPage >= lastPage}
                >
                  Next →
                </button>

              </div>
            )}

        </div>
      </section>

      {/* PROMO SECTION */}
      <section className="promo-section">
        <div className="container">
          <div className="promo-content">
            <span>Special Offer</span>

            <h2>
              Upgrade Your
              <br />
              Everyday Style
            </h2>

            <p>
              Temukan produk favorit Anda sekarang.
            </p>

            <a href="#products" className="promo-button">
              Explore Products
            </a>
          </div>
        </div>
      </section>

    </main>
  );
}

export default Home;
