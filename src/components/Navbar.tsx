import { useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { PortfolioCopy } from '../types/portfolio';
import { OWNER_EMAIL } from '../data/portfolioData';

interface NavbarProps {
  copy: PortfolioCopy['nav'];
  mobileOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
}

export function Navbar({
  copy,
  mobileOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
}: NavbarProps) {
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobileMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobileMenu]);

  const navItems = [
    { href: '#work', label: copy.work },
    { href: '#stack', label: copy.stack },
    { href: '#about', label: copy.about },
    { href: '#certificates', label: copy.certificates },
    { href: '#contact', label: copy.contact },
  ];

  return (
    <>
      <header className="navbar">
        <div className="container-void nav-inner">
          <a
            href="#top"
            className="brand-wordmark"
            onClick={onCloseMobileMenu}
          >
            Firmas Ferdiansya
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a href={`mailto:${OWNER_EMAIL}`} className="nav-primary-cta">
              {copy.emailCta}
            </a>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onToggleMobileMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? copy.menuClose : copy.menuOpen}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="mobile-drawer-links" aria-label="Mobile Sections">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-drawer-link"
                onClick={onCloseMobileMenu}
              >
                <span>{item.label}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            ))}
          </nav>

          <div className="mobile-drawer-footer">
            <a
              href={`mailto:${OWNER_EMAIL}`}
              className="btn-solid w-full"
              onClick={onCloseMobileMenu}
            >
              {copy.emailCta}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
