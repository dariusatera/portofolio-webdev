import { useState } from 'react';
import { getHudEnergyState } from '../utils/portfolioLogic';

interface GhostCatHudProps {
  compact?: boolean;
  pings?: number;
  onInteract?: () => void;
}

const HEART_PATHS = [0, 1, 2, 3];

export function GhostCatHud({ compact = false, pings: controlledPings, onInteract }: GhostCatHudProps) {
  const [internalPings, setInternalPings] = useState(0);
  const pings = controlledPings ?? internalPings;
  const hudState = getHudEnergyState(pings);

  const handleInteract = () => {
    if (onInteract) {
      onInteract();
    } else {
      setInternalPings((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`ghost-hud-shell ${compact ? 'is-compact' : ''} ${hudState.isBoosted ? 'is-boosted' : ''}`}
      data-testid="ghost-cat-hud"
    >
      <div className="ghost-hud-top-bar">
        <span className="mono ghost-hud-code">
          {hudState.isBoosted ? `SIGNAL // ACTIVE x${hudState.boosts}` : 'UNIT // VOID-CAT 01'}
        </span>
        <button
          type="button"
          className={`ghost-coin-btn ${hudState.isBoosted ? 'is-active' : ''}`}
          onClick={handleInteract}
          aria-pressed={hudState.isBoosted}
        >
          {hudState.isBoosted ? 'COIN INSERTED' : 'INSERT COIN'}
        </button>
      </div>

      <button
        type="button"
        className="ghost-hud-canvas-btn"
        onClick={handleInteract}
        aria-label="Interact with Ghost Cat HUD Mascot"
      >
        <svg
          viewBox="0 0 460 510"
          width="100%"
          height="100%"
          role="img"
          aria-label="Y2K Ghost Cat Cyber HUD Illustration"
        >
          <defs>
            <linearGradient id="ghostBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F2F2F2" />
              <stop offset="55%" stopColor="#9E9EA6" />
              <stop offset="100%" stopColor="#26262B" />
            </linearGradient>
            <linearGradient id="ghostEarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#BDBDC4" />
            </linearGradient>
          </defs>

          {/* Diagonal axis guides (Ref 3) */}
          <line x1="20" y1="20" x2="440" y2="490" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
          <line x1="440" y1="20" x2="20" y2="490" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

          {/* Corner 3x5 Dot Blocks (Left & Right Margins — Ref 3) */}
          {[0, 1].map((side) =>
            Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 3 }, (_, c) => {
                const x = side === 0 ? 12 + c * 7 : 426 + c * 7;
                const yTop = 18 + r * 7;
                const yBot = 452 + r * 7;
                const op = (0.24 + (r === 2 ? 0.22 : 0)).toFixed(2);
                return (
                  <g key={`${side}-${r}-${c}`}>
                    <rect x={x} y={yTop} width="4" height="4" fill={`rgba(255,255,255,${op})`} />
                    <rect x={x} y={yBot} width="4" height="4" fill={`rgba(255,255,255,${op})`} />
                  </g>
                );
              })
            )
          )}

          {/* Left & Right Vertical Crosshair Target Rails (Ref 3) */}
          {[0, 1].map((side) => {
            const cx = side === 0 ? 21 : 439;
            return (
              <g key={`rail-${side}`}>
                <line x1={cx} y1="92" x2={cx} y2="394" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                {[118, 166, 214, 262, 310, 358].map((cy, idx) => (
                  <g key={cy} opacity={idx === 2 || idx === 4 ? 0.95 : 0.58}>
                    <circle cx={cx} cy={cy} r="8.5" fill="#050505" stroke="#D9D9DC" strokeWidth="1.1" />
                    {idx % 2 === 0 ? (
                      <>
                        <line x1={cx - 11} y1={cy} x2={cx + 11} y2={cy} stroke="#D9D9DC" strokeWidth="1" />
                        <line x1={cx} y1={cy - 11} x2={cx} y2={cy + 11} stroke="#D9D9DC" strokeWidth="1" />
                      </>
                    ) : (
                      <line x1={cx - 6} y1={cy + 6} x2={cx + 6} y2={cy - 6} stroke="#D9D9DC" strokeWidth="1.2" />
                    )}
                  </g>
                ))}
              </g>
            );
          })}

          {/* Tall Outer Frame Brackets (Ref 3) */}
          <path d="M98 44 H76 V152 H96" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="2.5" />
          <path d="M362 44 H384 V152 H364" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="2.5" />

          {/* Concentric Circular Dial & Radial Tick Marks (Ref 3) */}
          <circle cx="230" cy="230" r="142" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <circle cx="230" cy="230" r="126" fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="1" strokeDasharray="6 4" />
          <circle cx="230" cy="230" r="106" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
          {Array.from({ length: 24 }, (_, idx) => {
            const angle = (idx * 15 * Math.PI) / 180;
            const r1 = 114;
            const r2 = idx % 3 === 0 ? 124 : 119;
            return (
              <line
                key={idx}
                x1={230 + Math.cos(angle) * r1}
                y1={230 + Math.sin(angle) * r1}
                x2={230 + Math.cos(angle) * r2}
                y2={230 + Math.sin(angle) * r2}
                stroke="rgba(255,255,255,0.42)"
                strokeWidth="1"
              />
            );
          })}

          {/* Horizontal Dashed Axis Connecting Gauges */}
          <line x1="94" y1="230" x2="152" y2="230" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeDasharray="4 3" />
          <line x1="308" y1="230" x2="366" y2="230" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeDasharray="4 3" />

          {/* Progress Capsule Above Ghost-Cat (Ref 3) */}
          <rect x="190" y="114" width="80" height="10" rx="5" fill="#0B0B0C" stroke="#D9D9DC" strokeWidth="1.2" />
          <rect
            x="192"
            y="116"
            width={hudState.isBoosted ? 76 : 36}
            height="6"
            rx="3"
            fill="#FFFFFF"
          />

          {/* Thick Viewfinder Corner Brackets Around Ghost-Cat (Ref 3) */}
          <path d="M150 156 V136 H170" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M290 136 H310 V156" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M150 302 V322 H170" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M290 322 H310 V302" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />

          {/* Cross-box markers beside viewfinder corners */}
          {[
            [132, 166],
            [316, 166],
            [132, 290],
            [316, 290],
          ].map(([bx, by], i) => (
            <g key={i} stroke="rgba(255,255,255,0.6)" strokeWidth="1" fill="none">
              <rect x={bx} y={by} width="10" height="10" />
              <line x1={bx} y1={by} x2={bx + 10} y2={by + 10} />
              <line x1={bx + 10} y1={by} x2={bx} y2={by + 10} />
            </g>
          ))}

          {/* Dashed Sticker Contour Outline Around Ghost-Cat (Ref 3) */}
          <path
            d="M168 178 C168 164 176 146 186 148 C194 150 202 158 206 161 H254 C258 158 266 150 274 148 C284 146 292 164 292 178 V292 C292 302 284 308 275 302 C267 296 260 296 252 302 C244 308 237 308 230 302 C223 296 216 296 208 302 C200 308 193 308 185 302 C176 296 168 302 168 292 Z"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* ICONIC GHOST-CAT MASCOT BODY (Ref 3) */}
          <path
            d="M175 184 C175 168 180 154 189 156 C196 158 202 165 206 168 H254 C258 165 264 158 271 156 C280 154 285 168 285 184 V288 C285 294 278 298 271 292 C264 286 256 286 249 292 C243 298 236 298 230 292 C224 286 217 286 211 292 C204 298 196 298 189 292 C182 286 175 294 175 288 Z"
            fill="url(#ghostBodyGrad)"
          />

          {/* Cat Ears Inner Shading */}
          <polygon points="184,174 189,161 198,170" fill="#1A1A1E" />
          <polygon points="276,174 271,161 262,170" fill="#1A1A1E" />

          {/* Dark Rounded Visor Face Screen */}
          <rect x="190" y="182" width="80" height="62" rx="26" fill="#0B0B0D" stroke="#26262C" strokeWidth="1.2" />

          {/* Eyes + Nose (Standard vs Boosted Happy Blink) */}
          {hudState.isBoosted ? (
            <>
              <path d="M204 214 Q212 200 220 214" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              <path d="M240 214 Q248 200 256 214" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              <polygon points="227,219 233,219 230,224" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <rect x="206" y="199" width="10" height="22" rx="5" fill="#FFFFFF" />
              <rect x="244" y="199" width="10" height="22" rx="5" fill="#FFFFFF" />
              <polygon points="227,216 233,216 230,221" fill="#D9D9DC" />
            </>
          )}

          {/* Left & Right 6-Dot Level Gauges inside Capsule Tracks (Ref 3) */}
          {[0, 1].map((side) => {
            const x = side === 0 ? 78 : 364;
            const activeDots = side === 0 ? hudState.leftDots : hudState.rightDots;
            return (
              <g key={`gauge-${side}`}>
                <rect x={x} y="164" width="18" height="128" rx="9" fill="#0B0B0C" stroke="#D9D9DC" strokeWidth="1.1" />
                {[0, 1, 2, 3, 4, 5].map((dotIdx) => {
                  const cy = 178 + dotIdx * 20;
                  const isFilled =
                    side === 0 ? 5 - dotIdx < activeDots : dotIdx < activeDots;
                  return (
                    <circle
                      key={dotIdx}
                      cx={x + 9}
                      cy={cy}
                      r="5.2"
                      fill={isFilled ? '#FFFFFF' : '#26262B'}
                    />
                  );
                })}
                {/* Triangle gauge pointers */}
                <polygon
                  points={side === 0 ? `${x - 8},225 ${x - 2},228 ${x - 8},231` : `${x + 26},225 ${x + 20},228 ${x + 26},231`}
                  fill="#D9D9DC"
                />
              </g>
            );
          })}

          {/* 4 Connector Stems Dropping to Pixel Hearts Tray (Ref 3) */}
          {[194, 218, 242, 266].map((px, idx) => (
            <g key={px}>
              <circle cx={px} cy="342" r="8" fill="#0B0B0C" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
              <circle cx={px} cy="342" r="4" fill={idx < hudState.heartsFilled ? '#FFFFFF' : '#525258'} />
              <line x1={px} y1="350" x2={px} y2="414" stroke="#D9D9DC" strokeWidth="1.3" />
            </g>
          ))}

          {/* D-Pad Controller (Bottom Left — Ref 3) */}
          <g transform="translate(86, 404)">
            <circle cx="0" cy="0" r="36" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
            <path
              d="M-10,-28 H10 V-10 H28 V10 H10 V28 H-10 V10 H-28 V-10 H-10 Z"
              fill="#0B0B0C"
              stroke="#8A8A8F"
              strokeWidth="1.1"
            />
            <polygon points="0,-22 -3,-16 3,-16" fill="#D9D9DC" />
            <polygon points="0,22 -3,16 3,16" fill="#D9D9DC" />
            <polygon points="-22,0 -16,-3 -16,3" fill="#D9D9DC" />
            <polygon points="22,0 16,-3 16,3" fill="#D9D9DC" />
          </g>

          {/* 4 Action Buttons (Bottom Right — Ref 3) */}
          <g transform="translate(374, 404)" stroke="#D9D9DC" strokeWidth="1.1" fill="#0B0B0C">
            <circle cx="0" cy="-20" r="10.5" />
            <circle cx="20" cy="0" r="10.5" />
            <circle cx="0" cy="20" r="10.5" />
            <circle cx="-20" cy="0" r="10.5" fill={hudState.isBoosted ? '#FFFFFF' : '#0B0B0C'} />
          </g>

          {/* Bracketed Pixel Heart Tray (Ref 3) */}
          <path d="M168 416 H154 V466 H168" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M292 416 H306 V466 H292" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          {HEART_PATHS.map((heartIdx) => {
            const hx = 172 + heartIdx * 30;
            const hy = 431;
            const filled = heartIdx < hudState.heartsFilled;
            return (
              <path
                key={heartIdx}
                d={`M${hx + 4} ${hy} h4 v3 h4 v-3 h4 v3 h3 v6 h-3 v3 h-3 v3 h-3 v3 h-4 v-3 h-3 v-3 h-3 v-3 h-3 v-6 h3 Z`}
                fill={filled ? '#FFFFFF' : 'none'}
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
            );
          })}

          {/* Bottom Score / Build Tag Bar (Ref 3) */}
          <rect x="150" y="478" width="160" height="20" fill="#0B0B0C" stroke="#FFFFFF" strokeWidth="1" />
          <rect x="218" y="478" width="92" height="20" fill="#FFFFFF" />
          <text
            x="160"
            y="491"
            fill="#FFFFFF"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="9.5"
            letterSpacing="1.2"
          >
            WEB DEV
          </text>
          <text
            x="264"
            y="491"
            textAnchor="middle"
            fill="#050505"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            fontSize="9.5"
            letterSpacing="1.2"
          >
            {hudState.scoreCode}
          </text>
        </svg>
      </button>
    </div>
  );
}
