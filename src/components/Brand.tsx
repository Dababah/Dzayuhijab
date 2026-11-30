import { Link } from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`brand ${light ? "brand--light" : ""}`} aria-label="Dzayu Hijab">
      <span className="brand__mark">DYH</span>
      <span className="brand__name">DZAYU HIJAB</span>
    </Link>
  );
}
