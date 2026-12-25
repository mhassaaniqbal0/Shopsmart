import { Package } from "lucide-react";

export default function ProductImage({ src, className }: { src: string; className: string }) {
  return (
    <div className={`flex items-center justify-center shrink-0 overflow-hidden rounded-lg ${src ? "bg-white" : "bg-page"} ${className}`}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
      ) : (
        <Package className="h-6 w-6 text-ink-3" strokeWidth={1.5} aria-hidden />
      )}
    </div>
  );
}
