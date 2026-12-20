import { useState } from "react";

const FACES = {
  Newsreader: { stack: '"Newsreader", Georgia, serif', weights: [400, 500], tracking: "-0.02em" },
  Inter: { stack: '"Inter", system-ui, sans-serif', weights: [400, 500, 600], tracking: "-0.01em" },
} as const;

type Face = keyof typeof FACES;

const WEIGHT_NAMES: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "SemiBold" };

/** Escribe con las fuentes de la marca y prueba tamaños y pesos permitidos. */
export default function TypeTester() {
  const [face, setFace] = useState<Face>("Newsreader");
  const [size, setSize] = useState(64);
  const [weightIndex, setWeightIndex] = useState(1);

  const config = FACES[face];
  const weight = config.weights[Math.min(weightIndex, config.weights.length - 1)];

  return (
    <div className="rounded-xl bg-panel p-4 ring-1 ring-line md:p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div role="radiogroup" aria-label="Familia" className="flex shrink-0 rounded-lg bg-papel/[0.06] p-1 ring-1 ring-line">
          {(Object.keys(FACES) as Face[]).map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={face === name}
              onClick={() => setFace(name)}
              className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
                face === name ? "bg-papel/[0.14] text-ink" : "text-ink-3 hover:text-ink"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <label className="flex h-9 flex-1 items-center gap-3 rounded-lg bg-papel/[0.06] px-3 text-[12px] text-ink-3 ring-1 ring-line">
          Tamaño
          <input
            type="range"
            min={16}
            max={120}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="range-brand flex-1"
          />
          <span className="w-12 text-right tabular-nums text-ink">{size} px</span>
        </label>

        <label className="flex h-9 flex-1 items-center gap-3 rounded-lg bg-papel/[0.06] px-3 text-[12px] text-ink-3 ring-1 ring-line">
          Peso
          <input
            type="range"
            min={0}
            max={config.weights.length - 1}
            step={1}
            value={Math.min(weightIndex, config.weights.length - 1)}
            onChange={(event) => setWeightIndex(Number(event.target.value))}
            className="range-brand flex-1"
          />
          <span className="w-24 text-right text-ink">
            {WEIGHT_NAMES[weight]} <span className="tabular-nums text-ink-3">{weight}</span>
          </span>
        </label>
      </div>

      <p
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        aria-label="Texto de prueba, editable"
        className="mt-8 min-h-[2.2em] break-words px-2 pb-6 text-papel outline-none md:px-4"
        style={{
          fontFamily: config.stack,
          fontSize: `min(${size}px, 12cqw)`,
          fontWeight: weight,
          letterSpacing: size >= 32 ? config.tracking : "0em",
          lineHeight: size >= 32 ? 1.08 : 1.5,
        }}
      >
        Hagamos que tu idea se vea tan bien como funciona.
      </p>
    </div>
  );
}
