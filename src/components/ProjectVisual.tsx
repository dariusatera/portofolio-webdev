import type { InspectMode, WebProject } from '../types/portfolio';

interface ProjectVisualProps {
  project: WebProject;
  mode: InspectMode;
  idPrefix: string;
  imageOverride?: string;
}

export function ProjectVisual({ project, mode, idPrefix, imageOverride }: ProjectVisualProps) {
  const gridPatternId = `${idPrefix}-${project.id}-plus`;

  if (mode === 'architecture') {
    const layers = project.layers;
    const hatchId = `${idPrefix}-${project.id}-diag`;
    return (
      <svg
        viewBox="0 0 640 400"
        width="100%"
        height="100%"
        role="img"
        aria-label={`${project.title} architecture diagram`}
      >
        <defs>
          <pattern id={gridPatternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M12 9V15M9 12H15" stroke="#26262A" strokeWidth="1" />
          </pattern>
          <pattern
            id={hatchId}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="400" fill="#050505" />
        <rect width="640" height="400" fill={`url(#${gridPatternId})`} />

        {/* Subtle geometric hatch ring accent (Ref 1 & 3) */}
        <circle cx="566" cy="58" r="34" fill={`url(#${hatchId})`} stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <circle cx="72" cy="342" r="24" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="3 4" />

        {/* Corner HUD chamfers (Ref 2 & 3) */}
        <path d="M18 42 V18 H48" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
        <path d="M622 358 V382 H592" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />

        {/* Crosshair center axis */}
        <line x1="320" y1="24" x2="320" y2="376" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <line x1="36" y1="200" x2="604" y2="200" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

        {/* 3 Stacked Architecture Nodes */}
        {layers.slice(0, 3).map((layer, index) => {
          const y = 52 + index * 108;
          return (
            <g key={layer.layer}>
              <rect
                x="72"
                y={y}
                width="496"
                height="80"
                rx="8"
                fill="#0B0B0C"
                stroke={index === 1 ? '#FFFFFF' : '#333338'}
                strokeWidth={index === 1 ? '1.4' : '1'}
              />
              <text
                x="92"
                y={y + 28}
                fill="#8A8A8F"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                letterSpacing="1.6"
              >
                {layer.layer.toUpperCase()}
              </text>
              <text
                x="548"
                y={y + 28}
                textAnchor="end"
                fill="#FFFFFF"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                letterSpacing="1.2"
              >
                {layer.tech.toUpperCase()}
              </text>
              <text
                x="92"
                y={y + 56}
                fill="#D9D9DC"
                fontFamily="Sora, sans-serif"
                fontSize="13.5"
              >
                {layer.detail}
              </text>
              {index < 2 && (
                <>
                  <line
                    x1="320"
                    y1={y + 80}
                    x2="320"
                    y2={y + 108}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <polygon
                    points={`320,${y + 89} 325,${y + 94} 320,${y + 99} 315,${y + 94}`}
                    fill="#FFFFFF"
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // Render uploaded UI screenshot when available in UI Preview mode
  const previewImage = imageOverride ?? project.imageUrl;
  if (previewImage) {
    return (
      <img
        src={previewImage}
        alt={`${project.title} UI preview`}
        className="project-preview-image"
      />
    );
  }

  // UI Wireframe Preview customized per Web Project
  switch (project.id) {
    case 'studi-independen-web':
      return (
        <svg
          viewBox="0 0 640 400"
          width="100%"
          height="100%"
          role="img"
          aria-label={`${project.title} UI preview`}
        >
          <rect width="640" height="400" fill="#0B0B0C" />
          {/* Browser chrome */}
          <rect x="28" y="24" width="584" height="352" rx="10" fill="#050505" stroke="#2B2B30" />
          <line x1="28" y1="58" x2="612" y2="58" stroke="#222226" />
          <circle cx="48" cy="41" r="4" fill="#3A3A40" />
          <circle cx="62" cy="41" r="4" fill="#3A3A40" />
          <circle cx="76" cy="41" r="4" fill="#3A3A40" />
          <text x="104" y="45" fill="#8A8A8F" fontFamily="IBM Plex Mono, monospace" fontSize="11">
            studi-independen.app / records
          </text>

          {/* Sidebar + main data table */}
          <line x1="168" y1="58" x2="168" y2="376" stroke="#1E1E22" />
          <rect x="46" y="80" width="96" height="12" rx="2" fill="#FFFFFF" />
          <rect x="46" y="110" width="84" height="8" rx="2" fill="#3A3A40" />
          <rect x="46" y="132" width="92" height="8" rx="2" fill="#2A2A2E" />
          <rect x="46" y="154" width="76" height="8" rx="2" fill="#2A2A2E" />

          {/* Main header */}
          <text x="196" y="96" fill="#FFFFFF" fontFamily="Sora, sans-serif" fontWeight="600" fontSize="18">
            Data Studi Independen
          </text>
          <rect x="488" y="76" width="100" height="28" rx="4" fill="#F2F2F2" />
          <text x="538" y="94" textAnchor="middle" fill="#050505" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            + ENTITAS BARU
          </text>

          {/* Table grid */}
          <rect x="196" y="124" width="392" height="224" rx="6" fill="none" stroke="#2A2A2E" />
          <line x1="196" y1="158" x2="588" y2="158" stroke="#2A2A2E" />
          <line x1="196" y1="204" x2="588" y2="204" stroke="#1A1A1E" />
          <line x1="196" y1="250" x2="588" y2="250" stroke="#1A1A1E" />
          <line x1="196" y1="296" x2="588" y2="296" stroke="#1A1A1E" />

          <text x="214" y="145" fill="#8A8A8F" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            ID_MODUL // ENTITAS SQL // STATUS
          </text>
          <rect x="214" y="176" width="144" height="10" rx="2" fill="#D9D9DC" />
          <rect x="470" y="174" width="96" height="14" rx="2" fill="#1F1F23" stroke="#3A3A40" />
          <rect x="214" y="222" width="188" height="10" rx="2" fill="#8A8A8F" />
          <rect x="470" y="220" width="96" height="14" rx="2" fill="#1F1F23" />
          <rect x="214" y="268" width="160" height="10" rx="2" fill="#8A8A8F" />
          <rect x="470" y="266" width="96" height="14" rx="2" fill="#1F1F23" />
          <rect x="214" y="314" width="132" height="10" rx="2" fill="#636368" />
        </svg>
      );

    case 'pkm-prototype':
      return (
        <svg
          viewBox="0 0 640 400"
          width="100%"
          height="100%"
          role="img"
          aria-label={`${project.title} UI preview`}
        >
          <rect width="640" height="400" fill="#F2F2F2" />
          <rect x="28" y="24" width="584" height="352" rx="10" fill="#FFFFFF" stroke="#050505" />
          <line x1="28" y1="62" x2="612" y2="62" stroke="#050505" />
          <text x="48" y="47" fill="#050505" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600">
            PKM // PROTOTYPE FLOW
          </text>

          <text x="52" y="114" fill="#050505" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="28">
            Alur Sistem & Modul Uji
          </text>
          <rect x="52" y="138" width="240" height="10" rx="2" fill="#050505" />
          <rect x="52" y="158" width="184" height="8" rx="2" fill="#8A8A8F" />

          <rect x="52" y="198" width="256" height="144" rx="6" fill="#050505" />
          <text x="72" y="232" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace" fontSize="11">
            PYTHON BACKEND MODULE
          </text>
          <line x1="72" y1="252" x2="288" y2="252" stroke="#2D2D32" />
          <rect x="72" y="272" width="164" height="8" rx="2" fill="#D9D9DC" />
          <rect x="72" y="292" width="128" height="8" rx="2" fill="#8A8A8F" />

          <rect x="332" y="198" width="256" height="144" rx="6" fill="none" stroke="#050505" strokeWidth="1.4" />
          <text x="352" y="232" fill="#050505" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600">
            WEB INTERFACE VIEW
          </text>
          <rect x="352" y="256" width="216" height="32" rx="4" fill="#F2F2F2" stroke="#050505" />
          <rect x="352" y="302" width="120" height="22" rx="4" fill="#050505" />
        </svg>
      );

    case 'responsive-ui-builds':
      return (
        <svg
          viewBox="0 0 640 400"
          width="100%"
          height="100%"
          role="img"
          aria-label={`${project.title} UI preview`}
        >
          <rect width="640" height="400" fill="#0B0B0C" />
          {/* Desktop frame */}
          <rect x="34" y="44" width="404" height="278" rx="8" fill="#050505" stroke="#333338" />
          <line x1="34" y1="76" x2="438" y2="76" stroke="#222226" />
          <text x="54" y="128" fill="#FFFFFF" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="30">
            1440px Grid
          </text>
          <rect x="54" y="152" width="180" height="118" rx="4" fill="#141416" stroke="#2D2D32" />
          <rect x="250" y="152" width="166" height="54" rx="4" fill="#141416" />
          <rect x="250" y="216" width="166" height="54" rx="4" fill="#141416" />

          {/* Mobile 390px frame overlapping cleanly */}
          <rect x="448" y="64" width="158" height="296" rx="16" fill="#050505" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="468" y="106" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace" fontSize="11">
            390px MOBILE
          </text>
          <rect x="468" y="126" width="118" height="64" rx="4" fill="#18181B" />
          <rect x="468" y="202" width="118" height="44" rx="4" fill="#F2F2F2" />
          <rect x="468" y="258" width="118" height="44" rx="4" fill="none" stroke="#3A3A40" />
        </svg>
      );

    case 'academic-crud-web':
      return (
        <svg
          viewBox="0 0 640 400"
          width="100%"
          height="100%"
          role="img"
          aria-label={`${project.title} UI preview`}
        >
          <rect width="640" height="400" fill="#050505" />
          <rect x="44" y="40" width="552" height="320" rx="8" fill="#0B0B0C" stroke="#2D2D32" />
          <text x="72" y="88" fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace" fontSize="13">
            SELECT * FROM records ORDER BY updated_at DESC;
          </text>
          <line x1="72" y1="112" x2="568" y2="112" stroke="#222226" />
          <rect x="72" y="138" width="148" height="84" rx="4" fill="#141416" stroke="#333338" />
          <rect x="246" y="138" width="148" height="84" rx="4" fill="#141416" stroke="#333338" />
          <rect x="420" y="138" width="148" height="84" rx="4" fill="#141416" stroke="#FFFFFF" />
          <rect x="72" y="250" width="496" height="72" rx="4" fill="#050505" stroke="#222226" />
          <rect x="92" y="274" width="220" height="8" rx="2" fill="#D9D9DC" />
          <rect x="92" y="294" width="140" height="8" rx="2" fill="#8A8A8F" />
        </svg>
      );

    default: {
      const displayTitle = project.title.length > 34 ? `${project.title.slice(0, 34)}…` : project.title;
      const topStack = project.stack.slice(0, 3);
      return (
        <svg
          viewBox="0 0 640 400"
          width="100%"
          height="100%"
          role="img"
          aria-label={`${project.title} UI preview`}
        >
          <rect width="640" height="400" fill="#050505" />
          <rect x="32" y="28" width="576" height="344" rx="10" fill="#0B0B0C" stroke="#2B2B30" />
          <line x1="32" y1="64" x2="608" y2="64" stroke="#222226" />
          <circle cx="54" cy="46" r="4" fill="#3A3A40" />
          <circle cx="68" cy="46" r="4" fill="#3A3A40" />
          <circle cx="82" cy="46" r="4" fill="#3A3A40" />
          <text x="108" y="50" fill="#8A8A8F" fontFamily="IBM Plex Mono, monospace" fontSize="11">
            {`${project.indexLabel} // ${project.categoryLabel.toUpperCase()} // ${project.year}`}
          </text>

          <text x="58" y="122" fill="#FFFFFF" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="24">
            {displayTitle}
          </text>
          <text x="58" y="152" fill="#8A8A8F" fontFamily="IBM Plex Mono, monospace" fontSize="12">
            {project.role.toUpperCase()}
          </text>

          <line x1="58" y1="178" x2="582" y2="178" stroke="#1E1E22" />

          {[0, 1, 2].map((idx) => (
            <g key={idx}>
              <rect
                x={58 + idx * 178}
                y="204"
                width="164"
                height="122"
                rx="6"
                fill="#050505"
                stroke={idx === 0 ? '#FFFFFF' : '#2D2D32'}
              />
              <text
                x={74 + idx * 178}
                y="236"
                fill="#8A8A8F"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
              >
                {`MODULE 0${idx + 1}`}
              </text>
              <text
                x={74 + idx * 178}
                y="270"
                fill="#FFFFFF"
                fontFamily="Sora, sans-serif"
                fontWeight="600"
                fontSize="14"
              >
                {(topStack[idx] ?? 'WEB UI').slice(0, 16)}
              </text>
              <rect x={74 + idx * 178} y="294" width="94" height="6" rx="2" fill="#2A2A2E" />
            </g>
          ))}
        </svg>
      );
    }
  }
}
