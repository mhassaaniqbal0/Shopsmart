import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useAuth, type User } from "../context/AuthContext";
import { api, errorMessage } from "../lib/api";

const GOOGLE_ENABLED = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const signIn = async (path: string, body: object) => {
    setLoading(true);
    try {
      const { data } = await api.post<{ token: string; user: User }>(path, body);
      login(data.token, data.user);
      navigate("/");
    } catch (err) {
      toast.error(errorMessage(err, "Login failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Please enter both email and password.");
    signIn("/auth/login", { email, password });
  };

  const handleGoogle = ({ credential }: CredentialResponse) => {
    if (credential) signIn("/auth/google", { idToken: credential });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-12">
      <form onSubmit={handleLogin} className="bg-white p-8 md:p-10 rounded-2xl shadow-sm w-full max-w-md space-y-6 border border-slate-200">
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto bg-primary-600 rounded-xl flex items-center justify-center mb-4 shadow-sm">
            <span className="text-white font-bold text-2xl tracking-tight">S</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-600">Sign in to continue to ShopSmart</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg text-white font-semibold shadow-sm transition-colors ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-primary-600 hover:bg-primary-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="flex justify-between items-center text-sm pt-2">
          <Link to="/register" className="text-primary-700 hover:text-primary-800 font-medium">Create account</Link>
          <Link to="/forgot-password" className="text-slate-600 hover:text-slate-900">Forgot password?</Link>
        </div>

        {GOOGLE_ENABLED && (
          <>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-slate-500">Or continue with</span>
          </div>
        </div>

        <div className="text-center">
          <div className="inline-block">
            <GoogleLogin onSuccess={handleGoogle} onError={() => toast.error("Google sign-in failed.")} />
          </div>
        </div>
          </>
        )}
      </form>
    </div>
  );
}
