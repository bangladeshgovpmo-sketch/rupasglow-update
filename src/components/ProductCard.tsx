import { CATEGORIES } from '../data/catalog';
import { ProductItem } from '../types/store';
import { buildWhatsAppProductUrl, formatBdt } from '../utils/whatsapp';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  brandName: string;
  product: ProductItem;
  justAdded: boolean;
  onOrderNow: (product: ProductItem) => void;
  onAddToBag: (product: ProductItem) => void;
}

export function ProductCard({
  brandName,
  product,
  justAdded,
  onOrderNow,
  onAddToBag,
}: ProductCardProps) {
  const categoryLabel =
    CATEGORIES.find((c) => c.id === product.category)?.label ?? product.category;

  const savings =
    product.compareAtBdt && product.compareAtBdt > product.priceBdt
      ? product.compareAtBdt - product.priceBdt
      : 0;

  return (
    <article
      className={`product-card${!product.inStock ? ' is-out-of-stock' : ''}`}
      data-category={product.category}
    >
      <div className="product-card-media">
        <ResilientImage
          src={product.imageUrl}
          alt={product.imageAlt}
          className="product-card-img"
          objectPosition={product.imageFocalPosition ?? 'center center'}
        />
      </div>

      <div className="product-card-body">
        <div className="product-meta-line">
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{product.volumeOrWeight}</span>
          {!product.inStock && (
            <>
              <span aria-hidden="true">·</span>
              <span className="product-out-note">স্টক শেষ</span>
            </>
          )}
          {product.inStock && savings > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="product-save-note">সাশ্রয় {formatBdt(savings)}</span>
            </>
          )}
        </div>

        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-benefit">{product.benefitNote}</p>
        <p className="product-card-ingredients">{product.keyIngredients}</p>

        <div className="product-card-footer">
          <div className="product-price-row">
            <span className="product-price tabular-nums">
              {formatBdt(product.priceBdt)}
            </span>
            {product.compareAtBdt && product.compareAtBdt > product.priceBdt && (
              <span className="product-compare-price tabular-nums">
                {formatBdt(product.compareAtBdt)}
              </span>
            )}
          </div>

          <div className="product-actions">
            <button
              type="button"
              className="btn btn-primary btn-card-primary"
              disabled={!product.inStock}
              onClick={() => onOrderNow(product)}
            >
              {product.inStock ? 'অর্ডার করুন' : 'স্টক শেষ'}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-card-secondary"
              disabled={!product.inStock}
              onClick={() => onAddToBag(product)}
            >
              {justAdded ? 'যোগ হয়েছে' : 'ব্যাগে রাখুন'}
            </button>

            {product.inStock && (
              <a
                href={buildWhatsAppProductUrl(product, brandName)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-inline"
                aria-label={`${product.name} WhatsApp-এ অর্ডার করুন`}
                title="WhatsApp-এ অর্ডার করুন"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
