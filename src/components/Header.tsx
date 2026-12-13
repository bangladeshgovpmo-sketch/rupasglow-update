interface HeaderProps {
  brandName: string;
  totalQty: number;
  onSelectCombos: () => void;
  onOpenBag: () => void;
}

export function Header({
  brandName,
  totalQty,
  onSelectCombos,
  onOpenBag,
}: HeaderProps) {
  return (
    <header className="site-header" id="site-header">
      <div className="container header-inner">
        <a
          href="#hero"
          className="brand-lockup"
          aria-label={`${brandName} হোম`}
        >
          <span className="brand-wordmark">{brandName}</span>
        </a>

        <nav className="header-nav" aria-label="প্রধান নেভিগেশন">
          <a href="#collection" className="nav-link">
            কালেকশন
          </a>
          <a
            href="#collection"
            className="nav-link"
            onClick={onSelectCombos}
          >
            কম্বো অফার
          </a>
          <a href="#craft" className="nav-link">
            উপাদান
          </a>
          <a href="#quick-order" className="nav-link">
            কুইক অর্ডার
          </a>
        </nav>

        <div className="header-cta-zone">
          <button
            type="button"
            className="btn btn-primary btn-sm bag-header-btn"
            id="bag-trigger"
            aria-label="অর্ডার ব্যাগ খুলুন"
            onClick={onOpenBag}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="32"
                y="72"
                width="192"
                height="144"
                rx="16"
                stroke="currentColor"
                strokeWidth="20"
              />
              <path
                d="M88 72V64a40 40 0 0 1 80 0v8"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
            <span>ব্যাগ ({totalQty})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
