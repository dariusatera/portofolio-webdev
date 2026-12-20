import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { CERTIFICATES } from '../data/portfolioData';
import type { Language, PortfolioCopy } from '../types/portfolio';

interface CertificatesSectionProps {
  lang: Language;
  copy: PortfolioCopy['certificates'];
}

/** Transform per posisi relatif terhadap kartu aktif (0 = paling depan). */
const STACK_POSITIONS = [
  { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)', zIndex: 30, opacity: 1 },
  { transform: 'translate3d(5.5%, 3%, 0) rotate(4.2deg) scale(0.95)', zIndex: 20, opacity: 0.72 },
  { transform: 'translate3d(-5%, 4.5%, 0) rotate(-3.8deg) scale(0.92)', zIndex: 10, opacity: 0.5 },
];

const SWIPE_THRESHOLD_PX = 48;

function formatCount(value: number): string {
  return String(value).padStart(2, '0');
}

function resolveAssetUrl(path: string): string {
  if (!path.startsWith('/')) {
    return path;
  }
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path}`;
}

export function CertificatesSection({ lang, copy }: CertificatesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const total = CERTIFICATES.length;
  const activeCertificate = CERTIFICATES[activeIndex];

  const pick = useCallback(
    (primary: string, secondary?: string): string =>
      lang === 'en' && secondary ? secondary : primary,
    [lang]
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    pointerStartXRef.current = event.clientX;
    didSwipeRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) {
      return;
    }
    const deltaX = event.clientX - pointerStartXRef.current;
    if (Math.abs(deltaX) > 10) {
      didSwipeRef.current = true;
    }
    setDragOffsetX(Math.max(-140, Math.min(140, deltaX)));
  };

  const handlePointerEnd = () => {
    if (pointerStartXRef.current === null) {
      return;
    }
    if (dragOffsetX <= -SWIPE_THRESHOLD_PX) {
      goNext();
    } else if (dragOffsetX >= SWIPE_THRESHOLD_PX) {
      goPrev();
    }
    pointerStartXRef.current = null;
    setDragOffsetX(0);
    setIsDragging(false);
  };

  useEffect(() => {
    if (!lightboxOpen) {
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, goNext, goPrev]);

  if (total === 0) {
    return null;
  }

  const activeTitle = pick(activeCertificate.title, activeCertificate.titleEn);
  const activeIssuer = pick(activeCertificate.issuer, activeCertificate.issuerEn);
  const activeDateLabel = pick(activeCertificate.dateLabel, activeCertificate.dateLabelEn);
  const activeDescription = pick(
    activeCertificate.description ?? '',
    activeCertificate.descriptionEn
  );
  const activeMeta = [activeIssuer, activeDateLabel].filter(Boolean).join(' · ');

  return (
    <section id="certificates" className="section-void certificates-section">
      <div className="container-void">
        <div className="certificates-header">
          <span className="mono meta-quiet">{copy.eyebrow}</span>
          <h2 className="section-heading certificates-heading">{copy.title}</h2>
          <p className="section-lead certificates-subtitle">{copy.subtitle}</p>
        </div>

        <div className="certificates-stage">
          <div
            className={`certificates-stack${isDragging ? ' is-dragging' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onPointerLeave={handlePointerEnd}
            role="region"
            aria-roledescription="carousel"
            aria-label={copy.title}
          >
            {CERTIFICATES.map((certificate, index) => {
              const offset = (index - activeIndex + total) % total;
              const position = STACK_POSITIONS[Math.min(offset, STACK_POSITIONS.length - 1)];
              const isActive = offset === 0;
              const cardTitle = pick(certificate.title, certificate.titleEn);

              const transform =
                isActive && isDragging && dragOffsetX !== 0
                  ? `translate3d(${dragOffsetX}px, 0, 0) rotate(${(dragOffsetX * 0.045).toFixed(2)}deg) scale(1)`
                  : position.transform;

              return (
                <figure
                  key={certificate.id}
                  className={`certificates-card${isActive ? ' is-active' : ' is-back'}`}
                  style={{
                    transform,
                    zIndex: position.zIndex,
                    opacity: position.opacity,
                  }}
                >
                  <div className="certificates-card-inner">
                    <img
                      src={resolveAssetUrl(certificate.imageUrl)}
                      alt={certificate.alt}
                      loading="lazy"
                      draggable={false}
                    />
                  </div>
                  <button
                    type="button"
                    className="certificates-card-hit"
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (isActive) {
                        openLightbox();
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    aria-label={
                      isActive ? `${copy.openLabel}: ${cardTitle}` : cardTitle
                    }
                  >
                    {isActive && (
                      <span className="certificates-card-hint mono" aria-hidden="true">
                        <Expand size={13} /> {copy.openLabel}
                      </span>
                    )}
                  </button>
                </figure>
              );
            })}
          </div>

          <div className="certificates-info-col">
            <div className="certificates-controls">
              <div className="certificates-nav-group">
                <button
                  type="button"
                  className="certificates-nav-btn"
                  onClick={goPrev}
                  aria-label={copy.prevLabel}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="certificates-nav-btn"
                  onClick={goNext}
                  aria-label={copy.nextLabel}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>

              <span className="mono meta-quiet tabular certificates-counter" aria-live="polite">
                {formatCount(activeIndex + 1)} / {formatCount(total)}
              </span>
            </div>

            <div className="certificates-caption">
              <h3 className="certificates-caption-title">{activeTitle}</h3>
              {activeMeta && (
                <p className="mono meta-quiet certificates-caption-meta">{activeMeta}</p>
              )}
              {activeDescription && (
                <p className="certificates-caption-desc">{activeDescription}</p>
              )}
              <button
                type="button"
                className="btn-outline certificates-open-btn"
                onClick={openLightbox}
              >
                <Expand size={15} aria-hidden="true" />
                <span>{copy.openLabel}</span>
              </button>
            </div>

            <div className="certificates-dots" role="tablist" aria-label={copy.title}>
              {CERTIFICATES.map((certificate, index) => {
                const isSelected = index === activeIndex;
                const cardTitle = pick(certificate.title, certificate.titleEn);
                return (
                  <button
                    key={certificate.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={cardTitle}
                    className={`certificates-dot-item${isSelected ? ' is-active' : ''}`}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="mono tabular certificates-dot-index">
                      {formatCount(index + 1)}
                    </span>
                    <span className="certificates-dot-label">{cardTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div className="modal-backdrop certificates-modal-backdrop" onClick={closeLightbox}>
          <div
            className="modal-panel certificates-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label={activeTitle}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-topbar">
              <span className="mono meta-quiet">
                {formatCount(activeIndex + 1)} / {formatCount(total)}
                {activeMeta ? ` · ${activeMeta}` : ''}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                className="modal-close-btn"
                onClick={closeLightbox}
                aria-label={copy.closeLabel}
              >
                <X size={16} aria-hidden="true" />
                <span>{copy.closeLabel}</span>
              </button>
            </div>

            <div className="certificates-modal-frame">
              <img
                className="certificates-modal-image"
                src={resolveAssetUrl(activeCertificate.imageUrl)}
                alt={activeCertificate.alt}
              />
            </div>

            <div className="certificates-modal-footer">
              <div className="certificates-modal-meta">
                <h3 className="certificates-modal-title">{activeTitle}</h3>
                {activeDescription && (
                  <p className="certificates-modal-desc">{activeDescription}</p>
                )}
              </div>

              <div className="certificates-nav-group">
                <button
                  type="button"
                  className="certificates-nav-btn"
                  onClick={goPrev}
                  aria-label={copy.prevLabel}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="certificates-nav-btn"
                  onClick={goNext}
                  aria-label={copy.nextLabel}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
