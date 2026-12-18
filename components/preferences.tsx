import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig, m } from "framer-motion";
import { AudioLines } from "lucide-react";

const Preference = createContext({
  off: false,
  system: false,
  toggle: () => {},
});
export const useMotionOff = () => useContext(Preference).off;

export function Preferences({ children }: { children: ReactNode }) {
  const [system, setSystem] = useState(false);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setSystem(query.matches);
      try {
        setMuted(localStorage.getItem("lychy-motion") === "off");
      } catch {
        /* Private browsing */
      }
    };
    sync();
    query.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      query.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const off = muted || system;
  useEffect(() => {
    document.documentElement.dataset.motion = off ? "off" : "on";
  }, [off]);
  const toggle = () => {
    if (system) return;
    setMuted(!muted);
    try {
      localStorage.setItem("lychy-motion", muted ? "on" : "off");
    } catch {
      /* In-memory only */
    }
  };
  return (
    <Preference.Provider value={{ off, system, toggle }}>
      <MotionConfig reducedMotion={off ? "always" : "user"}>
        {children}
      </MotionConfig>
    </Preference.Provider>
  );
}
export function MotionSwitch() {
  const { off, system, toggle } = useContext(Preference);
  return (
    <button
      className="motion-switch"
      role="switch"
      aria-label="Motion effects"
      aria-checked={!off}
      disabled={system}
      title={
        system
          ? "Reduced motion is enabled on your device"
          : "Toggle motion effects"
      }
      onClick={toggle}
    >
      <AudioLines size={16} aria-hidden="true" />
      Motion
      <span className="switch-track">
        <m.span
          initial={false}
          animate={{
            x: off ? 0 : 16,
            scaleX: !off ? [1, 0.63, 1.22, 1] : 1,
            scaleY: !off ? [1, 1.18, 0.9, 1] : 1,
          }}
          transition={{
            x: { type: "spring", stiffness: 470, damping: 22 },
            duration: 0.32,
          }}
        />
      </span>
    </button>
  );
}
