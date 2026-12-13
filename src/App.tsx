import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  INITIAL_PRODUCTS,
  STORE_CONFIG,
  localStoreRepository,
} from './data/catalog';
import {
  BagItem,
  CategoryId,
  OrderStatus,
  OrderSubmission,
  ProductItem,
} from './types/store';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { CraftSection } from './components/CraftSection';
import { QuickOrderSection } from './components/QuickOrderSection';
import { BagDrawer } from './components/BagDrawer';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [viewMode, setViewMode] = useState<'store' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1' || window.location.hash === '#admin') {
        return 'admin';
      }
    }
    return 'store';
  });

  const [brandName, setBrandName] = useState<string>(STORE_CONFIG.brandName);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<OrderSubmission[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    INITIAL_PRODUCTS[0].id
  );
  const [orderSource, setOrderSource] = useState<'single' | 'bag'>('single');

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const addTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    Promise.all([
      localStoreRepository.getProducts(),
      localStoreRepository.getBrandName(),
      localStoreRepository.getOrders(),
    ]).then(([loadedProducts, loadedBrand, loadedOrders]) => {
      if (!active) return;
      if (loadedProducts.length > 0) {
        setProducts(loadedProducts);
      }
      if (loadedBrand) {
        setBrandName(loadedBrand);
      }
      setOrders(loadedOrders);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (viewMode !== 'store') return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced || !bentoGridRef.current) return;
      gsap.from('.reveal-tile', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: bentoGridRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    });

    return () => {
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
    };
  }, [viewMode]);

  useEffect(() => {
    if (addTimerRef.current !== null) {
      return () => {
        if (addTimerRef.current !== null) {
          window.clearTimeout(addTimerRef.current);
        }
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOrderNow = (product: ProductItem) => {
    setSelectedProductId(product.id);
    setOrderSource('single');
    scrollToSection('quick-order');
  };

  const handleAddToBag = (product: ProductItem) => {
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { product, qty: 1 }];
    });

    setRecentlyAddedId(product.id);
    if (addTimerRef.current !== null) {
      window.clearTimeout(addTimerRef.current);
    }
    addTimerRef.current = window.setTimeout(() => {
      setRecentlyAddedId(null);
      addTimerRef.current = null;
    }, 1400);
  };

  const handleUpdateBagQty = (productId: string, delta: number) => {
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.product.id === productId);
      if (idx < 0) return prev;
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleProceedFromDrawer = () => {
    setOrderSource('bag');
    setDrawerOpen(false);
    scrollToSection('quick-order');
  };

  const handleSubmitOrder = async (order: OrderSubmission) => {
    await localStoreRepository.submitOrder(order);
    setOrders((prev) => [{ ...order, status: 'pending' }, ...prev]);
    if (orderSource === 'bag') {
      setBag([]);
    }
  };

  const handleAdminSaveProducts = async (nextProducts: ProductItem[]) => {
    setProducts(nextProducts);
    await localStoreRepository.saveProducts(nextProducts);
  };

  const handleAdminResetDefaults = async () => {
    const defaults = await localStoreRepository.resetProducts();
    setProducts(defaults);
  };

  const handleAdminSaveBrand = async (nextBrand: string) => {
    setBrandName(nextBrand);
    await localStoreRepository.saveBrandName(nextBrand);
  };

  const handleAdminUpdateOrderStatus = async (
    orderNumber: string,
    status: OrderStatus
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber ? { ...o, status } : o
      )
    );
    await localStoreRepository.updateOrderStatus(orderNumber, status);
  };

  const openAdmin = () => {
    setDrawerOpen(false);
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openStore = () => {
    setViewMode('store');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (viewMode === 'admin') {
    return (
      <AdminPanel
        brandName={brandName}
        products={products}
        orders={orders}
        onSaveBrandName={handleAdminSaveBrand}
        onSaveProducts={handleAdminSaveProducts}
        onResetDefaults={handleAdminResetDefaults}
        onUpdateOrderStatus={handleAdminUpdateOrderStatus}
        onBackToStore={openStore}
      />
    );
  }

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <Header
        brandName={brandName}
        totalQty={totalQty}
        onSelectCombos={() => setActiveCategory('combos')}
        onOpenBag={() => setDrawerOpen(true)}
      />

      <main>
        <HeroSection
          brandName={brandName}
          heroCanvasRef={heroCanvasRef}
          onSelectCategory={(cat) => setActiveCategory(cat)}
        />

        <CatalogSection
          brandName={brandName}
          products={products}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          recentlyAddedId={recentlyAddedId}
          onOrderNow={handleOrderNow}
          onAddToBag={handleAddToBag}
        />

        <CraftSection
          specsCanvasRef={specsCanvasRef}
          bentoGridRef={bentoGridRef}
        />

        <QuickOrderSection
          brandName={brandName}
          products={products}
          bag={bag}
          selectedProductId={selectedProductId}
          orderSource={orderSource}
          onSelectProductId={setSelectedProductId}
          onChangeOrderSource={setOrderSource}
          onSubmitOrder={handleSubmitOrder}
        />
      </main>

      <Footer
        brandName={brandName}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onOpenAdmin={openAdmin}
      />

      <BagDrawer
        brandName={brandName}
        open={drawerOpen}
        bag={bag}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateBagQty}
        onProceedToCheckout={handleProceedFromDrawer}
      />
    </>
  );
}
