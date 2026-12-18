import { ArrowDown, LayoutGrid } from "lucide-react";
import { FaReact, FaNodeJs, FaAws, FaFigma } from "react-icons/fa";
import { SiFlutter, SiNextdotjs } from "react-icons/si";
import { ProjectButton } from "./UI";
import { MotionSwitch } from "./preferences";
import Orb from "./Orb";

const stack = [
  [FaReact, "React Native"],
  [SiFlutter, "Flutter"],
  [FaNodeJs, "Node.js"],
  [SiNextdotjs, "Next.js"],
  [FaAws, "AWS"],
  [FaFigma, "Figma"],
] as const;

export default function Hero({ onOpenContact }: { onOpenContact: () => void }) {
  return (
    <>
      <section id="home" className="hero">
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="availability">
              <i />
              Available for new projects
            </div>
            <h1 aria-label="We build your digital reality.">
              <span className="heading-line">
                <span>We build your</span>
              </span>
              <span className="heading-line">
                <span>digital reality.</span>
              </span>
            </h1>
            <p>
              We design and build high-performance websites, mobile apps, and
              software that scales with your business.
            </p>
            <div className="hero-actions">
              <ProjectButton onClick={onOpenContact} />
              <a className="button secondary" href="#projects">
                <LayoutGrid size={17} />
                View our work
              </a>
            </div>
          </div>
          <Orb />
        </div>
        <div className="hero-bottom container">
          <a href="#projects">
            <span>
              <ArrowDown size={16} />
            </span>
            Scroll to explore
          </a>
          <MotionSwitch />
        </div>
      </section>
      <div className="stack-strip">
        <div className="stack container">
          <span className="stack-label">Built with</span>
          {stack.map(([Icon, label]) => (
            <span key={label}>
              <Icon aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
