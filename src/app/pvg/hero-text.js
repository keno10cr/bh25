"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { PVG_I18N } from "@/data/pvg-i18n";

export default function HeroText({ field, children }) {
  const { language } = useLanguage();
  return language === "en" ? children : PVG_I18N[language]?.[field] || children;
}
