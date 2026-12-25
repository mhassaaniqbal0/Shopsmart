import { useState } from "react";
import { api, errorMessage } from "../lib/api";
import { Link } from "react-router-dom";
import AuthLayout, { Field } from "../components/AuthLayout";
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
    <AuthLayout title="Reset your password" intro="Enter your account email and we'll send you a link" onSubmit={handleSubmit}>
      <Field label="Email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" disabled={loading} className="btn-primary w-full h-11">
        {loading ? "Sending" : "Send reset link"}
      </button>
      <p className="text-sm"><Link to="/login" className="link">Back to log in</Link></p>
    </AuthLayout>
  );
}
