import { sculpture } from "./glass";

// The worker owns both shader compilation and the drawing buffer. Only the
// most recent pose needs drawing if input arrives faster than the GPU.
let target: OffscreenCanvas;
let mesh: ReturnType<typeof sculpture>;
let frame = 0;
let pose: { size: number; x: number; y: number; z: number };
let ready = false;

self.onmessage = (event: MessageEvent<OffscreenCanvas | typeof pose>) => {
  if (event.data instanceof OffscreenCanvas) {
    target = event.data;
    mesh = sculpture(target);
    if (!mesh) self.postMessage("fallback");
    target.addEventListener("webglcontextlost", () =>
      self.postMessage("fallback"),
    );
    return;
  }
  pose = event.data;
  if (frame || !mesh) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (target.width !== pose.size) target.width = target.height = pose.size;
    mesh?.render(pose.x, pose.y, pose.z);
    if (!ready) {
      ready = true;
      self.postMessage("ready");
    }
  });
};
