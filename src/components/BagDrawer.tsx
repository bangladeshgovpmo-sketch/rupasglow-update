import { BagItem } from '../types/store';
import { buildWhatsAppOrderUrl, formatBdt } from '../utils/whatsapp';
import { ResilientImage } from './ResilientImage';

interface BagDrawerProps {
  brandName: string;
  open: boolean;
  bag: BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  brandName,
  open,
  bag,
  onClose,
  onUpdateQty,
  onProceedToCheckout,
}: BagDrawerProps) {
  const subtotalBdt = bag.reduce(
    (sum, item) => sum + item.product.priceBdt * item.qty,
    0
  );

  const whatsappBagUrl = buildWhatsAppOrderUrl({
    brandName,
    items: bag,
    customer: {
      customerName: '',
      phone: '',
      address: '',
      deliveryZone: 'inside_dhaka',
    },
    subtotalBdt,
    deliveryFeeBdt: 0,
    totalBdt: subtotalBdt,
  });

  return (
    <>
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!open}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            আপনার ব্যাগ
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="ব্যাগ বন্ধ করুন"
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          <div className="drawer-empty" id="drawer-empty" hidden={bag.length > 0}>
            <p>আপনার ব্যাগটি বর্তমানে খালি।</p>
            <a
              href="#collection"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={onClose}
            >
              প্রোডাক্ট দেখুন
            </a>
          </div>

          <div
            className="drawer-items"
            id="drawer-items"
            hidden={bag.length === 0}
          >
            {bag.map((item) => (
              <div key={item.product.id} className="bag-item">
                <ResilientImage
                  src={item.product.imageUrl}
                  alt={item.product.imageAlt}
                  className="bag-item-thumb"
                  objectPosition={item.product.imageFocalPosition ?? 'center'}
                />
                <div className="bag-item-info">
                  <div className="bag-item-name">{item.product.name}</div>
                  <div className="bag-item-meta tabular-nums">
                    {item.product.volumeOrWeight} ·{' '}
                    {formatBdt(item.product.priceBdt)}
                  </div>
                  <div className="bag-qty-row">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`${item.product.name} পরিমাণ কমান`}
                      onClick={() => onUpdateQty(item.product.id, -1)}
                    >
                      -
                    </button>
                    <span className="bag-qty tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`${item.product.name} পরিমাণ বাড়ান`}
                      onClick={() => onUpdateQty(item.product.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="drawer-footer"
          id="drawer-footer"
          hidden={bag.length === 0}
        >
          <div className="drawer-total-row">
            <span>সর্বমোট মূল্য</span>
            <span className="drawer-total tabular-nums" id="drawer-total">
              {formatBdt(subtotalBdt)}
            </span>
          </div>
          <div className="drawer-actions">
            <button
              type="button"
              className="btn btn-primary btn-full"
              id="checkout-btn"
              onClick={onProceedToCheckout}
            >
              কুইক অর্ডারে চেকআউট করুন
            </button>
            <a
              href={whatsappBagUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-full"
            >
              ব্যাগসহ WhatsApp-এ অর্ডার করুন
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
