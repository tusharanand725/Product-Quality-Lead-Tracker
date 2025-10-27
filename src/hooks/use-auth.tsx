"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

type User = {
  email: string;
  role: "Admin" | "Viewer";
};

type AuthContextType = {
  user: User | null;
  login: (data: User) => void;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Try to load user from session storage on initial load
    try {
      const storedUser = sessionStorage.getItem("pql-user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from session storage", error);
      sessionStorage.removeItem("pql-user");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback((data: User) => {
    setUser(data);
    sessionStorage.setItem("pql-user", JSON.stringify(data));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem("pql-user");
    router.push("/");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
