interface FooterProps {
  brandName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  brandName,
  theme,
  onToggleTheme,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span className="footer-brand">{brandName}</span>
        <span className="footer-tag">
          অর্গানিক হেয়ার কেয়ার ও স্কিনকেয়ার · সারা বাংলাদেশে ক্যাশ অন ডেলিভারি
        </span>
        <div className="footer-right">
          <button
            type="button"
            className="footer-theme-btn"
            onClick={onOpenAdmin}
          >
            অ্যাডমিন প্যানেল
          </button>
          <button
            type="button"
            className="footer-theme-btn"
            onClick={onToggleTheme}
          >
            {theme === 'light' ? 'ডার্ক মোড' : 'লাইট মোড'}
          </button>
          <span className="footer-copy">© 2026 {brandName}</span>
        </div>
      </div>
    </footer>
  );
}
