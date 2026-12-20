import { useEffect, useMemo, useRef, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";

type Entry = { slug: string; title: string; summary: string; headings: string[] };

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export default function Search({ index, shortcut = true }: { index: Entry[]; shortcut?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // "/" abre el buscador, Escape lo cierra.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (shortcut && event.key === "/" && !typing) {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return index
      .map((entry) => {
        const haystack = normalize(
          [entry.title, entry.summary, ...entry.headings].join(" "),
        );
        const hit = haystack.indexOf(q);
        if (hit === -1) return null;
        const heading = entry.headings.find((h) => normalize(h).includes(q));
        return { ...entry, heading, score: hit };
      })
      .filter((entry): entry is Entry & { heading?: string; score: number } => entry !== null)
      .sort((a, b) => a.score - b.score)
      .slice(0, 8);
  }, [query, index]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full items-center gap-2 rounded-lg px-1 text-left text-[14px] text-ink-3 transition-colors hover:text-ink"
      >
        <MagnifyingGlass size={16} />
        <span className="flex-1">Buscar</span>
        {shortcut && <kbd className="rounded border border-line px-1.5 text-[11px] font-sans">/</kbd>}
      </button>
    );
  }

  return (
    <div className="rounded-lg bg-ciruela ring-1 ring-line">
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onBlur={() => !query && setOpen(false)}
        placeholder="Buscar…"
        aria-label="Buscar en la guía"
        className="w-full bg-transparent px-3 py-2 text-[14px] text-ink outline-none placeholder:text-ink-3"
      />
      {query && (
        <ul className="max-h-72 overflow-y-auto border-t border-line py-1">
          {results.length === 0 && (
            <li className="px-3 py-2 text-[13px] text-ink-3">Sin resultados.</li>
          )}
          {results.map((entry) => (
            <li key={entry.slug}>
              <a
                href={`/${entry.slug}`}
                className="block px-3 py-2 text-[13px] text-ink hover:bg-line"
              >
                <span className="font-medium">{entry.title}</span>
                {entry.heading && (
                  <span className="block text-[12px] text-ink-3">{entry.heading}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
