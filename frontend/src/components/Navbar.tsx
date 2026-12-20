import { useEffect, useState } from "react";
import { Download, Globe, Menu, Moon, Sun, TrendingUp, X } from "lucide-react";
import type { Language, PortfolioData } from "../types";

interface NavbarProps {
  data: PortfolioData;
  lang: Language;
  isDark: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onDownloadCv: () => void;
}

export function Navbar({
  data,
  lang,
  isDark,
  onToggleLang,
  onToggleTheme,
  onDownloadCv,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "#about", label: data.nav.about },
    { href: "#impact", label: data.nav.impact },
    { href: "#experience", label: data.nav.experience },
    { href: "#projects", label: data.nav.projects },
    { href: "#education", label: data.nav.education },
    { href: "#contact", label: data.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-obsidian/85">
      <div
        className="h-0.5 bg-gradient-to-r from-sky-500 via-blue-500 to-hexGold transition-[width] duration-150"
        style={{ width: `${scrollProgress}%` }}
      />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a
          href="#"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400">
            <TrendingUp className="h-4 w-4" />
          </span>
          <span>{data.meta.site_name}</span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={data.meta.cv_path}
            download
            onClick={onDownloadCv}
            className="hidden items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{data.nav.download_cv}</span>
          </a>

          <button
            type="button"
            onClick={onToggleLang}
            title={data.ui.lang_switch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-400 dark:border-slate-700 dark:bg-panel dark:text-slate-200 dark:hover:border-sky-500"
          >
            <Globe className="h-3.5 w-3.5 text-sky-500" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? data.ui.theme_light : data.ui.theme_dark}
            title={isDark ? data.ui.theme_light : data.ui.theme_dark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100/80 text-slate-700 transition hover:border-sky-400 dark:border-slate-700 dark:bg-panel dark:text-amber-300 dark:hover:border-amber-400"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-700 dark:bg-panel dark:text-slate-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-panel lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-panelLight"
              >
                {item.label}
              </a>
            ))}
            <a
              href={data.meta.cv_path}
              download
              onClick={() => {
                onDownloadCv();
                setMobileOpen(false);
              }}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white"
            >
              <Download className="h-4 w-4" />
              <span>{data.nav.download_cv}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
