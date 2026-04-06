import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
export interface User {
  _id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  coins?: number;
  loyaltyPoints?: number;
  purchaseCount?: number;
  promotedProducts?: string[];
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
      const res = await axios.post("http://localhost:5000/api/user/purchase", {}, {
        headers: { Authorization: token } 
      });

      if (res.data.success) {
        alert(res.data.message);
        updateUser(res.data.user);
      }
    } catch (error: any) {
      console.error("Purchase error:", error);
      alert(error.response?.data?.message || "Error recording purchase");
    }
  };

  const promoteProduct = async (cost: number, productId: string): Promise<boolean> => {
    if (!user || !token) return false;
    
    try {
      const res = await axios.post("http://localhost:5000/api/user/promote", 
        { productId, cost },
        { headers: { Authorization: token } }
      );

      if (res.data.success) {
        // alert(res.data.message); // Optional: let the UI handle success message
        updateUser(res.data.user);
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




