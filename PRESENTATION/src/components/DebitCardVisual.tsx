import React, { useState } from 'react';
import { Wifi, RotateCw, ShieldCheck } from 'lucide-react';

interface DebitCardVisualProps {
  compact?: boolean;
  highlightService?: string;
}

export const DebitCardVisual: React.FC<DebitCardVisualProps> = ({
  compact = false,
  highlightService = 'Checking or savings account',
}) => {
  const [flipped, setFlipped] = useState(false);
  const [masked, setMasked] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="flex flex-col gap-3 select-none">
      <div
        className={`keep-dark perspective-1000 w-full ${compact ? 'max-w-[340px]' : 'max-w-[440px]'}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="preserve-3d relative w-full aspect-[1.586/1] transition-transform duration-500 ease-out cursor-pointer"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${flipped ? 180 + tilt.y : tilt.y}deg)`,
          }}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          aria-label="Carte de débit FinSight interactive, cliquer pour retourner"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
        >
          {/* Recto de la carte */}
          <div className="backface-hidden absolute inset-0 rounded-2xl border border-[#b5a7ff]/35 bg-gradient-to-br from-[#1b182c] via-[#13121e] to-[#271d45] p-5 sm:p-6 flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_rgba(120,86,236,0.22)]">
            {/* Subtle diagonal card foil lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#7856ec]/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -bottom-10 h-40 w-40 rounded-full bg-[#d5ff60]/12 blur-2xl"
            />

            {/* Top row */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 -skew-x-12" aria-hidden="true">
                  <span className="w-1 h-2.5 bg-[#d5ff60] block" />
                  <span className="w-1 h-4 bg-[#d5ff60] block" />
                  <span className="w-1 h-3 bg-[#d5ff60] block" />
                </span>
                <span className="font-display font-bold tracking-tight text-white text-base sm:text-lg">
                  FinSight <span className="text-[#b5a7ff] font-medium text-xs uppercase tracking-widest ml-1">Debit</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#b5a7ff]">
                <Wifi className="w-5 h-5 rotate-90" aria-hidden="true" />
              </div>
            </div>

            {/* EMV Metallic Chip + Card Number */}
            <div className="relative flex flex-col gap-3">
              <div className="flex items-center justify-between">
                {/* Metallic EMV Chip SVG */}
                <svg
                  width="46"
                  height="34"
                  viewBox="0 0 46 34"
                  className="rounded-md border border-amber-200/40 shadow-inner"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="emvGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f5e3a1" />
                      <stop offset="50%" stopColor="#d4b157" />
                      <stop offset="100%" stopColor="#9c7a2c" />
                    </linearGradient>
                  </defs>
                  <rect width="46" height="34" rx="5" fill="url(#emvGold)" />
                  <path
                    d="M0 11 H15 M0 23 H15 M31 11 H46 M31 23 H46 M15 0 V34 M31 0 V34 M15 17 H31"
                    stroke="#5c4514"
                    strokeWidth="1.2"
                    fill="none"
                    opacity="0.7"
                  />
                </svg>

                <span className="font-mono-code text-[11px] uppercase tracking-widest text-[#d5ff60]">
                  CFPB · ROUTAGE NLP
                </span>
              </div>

              <div className="font-mono-code text-base sm:text-xl tracking-[0.18em] text-white/95 tabular-nums">
                {masked ? '4829  XXXX  XXXX  9042' : '4829  7310  2294  9042'}
              </div>
            </div>

            {/* Bottom row */}
            <div className="relative flex items-end justify-between gap-2 text-xs">
              <div>
                <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#bcbacb]">
                  Titulaire / Dossier
                </span>
                <span className="font-medium text-white tracking-wide">
                  N. BESTOUT · M. EL OSMANI
                </span>
              </div>
              <div className="text-right">
                <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#bcbacb]">
                  Service lié
                </span>
                <span className="font-mono-code text-[11px] text-[#d5ff60] font-semibold">
                  {highlightService === 'Checking or savings account' ||
                  highlightService === 'Comptes courants / épargne'
                    ? 'CHECKING / DAB'
                    : highlightService.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Verso de la carte */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl border border-[#b5a7ff]/35 bg-[#141320] flex flex-col justify-between py-5 overflow-hidden shadow-[0_24px_60px_rgba(120,86,236,0.22)]">
            <div>
              <div className="h-9 sm:h-11 w-full bg-[#09090e] border-y border-white/10" />
              <div className="px-5 mt-4 flex items-center justify-between gap-3">
                <div className="flex-1 h-8 bg-[#e8e5f4] rounded-sm flex items-center justify-between px-3 text-[#181622]">
                  <span className="font-mono-code text-[11px] italic opacity-75">
                    Anonymisation regex : r&apos;x&#123;2,&#125;&apos;
                  </span>
                  <span className="font-mono-code text-xs font-bold">
                    {masked ? 'CVV XXX' : 'CVV 842'}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#d5ff60] font-mono-code">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Pipeline : clean_text() → TF-IDF → Linear SVM → Gemini</span>
              </div>
              <p className="text-[11px] leading-snug text-[#bcbacb]">
                Les masques bancaires (XXXX) présents dans les réclamations CFPB sont retirés avant la vectorisation afin de concentrer le modèle sur les termes métier.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls below the debit card */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#3c394b] bg-[#191823] text-[#e5e3ee] hover:border-[#b5a7ff] transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5 text-[#d5ff60]" />
          {flipped ? 'Voir le recto' : 'Retourner la carte'}
        </button>
        <button
          type="button"
          onClick={() => setMasked((m) => !m)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#3c394b] bg-[#191823] text-[#e5e3ee] hover:border-[#d5ff60] transition-colors font-mono-code"
        >
          {masked ? 'Masque CFPB : XXXX actif' : 'Afficher PAN fictif'}
        </button>
      </div>
    </div>
  );
};
