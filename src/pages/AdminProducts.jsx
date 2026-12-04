
import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    id: null,
    name: "",
    category: "Fashion",
    price: "",
    image: "",
    rating: 5,
    stock: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // GET PRODUCTS FROM LARAVEL API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products");

      // Mendukung response array maupun Laravel pagination
      const result = response.data.data ?? response.data;

      setProducts(
        Array.isArray(result)
          ? result
          : result.data ?? []
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load products from API."
      );
    } finally {
      setLoading(false);
    }
  };

  // LOAD PRODUCTS WHEN PAGE OPENS
  useEffect(() => {
    fetchProducts();
  }, []);

  // INPUT HANDLER
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      category: "Fashion",
      price: "",
      image: "",
      rating: 5,
      stock: "",
    });

    setEditing(false);
  };

  // CREATE / UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        image: form.image,
        rating: Number(form.rating),
        stock: Number(form.stock),
      };

      if (editing) {
        await api.put(
          `/products/${form.id}`,
          payload
        );
      } else {
        await api.post("/products", payload);
      }

      resetForm();

      await fetchProducts();

      alert(
        editing
          ? "Product updated successfully!"
          : "Product created successfully!"
      );
    } catch (err) {
      console.error(err.response?.data || err);

      const validationErrors =
        err.response?.data?.errors;

      if (validationErrors) {
        setError(
          Object.values(validationErrors)
            .flat()
            .join(" ")
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to save product."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT
  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name || "",
      category: product.category || "Fashion",
      price: product.price ?? "",
      image: product.image || "",
      rating: product.rating ?? 5,
      stock: product.stock ?? "",
    });

    setEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) {
      return;
    }

    try {
      setError("");

      await api.delete(`/products/${id}`);

      await fetchProducts();

      alert("Product deleted successfully!");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to delete product."
      );
    }
  };

  return (
    <div>
      <h2 className="fw-bold">
        Product Management
      </h2>

      <p className="text-muted">
        Manage your store products.
      </p>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* PRODUCT FORM */}
      <div className="card p-4 mb-4">
        <h5 className="fw-bold mb-3">
          {editing
            ? "Edit Product"
            : "Add New Product"}
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">

            <div className="col-md-6">
              <label className="form-label">
                Product Name
              </label>

              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                Category
              </label>

              <select
                className="form-select"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Fashion</option>
                <option>Shoes</option>
                <option>Accessories</option>
                <option>Electronics</option>
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label">
                Price
              </label>

              <input
                type="number"
                min="1"
                className="form-control"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">
                Stock
              </label>

              <input
                type="number"
                min="0"
                className="form-control"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">
                Rating
              </label>

              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                className="form-control"
                name="rating"
                value={form.rating}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label">
                Image URL
              </label>

              <input
                className="form-control"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>

            <div className="col-12 d-flex gap-2">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editing
                  ? "Update Product"
                  : "Save Product"}
              </button>

              {editing && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </div>
        </form>
      </div>

      {/* PRODUCT TABLE */}
      <div className="card p-4">
        <h5 className="fw-bold mb-3">
          Products ({products.length})
        </h5>

        {loading ? (
          <div className="text-center py-4">
            Loading products...
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>

                    <td>
                      <img
                        src={product.image}
                        alt={product.name}
                        width="55"
                        height="55"
                        style={{
                          objectFit: "cover",
                          borderRadius: "8px",
                        }}
                      />
                    </td>

                    <td>{product.name}</td>

                    <td>{product.category}</td>

                    <td>
                      Rp{" "}
                      {Number(
                        product.price
                      ).toLocaleString("id-ID")}
                    </td>

                    <td>{product.stock}</td>

                    <td>
                      <div className="d-flex gap-2">

                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() =>
                            handleEdit(product)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            handleDelete(product.id)
                          }
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-4"
                    >
                      No products found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
