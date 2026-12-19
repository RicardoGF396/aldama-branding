import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowsClockwise, DownloadSimple, UploadSimple } from "@phosphor-icons/react";
import { RAMP, bayer, field, fieldParams } from "../../lib/dither";
import { ditherPairs } from "../../data/brand";
import logoRaw from "../../../public/brand/logo/aldama-logo-papel.svg?raw";

/**
 * Generador de dither de Aldama. Solo ofrece lo que permite el manual:
 * combinaciones aprobadas (o el recorrido completo de la paleta), tramado
 * Bayer o Floyd-Steinberg, pixel de 1% del lado corto como mínimo y nunca
 * menos de 4 px.
 */

const FORMATS = [
  { id: "16:9", label: "Web y presentación 16:9", w: 1920, h: 1080 },
  { id: "4:5", label: "Publicación 4:5", w: 1080, h: 1350 },
  { id: "9:16", label: "Historia 9:16", w: 1080, h: 1920 },
  { id: "1:1", label: "Cuadrado 1:1", w: 1080, h: 1080 },
  { id: "libre", label: "Libre", w: 1600, h: 1000 },
] as const;

const PALETTES = [
  { id: "paleta", label: "Paleta completa", ramp: RAMP },
  ...ditherPairs.map((pair) => ({ id: pair.label, label: pair.label, ramp: [pair.bg, pair.fg] })),
];

type Overlay = "ninguno" | "logotipo" | "titular";

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const logoSvg = logoRaw.replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill="currentColor"');

export default function DitherMaker() {
  const [formatId, setFormatId] = useState<(typeof FORMATS)[number]["id"]>("16:9");
  const [custom, setCustom] = useState({ w: 1600, h: 1000 });
  const [paletteId, setPaletteId] = useState(PALETTES[0].id);
  const [method, setMethod] = useState<"bayer" | "floyd">("bayer");
  const [scale, setScale] = useState(1); // % del lado más corto
  const [seed, setSeed] = useState(7);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [overlay, setOverlay] = useState<Overlay>("ninguno");
  const [headline, setHeadline] = useState("Todo se puede hacer mejor.");
  const small = useRef<HTMLCanvasElement | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  const format = FORMATS.find((f) => f.id === formatId)!;
  const width = formatId === "libre" ? custom.w : format.w;
  const height = formatId === "libre" ? custom.h : format.h;
  const ramp = PALETTES.find((p) => p.id === paletteId)!.ramp;
  const pixel = Math.max(4, Math.round((Math.min(width, height) * scale) / 100));
  const cols = Math.ceil(width / pixel);
  const rows = Math.ceil(height / pixel);

  // Valores de 0 a 1 por pixel de marca: del degradado o de la imagen subida.
  const values = useMemo(() => {
    const out = new Float32Array(cols * rows);
    if (image) {
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      const cover = Math.max(cols / image.width, rows / image.height);
      const w = image.width * cover;
      const h = image.height * cover;
      ctx.drawImage(image, (cols - w) / 2, (rows - h) / 2, w, h);
      const data = ctx.getImageData(0, 0, cols, rows).data;
      for (let i = 0; i < out.length; i++) {
        const o = i * 4;
        out[i] = (0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]) / 255;
      }
    } else {
      const params = fieldParams(seed * 7919);
      const aspect = cols / rows;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          out[y * cols + x] = Math.pow(field((x / cols) * aspect, y / rows, 0, params), 1.55);
        }
      }
    }
    return out;
  }, [cols, rows, image, seed]);

  useEffect(() => {
    const colors = ramp.map(hexToRgb);
    const steps = colors.length - 1;
    const canvas = small.current ?? document.createElement("canvas");
    small.current = canvas;
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(cols, rows);
    const work = Float32Array.from(values, (v) => v * steps);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const v = Math.min(steps, Math.max(0, work[i]));
        let level: number;
        if (method === "bayer") {
          const base = Math.floor(v);
          level = Math.min(steps, v - base > bayer(x, y) ? base + 1 : base);
        } else {
          level = Math.round(v);
          const err = v - level;
          if (x + 1 < cols) work[i + 1] += (err * 7) / 16;
          if (y + 1 < rows) {
            if (x > 0) work[i + cols - 1] += (err * 3) / 16;
            work[i + cols] += (err * 5) / 16;
            if (x + 1 < cols) work[i + cols + 1] += err / 16;
          }
        }
        const [r, g, b] = colors[level];
        const o = i * 4;
        img.data[o] = r;
        img.data[o + 1] = g;
        img.data[o + 2] = b;
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    const view = preview.current;
    if (!view) return;
    view.width = cols;
    view.height = rows;
    view.getContext("2d")!.drawImage(canvas, 0, 0);
  }, [values, ramp, method, cols, rows]);

  const upload = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setImage(img);
    img.src = url;
  };

  const downloadPng = () => {
    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    const ctx = out.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small.current!, 0, 0, cols * pixel, rows * pixel);
    out.toBlob((blob) => blob && save(blob, "png"), "image/png");
  };

  const downloadSvg = () => {
    const ctx = small.current!.getContext("2d")!;
    const data = ctx.getImageData(0, 0, cols, rows).data;
    const toHex = (o: number) => "#" + [data[o], data[o + 1], data[o + 2]].map((n) => n.toString(16).padStart(2, "0")).join("");
    // Fondo con el primer color y solo los pixeles que cambian, por fila.
    const bg = ramp[0].toLowerCase();
    const rects: string[] = [];
    for (let y = 0; y < rows; y++) {
      let x = 0;
      while (x < cols) {
        const color = toHex((y * cols + x) * 4);
        let run = 1;
        while (x + run < cols && toHex((y * cols + x + run) * 4) === color) run++;
        if (color !== bg) rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
        x += run;
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${cols} ${rows}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice"><rect width="${cols}" height="${rows}" fill="${bg}"/>${rects.join("")}</svg>`;
    save(new Blob([svg], { type: "image/svg+xml" }), "svg");
  };

  const save = (blob: Blob, ext: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aldama-dither-${formatId.replace(":", "x")}-${width}x${height}.${ext}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const control = "flex flex-col gap-1.5 text-[12px] text-ink-3";
  const select =
    "h-9 rounded-lg bg-papel/[0.06] px-3 text-[13px] text-ink ring-1 ring-line outline-none focus:ring-papel/30 [&>option]:bg-ciruela";
  const segmented = (active: boolean) =>
    `flex-1 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${active ? "bg-papel/[0.14] text-ink" : "text-ink-3 hover:text-ink"}`;

  return (
    <div className="grid gap-3 rounded-xl bg-rail p-3 ring-1 ring-line lg:grid-cols-[1fr_300px]">
      {/* Vista previa */}
      <div className="grid place-items-center rounded-lg bg-ciruela/60 p-4 md:p-8 lg:min-h-[320px]">
        <div
          className="relative w-full overflow-hidden"
          style={{ containerType: "size", aspectRatio: `${width} / ${height}`, maxHeight: "68vh", maxWidth: `calc(68vh * ${width / height})` }}
        >
          <canvas ref={preview} className="absolute inset-0 size-full" style={{ imageRendering: "pixelated" }} />
          {overlay === "titular" && (
            <>
              <div className="hero-overlay absolute inset-0" aria-hidden="true" />
              <p
                className="absolute inset-x-[6%] bottom-[6%] font-display font-medium text-papel"
                style={{ fontSize: "clamp(20px, 9cqmin, 120px)", lineHeight: 1.02, letterSpacing: "-0.02em" }}
              >
                {headline}
              </p>
            </>
          )}
          {overlay === "logotipo" && (
            <div className="absolute inset-x-0 bottom-0 flex h-[24%] items-center bg-ciruela px-[6%]">
              <span className="block w-[46%] text-papel [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: logoSvg }} />
            </div>
          )}
        </div>
      </div>

      {/* Controles */}
      <div className="flex flex-col gap-5 p-3">
        <div className={control}>
          Punto de partida
          <div className="flex rounded-lg bg-papel/[0.06] p-1 ring-1 ring-line">
            <button type="button" className={segmented(!image)} onClick={() => setImage(null)}>
              Degradado
            </button>
            <label className={`${segmented(!!image)} flex cursor-pointer items-center justify-center gap-1.5`}>
              <UploadSimple size={14} /> Tu imagen
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
            </label>
          </div>
          {!image && (
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12px] text-ink-2 ring-1 ring-line hover:text-ink"
            >
              <ArrowsClockwise size={14} /> Otro dibujo
            </button>
          )}
        </div>

        <label className={control}>
          Color
          <select className={select} value={paletteId} onChange={(e) => setPaletteId(e.target.value)}>
            {PALETTES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <div className={control}>
          Tramado
          <div className="flex rounded-lg bg-papel/[0.06] p-1 ring-1 ring-line">
            <button type="button" className={segmented(method === "bayer")} onClick={() => setMethod("bayer")}>
              Ordenado (Bayer)
            </button>
            <button type="button" className={segmented(method === "floyd")} onClick={() => setMethod("floyd")}>
              Difuso
            </button>
          </div>
        </div>

        <label className={control}>
          <span className="flex justify-between">
            Tamaño de pixel <span className="tabular-nums text-ink">{pixel} px</span>
          </span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.25}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="range-brand"
          />
          <span className="text-[11px]">{scale}% del lado más corto · mínimo 1% y 4 px</span>
        </label>

        <label className={control}>
          Formato
          <select className={select} value={formatId} onChange={(e) => setFormatId(e.target.value as typeof formatId)}>
            {FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
          {formatId === "libre" ? (
            <span className="flex items-center gap-2">
              {(["w", "h"] as const).map((key) => (
                <input
                  key={key}
                  type="number"
                  min={200}
                  max={6000}
                  value={custom[key]}
                  aria-label={key === "w" ? "Ancho en px" : "Alto en px"}
                  onChange={(e) => setCustom((c) => ({ ...c, [key]: Math.min(6000, Math.max(200, Number(e.target.value) || 200)) }))}
                  className="h-8 w-full rounded-lg bg-papel/[0.06] px-2 text-[13px] text-ink tabular-nums ring-1 ring-line outline-none"
                />
              ))}
            </span>
          ) : (
            <span className="tabular-nums">
              {width} × {height} px
            </span>
          )}
        </label>

        <div className={control}>
          Revisar composición
          <div className="flex rounded-lg bg-papel/[0.06] p-1 ring-1 ring-line">
            {(["ninguno", "logotipo", "titular"] as Overlay[]).map((o) => (
              <button key={o} type="button" className={segmented(overlay === o)} onClick={() => setOverlay(o)}>
                {o === "ninguno" ? "Solo dither" : o === "logotipo" ? "Logotipo" : "Titular"}
              </button>
            ))}
          </div>
          {overlay === "titular" && (
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              aria-label="Titular"
              className="h-8 rounded-lg bg-papel/[0.06] px-2.5 text-[13px] text-ink ring-1 ring-line outline-none"
            />
          )}
          <span className="text-[11px]">Solo para revisar. La descarga es el dither solo.</span>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={downloadPng}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-papel text-[13px] font-medium text-ciruela hover:opacity-90"
          >
            <DownloadSimple size={16} /> PNG
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-papel/[0.08] text-[13px] font-medium text-ink ring-1 ring-line hover:bg-papel/[0.12]"
          >
            <DownloadSimple size={16} /> SVG
          </button>
        </div>
      </div>
    </div>
  );
}
