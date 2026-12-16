import type { PortfolioCopy } from '../types/portfolio';

interface AboutSectionProps {
  copy: PortfolioCopy['about'];
}

const PORTRAIT_URL = `${import.meta.env.BASE_URL}assets/portrait-firmas.webp`;

export function AboutSection({ copy }: AboutSectionProps) {
  return (
    <section id="about" className="section-void about-sparse-section">
      <div className="container-void">
        <div className="about-asymmetric-grid">
          <div className="about-prose-col">
            <h2 className="section-heading">{copy.title}</h2>
            <div className="about-paragraphs">
              {copy.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="about-portrait-col">
            <div className="portrait-slot hud-bracket-frame">
              <img
                src={PORTRAIT_URL}
                alt={copy.photoCaption}
                referrerPolicy="no-referrer"
                className="portrait-image"
              />
              <span className="portrait-frame-shade" aria-hidden="true" />
              <span className="portrait-frame-tag mono" aria-hidden="true">
                PORTRAIT // 01
              </span>
              <span className="portrait-frame-caption mono" aria-hidden="true">
                {copy.photoCaption}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
