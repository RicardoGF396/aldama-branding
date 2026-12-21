import { useEffect, useRef } from "react";
import { RAMP, fieldParams, hashString, paint, patterns, pixelSizeFor, type PatternName } from "../lib/dither";

type Props = {
  /** Semilla: cada página tiene su propio dibujo, siempre el mismo. */
  seed: string;
  /** Deja una zona tranquila abajo a la izquierda para el titular. */
  calmCorner?: boolean;
  ramp?: string[];
  /** Sin movimiento: para muestras pequeñas. */
  still?: boolean;
  /** Dibujo del dither: bruma, ondas, anillos… */
  pattern?: PatternName;
  className?: string;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Dither vivo de la marca. Respira lento con el tiempo (≈10 fps, pausado fuera
 * de pantalla) y se queda quieto con prefers-reduced-motion.
 */
export default function DitherCanvas({
  seed,
  calmCorner = true,
  ramp = RAMP,
  still = false,
  pattern = "bruma",
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const params = fieldParams(hashString(seed));
    let narrow = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mask = calmCorner
      ? (u: number, v: number) => {
          // Zona tranquila abajo a la izquierda: ahí va el titular, sobre
          // ciruela sólido, nunca encima de los pixeles.
          // En pantallas angostas el titular ocupa todo el ancho.
          const fromBottom = smooth(0.38, 0.7, v);
          const fromLeft = narrow ? 1 : 1 - smooth(0.5, 0.92, u);
          return 1 - fromBottom * fromLeft;
        }
      : undefined;

    let cols = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let frame = 0;
    let visible = true;
    let last = 0;
    const start = performance.now() - (hashString(seed) % 10000);

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      narrow = width / height < 1.1;
      const px = pixelSizeFor(width, height);
      cols = Math.ceil(width / px);
      rows = Math.ceil(height / px);
      canvas.width = cols;
      canvas.height = rows;
      image = ctx.createImageData(cols, rows);
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (!image) return;
      const t = ((now - start) / 1000) * 0.08;
      paint(image, cols, rows, t, params, ramp, mask, patterns[pattern]);
      ctx.putImageData(image, 0, 0);
      canvas.dataset.ready = "";
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || now - last < 100) return;
      last = now;
      draw(now);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);

    resize();
    if (!reduced && !still) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, [seed, calmCorner, ramp, still, pattern]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ imageRendering: "pixelated", width: "100%", height: "100%", display: "block" }}
    />
  );
}
