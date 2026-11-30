import Link from "next/link";

export function DocPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="doc-page section-shell">
      <Link href="/">← Kembali</Link>
      <p className="eyebrow">Dzayu Design System</p>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
