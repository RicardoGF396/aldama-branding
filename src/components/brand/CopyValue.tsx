import { useState, type ReactNode } from "react";

/** Envuelve cualquier cosa y la vuelve un botón que copia `value`. */
export default function CopyValue({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // El portapapeles puede estar bloqueado (permisos, http). No rompemos nada.
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={label}
      aria-label={label}
      className="relative cursor-pointer transition-opacity hover:opacity-70"
    >
      {children ?? <span className="text-[12px] tabular-nums">{value}</span>}
      {copied && (
        <span
          role="status"
          className="absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-papel px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-ciruela"
        >
          copiado
        </span>
      )}
    </button>
  );
}
