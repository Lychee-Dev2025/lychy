import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Target,
  Users,
  ShieldCheck,
  Zap,
  Heart,
  Globe,
} from "lucide-react";
import { Reveal } from "./UI";
import { useMotionOff } from "./preferences";
import Stats from "./Stats";

const values = [
  [
    Target,
    "Precision engineering",
    "We follow strict coding standards and refine the details that affect speed and usability.",
  ],
  [
    Zap,
    "Rapid delivery",
    "Short, focused sprints help us deliver both MVPs and full-scale products on schedule.",
  ],
  [
    Users,
    "Built with you",
    "We share progress and bring you into decisions from the first call to the final handover.",
  ],
  [
    ShieldCheck,
    "Security first",
    "We plan how to protect your users and their data from the start of every project.",
  ],
  [
    Heart,
    "A passionate team",
    "We take as much care with the code behind the interface as we do with the details you see.",
  ],
  [
    Globe,
    "Global standards",
    "We build for growth, with products that can scale and perform for people around the world.",
  ],
] as const;

export default function About() {
  const section = useRef<HTMLElement>(null);
  const motionOff = useMotionOff();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [34, -34]);
  return (
    <section
      ref={section}
      id="about"
      className="section container about-section"
    >
      <Reveal className="about-grid">
        <div>
          <p className="eyebrow">04 / Who we are</p>
          <h2>
            Small team.
            <br />
            <span className="muted">Shared ambition.</span>
          </h2>
        </div>
        <m.div style={{ y: motionOff ? 0 : y }} className="about-copy">
          <p>
            We’re Lychy, your design and development partners in Islamabad,
            Pakistan.
          </p>
          <p>
            We work with clients worldwide to turn complex technology into
            products people find easy to use. You work directly with the team
            behind the design and the code.
          </p>
          <a className="text-button" href="mailto:hello@lychy.dev">
            Get to know us <ArrowUpRight size={17} />
          </a>
        </m.div>
      </Reveal>
      <Stats />
      <div className="studio-values">
        {values.map(([Icon, title, text]) => (
          <details key={title} name="studio-values">
            <summary>
              <Icon size={20} strokeWidth={1.6} />
              {title}
              <span aria-hidden="true" />
            </summary>
            <p>{text}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
