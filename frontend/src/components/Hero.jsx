import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Shield, Activity, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const DEFAULT_SLIDES = [
  { _id: 'default-1', mediaUrl: '/a.png', mediaType: 'image', title: 'EL MEN Nutrition Performance Whey' },
  { _id: 'default-2', mediaUrl: '/b.png', mediaType: 'image', title: 'Science-Backed Nutrition For Every Goal' },
  { _id: 'default-3', mediaUrl: '/c.png', mediaType: 'image', title: 'Premium Protein Recovery & Muscle Growth' },
  { _id: 'default-4', mediaUrl: '/d.png', mediaType: 'image', title: 'Testo One & Everyday Wellness Tablets' },
  { _id: 'default-5', mediaUrl: '/test.png', mediaType: 'image', title: 'EL MEN Testo Booster Formula' },
  { _id: 'default-6', mediaUrl: '/strenght.png', mediaType: 'image', title: 'EL MEN Maximum Strength & Stamina' }
];

const resolveHeroMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads')) return `${API_BASE_URL}${url}`;
  return url;
};

const USFlagIcon = () => (
  <svg width="32" height="22" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ borderRadius: '4px', boxShadow: '0 3px 8px rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.5)', display: 'inline-block' }}>
    <rect width="28" height="20" fill="#B22234" rx="2" />
    <rect y="2.2" width="28" height="2.2" fill="white" />
    <rect y="6.6" width="28" height="2.2" fill="white" />
    <rect y="11" width="28" height="2.2" fill="white" />
    <rect y="15.4" width="28" height="2.2" fill="white" />
    <rect width="12" height="11" fill="#3C3B6E" />
    <circle cx="2.5" cy="2.5" r="0.75" fill="white" />
    <circle cx="6" cy="2.5" r="0.75" fill="white" />
    <circle cx="9.5" cy="2.5" r="0.75" fill="white" />
    <circle cx="4.25" cy="5.5" r="0.75" fill="white" />
    <circle cx="7.75" cy="5.5" r="0.75" fill="white" />
    <circle cx="2.5" cy="8.5" r="0.75" fill="white" />
    <circle cx="6" cy="8.5" r="0.75" fill="white" />
    <circle cx="9.5" cy="8.5" r="0.75" fill="white" />
  </svg>
);

export default function Hero({ onShopClick }) {
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const fetchHeroSlides = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/hero`);
      if (res.data && res.data.success && Array.isArray(res.data.slides) && res.data.slides.length > 0) {
        setSlides(res.data.slides);
      } else {
        setSlides(DEFAULT_SLIDES);
      }
    } catch {
      setSlides(DEFAULT_SLIDES);
    }
  }, []);

  useEffect(() => {
    fetchHeroSlides();
    window.addEventListener('elmen:heroUpdated', fetchHeroSlides);
    return () => window.removeEventListener('elmen:heroUpdated', fetchHeroSlides);
  }, [fetchHeroSlides]);

  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [slides.length, currentSlide]);

  const handlePrev = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleNext = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const activeSlide = slides[currentSlide] || slides[0];
  const isCurrentVideo = activeSlide && activeSlide.mediaType === 'video';

  useEffect(() => {
    if (slides.length <= 1 || isCurrentVideo) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, isCurrentVideo, currentSlide]);

  return (
    <section className="hero-section" style={{ position: 'relative' }}>
      {/* Interactive Hero Banner Carousel */}
      <div className="hero-carousel-container" style={{ position: 'relative', overflow: 'hidden' }}>
        <div
          className="hero-slides-track"
          style={{
            display: 'flex',
            transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
            transform: `translateX(-${currentSlide * 100}%)`,
            width: '100%'
          }}
        >
          {slides.map((slide, idx) => {
            const mediaSrc = resolveHeroMediaUrl(slide.mediaUrl || slide.url);
            const isVideo = slide.mediaType === 'video' || /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(mediaSrc);

            return (
              <div
                key={slide._id || idx}
                className="hero-slide"
                style={{
                  flex: '0 0 100%',
                  width: '100%',
                  cursor: 'pointer',
                  position: 'relative',
                  backgroundColor: '#000'
                }}
                onClick={onShopClick}
              >
                {isVideo ? (
                  <>
                    <video
                      src={mediaSrc}
                      autoPlay
                      muted={isMuted}
                      playsInline
                      loop={slides.length === 1}
                      onEnded={slides.length > 1 ? handleNext : undefined}
                      style={{
                        width: '100%',
                        height: 'auto',
                        maxHeight: '680px',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                    />
                    <button
                      type="button"
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted((prev) => !prev);
                      }}
                      style={{
                        position: 'absolute',
                        bottom: '16px',
                        right: '16px',
                        zIndex: 12,
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'rgba(15, 23, 42, 0.72)',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        backdropFilter: 'blur(4px)'
                      }}
                    >
                      {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  </>
                ) : (
                  <img
                    src={mediaSrc}
                    alt={slide.title || slide.alt || 'EL MEN Nutrition Hero Banner'}
                    style={{
                      width: '100%',
                      height: 'auto',
                      display: 'block'
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Carousel Prev/Next Controls */}
        {slides.length > 1 && (
          <>
            <button
              className="carousel-btn prev-btn"
              onClick={handlePrev}
              aria-label="Previous Slide"
              style={{
                position: 'absolute',
                top: '50%',
                left: '16px',
                transform: 'translateY(-50%)',
                background: 'rgba(15, 23, 42, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                borderRadius: '50%',
                width: '42px',
                height: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10,
                backdropFilter: 'blur(4px)'
              }}
            >
              <ChevronLeft size={22} />
            </button>

            <button
              className="carousel-btn next-btn"
              onClick={handleNext}
              aria-label="Next Slide"
              style={{
                position: 'absolute',
                top: '50%',
                right: '16px',
                transform: 'translateY(-50%)',
                background: 'rgba(15, 23, 42, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                borderRadius: '50%',
                width: '42px',
                height: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10,
                backdropFilter: 'blur(4px)'
              }}
            >
              <ChevronRight size={22} />
            </button>

            {/* Dots Pagination Indicator */}
            <div
              className="carousel-dots"
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '8px',
                zIndex: 10
              }}
            >
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  className={`dot ${idx === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Core Health & Quality Pillars showcase below the Slideshow Banner */}
      <div className="container" style={{ marginTop: '30px' }}>
        <div className="pillars-list">
          <div className="pillar-card">
            <div className="pillar-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '26px' }}>
              <USFlagIcon />
            </div>
            <h3>USA Imported Raw Material</h3>
            <p>100% pure imported Whey & actives from top USA labs</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '26px' }}>
              <USFlagIcon />
            </div>
            <h3>US Formulation</h3>
            <p>Scientifically engineered formulas built to elite US standards</p>
          </div>

          <div className="pillar-card">
            <Shield size={22} className="pillar-icon" />
            <h3>Boosts Immunity</h3>
            <p>Strengthen natural defense & vital cellular health</p>
          </div>

          <div className="pillar-card">
            <Activity size={22} className="pillar-icon" />
            <h3>Overall Wellness</h3>
            <p>Daily stamina, peak performance & muscle recovery</p>
          </div>
        </div>
      </div>
    </section>
  );
}
