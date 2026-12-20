import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, Sparkles } from "lucide-react";
import type { PortfolioData } from "../types";

interface HeroSectionProps {
  data: PortfolioData;
  onDownloadCv: () => void;
}

export function HeroSection({ data, onDownloadCv }: HeroSectionProps) {
  const { hero, kpis } = data;

  return (
    <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-20">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{hero.badge}</span>
          </div>

          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {hero.greeting}
          </p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            {hero.name}
          </h1>
          <p className="mt-3 bg-gradient-to-r from-sky-600 via-blue-600 to-amber-600 bg-clip-text text-xl font-bold text-transparent dark:from-sky-400 dark:via-blue-300 dark:to-hexGold sm:text-2xl">
            {hero.role}
          </p>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {hero.tagline}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white/80 px-2.5 py-1 dark:border-slate-800 dark:bg-panel/80">
              <MapPin className="h-3.5 w-3.5 text-sky-500" />
              {hero.location}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-700 dark:text-hexGoldBright">
              {hero.availability}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-500"
            >
              <span>{hero.cta_projects}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-sky-500 dark:border-slate-700 dark:bg-panel dark:text-slate-100 dark:hover:border-sky-400"
            >
              <span>{hero.cta_contact}</span>
            </a>
            <a
              href={data.meta.cv_path}
              download
              onClick={onDownloadCv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300/80 bg-slate-100/80 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-amber-500/60 dark:border-slate-700/80 dark:bg-panelLight/80 dark:text-slate-200"
            >
              <Download className="h-4 w-4 text-sky-500" />
              <span>{hero.cta_cv}</span>
            </a>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <a
              href={`mailto:${hero.links.email}`}
              aria-label="Email"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-500 hover:text-sky-600 dark:border-slate-800 dark:bg-panel dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-400"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href={hero.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-500 hover:text-sky-600 dark:border-slate-800 dark:bg-panel dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-400"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={hero.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-500 hover:text-sky-600 dark:border-slate-800 dark:bg-panel dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-400"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-4">
          <div className="relative">
            <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-sky-500/40 via-blue-500/20 to-hexGold/40 blur-lg" />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700/80 dark:bg-panel">
              <img
                src="/assets/images/AS_profile.webp"
                alt={hero.name}
                width={288}
                height={288}
                className="h-60 w-60 rounded-2xl object-cover sm:h-72 sm:w-72"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Executive KPI Strip */}
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-400/60 dark:border-slate-800 dark:bg-panel/90 dark:hover:border-sky-500/50"
          >
            <p className="text-3xl font-extrabold tracking-tight text-sky-600 dark:text-sky-400">
              {kpi.value}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {kpi.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {kpi.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
