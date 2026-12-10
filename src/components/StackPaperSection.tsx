import type { PortfolioCopy } from '../types/portfolio';
import {
  PaperHudCanvas,
  PaperReferenceArtwork,
  PaperWaveRibbon,
} from './GeometricField';

interface StackPaperSectionProps {
  copy: PortfolioCopy['stack'];
}

export function StackPaperSection({ copy }: StackPaperSectionProps) {
  return (
    <section id="stack" className="paper-hud-section">
      <PaperHudCanvas />

      <div className="container-void paper-hud-content">
        <div className="paper-header-grid">
          <h2 className="paper-heading">{copy.title}</h2>
          <p className="paper-sub">{copy.sub}</p>
        </div>

        <PaperReferenceArtwork />

        <div className="stack-columns">
          {copy.groups.map((group) => (
            <div key={group.id} className="stack-column">
              <h3 className="stack-col-title">{group.title}</h3>
              <p className="stack-col-summary">{group.summary}</p>

              <ul className="stack-plain-list">
                {group.items.map((item) => (
                  <li key={item.name} className="stack-plain-item">
                    <span className="stack-item-name">{item.name}</span>
                    <span className="stack-item-context">{item.projectContext}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <PaperWaveRibbon />
    </section>
  );
}
