import { useState } from "react";
import { Briefcase, ChevronDown, ChevronUp, Download, Sparkles } from "lucide-react";
import type { PortfolioData } from "../types";

interface ExperienceSectionProps {
  data: PortfolioData;
  onDownloadCv: () => void;
}

export function ExperienceSection({ data, onDownloadCv }: ExperienceSectionProps) {
  const [showEarlier, setShowEarlier] = useState(false);
  const { experience } = data;

  return (
    <section id="experience" className="scroll-mt-20 py-14">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400">
            <Briefcase className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {experience.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{experience.subtitle}</p>
          </div>
        </div>

        <a
          href={data.meta.cv_path}
          download
          onClick={onDownloadCv}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500"
        >
          <Download className="h-4 w-4" />
          <span>{data.nav.download_cv}</span>
        </a>
      </div>

      <div className="relative space-y-6 border-l-2 border-slate-200 pl-6 dark:border-slate-800 sm:pl-8">
        {experience.roles.map((role) => (
          <article
            key={`${role.company}-${role.period}`}
            className="relative rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:border-sky-400/50 dark:border-slate-800 dark:bg-panel/95 dark:hover:border-sky-500/40"
          >
            <span className="absolute -left-[33px] top-7 h-3.5 w-3.5 rounded-full border-2 border-white bg-sky-500 dark:border-obsidian sm:-left-[41px]" />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{role.title}</h3>
                <p className="text-sm font-semibold text-sky-600 dark:text-sky-400">
                  {role.company} · <span className="font-normal text-slate-500 dark:text-slate-400">{role.location}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-panelLight dark:text-slate-200">
                  {role.period}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{role.sector}</span>
              </div>
            </div>

            {role.highlight && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:bg-amber-950/25 dark:text-hexGoldBright">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-hexGold" />
                <div>
                  <span className="font-bold">{experience.highlight_label}: </span>
                  <span>{role.highlight}</span>
                </div>
              </div>
            )}

            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {role.achievements.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4 dark:border-slate-800/80">
              {role.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700/80 dark:bg-obsidian/70 dark:text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        ))}

        {/* Collapsible Earlier Experience */}
        <div className="relative">
          <span className="absolute -left-[33px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white bg-slate-400 dark:border-obsidian dark:bg-slate-600 sm:-left-[41px]" />
          <button
            type="button"
            onClick={() => setShowEarlier((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-5 py-3.5 text-left text-sm font-semibold text-slate-700 transition hover:border-sky-400 dark:border-slate-700 dark:bg-panel/60 dark:text-slate-300"
          >
            <span>
              {showEarlier ? experience.earlier_toggle_hide : experience.earlier_toggle_show}
            </span>
            {showEarlier ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showEarlier && (
            <div className="mt-3 rounded-2xl border border-slate-200 bg-white/90 p-5 dark:border-slate-800 dark:bg-panel/90">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {experience.earlier_experience.title}
                </h3>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-panelLight dark:text-slate-300">
                  {experience.earlier_experience.period}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {experience.earlier_experience.summary}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
