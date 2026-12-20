import { useEffect } from "react";
import { ExternalLink, Github, Lock, Layers, X } from "lucide-react";
import type { PortfolioData, ProjectItem } from "../types";

interface ProjectModalProps {
  project: ProjectItem | null;
  data: PortfolioData;
  onClose: () => void;
}

export function ProjectModal({ project, data, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-panel sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                {project.category}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                  project.visibility === "public"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-800 dark:text-hexGoldBright"
                }`}
              >
                {project.visibility === "enterprise" && <Lock className="h-3 w-3" />}
                {project.visibility === "public"
                  ? data.projects.public_badge
                  : data.projects.nda_badge}
              </span>
            </div>
            <h3
              id="project-modal-title"
              className="mt-3 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {project.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={data.ui.modal_close}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-panelLight"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-obsidian/80"
            >
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {metric.label}
              </p>
              <p className="mt-1 text-sm font-bold text-sky-600 dark:text-sky-400">
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {data.ui.modal_problem}
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {project.problem}
            </p>
          </div>

          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Layers className="h-3.5 w-3.5 text-sky-500" />
              {data.ui.modal_architecture}
            </h4>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {project.architecture.map((step) => (
                <li key={step} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {data.ui.modal_stack}
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-obsidian dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {project.visibility === "enterprise" && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-hexGoldBright">
              {data.projects.nda_note}
            </p>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
            >
              <Github className="h-4 w-4" />
              <span>{data.projects.view_code}</span>
            </a>
          )}
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-500 dark:border-slate-700 dark:text-slate-200"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{data.projects.view_deliverables}</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-panelLight"
          >
            {data.ui.modal_close}
          </button>
        </div>
      </div>
    </div>
  );
}
