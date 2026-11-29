import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Cpu,
  Sparkles,
  FileText,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { PIPELINE_STAGE_DETAILS, PLAN_STEPS, SLIDES_META } from '../../data/presentationData';
import { DebitCardVisual } from '../DebitCardVisual';
import { AtmMachineSimulator } from '../AtmMachineSimulator';
import { SubtleReplayButton } from '../SubtleReplayButton';
import { SlideShell } from '../SlideShell';

interface JumpProps {
  onJump: (index: number) => void;
}

export const CoverSlide: React.FC<JumpProps> = ({ onJump }) => {
  return (
    <div className="relative h-full w-full flex items-center bg-[#090910] overflow-hidden">
      <img
        src={`${import.meta.env.BASE_URL}assets/cover-card.jpg`}
        alt="Carte bancaire en verre et puce traversée de fibres lumineuses violettes"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-y-0 right-0 w-full lg:w-[70%] h-full object-cover object-center opacity-45 lg:opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090910] via-[#090910]/94 to-[#090910]/45"
      />

      <div className="relative z-10 w-full max-w-[1620px] mx-auto px-6 sm:px-10 lg:px-14 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 2xl:gap-12 items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-5 2xl:gap-7">
          <div className="slide-label font-semibold text-[#b5a7ff] tracking-wide">
            Master IASDO · NLP &amp; IA Générative
          </div>

          <h1 className="font-display font-extrabold text-[clamp(2.45rem,4vw,4.75rem)] leading-[1.04] tracking-tight text-white [text-wrap:balance] m-0">
            Classer et analyser les réclamations bancaires avec l&apos;IA<span className="text-[#d5ff60]">.</span>
          </h1>

          <p className="slide-body text-[#dcd8eb] max-w-2xl leading-relaxed m-0">
            Routage automatique sur 5 services par{' '}
            <strong className="text-white">TF-IDF + Linear SVM</strong>, puis synthèse et aide à la réponse avec{' '}
            <strong className="text-[#b5a7ff]">Google Gemini</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onJump(1)}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm bg-[#d5ff60] hover:bg-[#e2ff8f] text-[#141a0d] font-bold slide-label transition-colors whitespace-nowrap shrink-0"
            >
              Démarrer la présentation
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="pt-4 border-t border-white/12 flex flex-wrap gap-x-10 gap-y-2 slide-label text-[#edebf4]">
            <div>
              <span className="slide-tech text-[#a6a0b8] mr-2">Réalisé par</span>
              <span className="font-semibold">Nissrine Bestout &amp; Meryem El Osmani</span>
            </div>
            <div>
              <span className="slide-tech text-[#a6a0b8] mr-2">Encadré par</span>
              <span className="font-semibold">Pr. Doha Haloui</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-start lg:items-end">
          <div className="w-full max-w-[530px] rounded-2xl border border-white/12 bg-[#11101a]/82 backdrop-blur-md p-5 2xl:p-6">
            <div className="flex items-center justify-between mb-3.5 slide-label">
              <span className="font-semibold text-[#b5a7ff]">
                Carte de débit · Exemple CFPB
              </span>
              <span className="text-[#d5ff60] font-semibold">Interactif</span>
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
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          <rect x="0" y="9" width="22" height="8" rx="2" fill="#4f4868" />
          <path d="M22 13 L38 13" stroke="#9d82f5" strokeWidth="1.5" />
          <rect x="38" y="6" width="32" height="14" rx="2" fill="#7856ec" />
          <path d="M70 13 L84 13" stroke="#10B981" strokeWidth="1.5" />
          <rect x="84" y="6" width="34" height="14" rx="2" fill="#10B981" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          <rect x="0" y="3" width="28" height="6" rx="1" fill="#3B82F6" />
          <rect x="32" y="3" width="28" height="6" rx="1" fill="#6D28D9" />
          <rect x="64" y="3" width="28" height="6" rx="1" fill="#10B981" />
          <rect x="14" y="11" width="88" height="5" rx="1" fill="#8B5CF6" />
          <rect x="36" y="19" width="44" height="5" rx="1" fill="#d5ff60" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          <rect x="0" y="7" width="26" height="12" rx="2" fill="#7f1d1d" />
          <line x1="3" y1="13" x2="23" y2="13" stroke="#fda4af" strokeWidth="1.5" />
          <rect x="32" y="7" width="32" height="12" rx="2" fill="#2a3820" />
          <rect x="70" y="7" width="38" height="12" rx="2" fill="#10B981" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          <rect x="4" y="3" width="96" height="4" rx="1" fill="#6D28D9" />
          <rect x="4" y="9" width="52" height="4" rx="1" fill="#2563EB" />
          <rect x="4" y="15" width="38" height="4" rx="1" fill="#10B981" />
          <rect x="4" y="21" width="12" height="4" rx="1" fill="#D97706" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={c * 14}
                y={r * 8 + 1}
                width="11"
                height="6"
                rx="1"
                fill={r === c ? '#10B981' : '#352f47'}
              />
            ))
          )}
          <rect x="52" y="4" width="66" height="5" rx="1" fill="#10B981" />
          <rect x="52" y="12" width="56" height="5" rx="1" fill="#7856ec" />
          <rect x="52" y="20" width="38" height="5" rx="1" fill="#D97706" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 26" className="w-28 h-7 shrink-0" aria-hidden="true">
          <circle cx="14" cy="13" r="8" fill="#7856ec" />
          <path d="M24 13 L50 13" stroke="#b5a7ff" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="60" cy="13" r="8" fill="#b5a7ff" />
          <path d="M70 13 L94 13" stroke="#10B981" strokeWidth="1.5" />
          <rect x="96" y="5" width="22" height="16" rx="4" fill="#10B981" />
        </svg>
      );
  }
};

export const PlanSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [showDetails, setShowDetails] = useState<boolean>(false);

  return (
    <SlideShell
      stepBadge="Plan · 15 min"
      question={SLIDES_META[1].question}
      title={
        <>
          Une démarche scientifique en <span className="text-[#d5ff60]">6 étapes.</span>
        </>
      }
      headerRight={
        <button
          type="button"
          aria-pressed={showDetails}
          onClick={() => setShowDetails((v) => !v)}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm border slide-tech font-medium transition-colors whitespace-nowrap ${
            showDetails
              ? 'border-[#d5ff60] bg-[#1f2618] text-[#d5ff60]'
              : 'border-[#454057] bg-[#181624] text-[#dcd8eb] hover:border-[#b5a7ff]'
          }`}
        >
          <Info className="w-4 h-4" />
          {showDetails ? 'Masquer les détails' : 'Détails (facultatif)'}
        </button>
      }
    >
      <nav
        aria-label="Plan en six étapes"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 gap-4 2xl:gap-5 min-h-[430px] xl:min-h-[490px] 2xl:min-h-[590px]"
      >
        {PLAN_STEPS.map((step, idx) => (
          <button
            key={step.num}
            type="button"
            onClick={() => onJump(step.targetSlideIndex)}
            className="group text-left rounded-2xl border border-[#353147] bg-[#151421]/95 hover:border-[#d5ff60] hover:bg-[#1c1b2c] p-5 2xl:p-7 flex flex-col justify-between gap-4 transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-display font-extrabold text-[clamp(2.5rem,3.6vw,4.5rem)] leading-none text-[#d5ff60] tabular-nums">
                {step.num}
              </span>
              <div className="scale-110 origin-right">
                <PlanMicroVisual idx={idx} />
              </div>
            </div>

            <div className="space-y-2 my-auto">
              <h3 className="slide-statement font-bold text-white group-hover:text-[#d5ff60] transition-colors m-0">
                {step.title}
              </h3>
              {showDetails && (
                <p className="slide-label text-[#cfcbe0] m-0 leading-snug">
                  {step.whatWeDid} · <span className="text-[#b5a7ff]">{step.duration}</span>
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between slide-label gap-2">
              <span className="text-[#b5a7ff] font-semibold font-mono-code tabular-nums">
                {step.keyStat}
              </span>
              <span className="inline-flex items-center gap-1 text-[#e8e5f4] group-hover:text-[#d5ff60] font-medium whitespace-nowrap">
                {step.targetSlideLabel}
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </span>
            </div>
          </button>
        ))}
      </nav>
    </SlideShell>
  );
};

export const ProblemAtmSlide: React.FC<JumpProps> = ({ onJump }) => {
  return (
    <SlideShell
      stepBadge="Étape 01 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[2].question}
      title={
        <>
          Trier automatiquement chaque plainte vers{' '}
          <span className="text-[#b5a7ff]">le bon service bancaire.</span>
        </>
      }
      headerRight={
        <span className="slide-tech text-[#b5a7ff] font-medium">
          5 services bancaires cibles
        </span>
      }
    >
      {/* 25% Incident Context | 75% Dominant Interactive ATM Simulation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        <div className="xl:col-span-3 rounded-2xl border border-[#353145] bg-[#15141f] overflow-hidden flex flex-col justify-between">
          <div className="relative h-52 lg:h-64 2xl:h-72 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}assets/atm-violet.jpg`}
              alt="Carte bancaire insérée dans un distributeur automatique éclairé en violet"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#15141f] via-[#15141f]/50 to-transparent"
            />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="slide-statement font-bold text-white leading-tight">
                Compte débité, <span className="text-[#d5ff60]">aucun billet délivré.</span>
              </div>
            </div>
          </div>

          <div className="p-5 2xl:p-6 space-y-4 flex-1 flex flex-col justify-between">
            <p className="slide-body text-[#e2def0] m-0 leading-snug">
              Des milliers de récits arrivent en texte libre : le tri manuel retarde la prise en charge client.
            </p>
            <div className="pt-3 border-t border-white/10 flex items-center justify-end slide-label">
              <button
                type="button"
                onClick={() => onJump(3)}
                className="font-semibold text-[#d5ff60] hover:underline whitespace-nowrap"
              >
                Voir le pipeline →
              </button>
            </div>
          </div>
        </div>

        <div className="xl:col-span-9 min-h-0">
          <AtmMachineSimulator />
        </div>
      </div>
    </SlideShell>
  );
};

export const ArchitectureSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [activeStage, setActiveStage] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (!autoPlay) return;
    if (activeStage >= PIPELINE_STAGE_DETAILS.length - 1) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => setActiveStage((s) => s + 1), 820);
    return () => window.clearTimeout(id);
  }, [autoPlay, activeStage]);

  const current = PIPELINE_STAGE_DETAILS[activeStage];
  const stageIcons = [FileText, Layers, Cpu, Sparkles];

  return (
    <SlideShell
      stepBadge="Étape 01 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[3].question}
      title={
        <>
          Pourquoi combiner <span className="text-[#d5ff60]">Linear SVM</span> et{' '}
          <span className="text-[#b5a7ff]">Google Gemini ?</span>
        </>
      }
      headerRight={
        <span className="slide-tech text-[#cfcbe0]">
          Cliquer une étape pour inspecter le trajet
        </span>
      }
    >
      <div className="flex flex-col gap-4 2xl:gap-5">
        {/* Dominant 60%: Traveling Complaint Pipeline */}
        <div className="group relative rounded-2xl border border-[#3a364b] bg-[#141320] p-5 2xl:p-7 flex flex-col justify-between gap-4 2xl:gap-5">
          <SubtleReplayButton
            onClick={() => {
              setActiveStage(0);
              setAutoPlay(true);
            }}
            label="Relancer le flux du pipeline"
            className="absolute top-3 right-3 z-10"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 2xl:gap-4">
            {PIPELINE_STAGE_DETAILS.map((st, idx) => {
              const Icon = stageIcons[idx];
              const isCurrent = activeStage === idx;
              const isPassed = idx < activeStage;
              const isGen = idx === 3;
              return (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveStage(idx);
                  }}
                  className={`text-left rounded-xl border p-4 2xl:p-5 flex flex-col justify-between gap-4 2xl:gap-5 transition-all ${
                    isCurrent
                      ? isGen
                        ? 'border-[#b5a7ff] bg-[#241c3d] shadow-[0_0_24px_rgba(181,167,255,0.18)]'
                        : 'border-[#10B981] bg-[#132620] shadow-[0_0_24px_rgba(16,185,129,0.18)]'
                      : isPassed
                      ? 'border-[#4a4361] bg-[#191727]'
                      : 'border-[#2f2b3f] bg-[#171622] opacity-55 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between slide-label font-semibold">
                    <span className={isGen ? 'text-[#b5a7ff]' : 'text-[#d5ff60]'}>
                      {st.step}
                    </span>
                    <Icon
                      className={`w-5 h-5 ${
                        isCurrent ? (isGen ? 'text-[#b5a7ff]' : 'text-[#d5ff60]') : 'text-[#9d95b5]'
                      }`}
                    />
                  </div>
                  <div>
                    <div className="slide-statement font-bold text-white">{st.title}</div>
                    <div className="slide-label text-[#cfcbe0] mt-1">{st.role}</div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#29253a] overflow-hidden">
                    <motion.div
                      className={isGen ? 'h-full bg-[#b5a7ff]' : 'h-full bg-[#10B981]'}
                      initial={false}
                      animate={{ width: isCurrent || isPassed ? '100%' : '0%' }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <motion.div
            key={current.id}
            initial={{ opacity: 0.55, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24 }}
            className="rounded-xl border border-white/12 bg-[#0d0c14] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="slide-label font-semibold text-[#d5ff60]">
                Étape active ({current.id + 1}/4) · {current.detail}
              </div>
              <div className="font-mono-code slide-body text-white truncate">
                {current.exampleOut}
              </div>
            </div>
            <span className="inline-flex items-center gap-2 slide-label font-semibold text-[#b5a7ff] shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              Validation humaine finale
            </span>
          </motion.div>
        </div>

        {/* Supporting 40%: Intuitive Distinction ML vs GenAI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 2xl:gap-6">
          <div
            className={`rounded-2xl border p-5 2xl:p-6 flex items-center justify-between gap-5 transition-colors ${
              activeStage <= 2
                ? 'border-[#10B981]/80 bg-[#12201c]'
                : 'border-[#332f44] bg-[#151420] opacity-80'
            }`}
          >
            <div className="space-y-2 min-w-0">
              <div className="slide-label font-semibold text-[#6ee7b7]">
                IA Prédictive · Machine Learning
              </div>
              <h3 className="slide-statement font-bold text-white m-0">
                Linear SVM — Décider le service
              </h3>
              <p className="slide-body text-[#dcd8eb] m-0 leading-snug">
                Trace une frontière mathématique rapide entre les 5 catégories bancaires.
              </p>
            </div>
            <svg viewBox="0 0 130 70" className="w-36 h-20 shrink-0 hidden sm:block" aria-hidden="true">
              <rect width="130" height="70" rx="8" fill="#0d0d14" stroke="#2f4a3f" />
              <line x1="18" y1="60" x2="112" y2="10" stroke="#10B981" strokeWidth="3" />
              <circle cx="32" cy="22" r="5" fill="#10B981" />
              <circle cx="50" cy="17" r="5" fill="#10B981" />
              <circle cx="28" cy="38" r="5" fill="#10B981" />
              <circle cx="92" cy="46" r="5" fill="#8B5CF6" />
              <circle cx="106" cy="30" r="5" fill="#8B5CF6" />
              <circle cx="76" cy="52" r="5" fill="#8B5CF6" />
            </svg>
          </div>

          <div
            className={`rounded-2xl border p-5 2xl:p-6 flex items-center justify-between gap-5 transition-colors ${
              activeStage === 3
                ? 'border-[#b5a7ff]/80 bg-[#1e1833]'
                : 'border-[#332f44] bg-[#151420] opacity-80'
            }`}
          >
            <div className="space-y-2 min-w-0">
              <div className="slide-label font-semibold text-[#b5a7ff]">
                IA Générative · LLM
              </div>
              <h3 className="slide-statement font-bold text-white m-0">
                Google Gemini — Synthétiser et rédiger
              </h3>
              <p className="slide-body text-[#dcd8eb] m-0 leading-snug">
                Produit le résumé, la cause, l&apos;urgence et le brouillon de réponse client.
              </p>
            </div>
            <svg viewBox="0 0 130 70" className="w-36 h-20 shrink-0 hidden sm:block" aria-hidden="true">
              <rect width="130" height="70" rx="8" fill="#0d0c16" stroke="#3d345c" />
              <rect x="12" y="13" width="66" height="7" rx="2" fill="#b5a7ff" />
              <rect x="12" y="26" width="102" height="7" rx="2" fill="#7856ec" />
              <rect x="12" y="39" width="52" height="7" rx="2" fill="#f59e0b" />
              <rect x="12" y="52" width="90" height="7" rx="2" fill="#10B981" />
            </svg>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
