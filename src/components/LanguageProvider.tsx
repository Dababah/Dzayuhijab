"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { type Lang, copy } from "@/lib/data";

type LanguageContext = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof copy)[Lang];
};

const LANGS: Lang[] = ["id", "en", "zh", "ja", "ko", "th"];

function detectLang(): Lang {
  const candidates = [...(navigator.languages ?? []), navigator.language ?? ""];
  for (const raw of candidates) {
    const tag = raw.toLowerCase();
    const base = tag.split("-")[0];
    const match = LANGS.find((l) => tag === l || base === l);
    if (match) return match;
    if (base === "zh") return "zh";
    if (base === "in") return "id";
  }
  return "en";
}

const LanguageContext = createContext<LanguageContext | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    const saved = localStorage.getItem("dzayu-lang") as Lang | null;
    if (saved && LANGS.includes(saved)) {
      setLangState(saved);
      return;
    }
    const detected = detectLang();
    setLangState(detected);
    localStorage.setItem("dzayu-lang", detected);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("dzayu-lang", l);
  };

  const t = copy[lang as keyof typeof copy];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
