import { useEffect, useRef, type MouseEvent } from 'react';
import type { Language, PortfolioCopy } from '../types/portfolio';
import { computeEclipseMotion } from '../utils/portfolioLogic';
import { BlackHoleVisual } from './BlackHoleVisual';
import { HeroVectorAccents } from './GeometricField';

interface HeroSectionProps {
  lang: Language;
  copy: PortfolioCopy['hero'];
  onChangeLang: (nextLang: Language) => void;
}

export function HeroSection({ lang, copy, onChangeLang }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const coronaRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);

  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const offsetYRef = useRef(0);
  const scaleRef = useRef(1);
  const finePointerRef = useRef(false);

  useEffect(() => {
    finePointerRef.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return;
    }

    let rafId = 0;

    const applyStageTransform = () => {
      rafId = 0;
      const stage = stageRef.current;
      if (!stage) {
        return;
      }
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      stage.style.transform = `translate3d(${(px * -8).toFixed(2)}px, ${(
        offsetYRef.current +
        py * -6
      ).toFixed(2)}px, 0) scale(${scaleRef.current})`;
    };

    const scheduleTransform = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(applyStageTransform);
      }
    };

    const updateOnScroll = () => {
      const next = computeEclipseMotion(window.scrollY, window.innerHeight);
      scrollProgressRef.current = next.progress;
      offsetYRef.current = next.offsetY;
      scaleRef.current = next.scale;

      if (coronaRef.current) {
        coronaRef.current.style.opacity = Math.min(1, next.rimOpacity + 0.12).toFixed(3);
      }
      if (discRef.current) {
        // Modulate opacity of the static box-shadow layer (compositor-only, no repaint)
        discRef.current.style.opacity = (next.rimOpacity / 0.72).toFixed(3);
      }

      scheduleTransform();
    };

    let scrollRaf = 0;
    const handleScroll = () => {
      if (scrollRaf === 0) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0;
          updateOnScroll();
        });
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      if (scrollRaf !== 0) {
        window.cancelAnimationFrame(scrollRaf);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const syncPointerTransform = () => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    stage.style.transform = `translate3d(${(px * -8).toFixed(2)}px, ${(
      offsetYRef.current +
      py * -6
    ).toFixed(2)}px, 0) scale(${scaleRef.current})`;
  };

  const handleHeroMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!finePointerRef.current) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    syncPointerTransform();
  };

  const handleHeroMouseLeave = () => {
    if (!finePointerRef.current) {
      return;
    }
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    syncPointerTransform();
  };

  return (
    <section
      ref={heroRef}
      className="hero-asymmetric"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
    >
      {/* Motif 2: Asymmetric Crosshair Axis anchored around off-center eclipse */}
      <div className="hero-crosshair" aria-hidden="true">
        <span className="axis-coord axis-north">{copy.axisLabels.north}</span>
        <span className="axis-coord axis-east">{copy.axisLabels.east}</span>
        <span className="axis-coord axis-south">{copy.axisLabels.south}</span>
        <span className="axis-coord axis-west">{copy.axisLabels.west}</span>
      </div>

      <HeroVectorAccents />

      {/* Motif 1: Scroll- & Pointer-Reactive Relativistic Black Hole */}
      <div
        ref={stageRef}
        className="hero-eclipse-stage"
        aria-hidden="true"
      >
        <div ref={coronaRef} className="blackhole-corona" />
        <div className="eclipse-orbit-outer" />
        <div className="eclipse-orbit-inner" />
        <div ref={discRef} className="eclipse-disc" />
        <BlackHoleVisual
          pointerRef={pointerRef}
          scrollProgressRef={scrollProgressRef}
          observeTargetRef={heroRef}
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
