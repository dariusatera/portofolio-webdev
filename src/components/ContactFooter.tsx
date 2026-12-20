import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Instagram, Mail, MessageCircle } from 'lucide-react';
import type { Language, PortfolioCopy } from '../types/portfolio';
import { OWNER_EMAIL, SOCIAL_LINKS, whatsappLink, whatsappPrefill } from '../data/portfolioData';
import { GhostCatHud } from './GhostCatHud';

interface ContactFooterProps {
  lang: Language;
  copy: PortfolioCopy['contact'];
  onChangeLang: (nextLang: Language) => void;
  onNotify: (message: string) => void;
}

const CONSOLE_HEARTS = [0, 1, 2];

export function ContactFooter({ lang, copy, onChangeLang, onNotify }: ContactFooterProps) {
  const [copied, setCopied] = useState(false);
  const [pings, setPings] = useState(0);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
    } catch {
      // Fallback gracefully when clipboard API is unavailable
    }
    setCopied(true);
    onNotify(copy.copiedFeedback);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const handlePing = () => {
    setPings((prev) => prev + 1);
    onNotify(copy.pingToast);
  };

  const hiScore = String(2026 + pings).padStart(6, '0');
  const isBoosted = pings > 0;

  return (
    <>
      <section id="contact" className="contact-band">
        <div className="container-void">
          <div className="transmission-panel hud-bracket-frame">
            <div className="transmission-head">
              <span className="mono meta-quiet">{copy.eyebrow}</span>
              <h2 className="transmission-title">
                <span className="transmission-title-top">{copy.title}</span>
                <span className="transmission-title-accent">{copy.titleAccent}</span>
              </h2>
              <p className="transmission-desc">{copy.desc}</p>
            </div>

            <div className="transmission-stage">
              <div className="transmission-console-col">
                <div className={`transmission-console hud-bracket-frame ${isBoosted ? 'is-boosted' : ''}`}>
                  <div className="console-topbar">
                    <span className="mono tabular console-score">HI-SCORE // {hiScore}</span>

                    <div className="console-hearts" aria-hidden="true">
                      {CONSOLE_HEARTS.map((idx) => (
                        <svg key={idx} width="16" height="14" viewBox="0 0 16 14" fill="none">
                          <path
                            d="M2 2h4v2h4V2h4v2h2v4h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0V4h2V2z"
                            fill="#FFFFFF"
                          />
                        </svg>
                      ))}
                    </div>

                    <span className="mono console-status">
                      {isBoosted ? `${copy.consoleActive} x${pings}` : copy.consoleReady}
                    </span>
                  </div>

                  <div className="console-controls">
                    <button
                      type="button"
                      className="console-dpad-btn"
                      onClick={handlePing}
                      aria-label="Ping Transmission D-Pad"
                    >
                      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                        <path
                          d="M12 3H22V12H31V22H22V31H12V22H3V12H12V3Z"
                          stroke="#D9D9DC"
                          strokeWidth="1.5"
                          fill="#050505"
                        />
                        <circle cx="17" cy="17" r="2.2" fill="#8A8A8F" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="console-ping-btn"
                      onClick={handlePing}
                    >
                      {copy.pingCta}
                    </button>

                    <div className="console-ab-group">
                      <button
                        type="button"
                        className="console-ab-btn console-b-btn"
                        onClick={handleCopyEmail}
                        title={copy.copyCta}
                        aria-label={`B — ${copy.copyCta}`}
                      >
                        B
                      </button>
                      <a
                        href={`mailto:${OWNER_EMAIL}`}
                        className="console-ab-btn console-a-btn"
                        title={copy.emailCta}
                        aria-label={`A — ${copy.emailCta}`}
                      >
                        A
                      </a>
                    </div>
                  </div>
                </div>

                <div className="transmission-email-row">
                  <a href={`mailto:${OWNER_EMAIL}`} className="btn-solid">
                    <Mail size={16} aria-hidden="true" />
                    <span>{copy.emailCta}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    className="btn-outline"
                    onClick={handleCopyEmail}
                  >
                    {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    <span>{copied ? copy.copiedFeedback : copy.copyCta}</span>
                  </button>
                </div>

                <div className="transmission-direct-address">
                  <a href={`mailto:${OWNER_EMAIL}`} className="mono transmission-email-text">
                    {OWNER_EMAIL}
                  </a>
                </div>

                <div className="transmission-social-row">
                  {SOCIAL_LINKS.map((item) => {
                    const Icon =
                      item.id === 'github'
                        ? Github
                        : item.id === 'instagram'
                          ? Instagram
                          : MessageCircle;
                    return (
                      <a
                        key={item.id}
                        href={item.id === 'whatsapp' ? whatsappLink(whatsappPrefill(lang)) : item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-pill-link mono"
                        title={lang === 'id' ? item.noteId : item.noteEn}
                      >
                        <Icon size={14} aria-hidden="true" />
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="transmission-cat-col">
                <GhostCatHud pings={pings} onInteract={handlePing} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container-void footer-inner">
          <div className="footer-brand">
            <span className="footer-signature">Firmas Ferdiansya</span>
            <span className="mono meta-quiet">&copy; 2026 Firmas Ferdiansya</span>
          </div>

          <div className="footer-controls">
            <div className="lang-switch" role="group" aria-label="Language switch footer">
              <button
                type="button"
                className={lang === 'id' ? 'is-active' : ''}
                onClick={() => onChangeLang('id')}
              >
                ID
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                className={lang === 'en' ? 'is-active' : ''}
                onClick={() => onChangeLang('en')}
              >
                EN
              </button>
            </div>

            <a href="#top" className="footer-top-link mono">
              &uarr; {copy.backTop}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
