import { useEffect, useRef, useState } from "react";
import { Clock, Mic, Search, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";

const POPULAR = ["iPhone 15", "HP laptop", "AirPods Pro", "Samsung Galaxy", "Smart watch"];
const RECENT_KEY = "recentSearches";

interface Recognition {
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onend: () => void;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
const speechWindow = window as unknown as SpeechWindow;
const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export default function SearchBar({ value, onSearch }: { value: string; onSearch: (q: string) => void }) {
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setText(value), [value]);
  useEffect(() => () => recognition.current?.stop(), []);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submit = (raw: string) => {
    const q = raw.trim();
    if (q.length < 2) return;
    const next = [q, ...recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    setRecent(next);
    setText(q);
    setOpen(false);
    onSearch(q);
  };

  const listen = () => {
    if (!SpeechRecognition) return;
    if (listening) return recognition.current?.stop();
    const r = new SpeechRecognition();
    r.lang = "en-US";
    r.onresult = (e) => submit(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    recognition.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      toast.error("Voice search couldn't start.");
    }
  };

  const typed = text.trim().toLowerCase();
  const matches = (s: string) => !typed || s.toLowerCase().includes(typed);
  const items = [
    ...recent.filter(matches).map((label) => ({ label, Icon: Clock })),
    ...POPULAR.filter((p) => matches(p) && !recent.includes(p)).map((label) => ({ label, Icon: TrendingUp })),
  ];

  return (
    <div ref={box} className="relative w-full text-ink">
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-ink-3" strokeWidth={1.5} aria-hidden />
          <input
            type="search"
            aria-label="Search for a product"
            maxLength={80}
            className="w-full h-12 pl-11 pr-12 rounded-lg bg-white placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-marigold"
            placeholder="Product name or model"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          />
          {SpeechRecognition && (
            <button
              type="button"
              onClick={listen}
              aria-label={listening ? "Stop listening" : "Search by voice"}
              className={`absolute right-1 top-1 h-10 w-10 flex items-center justify-center rounded-md ${listening ? "text-bad" : "text-ink-3 hover:text-ink"}`}
            >
              <Mic className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
          )}
        </div>
        <button className="btn h-12 px-5 text-base bg-marigold text-ink hover:bg-marigold-dark">
          Search
        </button>
      </form>

      {open && items.length > 0 && (
        <ul className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-line z-30 p-1 text-left">
          {items.map(({ label, Icon }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => submit(label)}
                className="w-full text-left h-10 px-3 rounded-lg hover:bg-raised flex items-center gap-3 transition-colors duration-150"
              >
                <Icon className="h-4 w-4 text-ink-3" strokeWidth={1.5} aria-hidden />
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
