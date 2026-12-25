import { useState } from "react";
import { api, errorMessage } from "../lib/api";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import AuthLayout, { Field } from "../components/AuthLayout";
import { useAuth, type User } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post<{ token: string; user: User }>("/auth/signup", { name, email, password });
      login(data.token, data.user);
      toast.success("Account created");
      navigate("/");
    } catch (err) {
      toast.error(errorMessage(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create account" intro="Save products to wishlists and join the community" onSubmit={handleRegister}>
      <Field label="Full name" id="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <Field label="Email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password, 8 characters or more" id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" disabled={loading} className="btn-primary w-full h-11">
        {loading ? "Creating account" : "Create account"}
      </button>
      <p className="text-sm text-ink-2">
        Already have an account? <Link to="/login" className="link">Log in</Link>
      </p>
    </AuthLayout>
  );
}
