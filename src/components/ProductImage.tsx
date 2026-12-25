import { Package } from "lucide-react";

export default function ProductImage({ src, className }: { src: string; className: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
      ) : (
        <Package className="h-10 w-10 text-slate-300" strokeWidth={1.25} aria-hidden />
      )}
    </div>
  );
}
