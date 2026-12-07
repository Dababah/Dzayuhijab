"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";

export function DocPage({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="doc-page section-shell">
      <Link href="/">← {t.notFoundBack}</Link>
      <p className="eyebrow">Dzayu Design System</p>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
