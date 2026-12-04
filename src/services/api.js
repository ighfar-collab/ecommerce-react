import axios from "axios";

const api = axios.create({
  baseURL: "https://api-shoppro.sibisadigital.com/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

const savedToken = localStorage.getItem("token");

if (savedToken) {
  setAuthToken(savedToken);
}

export default api;