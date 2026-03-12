import React, { createContext, useContext, useState, useCallback } from "react";

export type UserRole = "guest" | "member" | "admin";

interface AuthContextType {
  isLoggedIn: boolean;
  userRole: UserRole;
  userName: string;
  userEmail: string;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("guest");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const login = useCallback((email: string, password: string) => {
    // Simulated auth: admin@polybase.com / admin123 → Admin, anything else → Member
    if (email === "admin@polybase.com" && password === "admin123") {
      setIsLoggedIn(true);
      setUserRole("admin");
      setUserName("Admin User");
      setUserEmail(email);
      return true;
    }
    if (email && password) {
      setIsLoggedIn(true);
      setUserRole("member");
      setUserName(email.split("@")[0]);
      setUserEmail(email);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setUserRole("guest");
    setUserName("");
    setUserEmail("");
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, userRole, userName, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
