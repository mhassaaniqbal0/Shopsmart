import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-line px-4 sm:px-6 py-8 text-sm text-ink-2">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row gap-4 justify-between">
        <p className="max-w-xl">
          ShopSmart is a student project. Prices come from public store pages and can change, so check the store before you buy.
          It is not affiliated with any store.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 shrink-0">
          <Link to="/voice-of-customer" className="link">Community and feedback</Link>
          <Link to="/privacy" className="link">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
