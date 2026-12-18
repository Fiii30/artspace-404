import { createContext, useContext, useEffect, useState } from "react";
import {
  login as loginRequest,
  logout as logoutRequest,
} from "../services/authService";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("pgm_token"));
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Saat aplikasi dibuka, pastikan token masih sah.
  useEffect(() => {
    let active = true;

    async function verify() {
      const stored = localStorage.getItem("pgm_token");

      if (!stored) {
        if (active) setChecking(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (active) {
          setUser(response.data.user);
          setToken(stored);
        }
      } catch {
        if (active) {
          localStorage.removeItem("pgm_token");
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    const data = await loginRequest(email, password);

    localStorage.setItem("pgm_token", data.token);
    setToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    await logoutRequest();
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        checking,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
