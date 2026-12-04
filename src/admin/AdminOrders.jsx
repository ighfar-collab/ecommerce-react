
import React, { useState } from "react";

function AdminOrders() {
  const [orders, setOrders] = useState(() =>
    JSON.parse(localStorage.getItem("shoppro-orders") || "[]")
  );

  const updateStatus = (id, status) => {
    const updated = orders.map((order) =>
      order.id === id ? { ...order, status } : order
    );

    setOrders(updated);
    localStorage.setItem("shoppro-orders", JSON.stringify(updated));
  };

  return (
    <div>
      <h2 className="fw-bold">Order Management</h2>
      <p className="text-muted">Manage customer orders.</p>

      <div className="card p-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.customer.name}</td>

                  <td>
                    {new Date(order.date).toLocaleDateString("id-ID")}
                  </td>

                  <td>
                    Rp {order.total.toLocaleString("id-ID")}
                  </td>

                  <td>
                    <span className="badge bg-warning text-dark">
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}

              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No orders available.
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

export default AdminOrders;


