import { useRef, useState } from "react";
import { m, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { Compass, PanelsTopLeft, CodeXml, Rocket } from "lucide-react";
import { Reveal } from "./UI";
import { useMotionOff } from "./preferences";

const stages = [
  {
    title: "Discovery",
    Icon: Compass,
    text: "We get to know your users, your goals and the technical requirements. Together we decide what the first release needs to do.",
    output: "Goals & requirements",
  },
  {
    title: "Design",
    Icon: PanelsTopLeft,
    text: "We turn wireframes into detailed interfaces and interactive prototypes. You try the experience, give feedback and approve the design.",
    output: "Wireframes & prototypes",
  },
  {
    title: "Development",
    Icon: CodeXml,
    text: "We build and test in focused sprints. Weekly demos give you a chance to try new features and shape what comes next.",
    output: "Engineering & testing",
  },
  {
    title: "Launch & Support",
    Icon: Rocket,
    text: "We run final quality checks, deploy your product and stay involved with maintenance and support after it goes live.",
    output: "Release & ongoing care",
  },
];

function ProcessDiagram({ active }: { active: number }) {
  return (
    <svg className="process-diagram" viewBox="0 0 460 326" aria-hidden="true">
      <defs>
        <linearGradient id="glass" x1="0%" x2="90%" y1="90%" y2="10%">
          <stop stopColor="#1037ab" stopOpacity=".72" />
          <stop offset="1" stopColor="#62d8ff" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id="glass-lit" x1="10%" x2="90%" y1="90%" y2="10%">
          <stop stopColor="#2364fc" />
          <stop offset=".7" stopColor="#21cec6" stopOpacity=".66" />
          <stop offset="1" stopColor="#71ffbb" stopOpacity=".91" />
        </linearGradient>
        <rect
          id="plate"
          width="160"
          height="160"
          x="-80"
          y="-80"
          rx="20"
          transform="scale(1 .52) rotate(45)"
        />
      </defs>
      <g fill="none" stroke="#81abff" strokeOpacity=".4" strokeDasharray="3 5">
        <path d="M82 74v182 M286 74v182 M184 17v287 M38 230l208 96 M137 322l202 -96" />
      </g>
      {stages.map(({ title, Icon }, i) => (
        <g key={title} transform={`translate(184 ${245 - i * 55})`}>
          <g className="process-plane" data-current={active === i}>
            <use href="#plate" y="6" fill="#0a1c40" stroke="currentColor" />
            <use
              href="#plate"
              fill={active === i ? "url(#glass-lit)" : "url(#glass)"}
              stroke="currentColor"
            />
            <path d="M78 -1h110" stroke="currentColor" />
            <circle cx="78" cy="-1" r="3" fill="currentColor" />
            <Icon x="202" y="-14" width="26" height="26" strokeWidth={1.65} />
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function Process() {
  const timeline = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const motionOff = useMotionOff();
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ["start center", "end center"],
  });
  const phase = useTransform(scrollYProgress, (progress) =>
    Math.min(stages.length - 1, Math.floor(progress * stages.length)),
  );
  useMotionValueEvent(phase, "change", setActive);
  const current = motionOff ? -1 : active;
  return (
    <section id="process" className="section process-section">
      <div className="container process-layout">
        <div className="process-intro">
          <p className="eyebrow">03 / How we work</p>
          <h2>
            From idea
            <br />
            to launch<span className="accent">.</span>
          </h2>
          <p>Four stages, with you involved at every step.</p>
          <ProcessDiagram active={current} />
        </div>
        <div className="process-timeline" ref={timeline}>
          <m.div
            className="process-track"
            aria-hidden="true"
            style={{ scaleY: motionOff ? 1 : scrollYProgress }}
          />
          {stages.map(({ title, Icon, text, output }, index) => (
            <div
              key={title}
              className="process-step"
              data-current={current === index}
            >
              <span className="step-marker" aria-hidden="true">
                <Icon size={21} strokeWidth={1.65} />
              </span>
              <Reveal>
                <span className="step-index">
                  0{index + 1} / {output}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
