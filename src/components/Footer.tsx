import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-8 text-sm text-slate-600">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 justify-between">
        <p className="max-w-xl">
          ShopSmart is a student project. Prices come from public store pages and can change, so check the store before you buy.
          It is not affiliated with any store.
        </p>
        <Link to="/voice-of-customer" className="font-semibold hover:text-slate-900">Community and feedback</Link>
      </div>
    </footer>
  );
}
