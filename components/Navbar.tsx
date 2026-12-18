import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { m, useSpring, useScroll } from "framer-motion";
import { projects } from "./projects-data";
import { services } from "./Services";
import { ProjectButton, useMagnet } from "./UI";
import { useMotionOff } from "./preferences";
import Logo from "./Logo";
import type { Project } from "../types";

const links = [
  ["home", "Home"],
  ["projects", "Work"],
  ["services", "Services"],
  ["process", "Process"],
  ["about", "About"],
];
const results = [
  ...services.map((s) => ({
    name: s.title,
    type: "Service",
    copy: s.text + " " + s.tags,
    id: s.id,
  })),
  ...projects.map((p) => ({
    name: p.title,
    type: "Project",
    copy: p.description + " " + p.category,
    id: "projects",
    project: p,
  })),
  ...[...links, ["testimonials", "Testimonials"], ["contact", "Contact"]].map(
    ([id, name]) => ({ name, type: "Section", copy: "", id }),
  ),
];
function NavLink({
  link,
  active,
  close,
}: {
  link: string[];
  active: boolean;
  close?: () => void;
}) {
  const magnet = useMagnet();
  return (
    <m.a
      {...magnet}
      href={"#" + link[0]}
      aria-current={active ? "location" : undefined}
      onClick={close}
    >
      {link[1]}
      {close && <ArrowUpRight size={18} />}
    </m.a>
  );
}

function Glide({ active }: { active: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const off = useMotionOff();
  const options = { stiffness: 390, damping: 31 };
  const x = useSpring(0, options),
    width = useSpring(0, options);
  useLayoutEffect(() => {
    const container = ref.current?.parentElement;
    const current =
      container?.querySelector<HTMLAnchorElement>("a[aria-current]");
    if (!current) return;
    const move = () => {
      if (off || width.get() === 0) {
        x.jump(current.offsetLeft);
        width.jump(current.offsetWidth);
      } else {
        x.set(current.offsetLeft);
        width.set(current.offsetWidth);
      }
    };
    move();
    const observer = new ResizeObserver(move);
    observer.observe(current);
    return () => observer.disconnect();
  }, [active, off, width, x]);
  return (
    <m.span
      ref={ref}
      aria-hidden="true"
      className="nav-glide"
      style={{ x, width }}
    />
  );
}

function SearchBox({
  onProject,
  close,
}: {
  onProject: (p: Project) => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const found = results.filter((r) =>
    terms.every((t) =>
      (r.name + " " + r.type + " " + r.copy).toLowerCase().includes(t),
    ),
  );
  return (
    <div
      className="site-search"
      role="search"
      onKeyDown={(e) => {
        const links = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>("a"),
        );
        const index = links.findIndex((a) => a === document.activeElement);
        if (e.key === "Enter" && index === -1) {
          e.preventDefault();
          links[0]?.click();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = index + (e.key === "ArrowDown" ? 1 : -1);
          if (next < 0) e.currentTarget.querySelector("input")?.focus();
          else links[Math.min(next, links.length - 1)]?.focus();
        }
      }}
    >
      <div className="search-field">
        <Search size={21} />
        <input
          type="search"
          aria-label="Search website"
          placeholder="Search services and projects"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="hits">
        <p className="sr-only" role="status">
          {found.length} results
        </p>
        {found.map((r) => (
          <a
            key={r.type + r.name}
            href={"#" + r.id}
            onClick={(e) => {
              if ("project" in r) {
                e.preventDefault();
                close();
                onProject(r.project as Project);
              } else close();
            }}
          >
            <span>{r.name}</span>
            <small>{r.type}</small>
            <ArrowUpRight size={16} />
          </a>
        ))}
        {!found.length && <p>No matches. Try “web”, “design” or “mobile”.</p>}
      </div>
    </div>
  );
}

export default function Navbar({
  onOpenContact,
  onProject,
}: {
  onOpenContact: () => void;
  onProject: (p: Project) => void;
}) {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [active, setActive] = useState("home");
  const [compact, setCompact] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const off = useMotionOff();
  function close() {
    (panel === "menu" ? menu : search).current?.focus({ preventScroll: true });
    setPanel(null);
  }
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)!);
    function update() {
      setCompact(scrollY > 48);
      const index =
        sections.filter(
          (section) =>
            section.getBoundingClientRect().top <= innerHeight * 0.35,
        ).length - 1;
      setActive(links[Math.max(0, index)][0]);
    }
    function resize() {
      update();
      setPanel(null);
    }
    function outside(e: Event) {
      if (!nav.current?.contains(e.target as Node)) setPanel(null);
    }
    function shortcut(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setPanel("search");
      }
    }
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    window.addEventListener("scroll", update, options);
    window.addEventListener("resize", resize, options);
    document.addEventListener("pointerdown", outside, options);
    document.addEventListener("focusin", outside, options);
    document.addEventListener("keydown", shortcut, { signal: events.signal });
    update();
    return () => events.abort();
  }, []);
  useLayoutEffect(() => {
    if (!panel || !popup.current) return;
    const trigger = (
      panel === "menu" ? menu : search
    ).current!.getBoundingClientRect();
    const box = popup.current;
    const bounds = box.getBoundingClientRect();
    box.style.transformOrigin = `${trigger.left + trigger.width / 2 - bounds.left}px ${trigger.top + trigger.height / 2 - bounds.top}px`;
    box.querySelector<HTMLElement>("a, input")?.focus({ preventScroll: true });
    if (!off)
      box.animate(
        [
          { transform: "scale(.25,.12)", opacity: 0 },
          { transform: "scale(1.016)", opacity: 1, offset: 0.76 },
          { transform: "scale(1)" },
        ],
        { duration: 420, easing: "cubic-bezier(.16,.8,.25,1)" },
      );
  }, [panel, off]);
  return (
    <header
      className={"header" + (compact ? " scrolled" : "")}
      onKeyDown={(e) => {
        if (panel && e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
    >
      <m.div className="read-progress" style={{ scaleX: scrollYProgress }} />
      <nav ref={nav} className="nav container" aria-label="Main navigation">
        <a href="#home" aria-label="Lychy home" onClick={() => setPanel(null)}>
          <Logo />
        </a>
        <div className="desktop-links" onClick={() => setPanel(null)}>
          <Glide active={active} />
          {links.map((link) => (
            <NavLink key={link[0]} link={link} active={active === link[0]} />
          ))}
        </div>
        <div className="nav-tools">
          <button
            ref={search}
            className="search-toggle"
            aria-label={panel === "search" ? "Close search" : "Search website"}
            aria-expanded={panel === "search"}
            aria-controls={panel === "search" ? "site-search" : undefined}
            onClick={() => setPanel(panel === "search" ? null : "search")}
          >
            {panel === "search" ? <X size={21} /> : <Search size={20} />}
          </button>
          <ProjectButton
            className="nav-cta"
            onClick={() => {
              setPanel(null);
              onOpenContact();
            }}
          >
            Let’s talk
          </ProjectButton>
          <button
            ref={menu}
            aria-expanded={panel === "menu"}
            aria-controls={panel === "menu" ? "mobile-menu" : undefined}
            className="menu-toggle"
            aria-label={panel === "menu" ? "Close menu" : "Open menu"}
            onClick={() => setPanel(panel === "menu" ? null : "menu")}
          >
            {panel === "menu" ? <X /> : <Menu />}
          </button>
        </div>
        {panel && (
          <div
            key={panel}
            ref={popup}
            className={"nav-panel " + panel}
            id={panel === "menu" ? "mobile-menu" : "site-search"}
          >
            {panel === "menu" ? (
              <>
                {links.map((link, index) => (
                  <div
                    key={link[0]}
                    style={{ "--delay": index * 0.045 + "s" } as CSSProperties}
                  >
                    <NavLink
                      link={link}
                      active={active === link[0]}
                      close={close}
                    />
                  </div>
                ))}
                <ProjectButton
                  onClick={() => {
                    close();
                    onOpenContact();
                  }}
                >
                  Start a Project
                </ProjectButton>
              </>
            ) : (
              <SearchBox close={close} onProject={onProject} />
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
