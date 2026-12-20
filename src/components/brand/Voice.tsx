import { useState } from "react";

type Quality = { name: string; summary: string };

/** Las listas del manual valen para las tres cualidades. */
const ARE = ["Cercanos", "Claros", "Entusiastas", "Creativos", "Honestos", "Seguros"];
const ARE_NOT = ["Acartonados", "Burocráticos", "Presumidos", "Vagos", "Improvisados"];

const QUALITIES: Quality[] = [
  {
    name: "Cercanos",
    summary:
      "Hablamos de tú, con calidez y sin pose corporativa. Primero nos interesa la persona y su negocio, después el proceso.",
  },
  {
    name: "Claros",
    summary: "Decimos las cosas simples. Si usamos un término técnico, lo explicamos en una frase.",
  },
  {
    name: "Confiables",
    summary:
      "Lo relajado está en el tono, nunca en el trabajo. Prometemos solo lo que podemos cumplir y siempre damos fechas, números y siguientes pasos.",
  },
];

/** Las tres cualidades de la voz. Elige una para ver qué significa. */
export default function Voice() {
  const [active, setActive] = useState(0);
  const quality = QUALITIES[active];

  return (
    <div className="rounded-xl bg-panel p-6 ring-1 ring-line md:p-10">
      <div role="tablist" aria-label="Cualidades de la voz" className="flex flex-wrap">
        {QUALITIES.map((item, index) => (
          <button
            key={item.name}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
            className={`mr-[0.28em] font-display text-[clamp(40px,7.5cqw,96px)] leading-[1.05] font-medium tracking-[-0.03em] transition-colors duration-300 ${
              active === index ? "text-papel" : "text-papel/30 hover:text-papel/55"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-12 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="label-brand text-ink-3">En resumen</p>
          <p className="mt-2 max-w-[30em] text-[17px] leading-snug text-ink">{quality.summary}</p>
        </div>
        <div>
          <p className="label-brand text-ink-3">Somos</p>
          <ul className="mt-2 space-y-0.5 text-[15px] text-ink">
            {ARE.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-brand text-ink-3">No somos</p>
          <ul className="mt-2 space-y-0.5 text-[15px] text-ink-3">
            {ARE_NOT.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
