import { useEffect, useState } from "react";
import { portfolioApi } from "./api";
import { AboutSkillsSection } from "./components/AboutSkillsSection";
import { ContactSection } from "./components/ContactSection";
import { EducationCertsSection } from "./components/EducationCertsSection";
import { ExperienceSection } from "./components/ExperienceSection";
import { Footer } from "./components/Footer";
import { HeroSection } from "./components/HeroSection";
import { ImpactAnalyticsSection } from "./components/ImpactAnalyticsSection";
import { Navbar } from "./components/Navbar";
import { ProjectModal } from "./components/ProjectModal";
import { ProjectsSection } from "./components/ProjectsSection";
import { STATIC_PORTFOLIO } from "./data";
import type { Language, ProjectItem } from "./types";

function getInitialLang(): Language {
  const saved = localStorage.getItem("portfolio_lang");
  return saved === "en" || saved === "es" ? saved : "es";
}

function getInitialDark(): boolean {
  const saved = localStorage.getItem("portfolio_theme");
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return true;
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);
  const [apiOnline, setApiOnline] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const data = STATIC_PORTFOLIO[lang];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("portfolio_theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = data.meta.page_title;
    localStorage.setItem("portfolio_lang", lang);
  }, [lang, data.meta.page_title]);

  useEffect(() => {
    let active = true;
    portfolioApi.checkHealth().then((health) => {
      if (!active) return;
      if (health?.status === "ok") {
        setApiOnline(true);
        void portfolioApi.trackEvent("page_view");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadCv = () => {
    if (apiOnline) {
      void portfolioApi.trackEvent(lang === "es" ? "cv_download_es" : "cv_download_en");
    }
  };

  const handleSelectProject = (project: ProjectItem) => {
    setSelectedProject(project);
    if (apiOnline) {
      void portfolioApi.trackEvent("project_open");
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      <Navbar
        data={data}
        lang={lang}
        isDark={isDark}
        onToggleLang={() => setLang((prev) => (prev === "es" ? "en" : "es"))}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onDownloadCv={handleDownloadCv}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <HeroSection data={data} onDownloadCv={handleDownloadCv} />
        <AboutSkillsSection data={data} />
        <ImpactAnalyticsSection data={data} isDark={isDark} />
        <ExperienceSection data={data} onDownloadCv={handleDownloadCv} />
        <ProjectsSection data={data} onSelectProject={handleSelectProject} />
        <EducationCertsSection data={data} />
        <ContactSection data={data} lang={lang} apiOnline={apiOnline} />
      </main>

      <Footer data={data} apiOnline={apiOnline} />

      <ProjectModal
        project={selectedProject}
        data={data}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
