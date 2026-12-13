import { useRef, useState } from 'react';
import { HERO_MEDIA, STORE_CONFIG } from '../data/catalog';
import { CategoryId } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  brandName: string;
  heroCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onSelectCategory: (category: CategoryId) => void;
}

const HERO_SPOTLIGHTS: {
  id: string;
  label: string;
  category: CategoryId;
  caption: string;
  priceRange: string;
  image: string;
  alt: string;
}[] = [
  {
    id: 'complete-ritual',
    label: 'কমপ্লিট কম্বো',
    category: 'combos',
    caption: 'হেয়ার অয়েল, রোজমেরি মিস্ট ও নিম চিরুনি সেট',
    priceRange: '৳ 580 – ৳ 650',
    image: HERO_MEDIA.collectionImage,
    alt: 'হারবাল হেয়ার অয়েল, রোজমেরি টোনার, রোজমেরি পাতা ও নিম কাঠের চিরুনি',
  },
  {
    id: 'oil-packs',
    label: 'অয়েল ও প্যাক',
    category: 'oil-packs',
    caption: 'কোল্ড-ইনফিউজড মেথি অয়েল ও জবা-আমলকী প্যাক',
    priceRange: '৳ 320 – ৳ 380',
    image: HERO_MEDIA.infusedExtractImage,
    alt: 'হারবাল হেয়ার অয়েলের ড্রপার বোতল ও ভেষজ হেয়ার প্যাক জার',
  },
  {
    id: 'rosemary-care',
    label: 'রোজমেরি ও টোনার',
    category: 'toner-shampoo',
    caption: 'স্টিম-ডিস্টিলড স্ক্যাল্প টোনার ও অর্গানিক শ্যাম্পু',
    priceRange: '৳ 250 – ৳ 420',
    image: HERO_MEDIA.bentoTonerImage,
    alt: 'রোজমেরি স্ক্যাল্প টোনার ও অর্গানিক হারবাল শ্যাম্পু বোতল',
  },
];

export function HeroSection({
  brandName,
  heroCanvasRef,
  onSelectCategory,
}: HeroSectionProps) {
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);

  const activeSpotlight = HERO_SPOTLIGHTS[spotlightIdx];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !stageRef.current ||
      !tiltRef.current
    ) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    tiltRef.current.style.transform = `rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <section id="hero" className="hero">
      <canvas
        ref={heroCanvasRef}
        id="hero-gl-canvas"
        className="hero-canvas"
        aria-hidden="true"
      />

      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span>{brandName || STORE_CONFIG.brandName}</span>
            <span aria-hidden="true">·</span>
            <span>সারা বাংলাদেশে ক্যাশ অন ডেলিভারি</span>
          </p>

          <h1 className="hero-title">
            চুল ও ত্বকের যত্নে খাঁটি অর্গানিক সমাধান।
          </h1>

          <p className="hero-sub">
            হাতে তৈরি হারবাল হেয়ার অয়েল, রোজমেরি স্ক্যাল্প টোনার, নিম কাঠের
            চিরুনি ও উবতান স্কিনকেয়ার—সালফেট বা মিনারেল অয়েল ছাড়াই। ২৫০ থেকে
            ৬৫০ টাকার মধ্যে পৌঁছে যাবে আপনার ঠিকানায়।
          </p>

          <div className="hero-actions">
            <a href="#collection" className="btn btn-primary">
              কালেকশন দেখুন
            </a>
            <a
              href="#collection"
              className="btn btn-ghost"
              onClick={() => onSelectCategory('combos')}
            >
              কম্বো অফার
              <svg
                width="16"
                height="16"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="64"
                  y1="128"
                  x2="192"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <polyline
                  points="144 80 192 128 144 176"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          <div className="hero-meta-strip">
            <span>৳ 250 – ৳ 650 রেঞ্জ</span>
            <span aria-hidden="true">·</span>
            <span>১০০% প্রাকৃতিক উপাদান</span>
            <span aria-hidden="true">·</span>
            <span>সরাসরি WhatsApp ও COD</span>
          </div>
        </div>

        <div
          className="hero-stage"
          ref={stageRef}
          id="hero-stage"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="hero-card-tilt" ref={tiltRef}>
            <div className="hero-media-frame">
              <ResilientImage
                src={activeSpotlight.image}
                alt={activeSpotlight.alt}
                className="hero-media-img"
                loading="eager"
              />
              <div className="hero-media-scrim" aria-hidden="true" />
              <div className="hero-media-caption">
                <div>
                  <p className="hero-media-title">{activeSpotlight.caption}</p>
                  <p className="hero-media-price tabular-nums">
                    {activeSpotlight.priceRange}
                  </p>
                </div>
                <a
                  href="#collection"
                  className="hero-media-link"
                  onClick={() => onSelectCategory(activeSpotlight.category)}
                >
                  দেখুন
                </a>
              </div>
            </div>
          </div>

          <div
            className="hero-swatches"
            role="tablist"
            aria-label="সেরা অর্গানিক রুটিনসমূহ"
          >
            {HERO_SPOTLIGHTS.map((item, idx) => {
              const isActive = spotlightIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`swatch-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => setSpotlightIdx(idx)}
                >
                  <span className="swatch-label">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
