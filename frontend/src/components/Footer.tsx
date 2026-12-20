import { Cloud } from "lucide-react";
import type { PortfolioData } from "../types";

interface FooterProps {
  data: PortfolioData;
  apiOnline: boolean;
}

export function Footer({ data, apiOnline }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
        <p>
          &copy; {year} {data.meta.footer_text}
        </p>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium dark:border-slate-800 dark:bg-panel">
          <Cloud className="h-3.5 w-3.5 text-sky-500" />
          <span
            className={`h-2 w-2 rounded-full ${apiOnline ? "bg-emerald-500" : "bg-amber-400"}`}
          />
          <span>{apiOnline ? data.ui.api_online : data.ui.api_static}</span>
        </div>
      </div>
    </footer>
  );
}
