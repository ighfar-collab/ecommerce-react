
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api, { setAuthToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const handleProfileUpdate = (event) => {
    setUser(event.detail);
  };

  window.addEventListener("profile-updated", handleProfileUpdate);

  return () => {
    window.removeEventListener(
      "profile-updated",
      handleProfileUpdate
    );
  };
}, []);

  // Periksa token saat aplikasi pertama kali dibuka
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      setAuthToken(token);

      try {
        const response = await api.get("/user");
        setUser(response.data.user ?? response.data);
      } catch (error) {
        localStorage.removeItem("token");
        setAuthToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await api.post("/login", credentials);

    const token =
      response.data.token || response.data.access_token;

    if (!token) {
      throw new Error("Token tidak ditemukan dari response login.");
    }

    localStorage.setItem("token", token);
    setAuthToken(token);

    let loggedInUser = response.data.user;

    if (!loggedInUser) {
      const userResponse = await api.get("/user");
      loggedInUser = userResponse.data.user ?? userResponse.data;
    }

    setUser(loggedInUser);

    return loggedInUser;
  };

  // Register
  const register = async (data) => {
    const response = await api.post("/register", data);

    // Jika API register langsung mengembalikan token
    const token =
      response.data.token || response.data.access_token;

    if (token) {
      localStorage.setItem("token", token);
      setAuthToken(token);

      const userResponse = await api.get("/user");
      setUser(userResponse.data.user ?? userResponse.data);
    }

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout API:", error);
    } finally {
      localStorage.removeItem("token");
      setAuthToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
