import { ArrowUpRight } from "lucide-react";
import { Reveal } from "./UI";

export const services = [
  {
    id: "service-app",
    title: "App Development",
    text: "Native and cross-platform mobile apps for iOS and Android, designed around the way people use them.",
    tags: "iOS / Android / Cross-platform",
  },
  {
    id: "service-web",
    title: "Web Development",
    text: "Fast websites and web apps built with modern frameworks, from landing pages to complex platforms.",
    tags: "Websites / Web apps / Platforms",
  },
  {
    id: "service-ui",
    title: "UI/UX Design",
    text: "User research, prototypes and accessible interfaces that make even complex tasks feel intuitive.",
    tags: "Research / Prototypes / Interfaces",
  },
  {
    id: "service-graphic",
    title: "Graphic Design",
    text: "Brand identities, logos and visual assets that tell your story across every digital touchpoint.",
    tags: "Branding / Identity / Visual assets",
  },
  {
    id: "service-maintenance",
    title: "Maintenance",
    text: "24/7 support, fixes and regular updates to keep your systems secure and running smoothly.",
    tags: "Support / Updates / Security",
  },
  {
    id: "service-seo",
    title: "SEO Strategy",
    text: "Data-driven search optimization that improves visibility and brings the right people to your website.",
    tags: "Technical SEO / Visibility / Strategy",
  },
] as const;
export const serviceNames: string[] = services.map((service) => service.title);

function layers(
  count: number,
  transform: (i: number) => string,
  shape: string,
) {
  return Array.from({ length: count }, (_, i) => (
    <use key={i} href={`#${shape}`} transform={transform(i)} />
  ));
}

// Built from the same set of etched contours, each diagram suggests its service.
function Diagram({ id }: { id: (typeof services)[number]["id"] }) {
  switch (id) {
    case "service-app":
      return (
        <g transform="translate(0 28) scale(1 .62)">
          <g id="phone-stack">
            <rect
              id="phone"
              x="-39"
              y="-70"
              width="78"
              height="140"
              rx="15"
              transform="rotate(44)"
            />
            {layers(3, (i) => `translate(0 ${-6 * (i + 1)})`, "phone")}
          </g>
          {layers(3, (i) => `translate(0 ${-24 * (i + 1)})`, "phone-stack")}
          <g transform="translate(0 -90) rotate(44)" strokeWidth="2.2">
            <rect
              x="-39"
              y="-70"
              width="78"
              height="140"
              rx="15"
              fill="#112c54"
            />
            <path
              strokeLinecap="round"
              d="M-6 -59h12M-11 61h22"
              strokeWidth="4"
            />
            <rect x="-15" y="-16" width="30" height="30" rx="8" />
          </g>
        </g>
      );
    case "service-web":
      return (
        <g transform="rotate(-28)">
          <circle r="66" />
          {[11, 22, 32, 42, 51, 58, 63].map((r) => (
            <ellipse key={r} rx={r} ry="66" />
          ))}
          {[0, 12, 24, 35, 45, 53, 60, 64].map((y) => {
            const x = Math.sqrt(66 ** 2 - y ** 2).toFixed(1);
            return <path key={y} d={`M-${x} ${y}H${x}M-${x} -${y}H${x}`} />;
          })}
          <path
            d="M-65 -15C-146 -8 -55 30 62 14S83 -12 65 -15"
            strokeWidth="2.5"
          />
          <circle cx="70" cy="13" r="4" fill="#a4ffe3" />
        </g>
      );
    case "service-ui":
      return (
        <g transform="translate(-17 10) skewY(-24) scale(1 .86)">
          <rect
            id="ui-frame"
            x="-69"
            y="-50"
            width="116"
            height="114"
            rx="13"
          />
          {layers(
            9,
            (i) => `translate(${(i + 1) * 3.5} ${-(i + 1) * 2.6})`,
            "ui-frame",
          )}
          <g transform="translate(32 -24)" strokeWidth="1.8">
            <use href="#ui-frame" fill="#0d2d53" />
            <path d="M-69 -27H47M-58 -38h6m3 0h6m3 0h6" />
            <rect x="-56" y="-14" width="35" height="65" rx="5" />
            <rect x="-10" y="-14" width="45" height="28" rx="5" />
            <path d="M-10 27H35M-10 37h38M-10 47h22" />
          </g>
        </g>
      );
    case "service-graphic":
      return (
        <g>
          <g id="petals">
            <ellipse id="petal" rx="39" ry="18" cx="37" />
            {layers(5, (i) => `rotate(${10 * (i + 1)})`, "petal")}
          </g>
          {layers(5, (i) => `rotate(${60 * (i + 1)})`, "petals")}
        </g>
      );
    case "service-maintenance":
      return (
        <g transform="rotate(-22)">
          <g id="rings">
            <ellipse id="ring" rx="69" ry="30" cy="36" />
            {layers(8, (i) => `translate(0 ${-3 * (i + 1)})`, "ring")}
          </g>
          <use href="#rings" y="-48" />
          <path d="M-68 -10 4 -67M-54 -8 28 -65M-32 -3 47 -60M-6 2 61 -52M21 -1 68 -41" />
        </g>
      );
    case "service-seo":
      return (
        <g transform="rotate(-12)">
          <g id="waves">
            <path id="wave" d="M-94 10C-20 9 -61 -52 2 -30S51 -67 90 -57" />
            {layers(4, (i) => `translate(0 ${2.8 * (i + 1)})`, "wave")}
          </g>
          {layers(3, (i) => `translate(0 ${14 * (i + 1)})`, "waves")}
        </g>
      );
  }
}

function ServiceArt({ id }: { id: (typeof services)[number]["id"] }) {
  return (
    <svg
      viewBox="-130 -90 260 180"
      aria-hidden="true"
      className="service-art"
      fill="none"
      stroke={`url(#ink-${id})`}
      strokeWidth="1.15"
    >
      <defs>
        <linearGradient
          id={`ink-${id}`}
          x1="-66"
          x2="75"
          y1="42"
          y2="-44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3675ff" />
          <stop offset=".48" stopColor="#73ceff" />
          <stop offset="1" stopColor="#74ffd5" />
        </linearGradient>
      </defs>
      <Diagram id={id} />
    </svg>
  );
}

export default function Services({
  onOpenContact,
}: {
  onOpenContact: (service?: string) => void;
}) {
  return (
    <section id="services" className="section container services-section">
      <Reveal className="services-intro">
        <div>
          <p className="eyebrow">02 / What we do</p>
          <h2>
            Our expertise<span className="accent">.</span>
          </h2>
        </div>
        <p>
          One team for the full life of your product, from the first sketch to
          launch and ongoing support.
        </p>
      </Reveal>
      <div className="services-grid">
        {services.map(({ id, title, text, tags }, index) => (
          <Reveal key={id} delay={(index % 3) * 0.055}>
            <article id={id} className="service-card">
              <span className="service-number" aria-hidden="true">
                0{index + 1}
              </span>
              <ServiceArt id={id} />
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="service-footer">
                <span>{tags}</span>
                <button
                  type="button"
                  aria-label={`Discuss ${title}`}
                  onClick={() => onOpenContact(title)}
                >
                  <ArrowUpRight size={21} />
                </button>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
