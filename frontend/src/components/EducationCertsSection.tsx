import { Award, GraduationCap } from "lucide-react";
import type { PortfolioData } from "../types";

interface EducationCertsSectionProps {
  data: PortfolioData;
}

export function EducationCertsSection({ data }: EducationCertsSectionProps) {
  const { education } = data;

  return (
    <section id="education" className="scroll-mt-20 py-14">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-hexGold">
          <GraduationCap className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {education.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{education.subtitle}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/95 lg:col-span-6">
          <span className="inline-block rounded-md bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {education.degree.period}
          </span>
          <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
            {education.degree.title}
          </h3>
          <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
            {education.degree.institution}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {education.degree.status}
            </span>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-hexGoldBright">
              {education.degree.gpa}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/95 lg:col-span-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Award className="h-4 w-4 text-sky-500" />
            <span>{education.certifications_title}</span>
          </h3>

          <ul className="mt-4 space-y-3">
            {education.certifications.map((cert) => (
              <li
                key={cert.title}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-obsidian/60"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {cert.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuer}</p>
                </div>
                <span className="shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-panel dark:text-hexGoldBright dark:ring-slate-700">
                  {cert.year}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
