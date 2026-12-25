import type { ReactNode } from "react";

interface Props {
  string: string; // Tailwind height of the string it hangs from
  tilt: string;
  lowest?: boolean;
  children: ReactNode;
}

export default function HangingTag({ string, tilt, lowest = false, children }: Props) {
  return (
    <div className={`flex flex-col items-center origin-top ${tilt} w-40 sm:w-56`}>
      <div className={`w-0.5 bg-[#d9d3c3] ${string}`} aria-hidden />
      <div className="w-full -mt-6" style={{ filter: "drop-shadow(0 12px 16px rgb(0 0 0 / 0.28))" }}>
        <div
          className="hanging-tag px-4 sm:px-6 pt-14 pb-6 text-ink"
          style={{ "--paper": lowest ? "#f4b52b" : "#f4f2ea" } as React.CSSProperties}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
