import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Dialog from "./Dialog";
import { projects } from "./projects-data";
import { categories, categoryLabel, ProjectCard } from "./Projects";
import type { Project } from "../types";
export default function AllProjectsModal({
  selected,
  onSelect,
  onClose,
}: {
  selected: Project | null;
  onSelect: (project: Project | null) => void;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState("All work");
  const index = projects.findIndex((project) => project.id === selected?.id);
  return (
    <Dialog
      title={selected ? selected.title : "All projects"}
      onClose={onClose}
      wide
    >
      {selected ? (
        <div className="case-study" key={selected.id}>
          <button className="text-button" onClick={() => onSelect(null)}>
            <ArrowLeft size={16} /> All projects
          </button>
          <img
            src={selected.imageUrl}
            width="960"
            height="720"
            alt={`${selected.title} interface preview`}
          />
          <div className="case-overview">
            <p className="eyebrow">{selected.category}</p>
            <h3>Project overview</h3>
            <p>{selected.description}</p>
            <a
              className="button primary"
              href={selected.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {selected.id === "6"
                ? "View Lychy on Behance"
                : "View case study on Behance"}
              <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="case-navigation">
            <button
              className="button secondary"
              onClick={() =>
                onSelect(
                  projects[(index + projects.length - 1) % projects.length],
                )
              }
            >
              <ArrowLeft size={17} /> Previous
            </button>
            <span>
              {index + 1} / {projects.length}
            </span>
            <button
              className="button secondary"
              onClick={() => onSelect(projects[(index + 1) % projects.length])}
            >
              Next <ArrowRight size={17} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="filters" role="group" aria-label="Filter all projects">
            {categories.map((category) => (
              <button
                key={category}
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="project-grid">
            {projects
              .filter(
                (project) =>
                  filter === "All work" ||
                  categoryLabel(project.category) === filter,
              )
              .map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={onSelect}
                />
              ))}
          </div>
        </>
      )}
    </Dialog>
  );
}
