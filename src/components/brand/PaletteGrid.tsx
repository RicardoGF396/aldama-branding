import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";

type Color = { name: string; hex: string; rgb: string; cmyk: string; role: string };
type Mode = "HEX" | "RGB" | "CMYK";

/** Luminancia relativa para decidir si el texto va en ciruela o en papel. */
const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

const value = (color: Color, mode: Mode) =>
  mode === "HEX" ? color.hex : mode === "RGB" ? color.rgb : color.cmyk;

export default function PaletteGrid({ colors }: { colors: Color[] }) {
  const [mode, setMode] = useState<Mode>("HEX");
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <div className="inline-flex rounded-full bg-rail p-1 ring-1 ring-line" role="tablist" aria-label="Modo de color">
          {(["HEX", "RGB", "CMYK"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium tracking-[0.04em] transition-colors ${mode === m ? "bg-papel/[0.12] text-ink" : "text-ink-3 hover:text-ink"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Ciruela y papel mandan: van más grandes. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-[300px_220px]">
        {colors.map((color, i) => {
          const light = isLight(color.hex);
          const text = value(color, mode);
          const big = i < 2;
          return (
            <button
              key={color.hex}
              type="button"
              onClick={() => copy(text)}
              aria-label={`Copiar ${color.name} ${text}`}
              className={`group relative flex min-h-48 flex-col justify-between rounded-xl p-5 text-left ring-1 ring-line transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${big ? "md:col-span-2" : ""} ${color.hex === "#2D0820" ? "ring-papel/25!" : ""}`}
              style={{ background: color.hex, color: light ? "#2D0820" : "#F7F2EE" }}
            >
              <span className="flex items-start justify-between gap-3">
                <span className={big ? "font-display text-[32px] leading-none font-medium tracking-[-0.02em]" : "text-[15px] font-medium"}>
                  {color.name}
                </span>
                {copied === text ? (
                  <Check size={16} />
                ) : (
                  <Copy size={16} className="opacity-0 transition-opacity group-hover:opacity-70" />
                )}
              </span>
              <span>
                <span className="block text-[13px] tabular-nums">{copied === text ? "Copiado" : text}</span>
                <span className="mt-1 block max-w-[30ch] text-[12px] opacity-70">{color.role}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
