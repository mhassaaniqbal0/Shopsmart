import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VoiceOfCustomer = lazy(() => import("./pages/VoiceOfCustomer"));
const WishlistPage = lazy(() => import("./pages/Wishlist"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Wholesale = lazy(() => import("./pages/Wholesale"));
const Account = lazy(() => import("./pages/Account"));
const SharedWishlist = lazy(() => import("./pages/SharedWishlist"));

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-medium">Page not found</h1>
      <Link to="/" className="link">Go to search</Link>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/voice-of-customer" element={<VoiceOfCustomer />} />
        <Route path="/wholesale" element={<Wholesale />} />
        <Route path="/account" element={<Account />} />
        <Route path="/dashboard" element={<Navigate to="/account" replace />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/wishlist/shared/:token" element={<SharedWishlist />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
