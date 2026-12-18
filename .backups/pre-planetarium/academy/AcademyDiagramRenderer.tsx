import React from 'react';
import { AcademyDiagramType } from '../../types/academy';

interface AcademyDiagramRendererProps {
  type: AcademyDiagramType | 'moon-phase' | 'constellation' | 'spectrum-band' | 'galaxy-type';
  compact?: boolean;
}

export function AcademyDiagramRenderer({ type, compact = false }: AcademyDiagramRendererProps) {
  const heightClass = compact ? 'h-28' : 'h-48 sm:h-56';

  return (
    <div className={`w-full ${heightClass} bg-[#060913] rounded-xl border border-outline-variant/25 overflow-hidden flex items-center justify-center p-2`}>
      {type === 'orbit' && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Schéma eliptickej dráhy">
          <ellipse cx="180" cy="90" rx="140" ry="62" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="40" y1="90" x2="320" y2="90" stroke="#4f4633" strokeWidth="1" />
          <circle cx="115" cy="90" r="14" fill="#ffd165" />
          <text x="115" y="118" fill="#ffd165" fontSize="10" textAnchor="middle" fontFamily="monospace">Ohnisko (Hviezda)</text>
          <circle cx="290" cy="48" r="7" fill="#38bdf8" />
          <path d="M 290 48 L 265 34" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arrow)" />
          <text x="45" y="80" fill="#d3c5ac" fontSize="9" fontFamily="monospace">Perihélium</text>
          <text x="275" y="105" fill="#d3c5ac" fontSize="9" fontFamily="monospace">Afélium</text>
        </svg>
      )}

      {(type === 'spectrum' || type === 'spectrum-band') && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Schéma spektra svetla">
          <defs>
            <linearGradient id="visSpec" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="25%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="75%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <rect x="24" y="34" width="312" height="32" rx="4" fill="url(#visSpec)" />
          <rect x="24" y="96" width="312" height="32" rx="4" fill="url(#visSpec)" />
          {/* Absorption lines */}
          <line x1="78" y1="96" x2="78" y2="128" stroke="#060913" strokeWidth="3" />
          <line x1="152" y1="96" x2="152" y2="128" stroke="#060913" strokeWidth="2.5" />
          <line x1="210" y1="96" x2="210" y2="128" stroke="#060913" strokeWidth="2" />
          <line x1="286" y1="96" x2="286" y2="128" stroke="#060913" strokeWidth="3.5" />
          <text x="24" y="24" fill="#d3c5ac" fontSize="10" fontFamily="monospace">Spojité spektrum (380–740 nm)</text>
          <text x="24" y="88" fill="#ffd165" fontSize="10" fontFamily="monospace">Absorpčné čiary (H-β 486 nm, Na D 589 nm, H-α 656 nm)</text>
          <text x="24" y="152" fill="#9b8f79" fontSize="9" fontFamily="monospace">λ_max · T = 2.898×10⁻³ m·K</text>
        </svg>
      )}

      {type === 'hr-diagram' && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Schéma H-R diagramu">
          <line x1="42" y1="20" x2="42" y2="150" stroke="#9b8f79" strokeWidth="1.5" />
          <line x1="42" y1="150" x2="336" y2="150" stroke="#9b8f79" strokeWidth="1.5" />
          <path d="M 70 35 C 140 70, 210 105, 310 138" fill="none" stroke="#ffd165" strokeWidth="5" strokeOpacity="0.65" />
          <ellipse cx="265" cy="52" rx="34" ry="18" fill="#ef4444" fillOpacity="0.35" stroke="#ef4444" />
          <ellipse cx="115" cy="128" rx="26" ry="10" fill="#38bdf8" fillOpacity="0.35" stroke="#38bdf8" />
          <circle cx="195" cy="95" r="5" fill="#ffd165" />
          <text x="206" y="98" fill="#ffd165" fontSize="9" fontFamily="monospace">Slnko (G2V)</text>
          <text x="265" y="55" fill="#ffb4ab" fontSize="9" textAnchor="middle" fontFamily="monospace">Červení obri</text>
          <text x="115" y="131" fill="#38bdf8" fontSize="8" textAnchor="middle" fontFamily="monospace">Bieli trpaslíci</text>
          <text x="180" y="168" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">Teplota T (O B A F G K M → klesá)</text>
        </svg>
      )}

      {(type === 'eclipse' || type === 'moon-phase') && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Schéma zatmenia">
          <circle cx="46" cy="90" r="28" fill="#ffd165" />
          <polygon points="46,62 295,84 295,96 46,118" fill="#ffd165" fillOpacity="0.12" />
          <polygon points="180,80 300,90 180,100" fill="#0e1321" stroke="#38bdf8" strokeWidth="1" />
          <circle cx="180" cy="90" r="9" fill="#bfc6df" />
          <circle cx="300" cy="90" r="16" fill="#2563eb" />
          <text x="46" y="136" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">Slnko</text>
          <text x="180" y="120" fill="#bfc6df" fontSize="9" textAnchor="middle" fontFamily="monospace">Mesiac</text>
          <text x="300" y="126" fill="#38bdf8" fontSize="9" textAnchor="middle" fontFamily="monospace">Umbra / Zem</text>
        </svg>
      )}

      {type === 'telescope-optics' && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Optika Newtonovho teleskopu">
          <rect x="40" y="45" width="240" height="90" rx="6" fill="none" stroke="#9b8f79" strokeWidth="1.5" />
          <path d="M 272 50 Q 262 90 272 130" fill="none" stroke="#38bdf8" strokeWidth="4" />
          <line x1="120" y1="80" x2="100" y2="100" stroke="#ffd165" strokeWidth="3" />
          <line x1="20" y1="62" x2="268" y2="62" stroke="#ffd165" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="20" y1="118" x2="268" y2="118" stroke="#ffd165" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="268" y1="62" x2="110" y2="90" stroke="#ffd165" strokeWidth="1.2" />
          <line x1="268" y1="118" x2="110" y2="90" stroke="#ffd165" strokeWidth="1.2" />
          <line x1="110" y1="90" x2="110" y2="26" stroke="#38bdf8" strokeWidth="2" />
          <rect x="98" y="20" width="24" height="14" rx="2" fill="#242a39" stroke="#ffd165" />
          <text x="110" y="14" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">Okulár</text>
          <text x="275" y="150" fill="#38bdf8" fontSize="9" textAnchor="end" fontFamily="monospace">Primárne zrkadlo D=130 mm</text>
        </svg>
      )}

      {type === 'black-hole' && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Profil čiernej diery">
          <ellipse cx="180" cy="90" rx="115" ry="26" fill="none" stroke="#ffcf96" strokeWidth="4" strokeOpacity="0.7" />
          <circle cx="180" cy="90" r="36" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="180" cy="90" r="24" fill="#000000" stroke="#ffd165" strokeWidth="1.5" />
          <text x="180" y="144" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">Horizont udalostí R_s = 2GM / c² · Fotónová sféra 1.5 R_s</text>
        </svg>
      )}

      {type === 'transit' && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Svetelná krivka tranzitu exoplanéty">
          <line x1="40" y1="24" x2="40" y2="148" stroke="#9b8f79" strokeWidth="1.5" />
          <line x1="40" y1="148" x2="336" y2="148" stroke="#9b8f79" strokeWidth="1.5" />
          <polyline
            points="50,48 125,48 145,112 225,112 245,48 320,48"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <circle cx="290" cy="40" r="14" fill="#ffd165" />
          <circle cx="294" cy="40" r="4" fill="#060913" />
          <text x="185" y="132" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">Pokles ΔF/F = (Rp / R★)²</text>
          <text x="185" y="166" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">Čas prechodu (tranzit)</text>
        </svg>
      )}

      {(type === 'expansion' || type === 'constellation' || type === 'galaxy-type') && (
        <svg viewBox="0 0 360 180" className="w-full h-full" role="img" aria-label="Rozpínanie vesmíru">
          <line x1="44" y1="145" x2="325" y2="145" stroke="#9b8f79" strokeWidth="1.5" />
          <line x1="44" y1="24" x2="44" y2="145" stroke="#9b8f79" strokeWidth="1.5" />
          <line x1="44" y1="145" x2="310" y2="34" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="110" cy="118" r="4" fill="#ffd165" />
          <circle cx="180" cy="88" r="4" fill="#ffd165" />
          <circle cx="255" cy="57" r="4" fill="#ffd165" />
          <text x="185" y="164" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">Vzdialenosť galaxií d [Mpc] → v = H₀ · d</text>
        </svg>
      )}
    </div>
  );
}
