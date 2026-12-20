export type Language = "es" | "en";

export interface KpiCard {
  value: string;
  label: string;
  detail: string;
}

export interface PillarItem {
  icon: "bar-chart" | "layers" | "shield";
  title: string;
  description: string;
}

export interface DomainRadarPoint {
  domain: string;
  score: number;
}

export interface ImpactMetricPoint {
  name: string;
  value: number;
  unit: string;
}

export interface CareerStagePoint {
  stage: string;
  label: string;
  bi: number;
  dataEng: number;
  ops: number;
}

export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
}

export interface ExperienceRole {
  title: string;
  company: string;
  location: string;
  period: string;
  sector: string;
  highlight: string;
  stack: string[];
  achievements: string[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  visibility: "public" | "enterprise";
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  problem: string;
  architecture: string[];
  metrics: ProjectMetric[];
  stack: string[];
  repo_url: string | null;
  demo_url: string | null;
  accent: "amber" | "sky" | "emerald" | "blue" | "violet" | "cyan";
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export interface PortfolioData {
  meta: {
    lang: Language;
    page_title: string;
    site_name: string;
    description: string;
    cv_path: string;
    footer_text: string;
  };
  nav: {
    about: string;
    impact: string;
    experience: string;
    projects: string;
    education: string;
    contact: string;
    download_cv: string;
  };
  hero: {
    badge: string;
    greeting: string;
    name: string;
    role: string;
    tagline: string;
    location: string;
    availability: string;
    cta_projects: string;
    cta_contact: string;
    cta_cv: string;
    links: {
      email: string;
      github: string;
      linkedin: string;
    };
  };
  kpis: KpiCard[];
  about: {
    title: string;
    subtitle: string;
    summary: string;
    pillars: PillarItem[];
  };
  analytics: {
    title: string;
    subtitle: string;
    radar_title: string;
    radar_subtitle: string;
    domain_radar: DomainRadarPoint[];
    impact_title: string;
    impact_subtitle: string;
    impact_metrics: ImpactMetricPoint[];
    progression_title: string;
    progression_subtitle: string;
    career_progression: CareerStagePoint[];
    legend: {
      bi: string;
      dataEng: string;
      ops: string;
    };
  };
  skills: {
    title: string;
    subtitle: string;
    all_label: string;
    categories: SkillCategory[];
  };
  experience: {
    title: string;
    subtitle: string;
    highlight_label: string;
    earlier_toggle_show: string;
    earlier_toggle_hide: string;
    roles: ExperienceRole[];
    earlier_experience: {
      title: string;
      period: string;
      summary: string;
    };
  };
  projects: {
    title: string;
    subtitle: string;
    filter_all: string;
    filter_public: string;
    filter_enterprise: string;
    public_badge: string;
    nda_badge: string;
    view_code: string;
    view_deliverables: string;
    view_details: string;
    nda_note: string;
    items: ProjectItem[];
  };
  education: {
    title: string;
    subtitle: string;
    degree: {
      title: string;
      institution: string;
      period: string;
      status: string;
      gpa: string;
    };
    certifications_title: string;
    certifications: CertificationItem[];
  };
  contact: {
    title: string;
    subtitle: string;
    direct_title: string;
    location_label: string;
    response_note: string;
    form: {
      name_label: string;
      name_placeholder: string;
      email_label: string;
      email_placeholder: string;
      subject_label: string;
      subject_placeholder: string;
      message_label: string;
      message_placeholder: string;
      submit_btn: string;
      sending_btn: string;
      success_msg: string;
      fallback_msg: string;
      open_mailto_btn: string;
      error_required: string;
    };
  };
  ui: {
    modal_problem: string;
    modal_architecture: string;
    modal_metrics: string;
    modal_stack: string;
    modal_close: string;
    api_online: string;
    api_static: string;
    theme_light: string;
    theme_dark: string;
    lang_switch: string;
  };
}

export interface HealthResponse {
  status: "ok";
  app_env: string;
  storage: "dynamodb" | "sqlite";
  ses_enabled: boolean;
  languages: string[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: Language;
  website: string;
}

export interface ContactResponse {
  saved: boolean;
  id: string;
  created_at: string;
  notified_email: boolean;
  detail: string;
}

export type MetricEvent = "page_view" | "cv_download_es" | "cv_download_en" | "project_open";
