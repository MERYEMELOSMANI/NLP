import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Landmark,
  Layers,
  Cpu,
  Sparkles,
  TrendingUp,
  GitMerge,
  ShieldAlert,
} from 'lucide-react';
import { ARCHITECTURE_NODES, PLAN_STEPS } from '../../data/presentationData';
import { DebitCardVisual } from '../DebitCardVisual';
import { AtmMachineSimulator } from '../AtmMachineSimulator';
import { WhatWeDidBanner } from '../WhatWeDidBanner';

interface JumpProps {
  onJump: (index: number) => void;
}

export const CoverSlide: React.FC<JumpProps> = ({ onJump }) => {
  return (
    <div className="relative min-h-full w-full flex items-center bg-[#090910] overflow-hidden">
      <img
        src={`${import.meta.env.BASE_URL}assets/cover-card.jpg`}
        alt="Carte bancaire en verre et puce traversée de fibres lumineuses violettes"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-y-0 right-0 w-full lg:w-[70%] h-full object-cover object-center opacity-50 lg:opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090910] via-[#090910]/94 to-[#090910]/40"
      />

      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="font-mono-code text-xs uppercase tracking-[0.14em] text-[#b5a7ff] mb-3">
            Master IASDO · NLP &amp; IA Générative
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl xl:text-[3.3rem] leading-[1.04] tracking-tight text-white [text-wrap:balance]">
            Classer et résoudre les réclamations bancaires avec l&apos;IA<span className="text-[#d5ff60]">.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#cfcbe0] mt-3 max-w-xl">
            Un modèle rapide (<strong className="text-white">Linear SVM</strong>) envoie chaque plainte au bon service, puis{' '}
            <strong className="text-[#b5a7ff]">Google Gemini</strong> prépare la réponse.
          </p>

          <div className="mt-6 pt-4 pb-4 border-y border-white/12 grid grid-cols-3 gap-6 w-full max-w-lg">
            <div>
              <span className="block font-display font-extrabold text-2xl sm:text-3xl text-[#d5ff60] tabular-nums">
                89,73 %
              </span>
              <span className="font-mono-code text-[11px] text-[#bcbacb]">
                Réussite · F1 0,8515
              </span>
            </div>
            <div>
              <span className="block font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                3,08 Go
              </span>
              <span className="font-mono-code text-[11px] text-[#bcbacb]">
                19 969 textes CFPB
              </span>
            </div>
            <div>
              <span className="block font-display font-extrabold text-2xl sm:text-3xl text-[#b5a7ff]">
                En ligne
              </span>
              <span className="font-mono-code text-[11px] text-[#bcbacb]">
                Railway + Gemini
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onJump(1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#d5ff60] hover:bg-[#e2ff8f] text-[#141a0d] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              Voir le plan (6 étapes)
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onJump(2)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#4a4361] bg-[#171624]/80 hover:border-[#b5a7ff] text-[#ece9f6] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <CreditCard className="w-4 h-4 text-[#b5a7ff]" />
              Tester le guichet DAB
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-2 text-sm text-[#edebf4]">
            <div>
              <span className="font-mono-code text-[10px] tracking-widest uppercase text-[#9c96ad] mr-2">
                Réalisé par
              </span>
              <span className="font-medium">Nissrine Bestout &amp; Meryem El Osmani</span>
            </div>
            <div>
              <span className="font-mono-code text-[10px] tracking-widest uppercase text-[#9c96ad] mr-2">
                Encadré par
              </span>
              <span className="font-medium">Pr. Doha Haloui</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-start lg:items-end">
          <div className="w-full max-w-[430px] rounded-xl border border-white/12 bg-[#11101a]/82 backdrop-blur-md p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3 font-mono-code text-[11px]">
              <span className="uppercase tracking-wider text-[#b5a7ff]">
                Carte bancaire · Exemple CFPB
              </span>
              <span className="text-[#d5ff60]">Interactif</span>
            </div>
            <DebitCardVisual />
          </div>
        </div>
      </div>
    </div>
  );
};

const PlanMicroVisual: React.FC<{ idx: number }> = ({ idx }) => {
  switch (idx) {
    case 0:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          <rect x="0" y="9" width="22" height="8" rx="2" fill="#4f4868" />
          <path d="M22 13 L38 13" stroke="#9d82f5" strokeWidth="1.5" />
          <rect x="38" y="6" width="32" height="14" rx="2" fill="#7856ec" />
          <path d="M70 13 L84 13" stroke="#d5ff60" strokeWidth="1.5" />
          <rect x="84" y="6" width="34" height="14" rx="2" fill="#d5ff60" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          <rect x="0" y="3" width="116" height="5" rx="1" fill="#4f4868" />
          <rect x="14" y="11" width="88" height="5" rx="1" fill="#9d82f5" />
          <rect x="36" y="19" width="44" height="5" rx="1" fill="#d5ff60" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          <rect x="0" y="7" width="26" height="12" rx="2" fill="#6b2b3d" />
          <line x1="3" y1="13" x2="23" y2="13" stroke="#fda4af" strokeWidth="1.5" />
          <rect x="32" y="7" width="32" height="12" rx="2" fill="#2a3820" />
          <rect x="70" y="7" width="38" height="12" rx="2" fill="#d5ff60" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          <rect x="4" y="16" width="14" height="8" rx="1" fill="#5e527a" />
          <rect x="26" y="14" width="14" height="10" rx="1" fill="#706194" />
          <rect x="48" y="12" width="14" height="12" rx="1" fill="#8472ae" />
          <rect x="70" y="10" width="14" height="14" rx="1" fill="#9d82f5" />
          <rect x="92" y="2" width="18" height="22" rx="1" fill="#d5ff60" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={c * 14}
                y={r * 8 + 1}
                width="11"
                height="6"
                rx="1"
                fill={r === c ? '#d5ff60' : '#352f47'}
              />
            ))
          )}
          <rect x="52" y="4" width="66" height="5" rx="1" fill="#d5ff60" />
          <rect x="52" y="12" width="56" height="5" rx="1" fill="#9d82f5" />
          <rect x="52" y="20" width="38" height="5" rx="1" fill="#6b5e8a" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-6" aria-hidden="true">
          <circle cx="14" cy="13" r="8" fill="#7856ec" />
          <path d="M24 13 L50 13" stroke="#b5a7ff" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="60" cy="13" r="8" fill="#b5a7ff" />
          <path d="M70 13 L94 13" stroke="#d5ff60" strokeWidth="1.5" />
          <rect x="96" y="5" width="22" height="16" rx="4" fill="#d5ff60" />
        </svg>
      );
  }
};

export const PlanSlide: React.FC<JumpProps> = ({ onJump }) => {
  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-6 flex flex-col justify-center gap-6 min-h-full bg-[radial-gradient(ellipse_at_12%_100%,#261e39_0%,transparent_55%)]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="block font-mono-code text-xs uppercase tracking-[0.12em] text-[#b5a7ff] mb-1">
            Plan de la présentation
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
            Notre projet en <span className="text-[#d5ff60]">6 étapes simples.</span>
          </h2>
        </div>
        <span className="font-mono-code text-xs text-[#bcbacb]">
          Cliquez sur une étape pour ouvrir la page ↗
        </span>
      </div>

      <nav
        aria-label="Plan en six étapes"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {PLAN_STEPS.map((step, idx) => (
          <button
            key={step.num}
            type="button"
            onClick={() => onJump(step.targetSlideIndex)}
            className="group text-left rounded-lg border border-[#353147] bg-[#151421]/95 hover:border-[#d5ff60] hover:bg-[#1c1b2c] p-5 flex flex-col justify-between gap-4 transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-display font-extrabold text-2xl text-[#d5ff60] tabular-nums">
                {step.num}
              </span>
              <PlanMicroVisual idx={idx} />
            </div>

            <div>
              <h3 className="font-display font-bold text-lg text-white group-hover:text-[#d5ff60] transition-colors">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#c4bfd2] mt-1 leading-snug m-0">
                {step.whatWeDid}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono-code">
              <span className="text-[#b5a7ff] font-semibold tabular-nums">
                {step.keyStat}
              </span>
              <span className="inline-flex items-center gap-1 text-[#d8d4e8] group-hover:text-[#d5ff60]">
                {step.targetSlideLabel}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </nav>
    </div>
  );
};

export const ProblemAtmSlide: React.FC<JumpProps> = ({ onJump }) => {
  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 01 / 06
          </button>
          <span>Le problème à résoudre</span>
        </div>
        <span className="font-mono-code text-xs text-[#d5ff60] inline-flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5" />
          Exemple réel : Guichet DAB
        </span>
      </div>

      <WhatWeDidBanner
        stepLabel="Le besoin"
        summary="Trier vite les messages clients vers les 5 bons services de la banque."
        theme="dark"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 rounded-lg border border-[#353145] bg-[#15141f] overflow-hidden flex flex-col justify-between">
          <div className="keep-dark relative h-48 sm:h-52 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}assets/atm-violet.jpg`}
              alt="Carte bancaire insérée dans un distributeur automatique éclairé en violet"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#15141f] via-[#15141f]/45 to-transparent"
            />
            <div className="absolute bottom-3 left-5 right-5">
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white leading-tight [text-wrap:balance]">
                Des milliers de messages <span className="text-[#b5a7ff]">à trier vite.</span>
              </h2>
            </div>
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-3 gap-2.5">
            <div className="rounded border border-white/10 bg-[#1b1928] p-3">
              <TrendingUp className="w-4 h-4 text-[#d5ff60] mb-1.5" />
              <div className="font-display font-extrabold text-xl text-white tabular-nums">
                ×2
              </div>
              <div className="text-[11px] text-[#bcbacb] leading-tight mt-0.5">
                2× plus en 2023
              </div>
            </div>

            <div className="rounded border border-white/10 bg-[#1b1928] p-3">
              <GitMerge className="w-4 h-4 text-[#b5a7ff] mb-1.5" />
              <div className="font-display font-extrabold text-xl text-white">
                Erreurs
              </div>
              <div className="text-[11px] text-[#bcbacb] leading-tight mt-0.5">
                Mauvais service
              </div>
            </div>

            <div className="rounded border border-white/10 bg-[#1b1928] p-3">
              <ShieldAlert className="w-4 h-4 text-amber-300 mb-1.5" />
              <div className="font-display font-extrabold text-xl text-white">
                Loi FDCPA
              </div>
              <div className="text-[11px] text-[#bcbacb] leading-tight mt-0.5">
                Délais stricts
              </div>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="font-mono-code text-[#a9a2bc]">
              5 services bancaires
            </span>
            <button
              type="button"
              onClick={() => onJump(3)}
              className="font-display font-bold text-sm text-[#d5ff60] hover:underline whitespace-nowrap"
            >
              Voir l&apos;idée des 2 IA →
            </button>
          </div>
        </div>

        <div className="xl:col-span-7 flex flex-col justify-center">
          <AtmMachineSimulator />
        </div>
      </div>
    </div>
  );
};

export const ArchitectureSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [activeNode, setActiveNode] = useState<number>(1);
  const current = ARCHITECTURE_NODES[activeNode];
  const icons = [Layers, Cpu, Sparkles];

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 01 / 06
          </button>
          <span>Notre solution : deux IA complémentaires</span>
        </div>
        <span className="font-mono-code text-xs text-[#d5ff60]">
          SVM (&lt; 5 ms, 0 €) + Gemini
        </span>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
        Pourquoi ne pas tout <span className="text-[#b5a7ff]">demander à Gemini ?</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Architecture"
        summary="Linear SVM choisit le service très vite et gratuitement, puis Gemini rédige la réponse."
        theme="dark"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 rounded-lg border border-[#3a364b] bg-[#151420] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ARCHITECTURE_NODES.map((node, idx) => {
              const Icon = icons[idx];
              const pressed = activeNode === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setActiveNode(idx)}
                  className={`text-left rounded-md border p-3.5 flex flex-col justify-between transition-all ${
                    pressed
                      ? 'border-[#d5ff60] bg-[#1f261b]'
                      : 'border-[#332f44] bg-[#1a1826] hover:border-[#b5a7ff]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-code">
                    <span className="text-[#b5a7ff]">{node.step}</span>
                    <Icon
                      className={`w-4 h-4 ${pressed ? 'text-[#d5ff60]' : 'text-[#b5a7ff]'}`}
                    />
                  </div>
                  <div className="my-2.5">
                    <div className="font-display font-bold text-xl text-white">
                      {node.title}
                    </div>
                    <div className="text-xs text-[#bcbacb] mt-0.5">{node.short}</div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono-code text-[11px]">
                    <span className="text-[#d5ff60] tabular-nums">{node.latencyLabel}</span>
                    <span className="text-[#9e96b8]">{node.costLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded border border-white/10 bg-[#100f18] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono-code text-[11px] uppercase text-[#d5ff60]">
                {current.title} · {current.whatWeDid}
              </span>
              <div className="font-mono-code text-xs sm:text-sm text-white">
                → {current.exampleOutput}
              </div>
            </div>
            <span className="font-mono-code text-[11px] text-[#b5a7ff] whitespace-nowrap shrink-0">
              Exemple : &quot;ATM debited...&quot;
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-[#3a364b] bg-[#151420] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="block font-mono-code text-[11px] uppercase tracking-wider text-[#b5a7ff]">
              Temps &amp; Coût
            </span>
            <h3 className="font-display font-bold text-lg text-white mt-0.5">
              SVM vs LLM seul
            </h3>
          </div>

          <svg viewBox="0 0 320 155" className="w-full h-auto my-2" role="img" aria-label="Comparatif vitesse SVM moins de 5 ms vs LLM 1200 ms">
            <text x="0" y="20" className="fill-white text-[12px] font-semibold">
              Linear SVM (Trier)
            </text>
            <text x="318" y="20" textAnchor="end" className="fill-[#d5ff60] text-[12px] font-mono font-bold">
              &lt; 5 ms · 0 €
            </text>
            <rect x="0" y="28" width="318" height="14" rx="3" fill="#232033" />
            <rect x="0" y="28" width="12" height="14" rx="3" fill="#d5ff60" />

            <text x="0" y="74" className="fill-[#d4d0e2] text-[12px] font-semibold">
              Gemini seul (Trier)
            </text>
            <text x="318" y="74" textAnchor="end" className="fill-[#b5a7ff] text-[12px] font-mono">
              ~1 200 ms · Payant
            </text>
            <rect x="0" y="82" width="318" height="14" rx="3" fill="#232033" />
            <rect x="0" y="82" width="305" height="14" rx="3" fill="#7856ec" />

            <line x1="0" y1="115" x2="318" y2="115" stroke="#2e2a40" strokeDasharray="3 3" />
            <text x="0" y="138" className="fill-[#d5ff60] text-[13px] font-bold">
              240× plus rapide pour trier
            </text>
          </svg>

          <div className="font-mono-code text-[11px] text-[#bcbacb]">
            Gemini écrit ensuite le résumé et l&apos;e-mail.
          </div>
        </div>
      </div>
    </div>
  );
};
