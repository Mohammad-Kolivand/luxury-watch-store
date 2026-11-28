import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [access, setAccess] = useState(() => localStorage.getItem("access"));
  const [username, setUsername] = useState(() => localStorage.getItem("username") || "");

  useEffect(() => {
    const logoutOnExpiry = () => {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("username");
      setAccess(null);
      setUsername("");
    };
    window.addEventListener("auth-expired", logoutOnExpiry);
    return () => window.removeEventListener("auth-expired", logoutOnExpiry);
  }, []);

  async function login(values) {
    const response = await api.post("/token/", values);
    localStorage.setItem("access", response.data.access);
    localStorage.setItem("refresh", response.data.refresh);
    localStorage.setItem("username", values.username);
    setAccess(response.data.access);
    setUsername(values.username);
  }

  function logout() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    setAccess(null);
    setUsername("");
  }

  const value = useMemo(() => ({
    isAuthenticated: Boolean(access), username, login, logout
  }), [access, username]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
