import { useMemo, useState } from "react";
import type { Icon, IconWeight } from "@phosphor-icons/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Browser,
  CalendarBlank,
  ChartLineUp,
  ChatCircle,
  Check,
  CheckCircle,
  Clock,
  Cloud,
  Code,
  Copy,
  CreditCard,
  Database,
  DeviceMobile,
  DownloadSimple,
  EnvelopeSimple,
  Gear,
  Globe,
  Heart,
  House,
  Info,
  Lightning,
  LinkSimple,
  Lock,
  MagnifyingGlass,
  PaintBrush,
  Palette,
  Phone,
  Plus,
  Robot,
  Rocket,
  ShoppingCart,
  Sparkle,
  Star,
  Storefront,
  Target,
  User,
  Users,
  Warning,
} from "@phosphor-icons/react";

/** Los iconos que más usa Aldama, con palabras en español para buscarlos. */
const ICONS: { name: string; icon: Icon; tags: string }[] = [
  { name: "Browser", icon: Browser, tags: "sitio web pagina navegador" },
  { name: "Storefront", icon: Storefront, tags: "tienda en linea ecommerce" },
  { name: "Code", icon: Code, tags: "codigo software desarrollo" },
  { name: "DeviceMobile", icon: DeviceMobile, tags: "celular movil app" },
  { name: "ChartLineUp", icon: ChartLineUp, tags: "grafica medir resultados crecimiento" },
  { name: "Lightning", icon: Lightning, tags: "rapido velocidad automatizar" },
  { name: "Robot", icon: Robot, tags: "ia agente automatizacion" },
  { name: "Sparkle", icon: Sparkle, tags: "ia nuevo magia mejora" },
  { name: "Target", icon: Target, tags: "objetivo meta conversion" },
  { name: "Rocket", icon: Rocket, tags: "lanzamiento lanzar" },
  { name: "PaintBrush", icon: PaintBrush, tags: "diseno pincel" },
  { name: "Palette", icon: Palette, tags: "color marca diseno" },
  { name: "ShoppingCart", icon: ShoppingCart, tags: "carrito compra" },
  { name: "CreditCard", icon: CreditCard, tags: "pago tarjeta" },
  { name: "Database", icon: Database, tags: "datos base" },
  { name: "Cloud", icon: Cloud, tags: "nube hosting" },
  { name: "Globe", icon: Globe, tags: "mundo idioma internet" },
  { name: "Lock", icon: Lock, tags: "seguridad privado candado" },
  { name: "MagnifyingGlass", icon: MagnifyingGlass, tags: "buscar lupa" },
  { name: "Gear", icon: Gear, tags: "ajustes configuracion" },
  { name: "User", icon: User, tags: "persona perfil cuenta" },
  { name: "Users", icon: Users, tags: "equipo personas clientes" },
  { name: "ChatCircle", icon: ChatCircle, tags: "mensaje platicar chat" },
  { name: "EnvelopeSimple", icon: EnvelopeSimple, tags: "correo email" },
  { name: "Phone", icon: Phone, tags: "telefono llamada" },
  { name: "CalendarBlank", icon: CalendarBlank, tags: "calendario fecha" },
  { name: "Clock", icon: Clock, tags: "tiempo hora" },
  { name: "Bell", icon: Bell, tags: "notificacion aviso" },
  { name: "CheckCircle", icon: CheckCircle, tags: "listo exito correcto" },
  { name: "Warning", icon: Warning, tags: "alerta error cuidado" },
  { name: "Info", icon: Info, tags: "informacion ayuda" },
  { name: "Heart", icon: Heart, tags: "favorito me gusta" },
  { name: "Star", icon: Star, tags: "destacado estrella" },
  { name: "House", icon: House, tags: "inicio casa" },
  { name: "ArrowRight", icon: ArrowRight, tags: "flecha siguiente" },
  { name: "ArrowUpRight", icon: ArrowUpRight, tags: "flecha enlace externo" },
  { name: "DownloadSimple", icon: DownloadSimple, tags: "descargar" },
  { name: "LinkSimple", icon: LinkSimple, tags: "enlace link" },
  { name: "Copy", icon: Copy, tags: "copiar duplicar" },
  { name: "Plus", icon: Plus, tags: "agregar mas nuevo" },
];

const WEIGHTS: { id: IconWeight; label: string }[] = [
  { id: "regular", label: "Regular" },
  { id: "duotone", label: "Duotone" },
  { id: "fill", label: "Fill" },
];

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function IconLibrary() {
  const [query, setQuery] = useState("");
  const [weight, setWeight] = useState<IconWeight>("regular");
  const [copied, setCopied] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return ICONS;
    return ICONS.filter((item) => normalize(`${item.name} ${item.tags}`).includes(q));
  }, [query]);

  const copy = async (name: string, button: HTMLButtonElement) => {
    const svg = button.querySelector("svg");
    if (!svg) return;
    // Copia el SVG listo para pegar en Figma o en código, en ciruela.
    const markup = svg.outerHTML.replaceAll("currentColor", "#2D0820");
    await navigator.clipboard.writeText(markup);
    setCopied(name);
    window.setTimeout(() => setCopied((current) => (current === name ? null : current)), 1400);
  };

  return (
    <div className="rounded-xl bg-panel p-5 ring-1 ring-line md:p-8">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <label className="flex h-9 w-full items-center gap-2 rounded-full bg-papel/[0.06] px-3.5 text-[13px] text-ink-3 ring-1 ring-line focus-within:ring-papel/30 sm:w-72">
          <MagnifyingGlass size={15} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar"
            aria-label="Buscar iconos"
            className="w-full bg-transparent text-ink outline-none placeholder:text-ink-3"
          />
        </label>
        <div role="radiogroup" aria-label="Estilo" className="flex rounded-full bg-papel/[0.06] p-1 ring-1 ring-line">
          {WEIGHTS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={weight === option.id}
              onClick={() => setWeight(option.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                weight === option.id ? "bg-papel/[0.14] text-ink" : "text-ink-3 hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-10">
        {visible.map(({ name, icon: IconComponent }) => (
          <button
            key={name}
            type="button"
            title={`Copiar ${name} en SVG`}
            onClick={(event) => copy(name, event.currentTarget)}
            className="icon-duo group relative grid aspect-square place-items-center rounded-lg text-papel transition-colors hover:bg-papel/[0.06] focus-visible:bg-papel/[0.06] focus-visible:outline-none"
          >
            <IconComponent size={28} weight={weight} />
            <span className="pointer-events-none absolute inset-x-1 bottom-1.5 truncate text-center text-[10px] text-ink-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {copied === name ? (
                <span className="inline-flex items-center gap-1 text-rosa">
                  <Check size={10} weight="bold" /> Copiado
                </span>
              ) : (
                name
              )}
            </span>
          </button>
        ))}
        {visible.length === 0 && (
          <p className="col-span-full py-10 text-center text-[13px] text-ink-3">
            No está en esta selección. Búscalo en{" "}
            <a href="https://phosphoricons.com" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              phosphoricons.com
            </a>
            .
          </p>
        )}
      </div>

      <p className="mt-5 text-center text-[12px] text-ink-3">
        {ICONS.length} iconos de uso frecuente. Haz clic en uno para copiarlo en SVG. La biblioteca completa está en{" "}
        <a href="https://phosphoricons.com" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
          phosphoricons.com
        </a>
        .
      </p>
    </div>
  );
}
