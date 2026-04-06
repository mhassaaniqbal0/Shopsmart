// src/pages/Login.tsx
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // 2FA states
  const [twoFactorMode, setTwoFactorMode] = useState<boolean>(false);
  const [twoFactorToken, setTwoFactorToken] = useState<string>("");
  const [otp, setOtp] = useState<string>("");

  const navigate = useNavigate();
  const { login } = useAuth();
  const API = "http://localhost:5000/api/auth";

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  // ==================== LOGIN HANDLER ====================
  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }
    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post<any>(`${API}/login`, { email, password });

      if (res.data?.twoFactorRequired) {
        setTwoFactorMode(true);
        setTwoFactorToken(res.data.twoFactorToken);
        toast("2FA code sent to your email. Enter it below.");
        setLoading(false);
        return;
      }

      const token = res.data.token;
      let user = res.data.user ?? null;

      // If no user data, try to decode from token
      if (!user && token) {
        try {
          const decoded: any = jwtDecode(token as unknown as string);
          const name = decoded?.name ?? decoded?.email ?? "";
          const emailFromToken = decoded?.email ?? "";
          user = { name, email: emailFromToken };
        } catch {
          // ignore decode errors
        }
      }

      // Store user credentials in context
      if (token && user) {
        login(token, user);
      }

      toast.success(`Welcome back${user?.name ? `, ${user.name}` : "!"}`);
      
      // Small delay before navigation to ensure state is updated
      setTimeout(() => {
        navigate("/");
      }, 200);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== VERIFY OTP ====================
  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the OTP code.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post<any>(`${API}/2fa/verify`, {
        twoFactorToken,
        code: otp,
      });

      const token = res.data.token;
      const user = res.data.user ?? null;

      // Store user credentials in context
      if (token && user) {
        login(token, user);
      }

      toast.success("Login successful!");
      setTwoFactorMode(false);
      setTwoFactorToken("");
      setOtp("");
      navigate("/");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== GOOGLE LOGIN ====================
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      toast.error("Google sign-in failed (no token).");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post<any>(`${API}/google`, { idToken });
      const token = res.data.token;
      const user = res.data.user ?? null;

      // Store user credentials in context
      if (token && user) {
        login(token, user);
      }

      toast.success("Signed in with Google!");
      navigate("/");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google sign-in cancelled or failed.");
  };

  const cancelTwoFactor = () => {
    setTwoFactorMode(false);
    setTwoFactorToken("");
    setOtp("");
  };

  // ==================== RENDER ====================
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 px-4 py-12">
      <div className="bg-white p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-md space-y-6 border border-gray-100">
        {!twoFactorMode ? (
          <>
            <div className="text-center mb-6">
              <div className="inline-block w-16 h-16 bg-gradient-to-br from-primary-600 via-primary-500 to-secondary-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary-500/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <span className="text-white font-extrabold text-3xl relative z-10 tracking-tight drop-shadow-lg">S</span>
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-2">
                Welcome Back
              </h2>
              <p className="text-gray-600">Sign in to continue to ShopSmart</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                />
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-semibold shadow-lg transition-all ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 transform hover:-translate-y-0.5"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <div className="flex justify-between items-center text-sm pt-2">
              <a href="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Create account
              </a>
              <a href="/forgot-password" className="text-gray-600 hover:text-gray-900">
                Forgot password?
              </a>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="text-center">
              <div className="inline-block">
                <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-6">
              <div className="inline-block w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                <span className="text-white text-2xl">🔐</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Two-Factor Authentication</h2>
              <p className="text-sm text-gray-600">
                A 6-digit code was sent to your email. It expires in 5 minutes.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter OTP Code</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-center text-2xl tracking-widest"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className={`flex-1 py-3 rounded-lg text-white font-semibold shadow-lg transition-all ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 transform hover:-translate-y-0.5"
                }`}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

              <button
                onClick={cancelTwoFactor}
                className="flex-1 py-3 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all font-semibold"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
