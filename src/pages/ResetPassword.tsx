import { useEffect, useState } from "react";
import { api, errorMessage } from "../lib/api";
import { useSearchParams, useNavigate } from "react-router-dom";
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
      toast.success("Password reset successful!");
      navigate("/login");
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't reset your password."));
    }
  };

  useEffect(() => {
    if (!id || !token) toast.error("Invalid or missing reset link");
  }, [id, token]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-12">
      <form onSubmit={handleReset} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 w-full max-w-sm space-y-5">
        <h2 className="text-2xl font-bold text-center text-slate-900">Reset Password</h2>

        <input
          type="password"
          className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <input
          type="password"
          className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Confirm Password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        <button
          type="submit"
          className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg text-lg font-semibold transition-colors"
        >
          Reset Password
        </button>
      </form>
    </div>
  );
}
