
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";

const initialForm = {
  id: null,
  customer_id: "",
  product_id: "",
  quantity: 1,
  order_date: new Date().toISOString().slice(0, 10),
  payment_status: "Pending",
  order_status: "Pending",
};

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Completed",
  "Cancelled",
];

const PAYMENT_STATUSES = ["Pending", "Paid", "Failed"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // NORMALIZE API RESPONSE
  const getList = (response) => {
    const result = response?.data?.data ?? response?.data ?? [];

    if (Array.isArray(result)) return result;

    if (Array.isArray(result?.data)) return result.data;

    return [];
  };

  // FORMAT CURRENCY
  const formatPrice = (price) => {
    return `Rp ${Number(price || 0).toLocaleString("id-ID")}`;
  };

  // GET ORDER TOTAL
  const getOrderTotal = (order) => {
    if (order.total_price !== undefined && order.total_price !== null) {
      return Number(order.total_price) || 0;
    }

    if (order.total_amount !== undefined && order.total_amount !== null) {
      return Number(order.total_amount) || 0;
    }

    return Number(order.product?.price || 0) * Number(order.quantity || 0);
  };

  // NORMALIZE STATUS
  const normalizeStatus = (status) => {
    return String(status || "").trim().toLowerCase();
  };

  // LOAD DATA
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [orderRes, customerRes, productRes] = await Promise.all([
        api.get("/orders"),
        api.get("/customers"),
        api.get("/products"),
      ]);

      setOrders(getList(orderRes));
      setCustomers(getList(customerRes));
      setProducts(getList(productRes));
    } catch (err) {
      console.error("FETCH ORDERS ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Gagal mengambil data pesanan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // STATISTICS
  const statistics = useMemo(() => {
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "pending"
    ).length;

    const processingOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "processing"
    ).length;

    const completedOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "completed"
    ).length;

    const shippedOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "shipped"
    ).length;

    const cancelledOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "cancelled"
    ).length;

    const paidRevenue = orders
      .filter(
        (order) => normalizeStatus(order.payment_status) === "paid"
      )
      .reduce((total, order) => total + getOrderTotal(order), 0);

    return {
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      shippedOrders,
      cancelledOrders,
      paidRevenue,
    };
  }, [orders]);

  // SELECTED PRODUCT
  const selectedProduct = products.find(
    (product) => Number(product.id) === Number(form.product_id)
  );

  const totalPrice = selectedProduct
    ? Number(selectedProduct.price || 0) * Number(form.quantity || 0)
    : 0;

  // INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      ...initialForm,
      order_date: new Date().toISOString().slice(0, 10),
    });

    setEditing(false);
  };

  // CREATE / UPDATE ORDER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        customer_id: Number(form.customer_id),
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        order_date: form.order_date,
        payment_status: form.payment_status,
        order_status: form.order_status,
      };

      if (editing) {
        await api.put(`/orders/${form.id}`, payload);
        setSuccess("Pesanan berhasil diperbarui.");
      } else {
        await api.post("/orders", payload);
        setSuccess("Pesanan berhasil ditambahkan.");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error("SAVE ORDER ERROR:", err.response?.data || err);

      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
              "Gagal menyimpan pesanan."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT ORDER
  const handleEdit = (order) => {
    setForm({
      id: order.id,
      customer_id: order.customer_id || "",
      product_id: order.product_id || "",
      quantity: order.quantity || 1,
      order_date: String(order.order_date || "").slice(0, 10),
      payment_status: order.payment_status || "Pending",
      order_status: order.order_status || "Pending",
    });

    setEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE ORDER
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus pesanan ini?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/orders/${id}`);

      setSuccess("Pesanan berhasil dihapus.");
      await fetchData();
    } catch (err) {
      console.error("DELETE ORDER ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Gagal menghapus pesanan."
      );
    }
  };

  // UPDATE STATUS DIRECTLY FROM DROPDOWN
  const handleStatusChange = async (order, newStatus) => {
    if (order.order_status === newStatus) return;

    try {
      setUpdatingStatus(order.id);
      setError("");
      setSuccess("");

      const payload = {
        customer_id: Number(order.customer_id),
        product_id: Number(order.product_id),
        quantity: Number(order.quantity),
        order_date: String(order.order_date).slice(0, 10),
        payment_status: order.payment_status || "Pending",
        order_status: newStatus,
      };

      await api.put(`/orders/${order.id}`, payload);

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, order_status: newStatus }
            : item
        )
      );

      setSuccess(
        `Status pesanan berhasil diubah menjadi ${newStatus}.`
      );
    } catch (err) {
      console.error("UPDATE STATUS ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Gagal memperbarui status pesanan."
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  // UPDATE PAYMENT STATUS
  const handlePaymentChange = async (order, newStatus) => {
    if (order.payment_status === newStatus) return;

    try {
      setUpdatingStatus(order.id);
      setError("");
      setSuccess("");

      const payload = {
        customer_id: Number(order.customer_id),
        product_id: Number(order.product_id),
        quantity: Number(order.quantity),
        order_date: String(order.order_date).slice(0, 10),
        payment_status: newStatus,
        order_status: order.order_status || "Pending",
      };

      await api.put(`/orders/${order.id}`, payload);

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, payment_status: newStatus }
            : item
        )
      );

      setSuccess("Status pembayaran berhasil diperbarui.");
    } catch (err) {
      console.error("UPDATE PAYMENT ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Gagal memperbarui pembayaran."
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  // FILTER AND SEARCH
  const filteredOrders = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesSearch = [
        order.order_number,
        order.customer?.name,
        order.product?.name,
        order.payment_status,
        order.order_status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      );

      const matchesStatus =
        statusFilter === "All" ||
        normalizeStatus(order.order_status) ===
          normalizeStatus(statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // STATUS BADGE
  const getStatusClass = (status) => {
    switch (normalizeStatus(status)) {
      case "completed":
        return "bg-success";

      case "processing":
        return "bg-primary";

      case "shipped":
        return "bg-info text-dark";

      case "cancelled":
      case "failed":
        return "bg-danger";

      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container-fluid py-3">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Order Management</h2>
          <p className="text-muted mb-0">
            Kelola pesanan pelanggan ShopPro.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={fetchData}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* ALERT */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          ></button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Total Orders</p>
                  <h3 className="fw-bold mb-0">
                    {statistics.totalOrders}
                  </h3>
                </div>
                <div className="bg-primary bg-opacity-10 text-primary rounded p-3">
                  <i className="bi bi-cart3 fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Pending Orders</p>
                  <h3 className="fw-bold text-warning mb-0">
                    {statistics.pendingOrders}
                  </h3>
                </div>
                <div className="bg-warning bg-opacity-10 text-warning rounded p-3">
                  <i className="bi bi-clock-history fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Processing Orders</p>
                  <h3 className="fw-bold text-primary mb-0">
                    {statistics.processingOrders}
                  </h3>
                </div>
                <div className="bg-primary bg-opacity-10 text-primary rounded p-3">
                  <i className="bi bi-box-seam fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Completed Orders</p>
                  <h3 className="fw-bold text-success mb-0">
                    {statistics.completedOrders}
                  </h3>
                </div>
                <div className="bg-success bg-opacity-10 text-success rounded p-3">
                  <i className="bi bi-check-circle fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ADDITIONAL STATISTICS */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-1">Paid Revenue</p>
              <h3 className="fw-bold text-success mb-0">
                {formatPrice(statistics.paidRevenue)}
              </h3>
              <small className="text-muted">
                Total nilai pesanan dengan pembayaran Paid
              </small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between flex-wrap gap-3">
                <div>
                  <p className="text-muted mb-1">Shipped</p>
                  <h4 className="fw-bold mb-0">
                    {statistics.shippedOrders}
                  </h4>
                </div>

                <div>
                  <p className="text-muted mb-1">Cancelled</p>
                  <h4 className="fw-bold text-danger mb-0">
                    {statistics.cancelledOrders}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ORDER FORM */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">
            {editing ? "Edit Order" : "Create New Order"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              {/* CUSTOMER */}
              <div className="col-md-6">
                <label className="form-label">Customer</label>
                <select
                  className="form-select"
                  name="customer_id"
                  value={form.customer_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Customer</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRODUCT */}
              <div className="col-md-6">
                <label className="form-label">Product</label>
                <select
                  className="form-select"
                  name="product_id"
                  value={form.product_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatPrice(product.price)}
                    </option>
                  ))}
                </select>
              </div>

              {/* QUANTITY */}
              <div className="col-md-4">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* ORDER DATE */}
              <div className="col-md-4">
                <label className="form-label">Order Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="order_date"
                  value={form.order_date}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* TOTAL PRICE */}
              <div className="col-md-4">
                <label className="form-label">Total Price</label>
                <input
                  type="text"
                  className="form-control fw-bold"
                  value={formatPrice(totalPrice)}
                  readOnly
                />
              </div>

              {/* PAYMENT STATUS */}
              <div className="col-md-6">
                <label className="form-label">Payment Status</label>
                <select
                  className="form-select"
                  name="payment_status"
                  value={form.payment_status}
                  onChange={handleChange}
                >
                  {PAYMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* ORDER STATUS */}
              <div className="col-md-6">
                <label className="form-label">Order Status</label>
                <select
                  className="form-select"
                  name="order_status"
                  value={form.order_status}
                  onChange={handleChange}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* BUTTONS */}
              <div className="col-12 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    saving ||
                    customers.length === 0 ||
                    products.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Update Order"
                    : "Save Order"}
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
      </div>

      {/* ORDER TABLE */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <h5 className="fw-bold mb-0">
              Orders ({filteredOrders.length})
            </h5>

            <div className="d-flex flex-wrap gap-2">

              <input
                type="text"
                className="form-control"
                style={{ minWidth: "200px" }}
                placeholder="Search order..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="form-select"
                style={{ minWidth: "150px" }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>

                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

            </div>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2 text-muted">Loading orders...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead className="table-light">
                  <tr>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>

                      <td>
                        <strong>
                          {order.order_number || `ORD-${order.id}`}
                        </strong>
                      </td>

                      <td>
                        {order.customer?.name || "-"}
                      </td>

                      <td>
                        {order.product?.name || "-"}
                      </td>

                      <td>{order.quantity}</td>

                      <td className="fw-semibold">
                        {formatPrice(getOrderTotal(order))}
                      </td>

                      <td>
                        {String(order.order_date || "").slice(0, 10)}
                      </td>

                      {/* PAYMENT DROPDOWN */}
                      <td>
                        <select
                          className={`form-select form-select-sm ${getStatusClass(order.payment_status)}`}
                          style={{ minWidth: "110px" }}
                          value={order.payment_status || "Pending"}
                          disabled={updatingStatus === order.id}
                          onChange={(e) =>
                            handlePaymentChange(order, e.target.value)
                          }
                        >
                          {PAYMENT_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* ORDER STATUS DROPDOWN */}
                      <td>
                        <select
                          className={`form-select form-select-sm ${getStatusClass(order.order_status)}`}
                          style={{ minWidth: "130px" }}
                          value={order.order_status || "Pending"}
                          disabled={updatingStatus === order.id}
                          onChange={(e) =>
                            handleStatusChange(order, e.target.value)
                          }
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingStatus === order.id && (
                          <small className="text-muted">
                            Updating...
                          </small>
                        )}
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-warning"
                            onClick={() => handleEdit(order)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(order.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan="9" className="text-center py-5">
                        <i className="bi bi-inbox fs-1 text-muted"></i>
                        <p className="text-muted mt-2 mb-0">
                          Tidak ada pesanan ditemukan.
                        </p>
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default AdminOrders;
