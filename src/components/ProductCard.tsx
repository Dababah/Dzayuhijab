import Link from "next/link";
import { Icon } from "./Icon";
import { type Product, copy, type Lang } from "@/lib/data";
import { formatPrice } from "@/lib/currency";

export function ProductCard({
  product,
  index,
  onAdd,
  labels,
}: {
  product: Product;
  index: number;
  onAdd: () => void;
  labels: (typeof copy)[Lang];
}) {
  const t = labels;
  const slug = product.name.toLowerCase().replace(/\s+/g, "-");
  return (
    <article className="product-card">
      <Link href={`/product/${slug}`} className="product-card__image">
        <img
          src="/assets/seruni-hijab.png"
          style={{
            objectPosition: product.pos,
            filter:
              index === 1
                ? "hue-rotate(15deg) saturate(.8)"
                : index === 2
                  ? "hue-rotate(-25deg) saturate(.65) brightness(1.08)"
                  : "",
          }}
          alt={`Hijab motif ${product.name}`}
        />
        <span className="stock-badge">
          <Icon name="alert" size={14} />
          {product.stock}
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
          onClick={onAdd}
          className="icon-button add-button"
          aria-label={`${labels.add} ${product.name}`}
        >
          <Icon name="bag" />
        </button>
      </div>
    </article>
  );
}
