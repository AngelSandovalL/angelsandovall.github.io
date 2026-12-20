import enData from "../../../data/portfolio.en.json";
import esData from "../../../data/portfolio.es.json";
import type { Language, PortfolioData } from "../types";

export const STATIC_PORTFOLIO: Record<Language, PortfolioData> = {
  es: esData as PortfolioData,
  en: enData as PortfolioData,
};
