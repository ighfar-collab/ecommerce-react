
import React, { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import api from "../services/api";
import "./Home.css";

const categories = [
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // =====================================
  // FETCH PRODUCTS FROM LARAVEL API
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          search: search.trim() || undefined,
          category: category === "All" ? undefined : category,
          page: currentPage,
          per_page: PER_PAGE,
        };

        const response = await api.get("/products", {
          params,
          signal: controller.signal,
        });

        const result = response.data;

        // Laravel paginator:
        // { data: { data: [], current_page, last_page, total } }

        // Non-paginated API:
        // { success: true, data: [] }

        const pagination = result.data;

        const productList = Array.isArray(pagination)
          ? pagination
          : Array.isArray(pagination?.data)
          ? pagination.data
          : [];

        setProducts(productList);

        setCurrentPage(
          Number(pagination?.current_page) || currentPage
        );

        setLastPage(
          Number(pagination?.last_page) || 1
        );

        setTotalProducts(
          Number(pagination?.total) || productList.length
        );

      } catch (err) {
        if (err.name === "CanceledError") return;

        console.error("Fetch products error:", err);

        setProducts([]);
        setLastPage(1);
        setTotalProducts(0);

        setError(
          err.response?.data?.message ||
          "Gagal mengambil data produk. Silakan coba kembali."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    // Debounce search agar tidak request setiap ketikan
    const timer = setTimeout(() => {
      fetchProducts();
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, category, currentPage]);

  // =====================================
  // SEARCH HANDLER
  // =====================================

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // =====================================
  // CATEGORY HANDLER
  // =====================================

  const handleCategory = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  // =====================================
  // RESET FILTER
  // =====================================

  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setCurrentPage(1);
  };

  // =====================================
  // PAGINATION
  // =====================================

  const handlePageChange = (page) => {
    if (page < 1 || page > lastPage) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // PAGINATION NUMBERS
  // =====================================

  const getPaginationNumbers = () => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(lastPage, currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="home-page">

      {/* ================================
          HERO SECTION
      ================================= */}

      <section className="shop-hero">
        <div className="container">
          <div className="row align-items-center">

            <div className="col-lg-7">
              <span className="hero-label">
                WELCOME TO SHOPPRO
              </span>

              <h1>
                Discover Your
                <span> Perfect Style</span>
              </h1>

              <p>
                Temukan berbagai produk berkualitas dengan
                harga terbaik. Belanja mudah, cepat, dan
                nyaman hanya di ShopPro.
              </p>

              <a href="#products" className="btn btn-primary btn-lg">
                Explore Products
                <i className="bi bi-arrow-right ms-2"></i>
              </a>
            </div>

            <div className="col-lg-5 text-center mt-4 mt-lg-0">
              <div className="hero-icon">
                <i className="bi bi-bag-heart"></i>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================================
          FEATURES
      ================================= */}

      <section className="container py-4">
        <div className="row g-3">

          <div className="col-md-4">
            <div className="feature-box">
              <i className="bi bi-truck"></i>
              <div>
                <h6>Fast Delivery</h6>
                <small>Pengiriman cepat dan aman</small>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="feature-box">
              <i className="bi bi-shield-check"></i>
              <div>
                <h6>Secure Payment</h6>
                <small>Transaksi aman dan terpercaya</small>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="feature-box">
              <i className="bi bi-headset"></i>
              <div>
                <h6>Customer Support</h6>
                <small>Layanan pelanggan terbaik</small>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ================================
          PRODUCTS SECTION
      ================================= */}

      <section className="container py-5" id="products">

        {/* SECTION TITLE */}

        <div className="text-center mb-4">
          <span className="text-primary fw-semibold">
            OUR COLLECTION
          </span>

          <h2 className="fw-bold mt-2">
            Explore Our Products
          </h2>

          <p className="text-muted">
            Temukan produk favoritmu di ShopPro.
          </p>
        </div>

        {/* SEARCH */}

        <div className="row justify-content-center mb-4">
          <div className="col-lg-6">

            <div className="search-box">
              <i className="bi bi-search"></i>

              <input
                type="text"
                className="form-control"
                placeholder="Cari nama produk..."
                value={search}
                onChange={(e) =>
                  handleSearch(e.target.value)
                }
              />

              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => handleSearch("")}
                  aria-label="Hapus pencarian"
                >
                  <i className="bi bi-x-circle"></i>
                </button>
              )}

            </div>

          </div>
        </div>

        {/* CATEGORY FILTER */}

        <div className="category-filter mb-4">

          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`category-btn ${
                category === item ? "active" : ""
              }`}
              onClick={() => handleCategory(item)}
            >
              {item}
            </button>
          ))}

        </div>

        {/* RESULT INFORMATION */}

        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">

          <div>
            <h5 className="fw-bold mb-1">
              {category === "All" ? "All Products" : category}
            </h5>

            <small className="text-muted">
              {loading
                ? "Memuat produk..."
                : `${totalProducts} produk ditemukan`}
            </small>
          </div>

          {(search || category !== "All") && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleReset}
            >
              <i className="bi bi-arrow-counterclockwise me-1"></i>
              Reset Filter
            </button>
          )}

        </div>

        {/* ERROR STATE */}

        {error && (
          <div className="alert alert-danger text-center">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}

            <div className="mt-2">
              <button
                className="btn btn-sm btn-danger"
                onClick={() => {
                  setCurrentPage(1);
                  setSearch((value) => value);
                  setCategory((value) => value);
                }}
              >
                Coba lagi
              </button>
            </div>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            ></div>

            <p className="text-muted mt-3">
              Loading products...
            </p>
          </div>
        )}

        {/* PRODUCT GRID */}

        {!loading && !error && products.length > 0 && (

          <div className="row g-4">

            {products.map((product) => (
              <div
                className="col-6 col-md-4 col-lg-3"
                key={product.id}
              >
                <ProductCard product={product} />
              </div>
            ))}

          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !error && products.length === 0 && (

          <div className="empty-products text-center py-5">

            <i className="bi bi-search"></i>

            <h4 className="fw-bold mt-3">
              Produk Tidak Ditemukan
            </h4>

            <p className="text-muted">
              Maaf, produk yang kamu cari belum tersedia.
            </p>

            <button
              className="btn btn-primary"
              onClick={handleReset}
            >
              Lihat Semua Produk
            </button>

          </div>
        )}

        {/* PAGINATION */}

        {!loading && !error && lastPage > 1 && (

          <nav className="mt-5" aria-label="Product pagination">

            <ul className="pagination justify-content-center flex-wrap">

              <li className={`page-item ${
                currentPage === 1 ? "disabled" : ""
              }`}>
                <button
                  className="page-link"
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  disabled={currentPage === 1}
                >
                  <i className="bi bi-chevron-left"></i>
                </button>
              </li>

              {getPaginationNumbers().map((page) => (

                <li
                  key={page}
                  className={`page-item ${
                    currentPage === page ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                </li>

              ))}

              <li className={`page-item ${
                currentPage === lastPage ? "disabled" : ""
              }`}>
                <button
                  className="page-link"
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  disabled={currentPage === lastPage}
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
              </li>

            </ul>

          </nav>
        )}

      </section>

      {/* ================================
          PROMOTION SECTION
      ================================= */}

      <section className="container pb-5">
        <div className="promo-section">

          <div>
            <span className="badge bg-light text-primary mb-3">
              SHOPPRO SPECIAL
            </span>

            <h2 className="fw-bold">
              Upgrade Your Shopping Experience
            </h2>

            <p>
              Temukan koleksi produk pilihan dengan
              pengalaman belanja yang lebih mudah.
            </p>
          </div>

          <a
            href="#products"
            className="btn btn-light btn-lg"
          >
            Shop Now
            <i className="bi bi-arrow-right ms-2"></i>
          </a>

        </div>
      </section>

    </div>
  );
}

export default Home;
