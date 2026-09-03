import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function TwoFactor() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const handleSendCode = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/send-otp", { email });
      toast.success("OTP sent to your email.");
    } catch (err) {
      toast.error("Failed to send OTP");
    }
  };

  const handleVerifyCode = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/verify-otp", { email, code });
      localStorage.setItem("token", res.data.token);
      toast.success("2FA verified successfully.");
      navigate("/");
    } catch (err) {
      toast.error("Invalid OTP");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-12">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 w-full max-w-sm space-y-5">
        <h2 className="text-2xl font-bold text-center text-slate-900">Two-Factor Authentication</h2>

        <input
          type="email"
          className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button onClick={handleSendCode} className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition-colors">
          Send OTP
        </button>

        <input
          type="text"
          className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Enter OTP"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button onClick={handleVerifyCode} className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition-colors">
          Verify OTP
        </button>
      </div>
    </div>
  );
}
