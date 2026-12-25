import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import AuthLayout, { Field } from "../components/AuthLayout";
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
    <AuthLayout title="Log in" intro="Your wishlists and community posts are waiting" onSubmit={handleLogin}>
      <Field label="Email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password" id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" disabled={loading} className="btn-primary w-full h-11">
        {loading ? "Logging in" : "Log in"}
      </button>
      {GOOGLE_ENABLED && <GoogleLogin onSuccess={handleGoogle} onError={() => toast.error("Google sign-in failed.")} />}
      <div className="flex justify-between text-sm">
        <Link to="/register" className="link">Create account</Link>
        <Link to="/forgot-password" className="link">Forgot password</Link>
      </div>
    </AuthLayout>
  );
}
