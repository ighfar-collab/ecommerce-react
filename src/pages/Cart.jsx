
import React from "react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function Cart() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalPrice,
  } = useCart();

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Shopping Cart</h2>

      {cart.length === 0 ? (
        <div className="text-center py-5">
          <h4>Your cart is empty</h4>
          <p className="text-muted">Start shopping now!</p>
        </div>
      ) : (
        <>
          {cart.map((item) => (
            <div
              className="card mb-3 p-3"
              key={item.id}
            >
              <div className="row align-items-center">
                <div className="col-3 col-md-2">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="img-fluid rounded"
                  />
                </div>

                <div className="col-9 col-md-4">
                  <h6>{item.name}</h6>
                  <strong>
                    Rp {item.price.toLocaleString("id-ID")}
                  </strong>
                </div>

                <div className="col-6 col-md-3 mt-3 mt-md-0">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="col-6 col-md-3 text-end mt-3 mt-md-0">
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="text-end mt-4">
            <h4>
              Total: Rp {totalPrice.toLocaleString("id-ID")}
            </h4>
          </div>
        </>
      )}
      <div className="text-end mt-3">
  <Link to="/checkout" className="btn btn-primary btn-lg">
    Proceed to Checkout →
  </Link>
</div>
    </div>
  );
}

export default Cart;
