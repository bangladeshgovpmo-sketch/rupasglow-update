import { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/catalog';
import { CategoryId, ProductItem } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  brandName: string;
  products: ProductItem[];
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  recentlyAddedId: string | null;
  onOrderNow: (product: ProductItem) => void;
  onAddToBag: (product: ProductItem) => void;
}

export function CatalogSection({
  brandName,
  products,
  activeCategory,
  onCategoryChange,
  recentlyAddedId,
  onOrderNow,
  onAddToBag,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return products.filter((item) => {
        const categoryLabel =
          CATEGORIES.find((c) => c.id === item.category)?.label?.toLowerCase() ??
          '';
        return (
          item.name.toLowerCase().includes(q) ||
          item.benefitNote.toLowerCase().includes(q) ||
          item.keyIngredients.toLowerCase().includes(q) ||
          categoryLabel.includes(q)
        );
      });
    }
    return products.filter((item) => {
      return activeCategory === 'all' || item.category === activeCategory;
    });
  }, [products, activeCategory, searchQuery]);

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <section id="collection" className="catalog-section">
      <div className="container">
        <div className="catalog-header">
          <div>
            <h2 className="section-title">অর্গানিক কালেকশন</h2>
            <p className="section-sub">
              {searchQuery
                ? `"${searchQuery}" এর জন্য সার্চ ফলাফল (${filteredProducts.length}টি)`
                : (activeCategoryMeta?.description ??
                  'খাঁটি হারবাল হেয়ার অয়েল, রোজমেরি টোনার, টুলস ও কম্বো অফারসমূহ।')}
            </p>
          </div>

          <div className="catalog-search-wrap" style={{ position: 'relative' }}>
            <label htmlFor="catalog-search" className="sr-only">
              প্রোডাক্ট খুঁজুন
            </label>
            <input
              id="catalog-search"
              type="search"
              className="catalog-search-input"
              placeholder="প্রোডাক্টের নাম, ক্যাটাগরি বা বিবরণ লিখুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingRight: searchQuery ? '38px' : '16px' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="সার্চ ক্লিয়ার করুন"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: 'var(--text-secondary)',
                  padding: '4px',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div
          className="category-bar"
          role="tablist"
          aria-label="প্রোডাক্ট ক্যাটাগরি"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id && !searchQuery;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`category-tab${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  setSearchQuery('');
                  onCategoryChange(cat.id);
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="catalog-empty">
            <p>কোনো প্রোডাক্ট পাওয়া যায়নি {searchQuery ? `("${searchQuery}")` : ''}।</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSearchQuery('')}
                >
                  সার্চ ক্লিয়ার করুন
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  onCategoryChange('all');
                  setSearchQuery('');
                }}
              >
                সব প্রোডাক্ট দেখুন
              </button>
            </div>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                brandName={brandName}
                product={product}
                justAdded={recentlyAddedId === product.id}
                onOrderNow={onOrderNow}
                onAddToBag={onAddToBag}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
