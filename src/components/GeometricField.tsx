export function HeroVectorAccents() {
  return (
    <div className="hero-vector-accents" aria-hidden="true">
      {/* Diagonal hatch ruler bar (Ref 1 & 2) */}
      <svg
        className="hero-hatch-strip"
        width="160"
        height="16"
        viewBox="0 0 160 16"
        fill="none"
      >
        {Array.from({ length: 18 }, (_, i) => {
          const x = i * 8 + 4;
          return (
            <line
              key={x}
              x1={x}
              y1="14"
              x2={x + 8}
              y2="2"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
            />
          );
        })}
      </svg>

      {/* Nested diamond & 4-point sparkle stem (Ref 2) */}
      <svg
        className="hero-diamond-stem"
        width="120"
        height="220"
        viewBox="0 0 120 220"
        fill="none"
      >
        <line
          x1="60"
          y1="18"
          x2="60"
          y2="206"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <polygon
          points="60,44 96,80 60,116 24,80"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1"
          fill="none"
        />
        <polygon
          points="60,62 78,80 60,98 42,80"
          fill="rgba(255,255,255,0.16)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />
        <path
          d="M60 8 L62.5 15.5 L70 18 L62.5 20.5 L60 28 L57.5 20.5 L50 18 L57.5 15.5 Z"
          fill="rgba(255,255,255,0.72)"
        />
        <circle cx="60" cy="208" r="3" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      </svg>

      {/* Halftone dot cluster (Ref 1 & 2) */}
      <svg
        className="hero-halftone-cluster"
        width="104"
        height="48"
        viewBox="0 0 104 48"
        fill="none"
      >
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 8 }, (_, col) => {
            const radius = Math.max(0.7, 2.2 - col * 0.2);
            return (
              <circle
                key={`${row}-${col}`}
                cx={8 + col * 12}
                cy={8 + row * 11}
                r={radius}
                fill="rgba(255,255,255,0.22)"
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

export function PaperWaveRibbon({ flipped = false }: { flipped?: boolean }) {
  const strandCount = 11;
  return (
    <div
      className={`paper-wave-divider ${flipped ? 'is-flipped' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 130" preserveAspectRatio="none">
        {Array.from({ length: strandCount }, (_, idx) => {
          const offset = idx * 4.8;
          const opacity = (0.18 + idx * 0.045).toFixed(2);
          return (
            <path
              key={idx}
              d={`M-20,${104 - offset} C360,${18 + offset * 0.65} 760,${122 - offset * 0.85} 1460,${22 + offset * 0.72}`}
              fill="none"
              stroke={`rgba(5, 5, 5, ${opacity})`}
              strokeWidth="1.25"
            />
          );
        })}

        {/* Bold Geometric stamps & X accents along ribbon (Ref 1) */}
        <g stroke="#050505" strokeWidth="2.2" fill="none" opacity="0.88">
          <path d="M1260 66 L1274 80 M1274 66 L1260 80" />
          <path d="M1260 88 L1274 102 M1274 88 L1260 102" />
          <circle cx="116" cy="48" r="11" fill="#050505" />
          <circle cx="116" cy="48" r="19" strokeDasharray="3 3" />
        </g>
      </svg>
    </div>
  );
}

export function PaperReferenceArtwork() {
  return (
    <div className="paper-reference-strip" aria-hidden="true">
      <svg
        viewBox="0 0 1120 184"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
      >
        <defs>
          <pattern
            id="ref-hatch-circle"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="#050505" strokeWidth="1.6" />
          </pattern>
          <radialGradient id="ref-sphere-grad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#3F3F46" />
            <stop offset="65%" stopColor="#121214" />
            <stop offset="100%" stopColor="#050505" />
          </radialGradient>
        </defs>

        {/* Outer clean hairline technical frame */}
        <path d="M14 48 V18 L28 4 H136" stroke="#050505" strokeWidth="1.8" />
        <path d="M1106 136 V166 L1092 180 H984" stroke="#050505" strokeWidth="1.8" />

        {/* === LEFT CLUSTER: REFERENCE 1 (Dark Sphere + Hatched Ring + Squares + Bold X + Matrix Grid) === */}
        {/* Offset dual square frames top-left of black disc */}
        <rect x="34" y="20" width="46" height="46" stroke="#050505" strokeWidth="1.3" />
        <rect x="42" y="28" width="46" height="46" stroke="rgba(5,5,5,0.55)" strokeWidth="1.1" />
        <rect x="85" y="25" width="6" height="6" fill="#050505" />

        {/* Large dark sphere + overlapping diagonal hatched ring */}
        <circle cx="122" cy="82" r="48" fill="url(#ref-sphere-grad)" />
        <path d="M62 82 A60 60 0 0 0 124 142" stroke="#050505" strokeWidth="1.2" />
        <circle cx="152" cy="96" r="40" fill="url(#ref-hatch-circle)" />

        {/* Diagonal hatch ruler bar */}
        {Array.from({ length: 16 }, (_, i) => {
          const x = 196 + i * 7;
          return (
            <line key={`hr-${i}`} x1={x} y1="24" x2={x + 6} y2="14" stroke="#050505" strokeWidth="1.3" />
          );
        })}

        {/* Bold 'X' stamps (Ref 1) */}
        <g stroke="#050505" strokeWidth="6" strokeLinecap="square">
          <line x1="78" y1="142" x2="96" y2="160" />
          <line x1="96" y1="142" x2="78" y2="160" />
          <line x1="112" y1="142" x2="130" y2="160" />
          <line x1="130" y1="142" x2="112" y2="160" />
        </g>

        {/* Micro coordinate grid (Ref 1) */}
        <g stroke="rgba(5,5,5,0.28)" strokeWidth="0.9">
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`gx-${i}`} x1={212 + i * 16} y1="54" x2={212 + i * 16} y2="134" />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <line key={`gy-${i}`} x1="212" y1={54 + i * 16} x2="308" y2={54 + i * 16} />
          ))}
        </g>
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 5 }, (_, c) => (
            <circle key={`gd-${r}-${c}`} cx={220 + c * 16} cy={62 + r * 16} r="1.4" fill="#050505" />
          ))
        )}

        {/* Solid halftone target disc (Ref 1) */}
        <circle cx="268" cy="154" r="18" fill="none" stroke="#050505" strokeWidth="1.1" />
        <circle cx="268" cy="154" r="12" fill="#050505" />
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 3 }, (_, c) => (
            <circle key={`hd-${r}-${c}`} cx={263 + c * 5} cy={149 + r * 5} r="1.1" fill="#F2F2F2" />
          ))
        )}

        {/* === CENTER BRIDGE: WAVE MESH + HALFTONE CLUSTER + CHAIN === */}
        {Array.from({ length: 7 }, (_, idx) => (
          <path
            key={`mw-${idx}`}
            d={`M340,${152 - idx * 7} C460,${68 + idx * 5} 620,${162 - idx * 6} 760,${44 + idx * 6}`}
            fill="none"
            stroke={`rgba(5,5,5,${(0.18 + idx * 0.05).toFixed(2)})`}
            strokeWidth="1.1"
          />
        ))}

        {/* '+' grid (Ref 1) */}
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 4 }, (_, c) => {
            const px = 372 + c * 22;
            const py = 54 + r * 22;
            return (
              <g key={`pl-${r}-${c}`} stroke="rgba(5,5,5,0.45)" strokeWidth="1.1">
                <line x1={px - 4} y1={py} x2={px + 4} y2={py} />
                <line x1={px} y1={py - 4} x2={px} y2={py + 4} />
              </g>
            );
          })
        )}

        {/* Halftone dot burst (Ref 2) */}
        {Array.from({ length: 5 }, (_, row) =>
          Array.from({ length: 11 }, (_, col) => {
            const r = Math.max(0.9, 3.1 - Math.abs(col - 5) * 0.35 - Math.abs(row - 2) * 0.35);
            return (
              <circle
                key={`hb-${row}-${col}`}
                cx={492 + col * 11}
                cy={72 + row * 10}
                r={r}
                fill="#050505"
              />
            );
          })
        )}

        {/* === RIGHT CLUSTER: REFERENCE 2 (Nested Diamonds + 4-Point Sparkle Stems + Sharp Triangles) === */}
        {/* Vertical sparkle stems (Ref 2) */}
        {[
          { x: 678, topY: 36, botY: 152, size: 10 },
          { x: 702, topY: 18, botY: 164, size: 13 },
          { x: 726, topY: 50, botY: 146, size: 9 },
        ].map((stem, idx) => (
          <g key={idx}>
            <line x1={stem.x} y1={stem.topY} x2={stem.x} y2={stem.botY} stroke="#050505" strokeWidth="1.8" />
            <path
              d={`M${stem.x} ${stem.topY - stem.size} L${stem.x + stem.size * 0.28} ${stem.topY - stem.size * 0.28} L${stem.x + stem.size} ${stem.topY} L${stem.x + stem.size * 0.28} ${stem.topY + stem.size * 0.28} L${stem.x} ${stem.topY + stem.size} L${stem.x - stem.size * 0.28} ${stem.topY + stem.size * 0.28} L${stem.x - stem.size} ${stem.topY} L${stem.x - stem.size * 0.28} ${stem.topY - stem.size * 0.28} Z`}
              fill="#050505"
            />
          </g>
        ))}

        {/* Nested rotated diamonds with dangling stems (Ref 2) */}
        <g>
          <polygon points="838,30 894,86 838,142 782,86" stroke="#050505" strokeWidth="1.5" fill="none" />
          <polygon
            points="838,48 876,86 838,124 800,86"
            stroke="rgba(5,5,5,0.65)"
            strokeWidth="1.1"
            strokeDasharray="3 3"
            fill="none"
          />
          <polygon points="838,66 858,86 838,106 818,86" fill="#050505" />
          <line x1="838" y1="16" x2="838" y2="66" stroke="#050505" strokeWidth="1.4" />
          <circle cx="838" cy="14" r="4" stroke="#050505" strokeWidth="1.3" fill="#F2F2F2" />
          <line x1="802" y1="86" x2="802" y2="152" stroke="#050505" strokeWidth="1.2" />
          <circle cx="802" cy="156" r="4" stroke="#050505" strokeWidth="1.2" fill="none" />
          <line x1="872" y1="54" x2="872" y2="108" stroke="#050505" strokeWidth="1.2" />
          <circle cx="872" cy="112" r="4" fill="#050505" />
        </g>

        {/* Overlapping square + bold geometric triangles (Ref 2 bottom-right) */}
        <g>
          <rect x="944" y="34" width="56" height="56" stroke="#050505" strokeWidth="1.4" />
          <polygon points="1014,34 1084,142 944,142" stroke="#050505" strokeWidth="1.6" fill="none" />
          <polygon points="1014,66 1068,154 960,154" fill="#050505" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => (
              <circle
                key={`td-${r}-${c}`}
                cx={1044 + c * 7}
                cy={118 + r * 7}
                r="1.4"
                stroke="#F2F2F2"
                strokeWidth="0.9"
                fill="none"
              />
            ))
          )}
        </g>
      </svg>
    </div>
  );
}

export function PaperHudCanvas() {
  return (
    <div className="paper-hud-ornaments" aria-hidden="true">
      {/* Side Crosshair Target Rails (Ref 3) — visible on ultra-wide desktop margins clear of content */}
      <svg
        className="paper-rail-left"
        width="36"
        height="280"
        viewBox="0 0 36 280"
        fill="none"
      >
        <line x1="18" y1="0" x2="18" y2="280" stroke="rgba(5,5,5,0.18)" strokeWidth="1" />
        {[36, 98, 160, 222].map((cy, idx) => (
          <g key={cy}>
            <circle cx="18" cy={cy} r="9" fill="#F2F2F2" stroke="#050505" strokeWidth="1.1" />
            {idx % 2 === 0 ? (
              <>
                <line x1="6" y1={cy} x2="30" y2={cy} stroke="#050505" strokeWidth="1" />
                <line x1="18" y1={cy - 12} x2="18" y2={cy + 12} stroke="#050505" strokeWidth="1" />
              </>
            ) : (
              <line x1="10" y1={cy + 8} x2="26" y2={cy - 8} stroke="#050505" strokeWidth="1.2" />
            )}
          </g>
        ))}
      </svg>

      <svg
        className="paper-rail-right"
        width="36"
        height="280"
        viewBox="0 0 36 280"
        fill="none"
      >
        <line x1="18" y1="0" x2="18" y2="280" stroke="rgba(5,5,5,0.18)" strokeWidth="1" />
        {[36, 98, 160, 222].map((cy, idx) => (
          <g key={cy}>
            <circle cx="18" cy={cy} r="9" fill="#F2F2F2" stroke="#050505" strokeWidth="1.1" />
            {idx % 2 === 1 ? (
              <>
                <line x1="6" y1={cy} x2="30" y2={cy} stroke="#050505" strokeWidth="1" />
                <line x1="18" y1={cy - 12} x2="18" y2={cy + 12} stroke="#050505" strokeWidth="1" />
              </>
            ) : (
              <line x1="10" y1={cy + 8} x2="26" y2={cy - 8} stroke="#050505" strokeWidth="1.2" />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
