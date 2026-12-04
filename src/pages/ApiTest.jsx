
import React, { useEffect, useState } from "react";
import api from "../services/api";

function ApiTest() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/products")
      .then((response) => {
        setProducts(response.data.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to connect API"
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading API...</p>;

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="container py-5">
      <h2>Laravel API Connection</h2>

      <div className="alert alert-success">
        Successfully connected to Laravel API!
      </div>

      <p>Total Products: {products.length}</p>

      {products.map((product) => (
        <div className="card p-3 mb-2" key={product.id}>
          <strong>{product.name}</strong>
          <span>
            Rp {Number(product.price).toLocaleString("id-ID")}
          </span>
        </div>
      ))}
    </div>
  );
}

export default ApiTest;
