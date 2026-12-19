import { useEffect, useState } from "react";
import { Copy, Check, DownloadSimple, X } from "@phosphor-icons/react";

type Swatch = { name: string; hex: string };
type Face = { name: string; role: string; url: string };
type Asset = { label: string; href: string; dark: boolean };

type Props = {
  colors: Swatch[];
  typefaces: Face[];
  logos: Asset[];
  /** SVG del logotipo, ya renderizado en el servidor. */
  logoSvg: string;
};

/** Pestaña fija en el borde derecho: lo que la gente viene a copiar, a un clic. */
export default function EssentialsDrawer({ colors, typefaces, logos, logoSvg }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      setCopied(null);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="esenciales"
        className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 rounded-l-lg bg-rail px-2 py-4 text-[11px] font-medium tracking-[0.04em] text-ink shadow-lg ring-1 ring-line transition-colors hover:bg-panel lg:block"
        style={{ writingMode: "vertical-rl" }}
      >
        ESENCIALES
      </button>

      <div
        className={`fixed inset-0 z-40 bg-ciruela/60 backdrop-blur-[2px] transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="esenciales"
        role="dialog"
        aria-label="Esenciales de la marca"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 flex h-dvh w-[380px] max-w-[92vw] flex-col overflow-y-auto bg-rail text-ink shadow-2xl ring-1 ring-line transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <p className="text-[12px] font-medium tracking-[0.04em] text-ink-3 uppercase">Esenciales</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 text-ink-3 transition-colors hover:bg-line hover:text-ink"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <section className="px-6 pt-4">
          <h2 className="mb-3 text-[14px] font-semibold">Logotipo</h2>
          <div
            className="grid h-36 place-items-center rounded-xl bg-ciruela p-8 text-papel ring-1 ring-line [&_svg]:h-auto [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: logoSvg }}
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            {logos.map((logo) => (
              <a
                key={logo.href}
                href={logo.href}
                download
                className="flex items-center justify-between rounded-lg bg-line px-3 py-2 text-[13px] transition-colors hover:bg-papel/15"
              >
                {logo.label}
                <DownloadSimple size={16} />
              </a>
            ))}
          </div>
        </section>

        <section className="px-6 pt-8">
          <h2 className="mb-3 text-[14px] font-semibold">Color</h2>
          <div className="grid grid-cols-3 gap-2">
            {colors.map((color) => (
              <button
                key={color.hex}
                type="button"
                onClick={() => copy(color.hex)}
                className="group overflow-hidden rounded-lg text-left ring-1 ring-line"
                aria-label={`Copiar ${color.name} ${color.hex}`}
              >
                <span className="block h-14" style={{ background: color.hex }} />
                <span className="flex items-center justify-between bg-ciruela px-2.5 py-2">
                  <span>
                    <span className="block text-[12px] font-medium">{color.name}</span>
                    <span className="block text-[11px] text-ink-3 tabular-nums">
                      {copied === color.hex ? "Copiado" : color.hex}
                    </span>
                  </span>
                  {copied === color.hex ? (
                    <Check size={14} className="text-brasa" />
                  ) : (
                    <Copy size={14} className="text-ink-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="px-6 pt-8 pb-8">
          <h2 className="mb-3 text-[14px] font-semibold">Tipografía</h2>
          <div className="space-y-2">
            {typefaces.map((face) => (
              <div key={face.name} className="rounded-lg bg-ciruela p-4 ring-1 ring-line">
                <p
                  className="text-[30px] leading-none"
                  style={{ fontFamily: face.name === "Newsreader" ? "var(--font-display)" : "var(--font-sans)" }}
                >
                  Aa
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => copy(face.name)}
                    className="text-[13px] font-medium hover:text-brasa"
                  >
                    {copied === face.name ? "Copiado" : face.name}
                  </button>
                  <a href={face.url} target="_blank" rel="noreferrer" className="text-[12px] text-ink-3 underline underline-offset-2 hover:text-ink">
                    Google Fonts
                  </a>
                </div>
                <p className="mt-1 text-[12px] text-ink-3">{face.role}</p>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </>
  );
}
