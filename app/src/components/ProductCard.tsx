import Link from "next/link";
import { Icon } from "./Icon";
import { type Product, copy, type Lang } from "@/lib/data";
import { formatPrice } from "@/lib/currency";

export function ProductCard({
  product,
  onAdd,
  labels,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  labels: (typeof copy)[Lang];
}) {
  const t = labels;
  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="product-card__image">
        <img
          src="/assets/seruni-hijab.png"
          alt={`Hijab motif ${product.name}`}
          style={{ objectPosition: product.pos }}
        />
        <span className="stock-badge">
          <Icon name="alert" size={14} />
          {t.stock}
        </span>
        <div className="swatches">
          <i />
          <i />
          <i />
        </div>
      </Link>
      <div className="product-card__body">
        <div>
          <p>{product.note}</p>
          <h3>{product.name}</h3>
          <strong>{formatPrice(product.price)}</strong>
        </div>
        <button
          onClick={() => onAdd(product)}
          className="icon-button add-button"
          aria-label={`${t.add} ${product.name}`}
        >
          <Icon name="bag" />
        </button>
      </div>
    </article>
  );
}
