import { useLayoutEffect, useRef, useState } from "react";
import { ChevronsRight } from "lucide-react";
import "./intro.css";

const typedAt = [180, 345, 465, 640, 805, 910];
const launch = 1050;
const impact = 1570;
const split = 1800;
const duration = 2870;
const progress = (value: number) => Math.max(0, Math.min(1, value));
const circle = 2 * Math.PI;

/** Adjacent pieces share the same irregular edges from the impact to the rim. */
function fracture(radius: number, compact: boolean) {
  const count = compact ? 8 : 16;
  const rings = compact ? [1.3] : [0.08, 0.32, 1.3];
  const spokes = Array.from({ length: count }, (_, i) =>
    rings.map((r) => {
      const angle = (circle * (i + Math.random() * 0.6)) / count;
      const distance = radius * r * (r > 1 ? 1 : 0.5 + Math.random());
      return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
    }),
  );
  return spokes.flatMap((ray, i) =>
    ray.map((end, ring) => {
      const next = spokes[(i + 1) % count];
      const path = new Path2D();
      const start = ray[ring - 1] ?? { x: 0, y: 0 };
      path.moveTo(start.x, start.y);
      path.lineTo(end.x, end.y);
      path.lineTo(next[ring].x, next[ring].y);
      if (ring) path.lineTo(next[ring - 1].x, next[ring - 1].y);
      path.closePath();
      const angle = Math.atan2(end.y + next[ring].y, end.x + next[ring].x);
      return {
        path,
        angle,
        speed: 0.7 + Math.random() * 0.7,
        spin: Math.random() * 1.8 - 0.9,
        delay: ring * 52 + Math.random() * 70,
      };
    }),
  );
}

function scene(ctx: CanvasRenderingContext2D, compact: boolean) {
  const { canvas } = ctx;
  const budget = compact ? 800_000 : 2_400_000;
  const dpr = Math.min(
    devicePixelRatio,
    1.65,
    Math.sqrt(budget / (innerWidth * innerHeight)),
  );
  const w = (canvas.width = Math.round(innerWidth * dpr));
  const h = (canvas.height = Math.round(innerHeight * dpr));
  const radius = Math.hypot(w, h) / 2;
  const size = Math.min(w * 0.143, h * 0.16, dpr * 164);
  const pieces = fracture(radius, compact);
  const sparks = Array.from({ length: compact ? 22 : 96 }, () => ({
    angle: Math.random() * circle,
    distance: Math.random(),
    weight: Math.random(),
  }));

  function light(x: number, y: number, r: number, color: string) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  function title(t: number) {
    const count = typedAt.filter((time) => t >= time).length;
    const word = "LYCHEE".slice(0, count);
    ctx.font = `750 ${size}px "Manrope Variable", sans-serif`;
    ctx.letterSpacing = `${size * 0.035}px`;
    const x = ctx.measureText(word).width / 2;
    const ink = ctx.createLinearGradient(0, -size / 3, 0, size / 2);
    ink.addColorStop(0, "#f5faff");
    ink.addColorStop(1, "#a9c7ea");
    ctx.fillStyle = ink;
    ctx.fillText(word, -x, size * 0.36);
    if (t > 1170) return;
    ctx.globalAlpha =
      (0.64 + 0.36 * Math.cos(t / 50)) * progress((1170 - t) / 100);
    light(x, 0, size * 0.95, "#43e6a038");
    ctx.fillStyle = "#68ffcb";
    ctx.fillRect(x, -size * 0.39, size * 0.042, size * 0.78);
    ctx.globalAlpha = 1;
  }

  function projectile(t: number) {
    const p = progress((t - launch) / (impact - launch));
    const length = (0.03 + p ** 3 * 0.35) * w;
    ctx.save();
    ctx.rotate(-0.18);
    ctx.translate((1 - p ** 2.4) * w * 0.45, 0);
    ctx.globalAlpha = progress(p * 5);
    const tail = ctx.createLinearGradient(0, 0, length, 0);
    tail.addColorStop(0, "#cbfff8");
    tail.addColorStop(0.2, "#43e6a0");
    tail.addColorStop(1, "#246bff00");
    ctx.fillStyle = tail;
    ctx.fillRect(0, -dpr, length, 2 * dpr);
    for (const s of sparks) {
      ctx.fillRect(
        length * s.distance,
        size * s.weight * Math.sin(s.angle) * 0.08,
        dpr * 7,
        dpr,
      );
    }
    light(0, 0, size * 1.2, "#246bffc7");
    light(0, 0, size * 0.36, "#43e6a0");
    light(0, 0, size * 0.13, "#fff");
    ctx.scale(1, 0.08);
    light(0, 0, size * 0.75, "#eeffff");
    ctx.restore();
  }

  // Cache the unbroken surface once, then use it as a texture for every piece.
  ctx.fillStyle = "#040811";
  ctx.fillRect(0, 0, w, h);
  light(w * 0.44, h / 2, size * 4, "#092358");
  light(w * 0.65, h / 2, size * 2.2, "#0d62683d");
  for (const s of sparks) {
    ctx.fillStyle = `rgba(189,238,255,${s.weight * 0.56})`;
    ctx.fillRect(w * s.distance, (h * s.angle) / circle, dpr, dpr);
  }
  const plate = document.createElement("canvas");
  plate.width = w;
  plate.height = h;
  const surface = plate.getContext("2d");
  if (!surface) return;
  surface.drawImage(canvas, 0, 0);
  ctx.translate(w / 2, h / 2);
  let glass: CanvasPattern | null = null;
  const rim = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, radius);
  rim.addColorStop(0, "#b9ffed");
  rim.addColorStop(0.38, "#528dffb0");
  rim.addColorStop(1, "#246bff0a");

  return (t: number) => {
    if (!glass) {
      ctx.drawImage(plate, -w / 2, -h / 2);
      title(t);
      if (t < impact) {
        if (t > launch) projectile(t);
        return;
      }
      surface.drawImage(canvas, 0, 0);
      glass = ctx.createPattern(plate, "no-repeat");
      if (!glass) return;
      glass.setTransform(new DOMMatrix().translate(-w / 2, -h / 2));
    }
    const age = t - impact;
    const out = progress(age / (duration - impact));
    ctx.save();
    if (t < split) {
      ctx.drawImage(plate, -w / 2, -h / 2);
      ctx.beginPath();
      ctx.arc(0, 0, radius * Math.sqrt(age / (split - impact)), 0, circle);
      ctx.clip();
    } else ctx.clearRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = glass;
    ctx.strokeStyle = rim;
    ctx.lineWidth = dpr;
    for (const { path, angle, speed, spin, delay } of pieces) {
      const k = progress((t - split - delay) / 840);
      if (k === 1) continue;
      const distance = radius * speed * (1 - (1 - k) ** 2);
      ctx.save();
      ctx.globalAlpha = 1 - k ** 1.3;
      ctx.translate(
        Math.cos(angle) * distance,
        Math.sin(angle) * distance + k * k * h * 0.24,
      );
      ctx.rotate(k * spin);
      ctx.scale(1 - Math.abs(spin) * k, 1);
      if (t >= split) ctx.fill(path);
      ctx.stroke(path);
      // Facets briefly reflect the flash as their angle changes.
      if (!compact && k < 0.48) {
        ctx.globalAlpha =
          Math.abs(spin) *
          0.22 *
          Math.sin(progress((age - delay) / 620) * Math.PI);
        ctx.fillStyle = spin < 0 ? "#246BFF" : "#57e4ff";
        ctx.fill(path);
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = (1 - out) ** 3;
    light(0, 0, size * 3, "#246bffda");
    light(0, 0, size * 1.5, "#43e6a0e8");
    light(0, 0, size * 0.8, "#fff");
    ctx.save();
    ctx.scale(1, 0.015);
    light(0, 0, size * 4, "#edffff");
    ctx.restore();
    ctx.fillStyle = "#c8fffb";
    for (const s of sparks) {
      ctx.save();
      ctx.rotate(s.angle);
      ctx.fillRect(
        radius * Math.sqrt(out) * s.distance,
        0,
        size * s.weight * 0.12,
        dpr,
      );
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };
}

export default function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const skip = useRef<() => void>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    let frame = 0;
    let timeout = 0;
    function finish(reveal: boolean) {
      cancelAnimationFrame(frame);
      events.abort();
      if (reveal) {
        root.dataset.intro = "reveal";
        timeout = window.setTimeout(() => delete root.dataset.intro, 1800);
      } else delete root.dataset.intro;
      try {
        localStorage.setItem("lychy-intro", "seen");
      } catch {
        /* Storage may be blocked. */
      }
      setDone(true);
    }
    const dismiss = () => finish(false);
    skip.current = dismiss;

    function start() {
      let seen = false;
      let disabled = motion.matches || root.dataset.motion === "off";
      try {
        disabled ||= localStorage.getItem("lychy-motion") === "off";
        seen = localStorage.getItem("lychy-intro") === "seen";
      } catch {
        /* Storage is optional. */
      }
      if (disabled || location.hash || scrollY || document.hidden)
        return finish(false);
      if (seen) return finish(true);
      const ctx = canvas.current?.getContext("2d");
      if (!ctx) return finish(false);
      const compact = innerWidth <= 760 || navigator.hardwareConcurrency <= 4;
      const render = scene(ctx, compact);
      if (!render) return finish(false);
      const startTime = performance.now();
      let nextDraw = startTime;
      root.dataset.intro = "playing";
      const tick = (now: number) => {
        const t = (now - startTime) / (compact ? 0.54 : 1);
        if (t >= duration) return finish(true);
        // Only the caret pulses while typing. Reserve a higher cadence for impact.
        if (now >= nextDraw) {
          if (t >= split && root.dataset.intro === "playing")
            root.dataset.intro = "reveal";
          render(t);
          nextDraw = Math.max(now, nextDraw + 1000 / (t < launch ? 30 : 60));
        }
        frame = requestAnimationFrame(tick);
      };
      for (const name of [
        "scroll",
        "wheel",
        "hashchange",
        "resize",
        "pagehide",
      ]) {
        window.addEventListener(name, dismiss, options);
      }
      document.addEventListener("visibilitychange", dismiss, options);
      motion.addEventListener("change", dismiss, options);
      document.addEventListener(
        "focusin",
        (event) => {
          if (!(event.target as Element).closest(".studio-intro")) dismiss();
        },
        options,
      );
      document.addEventListener(
        "keydown",
        (event) => {
          if (["Escape", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            dismiss();
          }
        },
        { signal: events.signal },
      );
      tick(startTime);
    }
    start();
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      delete root.dataset.intro;
    };
  }, []);
  if (done) return null;
  return (
    <div className="studio-intro" role="region" aria-label="Site introduction">
      <canvas aria-hidden="true" ref={canvas} />
      <img src="/lychy-logo.png" alt="" width="52" height="40" />
      <button type="button" onClick={() => skip.current?.()}>
        Skip intro <ChevronsRight size={16} />
      </button>
    </div>
  );
}
