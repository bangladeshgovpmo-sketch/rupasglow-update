import { useMemo, useRef, useState } from 'react';
import { CATEGORIES, HERO_MEDIA } from '../data/catalog';
import {
  CategoryId,
  OrderStatus,
  OrderSubmission,
  ProductItem,
} from '../types/store';
import { formatBdt } from '../utils/whatsapp';

interface AdminPanelProps {
  brandName: string;
  products: ProductItem[];
  orders: OrderSubmission[];
  onSaveBrandName: (name: string) => void;
  onSaveProducts: (nextProducts: ProductItem[]) => void;
  onResetDefaults: () => void;
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  onBackToStore: () => void;
}

type AdminTab = 'products' | 'orders';

const ADMIN_USER = '01975094131';
const ADMIN_PASS = 'EKRA@&';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'অপেক্ষমান',
  confirmed: 'কনফার্মড',
  delivered: 'ডেলিভার্ড',
  cancelled: 'বাতিল',
};

export function AdminPanel({
  brandName,
  products,
  orders,
  onSaveBrandName,
  onSaveProducts,
  onResetDefaults,
  onUpdateOrderStatus,
  onBackToStore,
}: AdminPanelProps) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('aranya_admin_auth') === '1';
    } catch {
      return false;
    }
  });
  const [uNameInput, setUNameInput] = useState<string>('');
  const [uPassInput, setUPassInput] = useState<string>('');
  const [loginErr, setLoginErr] = useState<string>('');

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [brandInput, setBrandInput] = useState<string>(brandName);
  const [editId, setEditId] = useState<string>('');
  const [pName, setPName] = useState<string>('');
  const [pCategory, setPCategory] =
    useState<Exclude<CategoryId, 'all'>>('combos');
  const [pStock, setPStock] = useState<boolean>(true);
  const [pPrice, setPPrice] = useState<string>('');
  const [pOldPrice, setPOldPrice] = useState<string>('');
  const [pVolume, setPVolume] = useState<string>('');
  const [pImage, setPImage] = useState<string>('');
  const [pDesc, setPDesc] = useState<string>('');
  const [pIngredients, setPIngredients] = useState<string>('');

  const [searchInput, setSearchInput] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<CategoryId>('all');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>('');

  const toastTimerRef = useRef<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg('');
      toastTimerRef.current = null;
    }, 2600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr('');
    if (uNameInput.trim() === ADMIN_USER && uPassInput === ADMIN_PASS) {
      setIsAdminLoggedIn(true);
      try {
        sessionStorage.setItem('aranya_admin_auth', '1');
      } catch {
        // ignore
      }
      showToast('অ্যাডমিন প্যানেলে সফলভাবে প্রবেশ করেছেন');
    } else {
      setLoginErr('ইউজার নেম বা পাসওয়ার্ড ভুল হয়েছে!');
    }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setUPassInput('');
    try {
      sessionStorage.removeItem('aranya_admin_auth');
    } catch {
      // ignore
    }
    showToast('অ্যাডমিন লক করা হয়েছে');
  };

  const stats = useMemo(() => {
    const total = products.length;
    const inStockCount = products.filter((p) => p.inStock).length;
    const outStockCount = total - inStockCount;
    const avgPrice = total
      ? Math.round(
          products.reduce((acc, p) => acc + Number(p.priceBdt || 0), 0) / total
        )
      : 0;
    return { total, inStockCount, outStockCount, avgPrice };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = filterCategory === 'all' || p.category === filterCategory;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.benefitNote.toLowerCase().includes(q) ||
        p.keyIngredients.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, searchInput, filterCategory]);

  const clearForm = () => {
    setEditId('');
    setPName('');
    setPCategory('combos');
    setPStock(true);
    setPPrice('');
    setPOldPrice('');
    setPVolume('');
    setPImage('');
    setPDesc('');
    setPIngredients('');
  };

  const handleBrandBlurOrSave = () => {
    const trimmed = brandInput.trim();
    if (!trimmed) return;
    onSaveBrandName(trimmed);
    showToast('ব্র্যান্ড নাম আপডেট হয়েছে');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = pName.trim();
    const numericPrice = Math.round(Number(pPrice));
    const numericOldPrice = Math.round(Number(pOldPrice || 0));

    if (!cleanName || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast('প্রোডাক্টের নাম ও সঠিক দাম (৳) দিন');
      return;
    }

    const fallbackImg =
      pCategory === 'skincare'
        ? HERO_MEDIA.collectionImage
        : pCategory === 'rosemary'
        ? HERO_MEDIA.rawBotanicalImage
        : pCategory === 'toner-shampoo'
        ? HERO_MEDIA.bentoTonerImage
        : pCategory === 'tools'
        ? HERO_MEDIA.bentoToolsImage
        : HERO_MEDIA.infusedExtractImage;

    if (editId) {
      const updated = products.map((item) =>
        item.id === editId
          ? {
              ...item,
              name: cleanName,
              category: pCategory,
              inStock: pStock,
              priceBdt: numericPrice,
              compareAtBdt:
                numericOldPrice > numericPrice ? numericOldPrice : undefined,
              volumeOrWeight: pVolume.trim() || item.volumeOrWeight,
              imageUrl: pImage.trim() || item.imageUrl,
              imageAlt: cleanName,
              benefitNote: pDesc.trim() || item.benefitNote,
              keyIngredients: pIngredients.trim() || item.keyIngredients,
              isCombo: pCategory === 'combos',
            }
          : item
      );
      onSaveProducts(updated);
      showToast('প্রোডাক্ট আপডেট হয়েছে');
    } else {
      const newItem: ProductItem = {
        id: `p_${Date.now()}`,
        sku: `AB-${Math.floor(100 + Math.random() * 900)}`,
        name: cleanName,
        category: pCategory,
        priceBdt: numericPrice,
        compareAtBdt:
          numericOldPrice > numericPrice ? numericOldPrice : undefined,
        volumeOrWeight: pVolume.trim() || '১টি প্যাক',
        benefitNote:
          pDesc.trim() || 'প্রাকৃতিক ও অর্গানিক উপাদানে তৈরি ঘরোয়া কেয়ার।',
        keyIngredients: pIngredients.trim() || '১০০% খাঁটি হারবাল উপাদান',
        imageUrl: pImage.trim() || fallbackImg,
        imageAlt: cleanName,
        isCombo: pCategory === 'combos',
        inStock: pStock,
      };
      onSaveProducts([newItem, ...products]);
      showToast('নতুন প্রোডাক্ট যোগ হয়েছে');
    }

    clearForm();
  };

  const handleEditClick = (item: ProductItem) => {
    setEditId(item.id);
    setPName(item.name);
    setPCategory(item.category);
    setPStock(item.inStock);
    setPPrice(String(item.priceBdt));
    setPOldPrice(item.compareAtBdt ? String(item.compareAtBdt) : '');
    setPVolume(item.volumeOrWeight);
    setPImage(item.imageUrl);
    setPDesc(item.benefitNote);
    setPIngredients(item.keyIngredients);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const commitInlinePrice = (id: string, rawVal: string) => {
    const num = Math.round(Number(rawVal));
    if (!Number.isFinite(num) || num <= 0) {
      showToast('সঠিক দাম লিখুন');
      setPriceDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      return;
    }
    const target = products.find((p) => p.id === id);
    if (!target || target.priceBdt === num) return;

    const updated = products.map((p) =>
      p.id === id ? { ...p, priceBdt: num } : p
    );
    onSaveProducts(updated);
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    showToast(`"${target.name}"-এর দাম ${formatBdt(num)} করা হয়েছে`);
  };

  const adjustAllPrices = (delta: number) => {
    const updated = products.map((p) => ({
      ...p,
      priceBdt: Math.max(50, Math.round(p.priceBdt + delta)),
    }));
    onSaveProducts(updated);
    showToast(
      `সব প্রোডাক্টের দাম ${delta > 0 ? `+৳${delta}` : `-৳${Math.abs(delta)}`} করা হয়েছে`
    );
  };

  const toggleStock = (id: string) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, inStock: !p.inStock } : p
    );
    onSaveProducts(updated);
    showToast('স্টক স্ট্যাটাস আপডেট হয়েছে');
  };

  const handleDeleteProduct = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    const updated = products.filter((p) => p.id !== id);
    onSaveProducts(updated);
    setConfirmDeleteId(null);
    if (editId === id) clearForm();
    showToast('প্রোডাক্ট ডিলিট করা হয়েছে');
  };

  const handleExportJSON = () => {
    const payload = {
      brand: brandInput.trim() || brandName,
      updatedAt: new Date().toISOString(),
      products,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('products-catalog.json ডাউনলোড হয়েছে');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result ?? ''));
        const list = Array.isArray(data) ? data : data.products;
        if (!Array.isArray(list)) throw new Error('Invalid JSON');
        const normalized: ProductItem[] = list.map(
          (raw: Record<string, unknown>, idx: number) => ({
            id: String(raw.id || `imp_${Date.now()}_${idx}`),
            sku: String(raw.sku || `AB-${100 + idx}`),
            name: String(raw.name || 'Unnamed Product'),
            category: ([
              'oil-packs',
              'toner-shampoo',
              'rosemary',
              'skincare',
              'tools',
              'combos',
            ].includes(String(raw.category))
              ? raw.category
              : 'combos') as Exclude<CategoryId, 'all'>,
            priceBdt: Number(raw.priceBdt ?? raw.price ?? 300),
            compareAtBdt:
              Number(raw.compareAtBdt ?? raw.oldPrice ?? 0) > 0
                ? Number(raw.compareAtBdt ?? raw.oldPrice)
                : undefined,
            volumeOrWeight: String(raw.volumeOrWeight || '১টি প্যাক'),
            benefitNote: String(raw.benefitNote ?? raw.desc ?? ''),
            keyIngredients: String(
              raw.keyIngredients || '১০০% খাঁটি হারবাল উপাদান'
            ),
            imageUrl: String(
              raw.imageUrl ?? raw.image ?? HERO_MEDIA.collectionImage
            ),
            imageAlt: String(raw.imageAlt ?? raw.name ?? 'Product image'),
            inStock: raw.inStock !== false,
            isCombo: Boolean(raw.isCombo || raw.category === 'combos'),
          })
        );
        onSaveProducts(normalized);
        if (typeof data.brand === 'string' && data.brand.trim()) {
          setBrandInput(data.brand.trim());
          onSaveBrandName(data.brand.trim());
        }
        showToast('JSON ডেটা সফলভাবে ইমপোর্ট হয়েছে');
      } catch {
        showToast('সঠিক JSON ফাইল নির্বাচন করুন');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetDefaults();
    setConfirmReset(false);
    clearForm();
    showToast('ডিফল্ট ক্যাটালগে রিসেট করা হয়েছে');
  };

  const editableCategories = CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <div className="admin-shell">
      {/* Strict 3-Zone Top Bar */}
      <header className="site-header">
        <div className="container header-inner">
          <span className="brand-lockup">অ্যাডমিন প্যানেল — {brandName}</span>

          <nav className="header-nav" aria-label="অ্যাডমিন সেকশন">
            {isAdminLoggedIn && (
              <>
                <button
                  type="button"
                  className={`admin-nav-btn${activeTab === 'products' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  প্রোডাক্ট ও কম্বো
                </button>
                <button
                  type="button"
                  className={`admin-nav-btn${activeTab === 'orders' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  অর্ডারসমূহ ({orders.length})
                </button>
              </>
            )}
          </nav>

          <div className="header-cta-zone" style={{ display: 'flex', gap: '8px' }}>
            {isAdminLoggedIn && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                লক করুন
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onBackToStore}
            >
              স্টোরফ্রন্ট দেখুন
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        {!isAdminLoggedIn ? (
          <div className="admin-login-box">
            <div className="admin-panel" style={{ maxWidth: '420px', margin: '40px auto' }}>
              <h2 className="admin-panel-title">অ্যাডমিন লগইন</h2>
              <p className="admin-hint" style={{ marginBottom: '16px' }}>
                প্রোডাক্টের দাম পরিবর্তন ও COD অর্ডার ম্যানেজ করতে সিক্রেট ক্রেডেনশিয়াল দিয়ে প্রবেশ করুন।
              </p>
              <form onSubmit={handleLogin} className="order-form">
                <div className="form-field">
                  <label htmlFor="uName" className="form-label">ইউজার নেম</label>
                  <input
                    id="uName"
                    type="text"
                    required
                    className="form-input"
                    placeholder="যেমন: 01975094131"
                    value={uNameInput}
                    onChange={(e) => setUNameInput(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="uPass" className="form-label">পাসওয়ার্ড</label>
                  <input
                    id="uPass"
                    type="password"
                    required
                    className="form-input"
                    placeholder="পাসওয়ার্ড দিন"
                    value={uPassInput}
                    onChange={(e) => setUPassInput(e.target.value)}
                  />
                </div>
                {loginErr && <p className="form-error" role="alert">{loginErr}</p>}
                <button type="submit" className="btn btn-primary btn-full">
                  প্রবেশ করুন
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Workspace Toolbar (Bulk price, JSON Import/Export, Mobile Tab Switch) */}
            <div className="admin-workspace-bar">
              <div className="admin-mobile-tabs">
                <button
                  type="button"
                  className={`category-tab${activeTab === 'products' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  প্রোডাক্ট ও কম্বো ({products.length})
                </button>
                <button
                  type="button"
                  className={`category-tab${activeTab === 'orders' ? ' is-active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  অর্ডারসমূহ ({orders.length})
                </button>
              </div>

              <div className="admin-bulk-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => adjustAllPrices(50)}
                >
                  সব দাম +৳৫০
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => adjustAllPrices(-50)}
                >
                  সব দাম -৳৫০
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleExportJSON}
                >
                  JSON ডাউনলোড
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => importInputRef.current?.click()}
                >
                  JSON ইমপোর্ট
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".json"
                  className="sr-only"
                  onChange={handleImportJSON}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm admin-btn-danger"
                  onClick={handleReset}
                  onBlur={() => setConfirmReset(false)}
                >
                  {confirmReset ? 'নিশ্চিত? আবার ক্লিক করুন' : 'ডিফল্টে রিসেট'}
                </button>
              </div>
            </div>

            {/* 4-Column Stats Row */}
            <section className="admin-stats-grid" aria-label="স্টোর পরিসংখ্যান">
              <div className="admin-stat-card">
                <span className="admin-stat-label">মোট প্রোডাক্ট / কম্বো</span>
                <span className="admin-stat-val tabular-nums">{stats.total}</span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">স্টকে আছে</span>
                <span className="admin-stat-val tabular-nums admin-text-ok">
                  {stats.inStockCount}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">স্টক শেষ</span>
                <span className="admin-stat-val tabular-nums admin-text-warn">
                  {stats.outStockCount}
                </span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">গড় মূল্য</span>
                <span className="admin-stat-val tabular-nums">
                  {formatBdt(stats.avgPrice)}
                </span>
              </div>
            </section>

            {activeTab === 'products' ? (
              <div className="admin-grid-main">
                {/* Left Panel: Add / Edit Product Form */}
                <aside className="admin-panel">
                  <h2 className="admin-panel-title">
                    {editId ? 'প্রোডাক্ট এডিট করুন' : 'নতুন প্রোডাক্ট বা কম্বো যোগ করুন'}
                  </h2>

                  <form className="order-form" onSubmit={handleFormSubmit}>
                    <div className="form-field">
                      <label htmlFor="admin-brand" className="form-label">
                        ব্র্যান্ড নাম (হেডার ও WhatsApp-এর জন্য)
                      </label>
                      <div className="admin-inline-pair">
                        <input
                          id="admin-brand"
                          type="text"
                          className="form-input"
                          value={brandInput}
                          onChange={(e) => setBrandInput(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={handleBrandBlurOrSave}
                        >
                          সেভ
                        </button>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="admin-pname" className="form-label">
                        প্রোডাক্ট বা কম্বোর নাম *
                      </label>
                      <input
                        id="admin-pname"
                        type="text"
                        required
                        className="form-input"
                        placeholder="যেমন: কমপ্লিট হেয়ার কেয়ার কম্বো"
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                      />
                    </div>

                    <div className="form-row-split">
                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pcat" className="form-label">
                          ক্যাটাগরি
                        </label>
                        <select
                          id="admin-pcat"
                          className="form-input"
                          value={pCategory}
                          onChange={(e) =>
                            setPCategory(
                              e.target.value as Exclude<CategoryId, 'all'>
                            )
                          }
                        >
                          {editableCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pstock" className="form-label">
                          স্টক স্ট্যাটাস
                        </label>
                        <select
                          id="admin-pstock"
                          className="form-input"
                          value={String(pStock)}
                          onChange={(e) => setPStock(e.target.value === 'true')}
                        >
                          <option value="true">স্টকে আছে (In Stock)</option>
                          <option value="false">স্টক শেষ (Out of Stock)</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row-split">
                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pprice" className="form-label">
                          বর্তমান দাম (৳) *
                        </label>
                        <input
                          id="admin-pprice"
                          type="number"
                          min={1}
                          step={1}
                          required
                          className="form-input tabular-nums"
                          placeholder="580"
                          value={pPrice}
                          onChange={(e) => setPPrice(e.target.value)}
                        />
                      </div>

                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pold" className="form-label">
                          আগের দাম (৳) (ঐচ্ছিক)
                        </label>
                        <input
                          id="admin-pold"
                          type="number"
                          min={0}
                          step={1}
                          className="form-input tabular-nums"
                          placeholder="660"
                          value={pOldPrice}
                          onChange={(e) => setPOldPrice(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-row-split">
                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pvol" className="form-label">
                          পরিমাণ / ওজন
                        </label>
                        <input
                          id="admin-pvol"
                          type="text"
                          className="form-input"
                          placeholder="যেমন: ১২০ মি.লি. বা ২টি আইটেম"
                          value={pVolume}
                          onChange={(e) => setPVolume(e.target.value)}
                        />
                      </div>

                      <div className="form-field form-field-grow">
                        <label htmlFor="admin-pimg" className="form-label">
                          ছবির পাথ বা লিংক
                        </label>
                        <input
                          id="admin-pimg"
                          type="text"
                          className="form-input"
                          placeholder="/assets/hair-combo.jpg"
                          value={pImage}
                          onChange={(e) => setPImage(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="admin-pdesc" className="form-label">
                        সংক্ষিপ্ত উপকারিতা / বিবরণ
                      </label>
                      <textarea
                        id="admin-pdesc"
                        rows={2}
                        className="form-input form-textarea"
                        placeholder="হারবাল হেয়ার অয়েল, রোজমেরি টোনার বা কম্বোর উপকারিতা..."
                        value={pDesc}
                        onChange={(e) => setPDesc(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="admin-pingr" className="form-label">
                        মূল উপাদানসমূহ
                      </label>
                      <input
                        id="admin-pingr"
                        type="text"
                        className="form-input"
                        placeholder="যেমন: মেথি · ভৃঙ্গরাজ · কালোজিরা"
                        value={pIngredients}
                        onChange={(e) => setPIngredients(e.target.value)}
                      />
                    </div>

                    <div className="admin-form-actions">
                      <button type="submit" className="btn btn-primary btn-sm">
                        {editId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={clearForm}
                      >
                        ক্লিয়ার
                      </button>
                    </div>

                    <p className="admin-hint">
                      টিপস: ডান পাশের টেবিলে সরাসরি দাম লিখে Enter চাপলেই সাথে সাথে
                      স্টোরফ্রন্টে দাম আপডেট হবে।
                    </p>
                  </form>
                </aside>

                {/* Right Panel: Search, Filter & Inline Price/Stock Table */}
                <section className="admin-panel">
                  <div className="admin-table-toolbar">
                    <div className="admin-table-filters">
                      <input
                        type="search"
                        className="form-input admin-search-input"
                        placeholder="নাম বা উপাদান দিয়ে খুঁজুন..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                      />
                      <select
                        className="form-input admin-cat-select"
                        value={filterCategory}
                        onChange={(e) =>
                          setFilterCategory(e.target.value as CategoryId)
                        }
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="admin-count-text tabular-nums">
                      {filteredProducts.length}টি আইটেম দেখানো হচ্ছে
                    </span>
                  </div>

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>প্রোডাক্ট / কম্বো</th>
                          <th>ক্যাটাগরি</th>
                          <th>বর্তমান দাম (৳)</th>
                          <th>স্টক</th>
                          <th>অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="admin-empty-cell">
                              কোনো প্রোডাক্ট পাওয়া যায়নি
                            </td>
                          </tr>
                        ) : (
                          filteredProducts.map((p) => {
                            const catLabel =
                              CATEGORIES.find((c) => c.id === p.category)
                                ?.label ?? p.category;
                            const draftVal =
                              priceDrafts[p.id] ?? String(p.priceBdt);
                            return (
                              <tr key={p.id}>
                                <td>
                                  <div className="admin-prod-name">
                                    <strong>{p.name}</strong>
                                    {p.compareAtBdt &&
                                      p.compareAtBdt > p.priceBdt && (
                                        <span className="admin-old-price tabular-nums">
                                          {formatBdt(p.compareAtBdt)}
                                        </span>
                                      )}
                                  </div>
                                  <div className="admin-prod-desc">
                                    {p.volumeOrWeight} · {p.benefitNote}
                                  </div>
                                </td>
                                <td className="admin-cat-cell">{catLabel}</td>
                                <td>
                                  <div className="admin-price-cell">
                                    <span>৳</span>
                                    <input
                                      type="number"
                                      min={1}
                                      className="form-input admin-price-input tabular-nums"
                                      aria-label={`${p.name} দাম`}
                                      value={draftVal}
                                      onChange={(e) =>
                                        setPriceDrafts((prev) => ({
                                          ...prev,
                                          [p.id]: e.target.value,
                                        }))
                                      }
                                      onBlur={() =>
                                        commitInlinePrice(p.id, draftVal)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          commitInlinePrice(p.id, draftVal);
                                        }
                                      }}
                                    />
                                  </div>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className={`admin-stock-btn ${
                                      p.inStock ? 'is-in' : 'is-out'
                                    }`}
                                    onClick={() => toggleStock(p.id)}
                                  >
                                    {p.inStock ? 'স্টকে আছে' : 'স্টক শেষ'}
                                  </button>
                                </td>
                                <td>
                                  <div className="admin-row-actions">
                                    <button
                                      type="button"
                                      className="btn btn-ghost btn-sm"
                                      onClick={() => handleEditClick(p)}
                                    >
                                      এডিট
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-ghost btn-sm admin-btn-danger"
                                      onClick={() => handleDeleteProduct(p.id)}
                                      onBlur={() => setConfirmDeleteId(null)}
                                    >
                                      {confirmDeleteId === p.id
                                        ? 'নিশ্চিত?'
                                        : 'ডিলিট'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            ) : (
              /* Orders Management Tab */
              <section className="admin-panel">
                <div className="admin-table-toolbar">
                  <h2 className="admin-panel-title">ক্যাশ অন ডেলিভারি অর্ডারসমূহ</h2>
                  <span className="admin-count-text tabular-nums">
                    মোট {orders.length}টি অর্ডার
                  </span>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>অর্ডার নং</th>
                        <th>কাস্টমার ও ঠিকানা</th>
                        <th>আইটেমসমূহ</th>
                        <th>মোট (৳)</th>
                        <th>স্ট্যাটাস</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="admin-empty-cell">
                            এখনো কোনো কুইক অর্ডার আসেনি। স্টোরফ্রন্টের কুইক অর্ডার
                            ফর্ম থেকে টেস্ট অর্ডার দিলে এখানে দেখতে পাবেন।
                          </td>
                        </tr>
                      ) : (
                        orders.map((order) => {
                          const status = order.status ?? 'pending';
                          return (
                            <tr key={order.orderNumber}>
                              <td className="tabular-nums">
                                <strong>{order.orderNumber}</strong>
                                <div className="admin-prod-desc">
                                  {new Date(order.createdAt).toLocaleDateString(
                                    'bn-BD'
                                  )}
                                </div>
                              </td>
                              <td>
                                <strong>{order.customer.customerName}</strong>
                                <div className="admin-prod-desc tabular-nums">
                                  {order.customer.phone} ·{' '}
                                  {order.customer.deliveryZone === 'inside_dhaka'
                                    ? 'ঢাকার ভেতরে'
                                    : 'ঢাকার বাইরে'}
                                </div>
                                <div className="admin-prod-desc">
                                  {order.customer.address}
                                </div>
                              </td>
                              <td>
                                {order.items.map((item) => (
                                  <div
                                    key={item.productId}
                                    className="admin-prod-desc"
                                  >
                                    {item.name} × {item.qty}
                                  </div>
                                ))}
                              </td>
                              <td className="tabular-nums">
                                <strong>{formatBdt(order.totalBdt)}</strong>
                              </td>
                              <td>
                                <select
                                  className="form-input admin-status-select"
                                  value={status}
                                  aria-label={`অর্ডার ${order.orderNumber} স্ট্যাটাস`}
                                  onChange={(e) => {
                                    const nextStatus =
                                      e.target.value as OrderStatus;
                                    onUpdateOrderStatus(
                                      order.orderNumber,
                                      nextStatus
                                    );
                                    showToast(
                                      `অর্ডার ${order.orderNumber} — ${ORDER_STATUS_LABELS[nextStatus]}`
                                    );
                                  }}
                                >
                                  <option value="pending">অপেক্ষমান</option>
                                  <option value="confirmed">কনফার্মড</option>
                                  <option value="delivered">ডেলিভার্ড</option>
                                  <option value="cancelled">বাতিল</option>
                                </select>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {toastMsg && (
        <div className="admin-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
