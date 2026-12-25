import { Link } from "react-router-dom";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 font-display text-lg font-semibold ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" className={`h-6 w-6 ${light ? "text-marigold" : "text-bottle"}`} aria-hidden>
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 4h16a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H12L2 16zM12 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
        />
      </svg>
      ShopSmart
    </Link>
  );
}
