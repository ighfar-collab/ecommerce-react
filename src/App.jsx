import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Customer Pages
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import TransactionHistory from "./pages/TransactionHistory";
import Profile from "./pages/Profile";
import { WishlistProvider } from "./context/WishlistContext";
import Wishlist from "./pages/Wishlist";

// Admin Pages
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminCustomers from "./pages/AdminCustomers";
import SalesReport from "./pages/SalesReport";

// Other Pages
import ApiTest from "./pages/ApiTest";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
           <WishlistProvider>
          <Routes>

            {/* =========================
                PUBLIC CUSTOMER STORE
            ========================= */}

            <Route
              path="/"
              element={
                <>
                  <Navbar />
                  <Home />
                  <Footer />
                </>
              }
            />



            <Route
              path="/cart"
              element={
                <>
                  <Navbar />
                  <Cart />
                  <Footer />
                </>
              }
            />

            <Route
              path="/product/:id"
              element={
                <>
                  <Navbar />
                  <ProductDetail />
                  <Footer />
                </>
              }
            />

            {/* =========================
                AUTHENTICATION
            ========================= */}

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route path="/wishlist" element={<Wishlist />} />

            {/* =========================
                PROTECTED CUSTOMER
            ========================= */}

            <Route element={<ProtectedRoute />}>
              <Route
                path="/checkout"
                element={
                  <>
                    <Navbar />
                    <Checkout />
                    <Footer />
                  </>
                }
              />

              <Route
                path="/orders"
                element={
                  <>
                    <Navbar />
                    <Orders />
                    <Footer />
                  </>
                }
              />
              <Route
  path="/profile"
  element={
    <>
      <Navbar />
      <Profile />
      <Footer />
    </>
  }
/>

              <Route
                path="/orders/:id"
                element={<OrderDetail />}
              />

              <Route
                path="/transactions"
                element={<TransactionHistory />}
              />
            </Route>

            {/* =========================
                ADMIN PANEL
            ========================= */}

            <Route element={<ProtectedRoute role="admin" />}>
              <Route
                path="/admin"
                element={<AdminLayout />}
              >
                <Route
                  index
                  element={<AdminDashboard />}
                />

                <Route
                  path="products"
                  element={<AdminProducts />}
                />

                <Route
                  path="orders"
                  element={<AdminOrders />}
                />

                <Route
                  path="customers"
                  element={<AdminCustomers />}
                />

                <Route
                  path="sales-report"
                  element={<SalesReport />}
                />
              </Route>
            </Route>

            {/* =========================
                OTHER
            ========================= */}

            <Route
              path="/api-test"
              element={<ApiTest />}
            />

          </Routes>
           </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
