
import React, { useState } from "react";
import ProductCard from "../components/ProductCard";
import { useProducts } from "../context/ProductContext";

function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const { products, loading, error } = useProducts();

  const categories = [
    "All",
    "Fashion",
    "Shoes",
    "Accessories",
    "Electronics",
  ];

  // FILTER PRODUCTS
  const filteredProducts = products.filter((product) => {
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      category === "All" || product.category === category;

    return matchSearch && matchCategory;
  });

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <h1 className="display-4 fw-bold">
            Discover Your <span className="text-primary">Style.</span>
          </h1>

          <p className="text-muted">
            Discover premium products with modern design.
          </p>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section id="products" className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h2 className="fw-bold mb-0">Our Products</h2>

          <span className="text-muted">
            {loading ? "Loading..." : `${filteredProducts.length} Products`}
          </span>
        </div>

        {/* SEARCH */}
        <input
          type="text"
          className="form-control mb-4"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* CATEGORY FILTER */}
        <div className="d-flex gap-2 flex-wrap mb-4">
          {categories.map((item) => (
            <button
              key={item}
              className={`btn ${
                category === item
                  ? "btn-primary"
                  : "btn-outline-primary"
              }`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-3 text-muted">Loading products...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* PRODUCT LIST */}
        {!loading && !error && (
          <div className="row g-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div
                  className="col-12 col-sm-6 col-lg-4 col-xl-3"
                  key={product.id}
                >
                  <ProductCard product={product} />
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <h5>Product not found</h5>
                <p className="text-muted">
                  Try another keyword or category.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}

export default Home;
