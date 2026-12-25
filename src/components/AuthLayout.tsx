import type { InputHTMLAttributes, ReactNode } from "react";
import HangingTag from "./HangingTag";
import Logo from "./Logo";

export function Field({ label, id, ...input }: { label: string; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} required className="field" {...input} />
    </div>
  );
}

interface Props {
  title: string;
  intro: string;
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
}

export default function AuthLayout({ title, intro, onSubmit, children }: Props) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <main className="flex flex-col px-4 sm:px-8 py-6">
        <Logo />
        <form onSubmit={onSubmit} noValidate className="w-full max-w-sm m-auto py-12 space-y-5">
          <div className="pb-3">
            <h1 className="text-4xl font-medium">{title}</h1>
            <p className="mt-2 text-ink-2">{intro}</p>
          </div>
          {children}
        </form>
      </main>
      <aside className="hidden lg:flex justify-center bg-bottle" aria-hidden>
        <HangingTag string="h-[30vh]" tilt="-rotate-2">
          <p className="font-display text-2xl leading-7 font-medium">Save it now, buy it when you're ready</p>
          <p className="mt-6 pt-3 border-t border-ink/15 text-sm text-ink-2">Keep products from both stores in one wishlist and share it by link</p>
        </HangingTag>
      </aside>
    </div>
  );
}
