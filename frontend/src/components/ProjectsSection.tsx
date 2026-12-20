import { useState } from "react";
import {
  ArrowUpRight,
  Database,
  ExternalLink,
  FolderKanban,
  Github,
  Lock,
} from "lucide-react";
import type { PortfolioData, ProjectItem } from "../types";

interface ProjectsSectionProps {
  data: PortfolioData;
  onSelectProject: (project: ProjectItem) => void;
}

const ACCENT_GRADIENTS: Record<ProjectItem["accent"], string> = {
  amber: "from-amber-500/20 via-orange-500/10 to-transparent border-amber-500/30",
  sky: "from-sky-500/20 via-blue-500/10 to-transparent border-sky-500/30",
  emerald: "from-emerald-500/20 via-teal-500/10 to-transparent border-emerald-500/30",
  blue: "from-blue-500/20 via-indigo-500/10 to-transparent border-blue-500/30",
  violet: "from-violet-500/20 via-purple-500/10 to-transparent border-violet-500/30",
  cyan: "from-cyan-500/20 via-sky-500/10 to-transparent border-cyan-500/30",
};

export function ProjectsSection({ data, onSelectProject }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<"all" | "public" | "enterprise">("all");
  const { projects } = data;

  const filtered =
    filter === "all"
      ? projects.items
      : projects.items.filter((item) => item.visibility === filter);

  return (
    <section id="projects" className="scroll-mt-20 py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400">
            <FolderKanban className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {projects.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{projects.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", projects.filter_all],
              ["public", projects.filter_public],
              ["enterprise", projects.filter_enterprise],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === value
                  ? "bg-sky-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-sky-400 dark:border-slate-700 dark:bg-panel dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-sm transition hover:-translate-y-1 hover:border-sky-400/60 hover:shadow-lg dark:border-slate-800 dark:bg-panel/95 dark:hover:border-sky-500/50"
          >
            {/* Visual Architecture Banner */}
            <div
              className={`border-b bg-gradient-to-br p-5 ${ACCENT_GRADIENTS[project.accent]}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Database className="h-3.5 w-3.5 text-sky-500" />
                  {project.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    project.visibility === "public"
                      ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 dark:text-hexGoldBright"
                  }`}
                >
                  {project.visibility === "enterprise" && <Lock className="h-3 w-3" />}
                  {project.visibility === "public" ? projects.public_badge : projects.nda_badge}
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {project.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {project.subtitle}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-2 dark:border-slate-700/70 dark:bg-obsidian/70"
                  >
                    <p className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {metric.label}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700/80 dark:bg-obsidian/70 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <span>{projects.view_details}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                {project.repo_url && (
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 transition hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>{projects.view_code}</span>
                  </a>
                )}

                {project.demo_url && (
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 transition hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{projects.view_deliverables}</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
