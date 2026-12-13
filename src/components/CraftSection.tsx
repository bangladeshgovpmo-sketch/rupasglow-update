import { useRef, useState } from 'react';
import { HERO_MEDIA } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CraftSectionProps {
  specsCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  bentoGridRef: React.RefObject<HTMLDivElement | null>;
}

export function CraftSection({
  specsCanvasRef,
  bentoGridRef,
}: CraftSectionProps) {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id="craft" className="craft-section">
      <div className="container">
        <div className="thermal-grid">
          <div
            className="comparison-wrap"
            id="comparison-wrap"
            onPointerDown={handleCompPointerDown}
            onPointerMove={handleCompPointerMove}
            onPointerUp={handleCompPointerUp}
            onPointerCancel={handleCompPointerUp}
          >
            <div className="comparison-layer">
              <ResilientImage
                src={HERO_MEDIA.infusedExtractImage}
                alt="কোল্ড-ইনফিউজড হারবাল হেয়ার অয়েল ও জবা-আমলকী হেয়ার প্যাক"
                className="comparison-img"
              />
            </div>

            <div
              className="comparison-layer comparison-cold"
              id="comparison-cold"
              style={{
                clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                transition: splitAnimate
                  ? 'clip-path 380ms var(--ease-out)'
                  : 'none',
              }}
            >
              <ResilientImage
                src={HERO_MEDIA.rawBotanicalImage}
                alt="ছায়ায় শুকানো খাঁটি রোজমেরি পাতা ও কাঁচা ভেষজ উপাদান"
                className="comparison-img"
              />
            </div>

            <div
              className={`comparison-handle${
                splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
              }`}
              id="comparison-handle"
              role="slider"
              tabIndex={0}
              aria-label="কাঁচা ভেষজ উপাদান ও কোল্ড-ইনফিউজড নির্যাসের তুলনা"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(splitPct)}
              style={{
                left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                transition: splitAnimate
                  ? 'left 380ms var(--ease-out)'
                  : 'none',
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
              }}
            >
              <div className="handle-line" />
              <div className="handle-knob">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 256 256"
                  fill="none"
                  aria-hidden="true"
                >
                  <polyline
                    points="176 144 208 176 176 208"
                    stroke="currentColor"
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="48"
                    y1="176"
                    x2="208"
                    y2="176"
                    stroke="currentColor"
                    strokeWidth="20"
                    strokeLinecap="round"
                  />
                  <polyline
                    points="80 112 48 80 80 48"
                    stroke="currentColor"
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="208"
                    y1="80"
                    x2="48"
                    y2="80"
                    stroke="currentColor"
                    strokeWidth="20"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="thermal-copy">
            <h2 className="section-title">প্রাকৃতিক পাতা থেকে খাঁটি ভেষজ নির্যাস।</h2>
            <p className="section-sub">
              তাজা রোজমেরি, জবা ও মেথি ছায়ায় শুকিয়ে ৪৫° সেলসিয়াসের নিচে ধীরে
              ধীরে ইনফিউজ করা হয়—যাতে ভেষজ তেলের আসল গুণাগুণ অক্ষুণ্ণ থাকে কোনো
              সালফেট বা কৃত্রিম সুগন্ধি ছাড়াই।
            </p>

            <div
              className="segmented-control"
              role="tablist"
              aria-label="প্রস্তুত প্রণালী"
            >
              <button
                type="button"
                role="tab"
                className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                aria-selected={splitPct >= 98}
                onClick={() => updateSplit(100, true)}
              >
                কাঁচা উপাদান
              </button>
              <button
                type="button"
                role="tab"
                className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                aria-selected={splitPct <= 2}
                onClick={() => updateSplit(0, true)}
              >
                কোল্ড ইনফিউশন
              </button>
            </div>

            <div className="thermal-metrics">
              <div className="metric-item">
                <span className="metric-value tabular-nums">72 hrs</span>
                <span className="metric-label">ধীর হারবাল ইনফিউশন</span>
              </div>
              <div className="metric-item">
                <span className="metric-value tabular-nums">0%</span>
                <span className="metric-label">সালফেট ও মিনারেল অয়েল</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bento-grid craft-bento" ref={bentoGridRef}>
          <article className="bento-tile bento-tall reveal-tile">
            <ResilientImage
              src={HERO_MEDIA.bentoTonerImage}
              alt="রোজমেরি স্ক্যাল্প টোনার ও অর্গানিক হারবাল শ্যাম্পু"
              className="bento-img"
            />
            <div className="bento-footer">
              <h3 className="bento-title">স্টিম-ডিস্টিলড রোজমেরি টোনার</h3>
              <p className="bento-sub">
                তেলতেলে ভাবহীন ওয়াটার-বেসড স্ক্যাল্প মিস্ট এবং সহজে ব্যবহারযোগ্য
                ড্রাই প্রিমিক্স প্যাক।
              </p>
            </div>
          </article>

          <article className="bento-tile bento-top reveal-tile">
            <ResilientImage
              src={HERO_MEDIA.bentoToolsImage}
              alt="নিম কাঠের চওড়া চিরুনি ও সফট সিলিকন স্ক্যাল্প ম্যাসাজার"
              className="bento-img"
            />
            <div className="bento-footer">
              <h3 className="bento-title">নিম কাঠ ও স্ক্যাল্প ম্যাসাজার</h3>
              <p className="bento-sub">
                তেল লাগানোর সময় চুল ভাঙা কমায় ও স্ক্যাল্পে রক্ত সঞ্চালন বাড়ায়।
              </p>
            </div>
          </article>

          <article className="bento-tile bento-bottom reveal-tile">
            <canvas
              ref={specsCanvasRef}
              id="specs-gl-canvas"
              className="specs-canvas"
              aria-hidden="true"
            />
            <div className="bento-footer bento-footer-specs">
              <div>
                <h3 className="bento-title">ছোট ব্যাচে তাজা প্রস্তুত</h3>
                <p className="bento-sub">
                  ঢাকা ও সারা বাংলাদেশে নিরাপদ প্যাকেজিংয়ে দ্রুত হোম ডেলিভারি
                </p>
              </div>
              <span className="spec-badge">১০০% হারবাল</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
