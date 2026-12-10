import { useEffect, useState } from 'react';
import type { Language, PortfolioCopy } from '../types/portfolio';
import { computeEclipseMotion, type EclipseMotion } from '../utils/portfolioLogic';
import { HeroVectorAccents } from './GeometricField';

interface HeroSectionProps {
  lang: Language;
  copy: PortfolioCopy['hero'];
  onChangeLang: (nextLang: Language) => void;
}

const INITIAL_ECLIPSE: EclipseMotion = {
  progress: 0,
  scale: 1,
  offsetY: 0,
  rimOpacity: 0.72,
};

export function HeroSection({ lang, copy, onChangeLang }: HeroSectionProps) {
  const [eclipse, setEclipse] = useState<EclipseMotion>(INITIAL_ECLIPSE);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return;
    }

    let frame = 0;
    const updateOnScroll = () => {
      frame = 0;
      setEclipse(computeEclipseMotion(window.scrollY, window.innerHeight));
    };

    const handleScroll = () => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <section className="hero-asymmetric">
      {/* Motif 2: Asymmetric Crosshair Axis anchored around off-center eclipse */}
      <div className="hero-crosshair" aria-hidden="true">
        <span className="axis-coord axis-north">{copy.axisLabels.north}</span>
        <span className="axis-coord axis-east">{copy.axisLabels.east}</span>
        <span className="axis-coord axis-south">{copy.axisLabels.south}</span>
        <span className="axis-coord axis-west">{copy.axisLabels.west}</span>
      </div>

      <HeroVectorAccents />

      {/* Motif 1: Scroll-Reactive Black Hole / Eclipse cropped asymmetrically on the right */}
      <div
        className="hero-eclipse-stage"
        aria-hidden="true"
        style={{
          transform: `translate3d(0, ${eclipse.offsetY}px, 0) scale(${eclipse.scale})`,
        }}
      >
        <div className="eclipse-orbit-outer" />
        <div className="eclipse-orbit-inner" />
        <div
          className="eclipse-disc"
          style={{
            boxShadow: `0 0 0 1px rgba(255, 255, 255, ${eclipse.rimOpacity}), -12px -4px 48px rgba(255, 255, 255, 0.16), 0 0 110px rgba(255, 255, 255, 0.08)`,
          }}
        />
      </div>

      <div className="container-void hero-grid">
        <div className="hero-left-col">
          <div className="hero-top-meta">
            <span className="mono meta-quiet">{copy.metaLine}</span>
            <div className="lang-switch" role="group" aria-label="Language switch">
              <button
                type="button"
                className={lang === 'id' ? 'is-active' : ''}
                aria-pressed={lang === 'id'}
                onClick={() => onChangeLang('id')}
              >
                ID
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                className={lang === 'en' ? 'is-active' : ''}
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang('en')}
              >
                EN
              </button>
            </div>
          </div>

          <h1 className="hero-display">
            <span className="hero-display-line">{copy.headlineTop}</span>
            <span className="hero-display-accent gradient-headline">{copy.headlineAccent}</span>
          </h1>

          <p className="hero-intro">{copy.intro}</p>

          <div className="hero-actions">
            <a href="#work" className="btn-solid">
              {copy.primaryCta}
              <span aria-hidden="true">&rarr;</span>
            </a>
            <a href="#about" className="hero-text-link">
              {copy.secondaryCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
