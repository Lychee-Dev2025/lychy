import {
  lazy,
  Suspense,
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type PointerEvent,
} from "react";
import { ArrowUpRight, ArrowRight, Heart } from "lucide-react";
import { m, useSpring } from "framer-motion";
import { projects } from "./projects-data";
import type { Project } from "../types";
import { Reveal } from "./UI";
import { useMotionOff } from "./preferences";

const ProjectDialog = lazy(() => import("./AllProjectsModal"));
export const categories = [
  "All work",
  "Mobile Application",
  "SaaS Platform",
  "Web Application",
];
export const categoryLabel = (category: string) =>
  category.includes("SaaS") ? "SaaS Platform" : category;
const Favorites = createContext<{
  saved: string[];
  toggle: (id: string) => void;
}>({ saved: [], toggle: () => {} });
const savedKey = "lychy-favorites";

function Favorite({ project }: { project: Project }) {
  const { saved, toggle } = useContext(Favorites);
  const selected = saved.includes(project.id);
  return (
    <button
      type="button"
      className="favorite icon-button"
      aria-label={`Save ${project.title} to favorites`}
      aria-pressed={selected}
      title={
        selected ? "Remove from favorites" : "Save to favorites on this device"
      }
      onClick={() => toggle(project.id)}
    >
      <Heart size={20} strokeWidth={1.7} />
      <Heart
        className="liquid"
        size={20}
        fill="currentColor"
        aria-hidden="true"
      />
      <i aria-hidden="true" />
    </button>
  );
}

export function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: (project: Project) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const preview = useRef<HTMLImageElement>(null);
  const off = useMotionOff();
  const x = useSpring(0, { stiffness: 180, damping: 20 });
  const y = useSpring(0, { stiffness: 180, damping: 20 });
  const previous = useRef<{ x: number; y: number; t: number } | null>(null);
  useEffect(() => {
    if (preview.current?.complete && preview.current.naturalWidth)
      setLoaded(true);
  }, []);
  function reset() {
    previous.current = null;
    x.set(0);
    y.set(0);
  }
  function tilt(event: PointerEvent) {
    if (off || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const last = previous.current;
    const dt = last ? Math.max(10, event.timeStamp - last.t) : 1;
    const clamp = (v: number) => Math.max(-5, Math.min(5, v));
    x.set(
      clamp(
        (0.5 - (event.clientY - box.top) / box.height) * 7 -
          (last ? (event.clientY - last.y) / dt : 0),
      ),
    );
    y.set(
      clamp(
        ((event.clientX - box.left) / box.width - 0.5) * 7 +
          (last ? (event.clientX - last.x) / dt : 0),
      ),
    );
    previous.current = {
      x: event.clientX,
      y: event.clientY,
      t: event.timeStamp,
    };
  }
  return (
    <m.article
      className="portfolio-item"
      style={off ? {} : { rotateX: x, rotateY: y, transformPerspective: 1200 }}
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div
        className={
          "project-image image-" + project.id + (loaded ? " decoded" : "")
        }
      >
        <img
          ref={preview}
          src={project.imageUrl}
          srcSet={project.imageSrcSet}
          sizes="(max-width:760px) 94vw, 44vw"
          width="960"
          height="720"
          loading="lazy"
          decoding="async"
          alt={project.title + " product preview"}
          onLoad={() => setLoaded(true)}
        />
      </div>
      <div className="project-meta">
        <div>
          <span>{categoryLabel(project.category)}</span>
          <h3>
            <button
              className="project-card"
              type="button"
              onClick={() => onSelect(project)}
            >
              {project.title}
              <span className="project-open">
                <ArrowUpRight size={23} />
              </span>
            </button>
          </h3>
        </div>
      </div>
      <p>{project.description}</p>
      <Favorite project={project} />
    </m.article>
  );
}

export default function Projects({
  selected,
  setSelected,
}: {
  selected: Project | null;
  setSelected: (p: Project | null) => void;
}) {
  const [filter, setFilter] = useState("All work");
  const [all, setAll] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
        if (Array.isArray(ids))
          setSaved(projects.filter((p) => ids.includes(p.id)).map((p) => p.id));
      } catch {
        /* Browsing without persistent storage still allows session favorites. */
      }
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  function toggle(id: string) {
    const updated = saved.includes(id)
      ? saved.filter((i) => i !== id)
      : [...saved, id];
    setSaved(updated);
    try {
      localStorage.setItem(savedKey, JSON.stringify(updated));
    } catch {
      /* Session only */
    }
  }
  const visible =
    filter === "All work"
      ? projects.slice(0, 4)
      : projects.filter((p) =>
          filter === "Saved"
            ? saved.includes(p.id)
            : categoryLabel(p.category) === filter,
        );
  return (
    <Favorites.Provider value={{ saved, toggle }}>
      <section id="projects" className="section container projects-section">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">01 / Portfolio</p>
            <h2>
              Selected work<span className="accent">.</span>
            </h2>
          </div>
          <div className="filters" role="group" aria-label="Filter projects">
            {[...categories, "Saved"].map((category, i) => (
              <button
                key={category}
                aria-pressed={category === filter}
                onClick={() => setFilter(category)}
              >
                {i === 4 && (
                  <Heart
                    size={15}
                    fill={saved.length ? "currentColor" : "none"}
                  />
                )}
                {
                  [
                    "All work",
                    "Mobile apps",
                    "SaaS platforms",
                    "Websites",
                    "Saved",
                  ][i]
                }
              </button>
            ))}
          </div>
        </Reveal>
        <div className="project-grid" aria-live="polite">
          {visible.map((project, i) => (
            <Reveal key={project.id} delay={(i % 2) * 0.08}>
              <ProjectCard
                project={project}
                onSelect={(p) => {
                  setSelected(p);
                  setAll(true);
                }}
              />
            </Reveal>
          ))}
          {visible.length === 0 && (
            <p className="no-saved">
              No saved projects yet. Select the heart on a project to save it
              here.
            </p>
          )}
        </div>
        <div className="projects-end">
          <button className="button secondary" onClick={() => setAll(true)}>
            Explore all 6 projects <ArrowRight size={18} />
          </button>
        </div>
        {(all || selected) && (
          <Suspense
            fallback={
              <div className="loading-toast" role="status">
                Opening projects…
              </div>
            }
          >
            <ProjectDialog
              selected={selected}
              onSelect={(p) => {
                setAll(true);
                setSelected(p);
              }}
              onClose={() => {
                setAll(false);
                setSelected(null);
              }}
            />
          </Suspense>
        )}
      </section>
    </Favorites.Provider>
  );
}
