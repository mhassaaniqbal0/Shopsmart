import { useState } from "react";
import { api, errorMessage } from "../lib/api";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/forgot-password", { email });
      toast.success("If that email exists, a reset link has been sent.");
      setEmail("");
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't send the reset link."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-12">
      <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-2xl shadow-sm w-full max-w-md space-y-6 border border-slate-200">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mb-4 shadow-sm mx-auto">
            <span className="text-white font-bold text-2xl tracking-tight">S</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Forgot Password</h2>
          <p className="text-slate-600">Enter your registered email address</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input
              type="email"
              className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg text-lg font-semibold shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>

        <p className="text-sm text-center text-slate-600 pt-2">
          Remembered your password?{" "}
          <Link to="/login" className="text-primary-700 hover:text-primary-800 font-semibold">Back to login</Link>
        </p>
      </form>
    </div>
  );
}
