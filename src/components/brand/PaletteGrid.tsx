import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";

type Color = { name: string; hex: string; rgb: string; cmyk: string; role: string };
type Mode = "HEX" | "RGB" | "CMYK";

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
/** Claros (papel, rosa, durazno) a la derecha; el resto a la izquierda. */
const isLight = (hex: string) => luma(hex) > 0.6;
/** Texto ciruela salvo en los oscuros: en brasa el manual pide ciruela. */
const darkText = (hex: string) => luma(hex) > 0.4;

const value = (color: Color, mode: Mode) =>
  mode === "HEX" ? color.hex : mode === "RGB" ? color.rgb : color.cmyk;

/**
 * Como Northmark: el color principal en grande arriba; debajo, los oscuros
 * en una columna y los claros en otra. Clic en una tarjeta copia el valor.
 */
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

  const [lead, ...rest] = colors;
  const darks = rest.filter((c) => !isLight(c.hex));
  const lights = rest.filter((c) => isLight(c.hex));

  const Card = ({ color, big = false }: { color: Color; big?: boolean }) => {
    const light = darkText(color.hex);
    const text = value(color, mode);
    const done = copied === text;
    return (
      <button
        type="button"
        onClick={() => copy(text)}
        aria-label={`Copiar ${color.name} ${text}`}
        className={`group flex flex-1 flex-col justify-between rounded-lg border p-4 text-left transition-[filter] duration-300 hover:brightness-110 md:p-5 ${big ? "min-h-[180px] md:min-h-[260px]" : "min-h-[84px] md:min-h-[120px]"}`}
        style={{
          background: color.hex,
          color: light ? "#2D0820" : "#F7F2EE",
          borderColor: light ? "rgb(45 8 32 / 0.18)" : "rgb(247 242 238 / 0.14)",
        }}
      >
        <span className="flex items-start justify-between gap-3">
          <span className={big ? "text-[15px] font-medium md:text-[17px]" : "text-[13px] font-medium md:text-[14px]"}>
            {color.name}
          </span>
          {done ? (
            <Check size={15} aria-hidden="true" />
          ) : (
            <Copy size={15} aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-60" />
          )}
        </span>
        <span className="mt-6 block">
          {big && <span className="mb-1 block max-w-[34ch] text-[12px] opacity-70 md:text-[13px]">{color.role}</span>}
          <span className="block text-[12px] tabular-nums opacity-75 md:text-[13px]">{done ? "Copiado" : text}</span>
        </span>
      </button>
    );
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <div className="inline-flex rounded-xl bg-panel p-1 ring-1 ring-line" role="tablist" aria-label="Modo de color">
          {(["HEX", "RGB", "CMYK"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-3.5 py-2 text-[13px] transition-colors ${mode === m ? "bg-papel/[0.08] text-ink" : "text-ink-3 hover:text-ink"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        {lead && <Card color={lead} big />}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-2">
            {darks.map((c) => (
              <Card key={c.hex} color={c} />
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {lights.map((c) => (
              <Card key={c.hex} color={c} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
