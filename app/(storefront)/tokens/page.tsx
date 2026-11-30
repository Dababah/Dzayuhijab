import Link from "next/link";
import { DocPage } from "@/components/DocPage";

export default function Tokens() {
  return (
    <DocPage title="Design Tokens">
      <h2>Color · Light / Dark</h2>
      <div className="token-colors">
        {["900", "700", "500", "300", "100"].map((n) => (
          <div className={`c${n}`} key={n}>
            <span>brand-{n}</span>
          </div>
        ))}
      </div>
      <h2>Motion</h2>
      <div className="token-list">
        {[
          "120ms · instant",
          "200ms · quick",
          "320ms · standard",
          "480ms · reveal",
          "800ms · expressive",
          "Stagger · 60ms",
        ].map((v) => (
          <span key={v}>{v}</span>
        ))}
      </div>
      <h2>Spacing & Radius</h2>
      <p>4pt base scale · 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 · Radius 8 / 12 / 20 / pill</p>
    </DocPage>
  );
}
