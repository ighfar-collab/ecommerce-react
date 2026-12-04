
import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // GET CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");

      const result = response.data.data ?? response.data;

      setCustomers(
        Array.isArray(result)
          ? result
          : result.data ?? []
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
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
      email: "",
      phone: "",
      address: "",
    });

    setEditing(false);
  };

  // CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
      };

      if (editing) {
        await api.put(
          `/customers/${form.id}`,
          payload
        );
      } else {
        await api.post("/customers", payload);
      }

      resetForm();
      await fetchCustomers();

      alert(
        editing
          ? "Customer updated successfully!"
          : "Customer created successfully!"
      );
    } catch (err) {
      console.error(err.response?.data || err);

      const validationErrors =
        err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
              "Failed to save customer."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT CUSTOMER
  const handleEdit = (customer) => {
    setForm({
      id: customer.id,
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });

    setEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE CUSTOMER
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) {
      return;
    }

    try {
      setError("");

      await api.delete(`/customers/${id}`);

      await fetchCustomers();

      alert("Customer deleted successfully!");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to delete customer."
      );
    }
  };

  // SEARCH
  const filteredCustomers = customers.filter((customer) => {
    const keyword = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(keyword) ||
      customer.email?.toLowerCase().includes(keyword) ||
      customer.phone?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div>
      {/* HEADER */}
      <h2 className="fw-bold">
        Customer Management
      </h2>

      <p className="text-muted">
        Manage your store customers.
      </p>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* CUSTOMER FORM */}
      <div className="card p-4 mb-4">
        <h5 className="fw-bold mb-3">
          {editing ? "Edit Customer" : "Add New Customer"}
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">

            <div className="col-md-6">
              <label className="form-label">
                Customer Name
              </label>

              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="customer@email.com"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                Phone Number
              </label>

              <input
                type="text"
                className="form-control"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                Address
              </label>

              <textarea
                className="form-control"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter customer address"
                rows="2"
              />
            </div>

            <div className="col-12 d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editing
                  ? "Update Customer"
                  : "Save Customer"}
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

      {/* CUSTOMER TABLE */}
      <div className="card p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">

          <h5 className="fw-bold mb-0">
            Customers ({filteredCustomers.length})
          </h5>

          <input
            type="text"
            className="form-control"
            style={{ maxWidth: "300px" }}
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {loading ? (
          <div className="text-center py-4">
            Loading customers...
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>

                    <td>{customer.id}</td>

                    <td>
                      <strong>{customer.name}</strong>
                    </td>

                    <td>{customer.email}</td>

                    <td>{customer.phone || "-"}</td>

                    <td>{customer.address || "-"}</td>

                    <td>
                      <div className="d-flex gap-2">

                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(customer.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-4"
                    >
                      No customers found.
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

export default AdminCustomers;

