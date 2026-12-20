/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CertificatesSection } from './components/CertificatesSection';
import { ContactFooter } from './components/ContactFooter';
import { CustomCursor } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { LocalStudioPage } from './components/LocalStudioPage';
import { Navbar } from './components/Navbar';
import { StackPaperSection } from './components/StackPaperSection';
import { WorkSection } from './components/WorkSection';
import { CUSTOM_PROJECTS } from './data/customProjects';
import { PORTFOLIO_COPY } from './data/portfolioData';
import type { Language, WebProject } from './types/portfolio';
import { isHiddenStudioRoute, parseStudioEditId } from './utils/portfolioLogic';

function readStudioRouteFlag(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return isHiddenStudioRoute(window.location.pathname, window.location.hash);
}

function readStudioEditId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return parseStudioEditId(window.location.pathname, window.location.hash);
}

export default function App() {
  const [lang, setLang] = useState<Language>('id');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [customProjects, setCustomProjects] = useState<WebProject[]>(() => CUSTOM_PROJECTS);
  const [isStudioView, setIsStudioView] = useState<boolean>(readStudioRouteFlag);
  const [studioEditId, setStudioEditId] = useState<string | null>(readStudioEditId);
  const toastTimerRef = useRef<number | null>(null);

  const copy = PORTFOLIO_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const syncRoute = () => {
      setIsStudioView(readStudioRouteFlag());
      setStudioEditId(readStudioEditId());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handleNotify = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3000);
  }, []);

  const handleExitStudio = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    } else if (window.location.hash) {
      window.history.pushState(null, '', '/');
    }
    setIsStudioView(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />

      {isStudioView ? (
        <LocalStudioPage
          lang={lang}
          copy={copy.work}
          baseProjects={copy.work.projects}
          customProjects={customProjects}
          initialEditId={studioEditId}
          onChangeLang={setLang}
          onUpdateCustomProjects={setCustomProjects}
          onExitStudio={handleExitStudio}
          onNotify={handleNotify}
        />
      ) : (
        <>
          <Navbar
            copy={copy.nav}
            mobileOpen={mobileMenuOpen}
            onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
            onCloseMobileMenu={() => setMobileMenuOpen(false)}
          />

          <main id="top">
            <HeroSection lang={lang} copy={copy.hero} onChangeLang={setLang} />
            <WorkSection copy={copy.work} customProjects={customProjects} lang={lang} />
            <StackPaperSection copy={copy.stack} />
            <AboutSection copy={copy.about} />
            <CertificatesSection lang={lang} copy={copy.certificates} />
            <ContactFooter
              lang={lang}
              copy={copy.contact}
              onChangeLang={setLang}
              onNotify={handleNotify}
            />
          </main>
        </>
      )}

      <div
        className={`hud-toast ${toastVisible ? 'show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </>
  );
}
