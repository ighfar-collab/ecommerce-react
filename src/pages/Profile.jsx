
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Profile() {
  const { user } = useAuth();

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/profile", form);

      // Update data user di AuthContext
      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: response.data.user,
        })
      );

      setMessage("Profile updated successfully!");
      setEditing(false);

    } catch (err) {
      const errors = err.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">
                <div
                  className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3"
                  style={{
                    width: 80,
                    height: 80,
                    fontSize: 32,
                  }}
                >
                  <i className="bi bi-person"></i>
                </div>

                <h3 className="fw-bold">My Profile</h3>
                <p className="text-muted">
                  Manage your account information
                </p>
              </div>

              {message && (
                <div className="alert alert-success">
                  {message}
                </div>
              )}

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={form.name}
                    onChange={handleChange}
                    disabled={!editing || loading}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                    disabled={!editing || loading}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Account Role
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={user.role}
                    disabled
                  />
                </div>

                {!editing ? (
                  <button
                    type="button"
                    className="btn btn-primary w-100"
                    onClick={() => {
                      setMessage("");
                      setError("");
                      setEditing(true);
                    }}
                  >
                    <i className="bi bi-pencil-square me-2"></i>
                    Edit Profile
                  </button>
                ) : (
                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary flex-grow-1"
                      disabled={loading}
                    >
                      {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      disabled={loading}
                      onClick={() => {
                        setForm({
                          name: user.name,
                          email: user.email,
                        });
                        setEditing(false);
                        setError("");
                        setMessage("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;


