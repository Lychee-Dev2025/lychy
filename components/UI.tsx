import { useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import { m, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useMotionOff } from "./preferences";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const off = useMotionOff();
  const shown = useRef(false);
  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      off ||
      shown.current ||
      !window.IntersectionObserver ||
      !node.animate
    )
      return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        shown.current = true;
        animation = node.animate(
          [
            { transform: "translateY(34px)", opacity: 0.35 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          {
            duration: 780,
            delay: delay * 1000,
            easing: "cubic-bezier(.2,.75,.18,1)",
            fill: "backwards",
          },
        );
        observer.disconnect();
      },
      { threshold: 0.065 },
    );
    observer.observe(node);
    return () => {
      animation?.cancel();
      observer.disconnect();
    };
  }, [delay, off]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

const spring = { stiffness: 340, damping: 21 };
export function useMagnet() {
  const off = useMotionOff();
  const x = useSpring(0, spring),
    y = useSpring(0, spring);
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return {
    style: off ? {} : { x, y },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (off || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - rect.left - rect.width / 2) * 0.076);
      y.set((event.clientY - rect.top - rect.height / 2) * 0.16);
    },
    onPointerLeave: reset,
    onPointerCancel: reset,
    onBlur: reset,
  };
}

export function ProjectButton({
  onClick,
  children = "Start a Project",
  className = "",
}: {
  onClick: () => void;
  children?: ReactNode;
  className?: string;
}) {
  const magnet = useMagnet();
  const off = useMotionOff();
  return (
    <m.button
      className={`button primary ${className}`}
      {...magnet}
      whileTap={off ? {} : { scale: 0.965 }}
      whileHover={off ? {} : { scale: 1.025 }}
      transition={{ type: "spring", ...spring }}
      onClick={onClick}
    >
      {children}
      <ArrowUpRight size={19} />
    </m.button>
  );
}
