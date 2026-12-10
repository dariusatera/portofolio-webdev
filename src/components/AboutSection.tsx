import { useRef, useState } from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';
import type { PortfolioCopy } from '../types/portfolio';
import { validatePortraitFile } from '../utils/portfolioLogic';

interface AboutSectionProps {
  copy: PortfolioCopy['about'];
  onNotify: (message: string) => void;
}

const DEFAULT_PORTRAIT_URL = `${import.meta.env.BASE_URL}assets/portrait-firmas.webp`;

export function AboutSection({ copy, onNotify }: AboutSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(DEFAULT_PORTRAIT_URL);
  const [rawColorMode, setRawColorMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    const validation = validatePortraitFile({ type: file.type, size: file.size });
    if (!validation.valid) {
      onNotify(validation.reason === 'size' ? copy.photoErrorSize : copy.photoErrorType);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        onNotify(copy.photoLoadedToast);
      }
    };
    reader.readAsDataURL(file);
  };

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
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label={copy.photoUpload}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div
              className={`portrait-slot hud-bracket-frame ${isDragging ? 'is-dragging' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={copy.photoUpload}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
            >
              {photoUrl ? (
                <>
                  <img
                    src={photoUrl}
                    alt={copy.photoCaption}
                    referrerPolicy="no-referrer"
                    className={`portrait-image ${rawColorMode ? 'is-color' : ''}`}
                  />
                  <span className="portrait-frame-shade" aria-hidden="true" />
                  <span className="portrait-frame-tag mono" aria-hidden="true">
                    PORTRAIT // 01
                  </span>
                  <span className="portrait-frame-caption mono" aria-hidden="true">
                    {copy.photoCaption}
                  </span>
                </>
              ) : (
                <div className="portrait-empty-state">
                  <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
                    <rect x="3" y="3" width="40" height="40" rx="8" stroke="rgba(255,255,255,0.22)" strokeDasharray="3 3" />
                    <circle cx="23" cy="17" r="6" stroke="#D9D9DC" strokeWidth="1.3" />
                    <path
                      d="M11 35C11 29.2 16.37 24.5 23 24.5C29.63 24.5 35 29.2 35 35"
                      stroke="#D9D9DC"
                      strokeWidth="1.3"
                    />
                  </svg>
                  <p className="portrait-hint">{copy.photoEmptyHint}</p>
                </div>
              )}
            </div>

            <div className="portrait-controls">
              <button
                type="button"
                className="btn-outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={15} aria-hidden="true" />
                <span>{photoUrl ? copy.photoReplace : copy.photoUpload}</span>
              </button>

              {photoUrl && (
                <>
                  <button
                    type="button"
                    className={`btn-outline ${rawColorMode ? 'is-active' : ''}`}
                    aria-pressed={rawColorMode}
                    onClick={() => setRawColorMode((prev) => !prev)}
                  >
                    {copy.photoFilterToggle}
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setPhotoUrl(DEFAULT_PORTRAIT_URL);
                      setRawColorMode(false);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    aria-label={copy.photoReset}
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
