
import React, { useState } from "react";
import productsData from "../data/Products";

function AdminProducts() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("shoppro-products");
    return saved ? JSON.parse(saved) : productsData;
  });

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

  const saveProducts = (data) => {
    setProducts(data);
    localStorage.setItem("shoppro-products", JSON.stringify(data));
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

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

  const handleSubmit = (e) => {
    e.preventDefault();

    const product = {
      ...form,
      id: editing ? form.id : Date.now(),
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating),
    };

    let updated;

    if (editing) {
      updated = products.map((item) =>
        item.id === form.id ? product : item
      );
    } else {
      updated = [...products, product];
    }

    saveProducts(updated);
    resetForm();
  };

  const handleEdit = (product) => {
    setForm({ ...product });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this product?")) return;

    saveProducts(products.filter((item) => item.id !== id));
  };

  return (
    <div>
      <h2 className="fw-bold">Product Management</h2>
      <p className="text-muted">
        Manage your store products.
      </p>

      <div className="card p-4 mb-4">
        <h5 className="fw-bold mb-3">
          {editing ? "Edit Product" : "Add New Product"}
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Product Name</label>
              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Category</label>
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
              <label className="form-label">Price</label>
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
              <label className="form-label">Stock</label>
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
              <label className="form-label">Rating</label>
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
              <label className="form-label">Image URL</label>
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
              <button className="btn btn-primary" type="submit">
                {editing ? "Update Product" : "Save Product"}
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

      <div className="card p-4">
        <h5 className="fw-bold mb-3">
          Products ({products.length})
        </h5>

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
                      style={{ objectFit: "cover" }}
                    />
                  </td>

                  <td>{product.name}</td>
                  <td>{product.category}</td>

                  <td>
                    Rp {product.price.toLocaleString("id-ID")}
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminProducts;

