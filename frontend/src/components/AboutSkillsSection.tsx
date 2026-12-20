import { useState } from "react";
import { BarChart3, Layers, ShieldCheck, UserRound, Wrench } from "lucide-react";
import type { PillarItem, PortfolioData } from "../types";

interface AboutSkillsSectionProps {
  data: PortfolioData;
}

function PillarIcon({ icon }: { icon: PillarItem["icon"] }) {
  if (icon === "layers") return <Layers className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />;
  if (icon === "shield") return <ShieldCheck className="h-5 w-5 text-amber-500 dark:text-hexGold" />;
  return <BarChart3 className="h-5 w-5 text-sky-600 dark:text-sky-400" />;
}

export function AboutSkillsSection({ data }: AboutSkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const { about, skills } = data;

  const visibleCategories =
    activeCategory === "all"
      ? skills.categories
      : skills.categories.filter((c) => c.id === activeCategory);

  return (
    <section id="about" className="scroll-mt-20 py-14">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400">
          <UserRound className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {about.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{about.subtitle}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/90 sm:p-8">
        <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">{about.summary}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {about.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-panelLight/60"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200 dark:bg-obsidian dark:ring-slate-700">
                <PillarIcon icon={pillar.icon} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pillar.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Categorized Skills */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/90 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Wrench className="h-5 w-5 text-sky-500" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{skills.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{skills.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === "all"
                  ? "bg-sky-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 dark:border-slate-700 dark:bg-panelLight dark:text-slate-300"
              }`}
            >
              {skills.all_label}
            </button>
            {skills.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.id
                    ? "bg-sky-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 dark:border-slate-700 dark:bg-panelLight dark:text-slate-300"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {visibleCategories.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-obsidian/60"
            >
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-hexGold">
                {category.label}
              </h4>
              <div className="flex flex-wrap gap-2">
                {category.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-panel dark:text-slate-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
