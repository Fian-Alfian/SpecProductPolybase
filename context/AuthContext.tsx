"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import Cookies from "js-cookie";

export type UserRole = "guest" | "member" | "admin";

interface AuthContextType {
  isLoggedIn: boolean;
  userRole: UserRole;
  userName: string;
  userEmail: string;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isLoading: boolean; // Tambahkan loading state
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("guest");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // EFEEK UNTUK REFRESH (Persistence)
  useEffect(() => {
    const savedData = localStorage.getItem("polybase_auth");
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setIsLoggedIn(true);
      setUserRole(parsed.role);
      setUserName(parsed.name);
      setUserEmail(parsed.email);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((email: string, password: string) => {
    let role: UserRole = "member";
    let name = email.split("@")[0];

    if (email === "admin@polybase.com" && password === "admin123") {
      role = "admin";
      name = "Admin User";
    }

    // PENTING: Set Cookie TERLEBIH DAHULU agar Middleware langsung tahu
    Cookies.set("is_logged_in", "true", { expires: 7, path: '/' });
    Cookies.set("user_role", role, { expires: 7, path: '/' });
    
    // Baru kemudian set localStorage dan State
    localStorage.setItem("polybase_auth", JSON.stringify({ role, name, email }));
    
    setIsLoggedIn(true);
    setUserRole(role);
    setUserName(name);
    setUserEmail(email);

    return true;
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setUserRole("guest");
    setUserName("");
    setUserEmail("");
    
    // Hapus semua jejak
    Cookies.remove("is_logged_in");
    Cookies.remove("user_role");
    localStorage.removeItem("polybase_auth");
    window.location.href = "/";
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, userRole, userName, userEmail, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};