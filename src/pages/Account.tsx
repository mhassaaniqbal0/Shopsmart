import { Link, Navigate, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-4xl font-medium">Your account</h1>
        <dl className="panel mt-8 max-w-xl divide-y divide-line">
          {[["Name", user.name], ["Email", user.email]].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 p-4">
              <dt className="text-ink-2">{label}</dt>
              <dd className="font-medium min-w-0 break-words text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3 mt-6">
          <Link to="/wishlist" className="btn-primary">Your wishlists</Link>
          <Link to="/forgot-password" className="btn-quiet">Change password</Link>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="btn-quiet"
          >
            Log out
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
