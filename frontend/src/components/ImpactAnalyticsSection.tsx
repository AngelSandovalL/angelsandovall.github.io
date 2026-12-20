import { Activity } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PortfolioData } from "../types";

interface ImpactAnalyticsSectionProps {
  data: PortfolioData;
  isDark: boolean;
}

export function ImpactAnalyticsSection({ data, isDark }: ImpactAnalyticsSectionProps) {
  const { analytics } = data;

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#94a3b8" : "#475569";
  const tooltipStyle = {
    backgroundColor: isDark ? "#111827" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    borderRadius: "0.75rem",
    fontSize: "12px",
    color: isDark ? "#f1f5f9" : "#0f172a",
  };

  return (
    <section id="impact" className="scroll-mt-20 py-14">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-hexGold">
          <Activity className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {analytics.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{analytics.subtitle}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 6-Pillar Technical Depth Radar */}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/90">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {analytics.radar_title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {analytics.radar_subtitle}
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={analytics.domain_radar} outerRadius="72%">
                <PolarGrid stroke={gridStroke} />
                <PolarAngleAxis dataKey="domain" tick={{ fill: axisStroke, fontSize: 11 }} />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: axisStroke, fontSize: 10 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#38bdf8"
                  fill="#38bdf8"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Career Focus Progression AreaChart */}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/90">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {analytics.progression_title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {analytics.progression_subtitle}
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.career_progression} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="biFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="deFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c8aa6e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#c8aa6e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="stage" tick={{ fill: axisStroke, fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: axisStroke, fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="bi"
                  name={analytics.legend.bi}
                  stroke="#38bdf8"
                  fill="url(#biFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="dataEng"
                  name={analytics.legend.dataEng}
                  stroke="#c8aa6e"
                  fill="url(#deFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="ops"
                  name={analytics.legend.ops}
                  stroke="#10b981"
                  fill="transparent"
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quantified Production Delivery BarChart */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/90">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          {analytics.impact_title}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {analytics.impact_subtitle}
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.impact_metrics}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
              <XAxis type="number" tick={{ fill: axisStroke, fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={175}
                tick={{ fill: axisStroke, fontSize: 11 }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: number, _name: string, item: { payload?: { unit?: string } }) => [
                  `${value} ${item?.payload?.unit ?? ""}`.trim(),
                  "",
                ]}
              />
              <Bar dataKey="value" fill="#0ea5e9" radius={[0, 6, 6, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
