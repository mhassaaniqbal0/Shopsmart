import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VoiceOfCustomer = lazy(() => import("./pages/VoiceOfCustomer"));
const WishlistPage = lazy(() => import("./pages/Wishlist"));
const SharedWishlist = lazy(() => import("./pages/SharedWishlist"));

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="text-primary-700 font-semibold hover:underline">Go to search</Link>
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
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/wishlist/shared/:token" element={<SharedWishlist />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
