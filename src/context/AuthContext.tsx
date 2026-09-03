import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";

export interface User {
  _id?: string;
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  coins?: number;
  loyaltyPoints?: number;
  purchaseCount?: number;
  promotedProducts?: string[];
  role?: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  recordPurchase: () => Promise<void>;
  promoteProduct: (cost: number, productId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Initialize from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // Ensure default values for new fields
        if (parsedUser.coins === undefined) parsedUser.coins = 0;
        if (parsedUser.loyaltyPoints === undefined) parsedUser.loyaltyPoints = 0;
        if (parsedUser.purchaseCount === undefined) parsedUser.purchaseCount = 0;
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
      }
    }

    // Add axios interceptor to handle 401 errors globally
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          console.warn("Unauthorized request detected (401). Logging out...");
          logout();
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = (newToken: string, newUser: User) => {
    // Initialize new user fields
    const initializedUser = {
      ...newUser,
      coins: newUser.coins || 0,
      loyaltyPoints: newUser.loyaltyPoints || 0,
      purchaseCount: newUser.purchaseCount || 0,
    };
    setToken(newToken);
    setUser(initializedUser);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(initializedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-changed"));
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const recordPurchase = async () => {
    if (!user || !token) return;
    
    try {
      // Assuming backend runs on port 5000
      const res = await axios.post<User | { success: boolean, user: User }>("http://localhost:5000/api/user/purchase", {}, {
        headers: { Authorization: `Bearer ${token}` } 
      });

      const updatedUser = 'success' in res.data ? res.data.user : res.data;
      if (updatedUser) {
        updateUser(updatedUser);
      }
    } catch (error: any) {
      console.error("Purchase error:", error);
      alert(error.response?.data?.message || "Error recording purchase");
    }
  };

  const promoteProduct = async (cost: number, productId: string): Promise<boolean> => {
    if (!user || !token) return false;
    
    try {
      const res = await axios.post<User | { success: boolean, user: User }>("http://localhost:5000/api/user/promote", 
        { productId, cost },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedUser = 'success' in res.data ? res.data.user : res.data;
      if (updatedUser) {
        updateUser(updatedUser);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error("Promote error:", error);
      alert(error.response?.data?.message || "Error promoting product");
      return false;
    }
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
        updateUser,
        recordPurchase,
        promoteProduct,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};




