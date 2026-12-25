import { useEffect, useState } from "react";
import { api, errorMessage } from "../lib/api";
import { useSearchParams, useNavigate } from "react-router-dom";
import AuthLayout, { Field } from "../components/AuthLayout";
import toast from "react-hot-toast";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const navigate = useNavigate();

  const id = params.get("id");
  const token = params.get("token");

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirm) return toast.error("Please fill all fields");
    if (newPassword !== confirm) return toast.error("Passwords do not match");
    if (newPassword.length < 8) return toast.error("Password must be at least 8 characters");

    try {
      await api.post("/auth/reset-password", {
        id,
        token,
        newPassword,
      });
      toast.success("Password changed");
      navigate("/login");
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't reset your password."));
    }
  };

  useEffect(() => {
    if (!id || !token) toast.error("Invalid or missing reset link");
  }, [id, token]);

  return (
    <AuthLayout title="Choose a new password" intro="Use 8 characters or more" onSubmit={handleReset}>
      <Field label="New password" id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      <Field label="Repeat new password" id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button type="submit" className="btn-primary w-full h-11">Save password</button>
    </AuthLayout>
  );
}
