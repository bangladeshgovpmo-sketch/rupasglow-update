import { useMemo, useState } from 'react';
import { STORE_CONFIG } from '../data/catalog';
import {
  BagItem,
  DeliveryZone,
  OrderSubmission,
  ProductItem,
} from '../types/store';
import {
  buildWhatsAppOrderUrl,
  calculateDeliveryFee,
  formatBdt,
} from '../utils/whatsapp';

interface QuickOrderSectionProps {
  brandName: string;
  products: ProductItem[];
  bag: BagItem[];
  selectedProductId: string;
  orderSource: 'single' | 'bag';
  onSelectProductId: (id: string) => void;
  onChangeOrderSource: (source: 'single' | 'bag') => void;
  onSubmitOrder: (order: OrderSubmission) => Promise<void>;
}

export function QuickOrderSection({
  brandName,
  products,
  bag,
  selectedProductId,
  orderSource,
  onSelectProductId,
  onChangeOrderSource,
  onSubmitOrder,
}: QuickOrderSectionProps) {
  const [singleQty, setSingleQty] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [deliveryZone, setDeliveryZone] =
    useState<DeliveryZone>('inside_dhaka');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] =
    useState<OrderSubmission | null>(null);

  const availableProducts = products.filter((p) => p.inStock);
  const selectedProduct =
    availableProducts.find((p) => p.id === selectedProductId) ??
    availableProducts[0] ??
    products[0];

  const activeItems: BagItem[] = useMemo(() => {
    if (orderSource === 'bag' && bag.length > 0) {
      return bag;
    }
    if (!selectedProduct) return [];
    return [{ product: selectedProduct, qty: singleQty }];
  }, [orderSource, bag, selectedProduct, singleQty]);

  const subtotalBdt = activeItems.reduce(
    (sum, item) => sum + item.product.priceBdt * item.qty,
    0
  );
  const deliveryFeeBdt = calculateDeliveryFee(subtotalBdt, deliveryZone);
  const totalBdt = subtotalBdt + deliveryFeeBdt;

  const whatsappHref = buildWhatsAppOrderUrl({
    brandName,
    items: activeItems,
    customer: {
      customerName,
      phone,
      address,
      deliveryZone,
      notes,
    },
    subtotalBdt,
    deliveryFeeBdt,
    totalBdt,
  });

  const validateForm = (): string | null => {
    if (activeItems.length === 0) {
      return 'দয়া করে অন্তত একটি প্রোডাক্ট বা কম্বো নির্বাচন করুন।';
    }
    if (!customerName.trim() || customerName.trim().length < 2) {
      return 'দয়া করে আপনার পুরো নাম লিখুন।';
    }
    const normalizedPhone = phone.replace(/[\s-]/g, '');
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(normalizedPhone)) {
      return 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।';
    }
    if (!address.trim() || address.trim().length < 8) {
      return 'দয়া করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন (বাসা, রোড, এলাকা, জেলা)।';
    }
    return null;
  };

  const handleCodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const order: OrderSubmission = {
      orderNumber: `AB-${randomCode}`,
      items: activeItems.map((entry) => ({
        productId: entry.product.id,
        sku: entry.product.sku,
        name: `${entry.product.name} (${entry.product.volumeOrWeight})`,
        unitPriceBdt: entry.product.priceBdt,
        qty: entry.qty,
      })),
      subtotalBdt,
      deliveryFeeBdt,
      totalBdt,
      customer: {
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        deliveryZone,
        notes: notes.trim() || undefined,
      },
      paymentMethod: 'COD',
      createdAt: new Date().toISOString(),
    };

    try {
      await onSubmitOrder(order);
      setConfirmedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="quick-order" className="quick-order-section">
      <div className="container quick-order-grid">
        <div className="quick-order-intro">
          <p className="hero-kicker">
            <span>ক্যাশ অন ডেলিভারি</span>
            <span aria-hidden="true">·</span>
            <span>সারা বাংলাদেশে কুরিয়ার</span>
          </p>
          <h2 className="section-title">কুইক অর্ডার ফর্ম</h2>
          <p className="section-sub">
            কোনো অগ্রিম পেমেন্ট ছাড়াই ক্যাশ অন ডেলিভারিতে অর্ডার করুন।{' '}
            {formatBdt(STORE_CONFIG.freeDeliveryThresholdBdt)} বা তার বেশি
            অর্ডারে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি।
          </p>

          <div className="delivery-info-list">
            <div className="spec-row">
              <span className="spec-key">ঢাকার ভেতরে</span>
              <span className="spec-val tabular-nums">
                {formatBdt(STORE_CONFIG.deliveryFees.inside_dhaka)} · ২৪–৪৮ ঘণ্টা
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">ঢাকার বাইরে</span>
              <span className="spec-val tabular-nums">
                {formatBdt(STORE_CONFIG.deliveryFees.outside_dhaka)} · ২–৪ দিন
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">পেমেন্ট সুবিধা</span>
              <span className="spec-val">পণ্য হাতে পেয়ে টাকা পরিশোধ (COD)</span>
            </div>
          </div>

          <div className="order-summary-card">
            <div className="summary-header-row">
              <h3 className="summary-title">অর্ডার সামারি</h3>
              {bag.length > 0 && (
                <div
                  className="segmented-control segmented-compact"
                  role="tablist"
                  aria-label="অর্ডার মাধ্যম"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={orderSource === 'single'}
                    className={`seg-btn seg-btn-sm${
                      orderSource === 'single' ? ' is-active' : ''
                    }`}
                    onClick={() => onChangeOrderSource('single')}
                  >
                    একটি আইটেম
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={orderSource === 'bag'}
                    className={`seg-btn seg-btn-sm${
                      orderSource === 'bag' ? ' is-active' : ''
                    }`}
                    onClick={() => onChangeOrderSource('bag')}
                  >
                    ব্যাগ ({bag.reduce((s, i) => s + i.qty, 0)})
                  </button>
                </div>
              )}
            </div>

            <div className="summary-items">
              {activeItems.map((entry) => (
                <div key={entry.product.id} className="summary-item-row">
                  <div className="summary-item-meta">
                    <span className="summary-item-name">
                      {entry.product.name}
                    </span>
                    <span className="summary-item-sub">
                      {entry.product.volumeOrWeight} × {entry.qty}
                    </span>
                  </div>
                  <span className="summary-item-price tabular-nums">
                    {formatBdt(entry.product.priceBdt * entry.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="summary-totals">
              <div className="summary-line">
                <span>সাবটোটাল</span>
                <span className="tabular-nums">{formatBdt(subtotalBdt)}</span>
              </div>
              <div className="summary-line">
                <span>ডেলিভারি চার্জ</span>
                <span className="tabular-nums">
                  {deliveryFeeBdt === 0 ? 'ফ্রি' : formatBdt(deliveryFeeBdt)}
                </span>
              </div>
              <div className="summary-line summary-line-total">
                <span>সর্বমোট</span>
                <span className="tabular-nums">{formatBdt(totalBdt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="quick-order-form-card">
          {confirmedOrder ? (
            <div className="order-confirmed-box" role="status">
              <p className="confirmed-kicker">
                অর্ডার {confirmedOrder.orderNumber} কনফার্ম হয়েছে
              </p>
              <h3 className="confirmed-title">
                ধন্যবাদ, {confirmedOrder.customer.customerName}।
              </h3>
              <p className="confirmed-sub">
                আপনার{' '}
                <strong className="tabular-nums">
                  {formatBdt(confirmedOrder.totalBdt)}
                </strong>{' '}
                টাকার ক্যাশ অন ডেলিভারি অর্ডারটি গ্রহণ করা হয়েছে। আমাদের
                প্রতিনিধি শীঘ্রই {confirmedOrder.customer.phone} নম্বরে কল করে
                ঠিকানা নিশ্চিত করবেন।
              </p>

              <div className="confirmed-receipt">
                {confirmedOrder.items.map((item) => (
                  <div key={item.productId} className="confirmed-line">
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span className="tabular-nums">
                      {formatBdt(item.unitPriceBdt * item.qty)}
                    </span>
                  </div>
                ))}
                <div className="confirmed-line confirmed-address">
                  <span>ঠিকানা:</span>
                  <span>{confirmedOrder.customer.address}</span>
                </div>
              </div>

              <div className="confirmed-actions">
                <a
                  href={buildWhatsAppOrderUrl({
                    brandName,
                    items: activeItems,
                    customer: confirmedOrder.customer,
                    subtotalBdt: confirmedOrder.subtotalBdt,
                    deliveryFeeBdt: confirmedOrder.deliveryFeeBdt,
                    totalBdt: confirmedOrder.totalBdt,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  WhatsApp-এ কপি পাঠান
                </a>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setConfirmedOrder(null)}
                >
                  নতুন অর্ডার করুন
                </button>
              </div>
            </div>
          ) : (
            <form className="order-form" onSubmit={handleCodSubmit} noValidate>
              {orderSource === 'single' && (
                <div className="form-row-split">
                  <div className="form-field form-field-grow">
                    <label htmlFor="order-item-select" className="form-label">
                      নির্বাচিত প্রোডাক্ট বা কম্বো
                    </label>
                    <select
                      id="order-item-select"
                      className="form-input"
                      value={selectedProduct?.id ?? ''}
                      onChange={(e) => onSelectProductId(e.target.value)}
                    >
                      {(availableProducts.length > 0
                        ? availableProducts
                        : products
                      ).map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.volumeOrWeight}) —{' '}
                          {formatBdt(item.priceBdt)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field form-field-qty">
                    <label htmlFor="order-qty" className="form-label">
                      পরিমাণ
                    </label>
                    <div className="qty-stepper-box">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="পরিমাণ কমান"
                        onClick={() => setSingleQty((q) => Math.max(1, q - 1))}
                      >
                        -
                      </button>
                      <span id="order-qty" className="tabular-nums">
                        {singleQty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="পরিমাণ বাড়ান"
                        onClick={() => setSingleQty((q) => Math.min(10, q + 1))}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-row-split">
                <div className="form-field form-field-grow">
                  <label htmlFor="customer-name" className="form-label">
                    কাস্টমারের নাম
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    className="form-input"
                    placeholder="যেমন: নুসরাত জাহান"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="form-field form-field-grow">
                  <label htmlFor="customer-phone" className="form-label">
                    মোবাইল নম্বর
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    className="form-input"
                    placeholder="017XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <span className="form-label">ডেলিভারি এলাকা</span>
                <div className="zone-radio-row">
                  <button
                    type="button"
                    className={`zone-btn${
                      deliveryZone === 'inside_dhaka' ? ' is-active' : ''
                    }`}
                    onClick={() => setDeliveryZone('inside_dhaka')}
                  >
                    <span>ঢাকার ভেতরে</span>
                    <span className="tabular-nums">
                      {formatBdt(STORE_CONFIG.deliveryFees.inside_dhaka)}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`zone-btn${
                      deliveryZone === 'outside_dhaka' ? ' is-active' : ''
                    }`}
                    onClick={() => setDeliveryZone('outside_dhaka')}
                  >
                    <span>ঢাকার বাইরে</span>
                    <span className="tabular-nums">
                      {formatBdt(STORE_CONFIG.deliveryFees.outside_dhaka)}
                    </span>
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="customer-address" className="form-label">
                  সম্পূর্ণ ডেলিভারি ঠিকানা
                </label>
                <textarea
                  id="customer-address"
                  rows={2}
                  required
                  className="form-input form-textarea"
                  placeholder="বাসা নং, রোড, এলাকা, থানা ও জেলা"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="customer-notes" className="form-label">
                  অতিরিক্ত নোট (ঐচ্ছিক)
                </label>
                <input
                  id="customer-notes"
                  type="text"
                  className="form-input"
                  placeholder="ডেলিভারি সময় বা কল সংক্রান্ত নির্দেশনা"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {errorMsg && (
                <p className="form-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="form-submit-row">
                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={submitting}
                >
                  {submitting
                    ? 'অর্ডার কনফার্ম হচ্ছে...'
                    : `অর্ডার কনফার্ম করুন · ${formatBdt(totalBdt)}`}
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-full"
                >
                  WhatsApp-এ অর্ডার করুন
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
