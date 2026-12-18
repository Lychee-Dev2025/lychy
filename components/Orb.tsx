import { useEffect, useRef } from "react";
import { useMotionOff } from "./preferences";

export default function Orb() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const off = useMotionOff();
  useEffect(() => {
    const node = canvas.current;
    if (
      !node ||
      off ||
      !window.WebGL2RenderingContext ||
      !window.IntersectionObserver
    )
      return;
    // Small touch devices keep the high resolution still with compositor motion.
    if (
      matchMedia("(max-width:760px) and (pointer:coarse)").matches ||
      navigator.hardwareConcurrency <= 2
    )
      return;
    let alive = true,
      visible = false,
      frame = 0;
    let mesh: ReturnType<typeof import("./glass").sculpture>;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      previous = 0;
    let dirty = true,
      size = 0;
    let started = false;
    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || !mesh) return;
      const dt = Math.min(1 / 30, (now - previous) / 1000);
      previous = now;
      // Critically damped rotation. No render loop once the glass settles.
      const damping = Math.exp(-12 * dt);
      vx = (vx + (tx - x) * 78 * dt) * damping;
      vy = (vy + (ty - y) * 78 * dt) * damping;
      x += vx * dt;
      y += vy * dt;
      if (dirty) {
        size = Math.min(
          896,
          Math.ceil(node.clientWidth * Math.min(devicePixelRatio, 1.45)),
        );
        dirty = false;
      }
      mesh.render(y * 0.32, x * 0.36, x * 0.085 - y * 0.085);
      if (
        Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) >
        0.0008
      )
        schedule();
    };
    const schedule = () => {
      if (!frame && visible && mesh && !document.hidden)
        frame = requestAnimationFrame(draw);
    };
    const pointer = (event: PointerEvent) => {
      if (
        !visible ||
        event.pointerType !== "mouse" ||
        document.documentElement.dataset.intro === "playing"
      )
        return;
      tx = (event.clientX / innerWidth - 0.5) * 2;
      ty = (event.clientY / innerHeight - 0.5) * 2;
      if (!started) {
        started = true;
        void load().catch(lost);
      } else schedule();
    };
    const reset = () => {
      tx = ty = 0;
      schedule();
    };
    const resize = () => {
      dirty = true;
      schedule();
    };
    const lost = () => {
      delete node.dataset.ready;
      mesh?.dispose();
      mesh = undefined;
    };
    const load = async () => {
      if (
        typeof node.transferControlToOffscreen === "function" &&
        window.Worker
      ) {
        const worker = new Worker(
          new URL("./glass.worker.ts", import.meta.url),
          { type: "module" },
        );
        worker.onmessage = (event) => {
          if (event.data === "ready") node.dataset.ready = "true";
          else lost();
        };
        worker.onerror = lost;
        mesh = {
          render(x, y, z) {
            worker.postMessage({ x, y, z, size });
          },
          dispose() {
            worker.terminate();
          },
        };
        const buffer = node.transferControlToOffscreen();
        worker.postMessage(buffer, [buffer]);
        schedule();
        return;
      }
      const { sculpture } = await import("./glass");
      if (alive && !mesh) {
        const gpu = sculpture(node);
        if (!gpu) return;
        mesh = {
          render(x, y, z) {
            if (node.width !== size) node.width = node.height = size;
            gpu.render(x, y, z);
            node.dataset.ready = "true";
          },
          dispose: gpu.dispose,
        };
        schedule();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    observer.observe(node);
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    document.addEventListener("pointermove", pointer, options);
    document.documentElement.addEventListener("pointerleave", reset, options);
    document.addEventListener("visibilitychange", schedule, options);
    window.addEventListener("resize", resize, options);
    node.addEventListener("webglcontextlost", lost, options);
    return () => {
      alive = false;
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      lost();
    };
  }, [off]);
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="constellation" />
      <div className="orb-stage">
        <div className="orbit-path outer">
          <i />
        </div>
        <div className="orbit-path inner">
          <i />
        </div>
        <div className="orb-glass">
          <img
            src="/images/orb.webp"
            srcSet="/images/orb-720.webp 720w, /images/orb.webp 1344w"
            sizes="(max-width:760px) 95vw, 48vw"
            alt=""
            width="1344"
            height="1344"
            fetchPriority="high"
          />
          <canvas key={String(off)} ref={canvas} width="1" height="1" />
        </div>
        <svg className="arc" viewBox="0 0 600 600" fill="none">
          <defs>
            <linearGradient id="orbit-light" x1="0" y1="0" x2="1" y2=".3">
              <stop stopColor="#246bff" stopOpacity=".3" />
              <stop offset=".36" stopColor="#7bd0ff" />
              <stop offset="1" stopColor="#43e6a0" stopOpacity=".56" />
            </linearGradient>
          </defs>
          <g
            transform="rotate(-22 300 300)"
            stroke="url(#orbit-light)"
            strokeWidth=".8"
          >
            <path d="M56 242C-91 278 -63 383 300 383S691 278 544 242" />
            <path
              d="M55 243C-98 280 -58 395 300 395S693 288 545 243"
              opacity=".28"
            />
          </g>
          <circle cx="540" cy="277" r="3" fill="#baffe6" className="spark" />
        </svg>
      </div>
    </div>
  );
}
