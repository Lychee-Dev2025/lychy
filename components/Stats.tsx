import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useMotionOff } from "./preferences";
function Counter({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useMotionOff();
  const [count, setCount] = useState(value);
  useEffect(() => {
    if (!visible || reduced) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / 900, 1);
      setCount(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced, value]);
  return (
    <div className="stat" ref={ref}>
      <span role="img" aria-label={`${value} plus`}>
        <span aria-hidden="true">
          {reduced ? value : count}
          <i>+</i>
        </span>
      </span>
      <p>{label}</p>
    </div>
  );
}
export default function Stats() {
  return (
    <div className="stats">
      <Counter value={25} label="Projects completed" />
      <Counter value={15} label="Happy customers" />
      <Counter value={2} label="Years of experience" />
    </div>
  );
}
