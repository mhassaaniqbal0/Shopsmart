// src/App.tsx
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import SellerProfile from "./pages/SellerProfile";
import VoiceOfCustomer from "./pages/VoiceOfCustomer";
import WishlistPage from "./pages/Wishlist";
import WholesaleMarket from "./pages/WholesaleMarket";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/seller/:platform/:name" element={<SellerProfile />} />
      <Route path="/voice-of-customer" element={<VoiceOfCustomer />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/wholesale" element={<WholesaleMarket />} />
    </Routes>
  );
}

export default App;
