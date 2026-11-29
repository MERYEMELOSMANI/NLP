import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Code2,
  X,
  AlertTriangle,
  Database,
  ArrowRight,
  Lock,
  Scale,
  Sparkles,
  History,
  Filter,
  Layers,
} from 'lucide-react';
import {
  CATEGORY_COLORS,
  CORPUS_PRODUCTS,
  classifyBankingComplaint,
  cleanComplaintText,
  computeBalancedWeights,
  computeStratifiedSampleCount,
  extractUnigramsAndBigrams,
  formatFrNumber,
  formatFrPercent,
  getCleaningHighlightSegments,
  getCleaningTrace,
} from '../../utils/nlpEngine';
import {
  CLEANING_PRESETS,
  EDA_YEARS,
  ILLUSTRATIVE_TFIDF_WEIGHTS,
  SLIDES_META,
} from '../../data/presentationData';
import { LiveCodeRunner } from '../LiveCodeRunner';
import { SubtleReplayButton } from '../SubtleReplayButton';
import { SlideShell } from '../SlideShell';

interface JumpProps {
  onJump: (index: number) => void;
}

// 50 proportional cells preserving exact class ratios (~22, 11, 9, 5, 3)
const SWARM_CLASS_INDICES: readonly number[] = [
  ...Array(22).fill(0),
  ...Array(11).fill(1),
  ...Array(9).fill(2),
  ...Array(5).fill(3),
  ...Array(3).fill(4),
];

export const CorpusSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [mode, setMode] = useState<'sample' | 'full'>('sample');
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [activeChunk, setActiveChunk] = useState<number>(0);

  useEffect(() => {
    if (stage !== 0) return;
    const id = window.setInterval(() => {
      setActiveChunk((c) => (c + 1) % 4);
    }, 1100);
    return () => window.clearInterval(id);
  }, [stage]);

  const total = useMemo(
    () => CORPUS_PRODUCTS.reduce((acc, p) => acc + p[mode], 0),
    [mode]
  );

  const donutSegments = useMemo(() => {
    const r = 64;
    const circ = 2 * Math.PI * r;
    let cumulative = 0;
    return CORPUS_PRODUCTS.map((p, i) => {
      const value = p[mode];
      const fraction = value / total;
      const dash = fraction * circ;
      const offset = -cumulative * circ;
      cumulative += fraction;
      return {
        ...p,
        index: i,
        value,
        fraction,
        dash,
        offset,
        circ,
        color: CATEGORY_COLORS[p.enLabel],
      };
    });
  }, [mode, total]);

  const activeSegment = donutSegments[hoveredIdx];
  const computedNi = computeStratifiedSampleCount(20000, activeSegment.full, 486416);

  return (
    <SlideShell
      theme="light"
      stepBadge="Étape 02 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[4].question}
      title={
        <>
          De <span className="text-[#6144c2]">3,08 Go bruts</span> à 19 969 récits stratifiés.
        </>
      }
      headerRight={
        stage === 2 ? (
          <div
            role="group"
            aria-label="Données affichées"
            className="inline-flex border border-[#c9c6d3] rounded-sm p-0.5 bg-white"
          >
            <button
              type="button"
              aria-pressed={mode === 'sample'}
              onClick={() => setMode('sample')}
              className={`px-3 py-1 slide-tech rounded-sm whitespace-nowrap shrink-0 ${
                mode === 'sample'
                  ? 'bg-[#181622] text-white font-semibold'
                  : 'text-[#575366] hover:text-[#181622]'
              }`}
            >
              Échantillon (20 000)
            </button>
            <button
              type="button"
              aria-pressed={mode === 'full'}
              onClick={() => setMode('full')}
              className={`px-3 py-1 slide-tech rounded-sm whitespace-nowrap shrink-0 ${
                mode === 'full'
                  ? 'bg-[#181622] text-white font-semibold'
                  : 'text-[#575366] hover:text-[#181622]'
              }`}
            >
              Population (486 416)
            </button>
          </div>
        ) : (
          <span className="slide-tech font-medium text-[#575366]">
            Source : CFPB Consumer Complaints (3,08 Go)
          </span>
        )
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Left Primary: expands to 8 cols during Chunking/Filtering, 7 cols during Stratification Donut */}
        <div
          className={`${
            stage === 2 ? 'lg:col-span-7' : 'lg:col-span-8'
          } rounded-2xl border border-[#d3cfdf] bg-white p-5 2xl:p-6 flex flex-col justify-between gap-4 shadow-xs min-h-[410px] xl:min-h-[450px] 2xl:min-h-[540px]`}
        >
          {/* 3-Stage Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 0 as const, label: '1. Lecture par blocs', icon: Database },
              { id: 1 as const, label: '2. Filtrage', icon: Filter },
              { id: 2 as const, label: '3. Échantillonnage', icon: Layers },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = stage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStage(tab.id);
                    if (tab.id === 2) setMode('sample');
                  }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border slide-label font-semibold transition-all ${
                    active
                      ? 'border-[#6144c2] bg-[#181622] text-[#d5ff60] shadow-xs'
                      : 'border-[#dedbe8] bg-[#f8f7fc] text-[#4a4559] hover:border-[#6144c2]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dominant Visual Area for Active Stage */}
          {stage === 0 && (
            <motion.div
              key="stage-chunking"
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 rounded-xl border border-[#dbeafe] bg-[#f8fbff] p-5 2xl:p-7 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="slide-statement font-bold text-[#1e3a8a]">
                    Chunking : lire 3,08 Go par blocs de 250 000 lignes
                  </div>
                  <p className="slide-body text-[#1e293b] m-0">
                    Un chargement bloc par bloc évite de saturer la mémoire RAM.
                  </p>
                </div>
                <div className="rounded-lg border border-[#bfdbfe] bg-white px-4 py-2 font-mono-code slide-label font-bold text-[#1e40af]">
                  complaints.csv · 3,08 Go
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 my-auto">
                {[0, 1, 2, 3].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setActiveChunk(b)}
                    className={`py-7 2xl:py-9 px-3 rounded-xl border-2 text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      activeChunk === b
                        ? 'bg-[#2563EB] text-white border-[#1e40af] shadow-lg scale-[1.03]'
                        : 'bg-white text-[#334155] border-[#cbd5e1] hover:border-[#2563EB]'
                    }`}
                  >
                    <span className="font-display font-bold slide-statement">Bloc {b + 1}</span>
                    <span className="font-mono-code slide-label opacity-90">250 000 lignes</span>
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#e0ecff] px-5 py-3.5 flex items-center justify-between slide-body text-[#1e3a8a] font-semibold">
                <span>Flux extrait sans saturation RAM</span>
                <span className="font-mono-code font-bold tabular-nums">486 416 récits valides</span>
              </div>
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div
              key="stage-filter"
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 rounded-xl border border-[#d3cfdf] bg-[#f8f7fc] p-5 2xl:p-7 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="slide-statement font-bold text-[#181622]">
                  Entonnoir de réduction du corpus
                </div>
                <p className="slide-body text-[#4a4559] m-0">
                  Conservation des plaintes avec récit rédigé, ciblées sur 5 services bancaires et ≥ 5 mots.
                </p>
              </div>

              <div className="space-y-3.5 my-auto">
                {[
                  { lbl: '1. Fichier CFPB complet', val: '3,08 Go', width: '100%', cls: 'bg-[#d8d3e8] text-[#181622]' },
                  { lbl: '2. Récit non vide + 5 services', val: '486 416', width: '76%', cls: 'bg-[#2563EB] text-white' },
                  { lbl: '3. Échantillon stratifié', val: '20 000', width: '50%', cls: 'bg-[#6D28D9] text-white' },
                  { lbl: '4. Filtre final (≥ 5 mots)', val: '19 969', width: '44%', cls: 'bg-[#10B981] text-white' },
                ].map((row) => (
                  <div key={row.lbl} className="space-y-1.5">
                    <div className="flex justify-between slide-body font-semibold text-[#181622]">
                      <span>{row.lbl}</span>
                      <span className="font-mono-code font-bold tabular-nums">{row.val}</span>
                    </div>
                    <div className="h-8 w-full rounded-md bg-[#ece9f5] overflow-hidden">
                      <div
                        className={`h-full rounded-md transition-all ${row.cls}`}
                        style={{ width: row.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#ecfdf5] border border-[#10B981]/40 px-4 py-3 slide-label text-[#065f46] font-semibold">
                31 textes trop courts (&lt; 5 mots) retirés après nettoyage.
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="stage-stratified"
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 rounded-xl border border-[#353147] bg-[#161422] p-5 2xl:p-6 text-white flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="slide-statement font-bold text-[#d5ff60]">
                  Échantillonnage stratifié proportionnel (20 000)
                </div>
                <p className="slide-body text-[#dcd8eb] m-0">
                  Réduire le dataset à <strong>20 000 lignes</strong> en conservant exactement la part de chaque service.
                </p>
              </div>

              <div className="grid grid-cols-10 gap-2 my-auto">
                {SWARM_CLASS_INDICES.map((clsIdx, i) => {
                  const isSelectedCls = clsIdx === hoveredIdx;
                  return (
                    <span
                      key={i}
                      className={`h-5 rounded-sm block transition-transform ${
                        isSelectedCls ? 'scale-110 ring-2 ring-white' : 'opacity-80'
                      }`}
                      style={{ backgroundColor: CATEGORY_COLORS[CORPUS_PRODUCTS[clsIdx].enLabel] }}
                    />
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#b5a7ff]/40 bg-[#211d33] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-code slide-label text-white">
                  <span className="text-[#d5ff60] font-bold">nᵢ = round(n × Nᵢ / N)</span>
                  <span className="text-[#cfcbe0] ml-2">· Survolez une classe →</span>
                </div>
                <div className="font-mono-code slide-label font-bold text-[#d5ff60] tabular-nums">
                  {activeSegment.shortLabel} : {formatFrNumber(computedNi)} / 20 000
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Supporting Panel: Progressive disclosure based on stage */}
        {stage === 0 ? (
          <div className="lg:col-span-4 rounded-2xl border border-[#d3cfdf] bg-[#161422] text-white p-5 2xl:p-7 flex flex-col justify-between gap-4 shadow-xs">
            <div className="space-y-2">
              <span className="slide-tech font-bold text-[#d5ff60] uppercase tracking-wider">
                Étape 1 · Mémoire maîtrisée
              </span>
              <h3 className="slide-statement font-bold text-white m-0">
                Pourquoi lire par blocs ?
              </h3>
              <p className="slide-body text-[#dcd8eb] m-0 leading-snug">
                Charger 3,08 Go d&apos;un seul coup sature la RAM. Le flux séquentiel filtre immédiatement chaque tranche de 250 000 lignes.
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#0e0d16] p-4 space-y-2 font-mono-code">
              <div className="slide-tech text-[#b5a7ff]">Paramètre Python réel :</div>
              <div className="slide-label font-bold text-[#d5ff60]">
                pd.read_csv(..., chunksize=250_000)
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage(1)}
              className="w-full py-3 rounded-lg bg-[#d5ff60] hover:bg-[#e5ff99] text-[#141a0d] font-bold slide-label transition-colors flex items-center justify-center gap-2"
            >
              Étape suivante : Filtrage
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : stage === 1 ? (
          <div className="lg:col-span-4 rounded-2xl border border-[#d3cfdf] bg-[#161422] text-white p-5 2xl:p-7 flex flex-col justify-between gap-4 shadow-xs">
            <div className="space-y-2">
              <span className="slide-tech font-bold text-[#6ee7b7] uppercase tracking-wider">
                Étape 2 · Qualité des textes
              </span>
              <h3 className="slide-statement font-bold text-white m-0">
                3 critères de sélection stricts
              </h3>
            </div>

            <div className="space-y-3 my-auto">
              {[
                ['1. Récit présent', 'Exclusion des dossiers sans texte libre client.'],
                ['2. 5 services cibles', 'Regroupement vers 5 classes bancaires homogènes.'],
                ['3. Minimum 5 mots', 'Élimination des 31 messages vides après nettoyage.'],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl border border-white/12 bg-[#0e0d16] p-3.5 space-y-1">
                  <div className="slide-label font-bold text-[#d5ff60]">{t}</div>
                  <div className="slide-tech text-[#dcd8eb]">{d}</div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setStage(2);
                setMode('sample');
              }}
              className="w-full py-3 rounded-lg bg-[#d5ff60] hover:bg-[#e5ff99] text-[#141a0d] font-bold slide-label transition-colors flex items-center justify-center gap-2"
            >
              Voir l&apos;échantillon stratifié
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="lg:col-span-5 rounded-2xl border border-[#d3cfdf] bg-white p-5 2xl:p-6 flex flex-col justify-between gap-3 shadow-xs">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="slide-statement font-bold text-[#181622] m-0">
                5 classes ({mode === 'sample' ? '20 000' : '486 416'})
              </h3>
              <span className="slide-tech text-[#575366]">Cliquer ou survoler</span>
            </div>

            <div className="flex justify-center">
              <div className="relative w-44 h-44 xl:w-48 xl:h-48 2xl:w-52 2xl:h-52">
                <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                  {donutSegments.map((seg) => {
                    const active = seg.index === hoveredIdx;
                    return (
                      <circle
                        key={seg.enLabel}
                        cx="90"
                        cy="90"
                        r="64"
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth={active ? 26 : 20}
                        strokeDasharray={`${seg.dash} ${seg.circ}`}
                        strokeDashoffset={seg.offset}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredIdx(seg.index)}
                        onClick={() => setHoveredIdx(seg.index)}
                      />
                    );
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="slide-tech font-semibold text-[#575366]">
                    {activeSegment.shortLabel}
                  </span>
                  <span className="font-display font-extrabold text-2xl 2xl:text-3xl text-[#181622] tabular-nums">
                    {formatFrPercent(activeSegment.sharePct, 1)}
                  </span>
                  <span className="font-mono-code slide-tech font-bold text-[#6144c2] tabular-nums">
                    {formatFrNumber(activeSegment.value)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {donutSegments.map((seg) => {
                const active = seg.index === hoveredIdx;
                return (
                  <button
                    key={seg.enLabel}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(seg.index)}
                    onClick={() => setHoveredIdx(seg.index)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                      active
                        ? 'border-[#6144c2] bg-[#f5f2ff]'
                        : 'border-transparent hover:bg-[#f7f6fa]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 slide-label">
                      <span className="flex items-center gap-2 font-semibold text-[#181622] truncate">
                        <span
                          className="w-3 h-3 rounded-xs shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="truncate">{seg.shortLabel}</span>
                      </span>
                      <strong className="font-mono-code slide-tech text-[#181622] tabular-nums whitespace-nowrap">
                        {formatFrPercent(seg.sharePct, 1)} · {formatFrNumber(seg.value)}
                      </strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SlideShell>
  );
};

const CLEANING_EXPLANATIONS = [
  {
    title: '0. Texte brut reçu',
    why: 'Contient majuscules, masques d’anonymisation XXXX, chiffres et ponctuation.',
  },
  {
    title: '1. Passage en minuscules',
    why: 'Unifie « ATM » et « atm » afin que le modèle compte un seul et même mot.',
  },
  {
    title: '2. Suppression des masques XXXX',
    why: 'Les séquences XXXX (données masquées CFPB) n’apportent aucun sens métier.',
  },
  {
    title: '3. Conservation des lettres seules',
    why: 'Retire ponctuation, symboles et chiffres pour ne garder que les mots.',
  },
  {
    title: '4. Texte propre & filtre ≥ 5 mots',
    why: 'Normalise les espaces et rejette les récits trop courts (< 5 mots).',
  },
] as const;

export const CleaningSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [rawText, setRawText] = useState<string>(CLEANING_PRESETS[0].text);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [showCodeModal, setShowCodeModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  useEffect(() => {
    if (!autoPlay) return;
    if (activeStep >= 4) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => setActiveStep((s) => s + 1), 720);
    return () => window.clearTimeout(id);
  }, [autoPlay, activeStep]);

  const trace = useMemo(() => getCleaningTrace(rawText), [rawText]);
  const highlightSegments = useMemo(
    () => getCleaningHighlightSegments(rawText, activeStep),
    [rawText, activeStep]
  );
  const cleanedResult = useMemo(() => cleanComplaintText(rawText), [rawText]);
  const rawWordCount = useMemo(
    () => (rawText.trim() ? rawText.trim().split(/\s+/).length : 0),
    [rawText]
  );

  useEffect(() => {
    if (!showCodeModal && !showHistoryModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCodeModal(false);
        setShowHistoryModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCodeModal, showHistoryModal]);

  const wordGaugePct = Math.min(100, (cleanedResult.wordCount / 15) * 100);
  const thresholdPct = (5 / 15) * 100;
  const activeExp = CLEANING_EXPLANATIONS[activeStep] ?? CLEANING_EXPLANATIONS[0];
  const shortTabNames = ['0. Brut', '1. Minuscules', '2. Sans XXXX', '3. Lettres', '4. Propre'];

  return (
    <SlideShell
      stepBadge="Étape 03 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[5].question}
      title={
        <>
          Nettoyer le récit client <span className="text-[#b5a7ff]">sans perdre le sens.</span>
        </>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#454057] bg-[#171624] hover:border-[#b5a7ff] slide-tech font-medium text-[#e6d7ff] transition-colors whitespace-nowrap"
          >
            <History className="w-4 h-4 text-[#b5a7ff]" />
            Historique
          </button>
          <button
            type="button"
            onClick={() => setShowCodeModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#454057] bg-[#171624] hover:border-[#b5a7ff] slide-tech font-medium text-[#e6d7ff] transition-colors whitespace-nowrap"
          >
            <Code2 className="w-4 h-4 text-[#d5ff60]" />
            Code Python (Jury)
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Dominant Focal Stage (8 cols): Large Animated Complaint Text */}
        <div className="group relative lg:col-span-8 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {shortTabNames.map((lbl, idx) => {
                const active = idx === activeStep;
                return (
                  <button
                    key={lbl}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveStep(idx);
                    }}
                    className={`px-3.5 py-1.5 rounded-md border slide-label font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'border-[#10B981] bg-[#132620] text-[#6ee7b7]'
                        : 'border-[#332e47] bg-[#100f18] text-[#cfcbe0] hover:border-[#b5a7ff]'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
            <SubtleReplayButton
              onClick={() => {
                setActiveStep(0);
                setAutoPlay(true);
              }}
              label="Relancer l'animation de nettoyage"
            />
          </div>

          {/* Enlarged Live Animated Text Box */}
          <div className="min-h-[225px] xl:min-h-[255px] 2xl:min-h-[305px] rounded-xl border border-[#4c4566] bg-[#0c0b13] p-6 2xl:p-7 flex flex-col justify-between gap-4">
            <div className="font-mono-code text-[clamp(1.45rem,2.35vw,2.7rem)] leading-relaxed break-words my-auto flex flex-wrap items-baseline gap-y-2">
              {highlightSegments.map((seg, i) => {
                if (seg.kind === 'upper') {
                  return (
                    <span
                      key={i}
                      className="px-1 rounded bg-[#7856ec]/40 text-[#e2d9ff] border-b-2 border-[#b5a7ff]"
                    >
                      {seg.text}
                    </span>
                  );
                }
                if (seg.kind === 'mask') {
                  return (
                    <span
                      key={i}
                      className="px-1.5 mx-0.5 rounded bg-rose-500/30 text-rose-300 line-through decoration-2 decoration-rose-400"
                    >
                      {seg.text}
                    </span>
                  );
                }
                if (seg.kind === 'symbol') {
                  return (
                    <span
                      key={i}
                      className="px-1 rounded bg-amber-500/30 text-amber-200 line-through decoration-2 decoration-amber-300"
                    >
                      {seg.text}
                    </span>
                  );
                }
                if (seg.kind === 'space') {
                  return (
                    <span key={i} className="text-[#8e86a4] italic">
                      {seg.text}
                    </span>
                  );
                }
                return (
                  <span key={i} className="text-white">
                    {seg.text}
                  </span>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-5 slide-tech text-[#cfcbe0]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-xs bg-[#7856ec]/60 border border-[#b5a7ff]" />
                Minuscules
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-xs bg-rose-500/50 border border-rose-400" />
                Masques XXXX supprimés
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-xs bg-amber-500/50 border border-amber-300" />
                Chiffres &amp; symboles retirés
              </span>
            </div>
          </div>

          {/* Current Operation Explanation */}
          <motion.div
            key={activeStep}
            initial={{ opacity: 0.6, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[#454057] bg-[#1e1b2d] px-5 py-4 space-y-1"
          >
            <div className="slide-statement font-bold text-[#d5ff60]">
              {activeExp.title}
            </div>
            <p className="slide-body text-[#e8e5f4] m-0 leading-snug">
              {activeExp.why}
            </p>
          </motion.div>
        </div>

        {/* Supporting Panel (4 cols): Presets, Editable Text & Acceptance Gauge */}
        <div className="lg:col-span-4 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <span className="block slide-label font-semibold text-[#b5a7ff]">
              Tester un exemple
            </span>
            <div className="flex flex-wrap gap-2">
              {CLEANING_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRawText(preset.text);
                    setActiveStep(0);
                    setAutoPlay(true);
                  }}
                  className={`px-3 py-1.5 rounded-sm slide-tech border transition-colors whitespace-nowrap shrink-0 ${
                    rawText === preset.text
                      ? 'border-[#10B981] bg-[#132620] text-[#6ee7b7] font-semibold'
                      : 'border-[#3d3850] bg-[#1c1a29] text-[#cbc6d8] hover:border-[#b5a7ff]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-2">
            <label
              htmlFor="clean-input"
              className="block slide-label font-semibold text-[#b5a7ff]"
            >
              Récit brut modifiable (EN)
            </label>
            <textarea
              id="clean-input"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={3}
              lang="en"
              spellCheck={false}
              className="flex-1 w-full rounded-lg border border-[#514a65] bg-[#0e0d15] text-white font-mono-code slide-label p-3.5 focus:border-[#d5ff60] resize-none"
            />
          </div>

          {/* Word Counter & Acceptance Gauge */}
          <div className="rounded-xl border border-white/10 bg-[#100f18] p-4 space-y-2.5">
            <div className="flex items-center justify-between slide-label">
              <span className="text-[#dcd8eb]">
                Mots : <strong className="text-white">{rawWordCount}</strong> →{' '}
                <strong className={cleanedResult.kept ? 'text-[#6ee7b7]' : 'text-rose-300'}>
                  {cleanedResult.wordCount}
                </strong>
              </span>
              <span
                className={`px-3 py-0.5 rounded-sm slide-tech font-bold ${
                  cleanedResult.kept
                    ? 'bg-[#132620] text-[#6ee7b7] border border-[#10B981]/50'
                    : 'bg-rose-950/50 text-rose-300 border border-rose-400/50'
                }`}
              >
                {cleanedResult.kept ? 'Conservé (≥ 5)' : 'Rejeté (< 5)'}
              </span>
            </div>

            <div className="relative h-4 w-full rounded-full bg-[#242133] overflow-hidden">
              <motion.div
                className={cleanedResult.kept ? 'h-full bg-[#10B981]' : 'h-full bg-rose-500'}
                initial={false}
                animate={{ width: `${wordGaugePct}%` }}
                transition={{ duration: 0.3 }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-0.5 bg-white"
                style={{ left: `${thresholdPct}%` }}
              />
            </div>
            <div className="flex justify-between slide-tech text-[#bcbacb]">
              <span>0</span>
              <span className="text-white font-semibold">Seuil : 5 mots minimum</span>
              <span>15+</span>
            </div>
          </div>

          <div className="rounded-lg border border-amber-400/35 bg-amber-950/20 px-3.5 py-2.5 flex items-start gap-2 slide-tech text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <span>
              <strong>Limite :</strong> retire aussi montants ($) et dates utiles.
            </span>
          </div>
        </div>
      </div>

      {/* Optional History Modal */}
      {showHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clean-history-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHistoryModal(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-xl border border-[#5d5472] bg-[#171622] p-6 space-y-3 shadow-2xl max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 id="clean-history-title" className="slide-statement font-bold text-white m-0">
                Étapes intermédiaires du nettoyage
              </h3>
              <button
                type="button"
                aria-label="Fermer l'historique"
                onClick={() => setShowHistoryModal(false)}
                className="p-2 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {trace.map((st) => (
                <div
                  key={st.step}
                  className="rounded-lg border border-white/10 bg-[#100f18] p-3.5 space-y-1"
                >
                  <div className="flex justify-between slide-tech font-semibold text-[#d5ff60]">
                    <span>{st.label}</span>
                    <span className="text-[#b5a7ff]">{st.detail}</span>
                  </div>
                  <div className="font-mono-code slide-tech text-white break-words">{st.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Optional Jury Python Modal */}
      {showCodeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clean-code-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCodeModal(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-xl border border-[#5d5472] bg-[#171622] p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="clean-code-title" className="slide-statement font-bold text-white m-0">
                Code réel du notebook — clean_text()
              </h3>
              <button
                type="button"
                aria-label="Fermer le code"
                onClick={() => setShowCodeModal(false)}
                className="p-2 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <LiveCodeRunner
              compact
              title="notebook_cell_2.py"
              runLabel="Simuler Python"
              autoResetKey={rawText}
              lines={[
                [{ text: 'def ', type: 'kw' }, { text: 'clean_text', type: 'fn' }, { text: '(text):' }],
                [{ text: '    text = str(text).lower()' }],
                [{ text: '    text = re.sub(' }, { text: "r'x{2,}'", type: 'str' }, { text: ", '', text)" }],
                [{ text: '    text = re.sub(' }, { text: "r'[^a-z\\s]'", type: 'str' }, { text: ", ' ', text)" }],
                [{ text: '    return ', type: 'kw' }, { text: "re.sub(r'\\s+', ' ', text).strip()" }],
                [{ text: "df = df[df['word_count'] >= " }, { text: '5', type: 'num' }, { text: ']' }],
              ]}
              steps={[
                { lineIndex: 1, log: `1. lower() -> "${trace[1].text.slice(0, 48)}"`, status: 'info' },
                { lineIndex: 2, log: `2. sans XXXX -> "${trace[2].text.slice(0, 48)}"`, status: 'info' },
                { lineIndex: 4, log: `3. résultat -> "${cleanedResult.cleaned || '(vide)'}"`, status: 'info' },
                {
                  lineIndex: 5,
                  log: cleanedResult.kept
                    ? `4. ${cleanedResult.wordCount} mots (>= 5) -> CONSERVÉ`
                    : `4. ${cleanedResult.wordCount} mots (< 5) -> REJETÉ`,
                  status: cleanedResult.kept ? 'ok' : 'warn',
                },
              ]}
            />
          </div>
        </div>
      )}
    </SlideShell>
  );
};

export const EdaSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [tab, setTab] = useState<'imbalance' | 'length' | 'time'>('imbalance');
  const [edaStep, setEdaStep] = useState<0 | 1 | 2>(0);
  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(EDA_YEARS.length - 1);
  const [selectedStat, setSelectedStat] = useState<'min' | 'q1' | 'median' | 'mean' | 'q3'>('median');

  const balancedWeights = useMemo(() => computeBalancedWeights(), []);
  const balancedActive = edaStep >= 1;

  const statDetails: Record<typeof selectedStat, { value: string; title: string }> = {
    min: { value: '0 mot (avant filtre)', title: 'Anomalie détectée par l’EDA → justifie le filtre ≥ 5 mots (31 textes retirés).' },
    q1: { value: '70 mots', title: '25 % des récits comptent 70 mots ou moins (incidents DAB simples).' },
    median: { value: '134 mots', title: 'Longueur typique d’une réclamation ; grande variété jusqu’aux dossiers immo.' },
    mean: { value: '199,8 mots', title: 'Moyenne (écart-type 234,2) tirée par les longs dossiers (max 4 906 mots).' },
    q3: { value: '246 mots', title: '75 % des réclamations restent sous 246 mots.' },
  };

  const activeYear = EDA_YEARS[selectedYearIdx];
  const prevYear = selectedYearIdx > 0 ? EDA_YEARS[selectedYearIdx - 1] : null;
  const yoyPct = prevYear ? ((activeYear.count - prevYear.count) / prevYear.count) * 100 : null;

  return (
    <SlideShell
      theme="lilac"
      stepBadge="Étape 04 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[6].question}
      title={
        <>
          Des observations qui dictent{' '}
          <span className="text-[#5934b5]">nos choix d&apos;entraînement.</span>
        </>
      }
      headerRight={
        <div
          role="group"
          aria-label="Vues EDA"
          className="inline-flex flex-wrap border border-[#8f7bc0] rounded-sm p-0.5 bg-[#dfd4ff]"
        >
          {[
            ['imbalance', '1. Déséquilibre (9:1)'],
            ['length', '2. Longueur'],
            ['time', '3. Volume 2023'],
          ].map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key as typeof tab)}
              className={`px-3.5 py-1.5 slide-tech rounded-sm whitespace-nowrap shrink-0 font-medium ${
                tab === key
                  ? 'bg-[#1f163c] text-white font-semibold'
                  : 'text-[#3c276d] hover:text-[#1f163c]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      }
    >
      {tab === 'imbalance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
          {/* Dominant Primary Chart (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl border border-[#9e8ec3] bg-[#e5dcff] p-5 2xl:p-7 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="slide-statement font-bold text-[#1f163c] m-0">
                  {balancedActive
                    ? "Correction : pondération class_weight='balanced'"
                    : 'Distribution des 5 classes : rapport de 9 pour 1'}
                </h3>
                <span className="slide-label text-[#3b2273]">
                  {balancedActive
                    ? 'Chaque erreur sur Credit card pèse ×3,85 vs ×0,45 sur Debt collection'
                    : 'Debt collection (44,7 %) domine largement Credit card (5,2 %)'}
                </span>
              </div>

              <div
                role="group"
                aria-label="Progression EDA"
                className="inline-flex border border-[#8f7bc0] rounded-md p-0.5 bg-[#dfd4ff]"
              >
                {[
                  { id: 0 as const, lbl: '1. Constat 9:1' },
                  { id: 1 as const, lbl: '2. Poids balanced' },
                  { id: 2 as const, lbl: '3. F1-Macro' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={edaStep === s.id}
                    onClick={() => setEdaStep(s.id)}
                    className={`px-3 py-1.5 rounded-sm slide-tech font-semibold transition-colors whitespace-nowrap ${
                      edaStep === s.id
                        ? 'bg-[#1f163c] text-[#d5ff60]'
                        : 'text-[#3b2273] hover:text-[#1f163c]'
                    }`}
                  >
                    {s.lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center space-y-3.5">
              {balancedWeights.map((w) => {
                const isMinority = w.enLabel === 'Credit card';
                const isMajority = w.enLabel === 'Debt collection';
                const rawWidth = Math.min(100, w.sharePct * 2);
                const balancedWidth = Math.min(100, (w.weightMultiplier / 4.2) * 100);
                return (
                  <div key={w.enLabel} className="space-y-1.5">
                    <div className="flex items-center justify-between slide-label">
                      <span className="font-bold text-[#1f163c] flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-xs shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[w.enLabel] }}
                        />
                        {w.shortLabel} ({formatFrPercent(w.sharePct, 1)})
                        {isMajority && !balancedActive && (
                          <span className="slide-tech font-semibold text-[#5934b5]">· Majoritaire</span>
                        )}
                        {isMinority && !balancedActive && (
                          <span className="slide-tech font-bold text-[#b45309]">· Minoritaire</span>
                        )}
                      </span>
                      <span className="font-mono-code slide-label font-bold text-[#1f163c] tabular-nums">
                        {edaStep === 2
                          ? `Poids ×${w.weightMultiplier.toFixed(2).replace('.', ',')} → F1 ${w.f1Test.toFixed(2).replace('.', ',')}`
                          : balancedActive
                          ? `Poids ×${w.weightMultiplier.toFixed(2).replace('.', ',')}`
                          : `${formatFrNumber(w.sample)} textes`}
                      </span>
                    </div>
                    <div className="h-6 xl:h-7 w-full rounded-md bg-[#cfc0f4] overflow-hidden">
                      <motion.div
                        className="h-full"
                        initial={false}
                        animate={{ width: `${balancedActive ? balancedWidth : rawWidth}%` }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        style={{ backgroundColor: CATEGORY_COLORS[w.enLabel] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Supporting (4 cols): Single Focused Takeaway for Active Step */}
          <div className="lg:col-span-4 rounded-2xl border border-[#9e8ec3] bg-[#f1ecff] p-5 2xl:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 slide-label font-bold text-[#5934b5]">
                <Scale className="w-5 h-5" />
                Conséquence directe
              </span>

              {edaStep === 0 && (
                <motion.div
                  key="eda-0"
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 pt-2"
                >
                  <div className="slide-statement font-bold text-[#b45309]">
                    Un modèle naïf ignore les petites classes
                  </div>
                  <p className="slide-body text-[#1f163c] m-0">
                    Avec 44,7 % de <strong>Debt collection</strong> et seulement 5,2 % de <strong>Credit card</strong>, un modèle non pondéré obtient une haute Accuracy en négligeant les cartes de crédit.
                  </p>
                </motion.div>
              )}

              {edaStep === 1 && (
                <motion.div
                  key="eda-1"
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 pt-2"
                >
                  <div className="slide-statement font-bold text-[#1f163c]">
                    Rééquilibrage automatique par les poids
                  </div>
                  <p className="slide-body text-[#1f163c] m-0">
                    <code className="font-mono-code text-[#5934b5] font-bold">class_weight=&apos;balanced&apos;</code> multiplie par <strong>3,85</strong> l&apos;importance de chaque erreur sur la classe rare <em>Credit card</em>.
                  </p>
                </motion.div>
              )}

              {edaStep === 2 && (
                <motion.div
                  key="eda-2"
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 pt-2"
                >
                  <div className="slide-statement font-bold text-[#1f163c]">
                    F1-Macro : équité d&apos;évaluation
                  </div>
                  <p className="slide-body text-[#1f163c] m-0">
                    Donner exactement le <strong>même poids (1/5)</strong> à chaque classe lors de l&apos;évaluation, quelle que soit sa taille.
                  </p>
                </motion.div>
              )}
            </div>

            <div className="rounded-xl bg-[#1f163c] text-white p-5 flex items-center justify-between gap-3">
              <div>
                <span className="block slide-tech text-[#b5a7ff] font-semibold">
                  {edaStep === 0
                    ? 'Écart extrême observé'
                    : edaStep === 1
                    ? 'Multiplicateur minoritaire'
                    : 'Poids par catégorie'}
                </span>
                <span className="slide-label font-bold">
                  {edaStep === 0
                    ? 'Debt Coll. vs Credit Card'
                    : edaStep === 1
                    ? 'Credit card (5,2 %)'
                    : 'Évaluation F1-Macro'}
                </span>
              </div>
              <strong className="font-display font-extrabold text-3xl 2xl:text-4xl text-[#d5ff60] tabular-nums">
                {edaStep === 0 ? '9 : 1' : edaStep === 1 ? '×3,85' : '1 / 5'}
              </strong>
            </div>
          </div>
        </div>
      )}

      {tab === 'length' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          <div className="lg:col-span-4 rounded-2xl border border-[#9e8ec3] bg-[#f1ecff] p-5 flex flex-col justify-between">
            <div>
              <span className="slide-label font-semibold text-[#5934b5]">
                Longueur des réclamations
              </span>
              <div className="font-display font-extrabold text-5xl 2xl:text-6xl text-[#2b1752] tabular-nums mt-2">
                134 mots
              </div>
              <div className="slide-label text-[#1f163c] mt-2">
                Médiane · Moyenne 199,8 · Max 4 906
              </div>
            </div>
            <div className="pt-4 border-t border-[#c7b8eb] slide-body text-[#1f163c]">
              <strong>{statDetails[selectedStat].value} :</strong> {statDetails[selectedStat].title}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-[#9e8ec3] bg-[#e5dcff] p-5 2xl:p-7 flex flex-col justify-between gap-4 min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
            <svg viewBox="0 0 600 150" className="w-full flex-1 max-h-[380px] 2xl:max-h-[440px]" role="img" aria-label="Distribution et boîte à moustaches de la longueur des textes">
              <path
                d="M 35 95 Q 95 25 200 22 T 420 80 T 545 94 L 545 95 Z"
                fill="#452a81"
                fillOpacity="0.16"
                stroke="#452a81"
                strokeWidth="2.5"
              />
              {[0, 100, 200, 300, 400].map((tick) => {
                const x = 30 + (tick / 400) * 510;
                return (
                  <g key={tick}>
                    <line x1={x} y1={16} x2={x} y2={100} stroke="#b6a6dc" strokeDasharray="3 3" />
                    <text
                      x={tick === 400 ? 590 : x}
                      y={134}
                      textAnchor={tick === 400 ? 'end' : 'middle'}
                      className="fill-[#2b1752] text-[16px] font-mono font-semibold"
                    >
                      {tick === 400 ? '400+ (max 4 906)' : tick}
                    </text>
                  </g>
                );
              })}
              <line x1={30} y1={60} x2={540} y2={60} stroke="#452a81" strokeWidth="3" />
              <rect
                x={30 + (70 / 400) * 510}
                y={34}
                width={((246 - 70) / 400) * 510}
                height={52}
                rx="4"
                fill="#8e6ed2"
                stroke="#2c1957"
                strokeWidth="2.5"
              />
              <line
                x1={30 + (134 / 400) * 510}
                y1={26}
                x2={30 + (134 / 400) * 510}
                y2={94}
                stroke="#10B981"
                strokeWidth="6"
              />
              <polygon
                points={`${30 + (199.8 / 400) * 510},48 ${30 + (199.8 / 400) * 510 + 9},60 ${30 + (199.8 / 400) * 510},72 ${30 + (199.8 / 400) * 510 - 9},60`}
                fill="#1f163c"
                stroke="#d5ff60"
                strokeWidth="2"
              />
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(
                [
                  ['min', '0', 'Min (avant filtre)'],
                  ['q1', '70', 'Q1 (25 %)'],
                  ['median', '134', 'Médiane'],
                  ['mean', '199,8', 'Moyenne'],
                  ['q3', '246', 'Q3 (75 %)'],
                ] as const
              ).map(([key, numLabel, sub]) => {
                const active = selectedStat === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedStat(key)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#1f163c] text-white border-[#1f163c]'
                        : 'bg-[#f1ecff] text-[#1f163c] border-[#b2a2da] hover:border-[#452a81]'
                    }`}
                  >
                    <span className={`block font-display font-bold slide-statement tabular-nums ${active ? 'text-[#d5ff60]' : 'text-[#452a81]'}`}>
                      {numLabel}
                    </span>
                    <span className="slide-tech">{sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'time' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          <div className="lg:col-span-4 rounded-2xl border border-[#9e8ec3] bg-[#f1ecff] p-5 flex flex-col justify-between">
            <div>
              <span className="slide-label font-semibold text-[#5934b5]">
                Volume annuel (échantillon)
              </span>
              <div className="font-display font-extrabold text-5xl 2xl:text-6xl text-[#2b1752] tabular-nums mt-2">
                ×2 en 2023
              </div>
              <div className="slide-body text-[#1f163c] mt-3 leading-snug">
                La hausse des plaintes entre 2015 et 2023 rend indispensable l&apos;automatisation du routage.
              </div>
            </div>
            <div className="pt-4 border-t border-[#c7b8eb] slide-label font-mono-code text-[#1f163c]">
              {activeYear.year} : <strong>{activeYear.year === 2023 ? '~5 000' : formatFrNumber(activeYear.count)}</strong>{' '}
              {yoyPct !== null ? `(${yoyPct >= 0 ? '+' : ''}${yoyPct.toFixed(1).replace('.', ',')} %)` : `(${activeYear.note})`}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-[#9e8ec3] bg-[#e5dcff] p-5 2xl:p-7 flex items-center min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
            <svg viewBox="0 0 560 215" className="w-full h-full max-h-[410px] 2xl:max-h-[480px]" role="img" aria-label="Courbe annuelle 2015-2023">
              {[0, 1500, 3000, 4500].map((val) => {
                const y = 172 - (val / 5300) * 140;
                return (
                  <g key={val}>
                    <line x1={56} y1={y} x2={540} y2={y} stroke="#c1b2e6" strokeDasharray="3 3" />
                    <text x={48} y={y + 5} textAnchor="end" className="fill-[#3b2273] text-[15px] font-mono">
                      {val}
                    </text>
                  </g>
                );
              })}
              <polyline
                fill="none"
                stroke="#452a81"
                strokeWidth="3"
                points={EDA_YEARS.map((d, i) => `${86 + i * 54},${172 - (d.count / 5300) * 140}`).join(' ')}
              />
              {EDA_YEARS.map((d, i) => {
                const cx = 86 + i * 54;
                const x = cx - 19;
                const h = (d.count / 5300) * 140;
                const y = 172 - h;
                const active = i === selectedYearIdx;
                return (
                  <g
                    key={d.year}
                    role="button"
                    tabIndex={0}
                    aria-label={`Année ${d.year} : ${formatFrNumber(d.count)}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setSelectedYearIdx(i)}
                    onClick={() => setSelectedYearIdx(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedYearIdx(i);
                      }
                    }}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={38}
                      height={h}
                      rx="4"
                      fill={active ? '#1f163c' : d.year === 2023 ? '#452a81' : '#8567b7'}
                    />
                    <text x={cx} y={y - 7} textAnchor="middle" className="fill-[#1f163c] text-[14px] font-mono font-bold">
                      {d.year === 2023 ? '~5k' : formatFrNumber(d.count)}
                    </text>
                    <text x={cx} y={198} textAnchor="middle" className="fill-[#1f163c] text-[15px] font-mono font-bold">
                      {d.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </SlideShell>
  );
};

export const ModelingSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [ngramRange, setNgramRange] = useState<'1,1' | '1,2'>('1,2');
  const [phrase, setPhrase] = useState<string>('atm debited my checking account');
  const [pipeStep, setPipeStep] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [showCodeModal, setShowCodeModal] = useState<boolean>(false);

  useEffect(() => {
    if (!autoPlay) return;
    if (pipeStep >= 5) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => setPipeStep((s) => s + 1), 850);
    return () => window.clearTimeout(id);
  }, [autoPlay, pipeStep]);

  const ngramPreview = useMemo(
    () => extractUnigramsAndBigrams(phrase.toLowerCase().replace(/[^a-z\s]/g, ' ')),
    [phrase]
  );

  const prediction = useMemo(() => classifyBankingComplaint(phrase), [phrase]);
  const activeFeatures =
    ngramRange === '1,2'
      ? [...ngramPreview.unigrams, ...ngramPreview.bigrams]
      : ngramPreview.unigrams;

  useEffect(() => {
    if (!showCodeModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCodeModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCodeModal]);

  const sparseCells = useMemo(() => {
    const activeIndices = new Map<number, { feat: string; val: number; isBigram: boolean }>();
    activeFeatures.slice(0, 5).forEach((f, idx) => {
      const slot = (f.length * 3 + idx * 2) % 8;
      const isBigram = f.includes(' ');
      const foundWeight = ILLUSTRATIVE_TFIDF_WEIGHTS.find((w) => w.term === f)?.weight;
      const val = foundWeight ?? Number((0.18 + ((f.length % 5) * 0.05)).toFixed(2));
      activeIndices.set(slot, { feat: f, val, isBigram });
    });
    return Array.from({ length: 8 }, (_, idx) => ({
      colIdx: idx,
      entry: activeIndices.get(idx),
    }));
  }, [activeFeatures]);

  const stageGuides = [
    {
      tab: '1. Texte',
      title: 'Texte nettoyé en entrée',
      why: 'Point de départ issu du prétraitement (minuscules, sans masques ni ponctuation).',
      badge: 'Exemple illustratif',
    },
    {
      tab: '2. Tokens',
      title: 'Découpage en mots (Tokens)',
      why: 'La phrase est découpée mot par mot pour identifier chaque terme présent.',
      badge: 'Exemple illustratif',
    },
    {
      tab: '3. N-grammes',
      title: 'Unigrammes (1 mot) + Bigrammes (2 mots)',
      why: 'Les paires consécutives captent le sens exact (« checking account » vs « account » seul).',
      badge: 'Configuration réelle (1, 2)',
    },
    {
      tab: '4. TF-IDF',
      title: 'Pondération TF × IDF',
      why: 'Attribuer un poids aux mots selon leur fréquence locale (TF) et leur rareté dans tout le corpus (IDF).',
      badge: 'Valeurs illustratives',
    },
    {
      tab: '5. Vecteur',
      title: 'Vecteur numérique (15 000 colonnes)',
      why: 'Un classifieur mathématique ne peut pas lire du texte : il exige un vecteur de nombres.',
      badge: 'Dimensions réelles : 15 000',
    },
    {
      tab: '6. Linear SVM',
      title: 'Séparation par Linear SVM',
      why: 'Classer les textes numériques dans 1 des 5 services grâce à des frontières de décision linéaires.',
      badge: 'Modèle retenu',
    },
  ];

  const guide = stageGuides[pipeStep] ?? stageGuides[0];

  return (
    <SlideShell
      stepBadge="Étape 05 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[7].question}
      title={
        <>
          Transformer les mots en nombres avec <span className="text-[#b5a7ff]">TF-IDF</span>.
        </>
      }
      headerRight={
        <button
          type="button"
          onClick={() => setShowCodeModal(true)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm border border-[#454057] bg-[#171624] hover:border-[#b5a7ff] slide-tech font-medium text-[#e6d7ff] transition-colors whitespace-nowrap"
        >
          <Code2 className="w-4 h-4 text-[#d5ff60]" />
          Paramètres &amp; Code (Jury)
        </button>
      }
    >
      <div className="flex flex-col gap-3.5">
        {/* Guided 6-Stage Stepper */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {stageGuides.map((st, idx) => (
            <button
              key={st.tab}
              type="button"
              aria-pressed={idx === pipeStep}
              onClick={() => {
                setAutoPlay(false);
                setPipeStep(idx);
              }}
              className={`text-center rounded-lg border px-2 py-2 slide-label font-semibold transition-all whitespace-nowrap ${
                idx === pipeStep
                  ? 'border-[#10B981] bg-[#132620] text-[#d5ff60]'
                  : idx < pipeStep
                  ? 'border-[#3d3850] bg-[#181624] text-[#dcd8eb]'
                  : 'border-[#252233] bg-[#12111b] text-[#9b93b3] hover:text-white'
              }`}
            >
              {st.tab}
            </button>
          ))}
        </div>

        {/* Main Connected Visual Stage (8 cols) + Focused Supporting Explanation (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          <div className="group relative lg:col-span-8 min-h-[395px] xl:min-h-[445px] 2xl:min-h-[520px] rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-6 flex flex-col justify-between gap-4">
            {/* Persistent Connected Sentence Anchor */}
            <div className="rounded-xl border border-[#342f47] bg-[#0e0d15] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span lang="en" className="font-mono-code slide-label font-bold text-white break-words">
                  &quot;{phrase}&quot;
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {[
                  { label: 'DAB', text: 'atm debited my checking account' },
                  { label: 'Crédit', text: 'unauthorized credit card charge' },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setPhrase(s.text)}
                    className={`px-3 py-1 rounded-sm slide-tech border transition-colors ${
                      phrase === s.text
                        ? 'border-[#d5ff60] bg-[#21291b] text-[#d5ff60] font-semibold'
                        : 'border-[#3d3850] bg-[#1c1a29] text-[#dbd6eb] hover:border-[#b5a7ff]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
                <SubtleReplayButton
                  onClick={() => {
                    setPipeStep(0);
                    setAutoPlay(true);
                  }}
                  label="Relancer la transformation TF-IDF"
                />
              </div>
            </div>

            {/* Stage 0: Clean Editable Text */}
            {pipeStep === 0 && (
              <motion.div
                key="m-0"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col justify-center gap-4"
              >
                <label htmlFor="tfidf-phrase" className="slide-label font-semibold text-[#b5a7ff]">
                  Phrase nettoyée à transformer (modifiable en direct) :
                </label>
                <input
                  id="tfidf-phrase"
                  type="text"
                  aria-label="Phrase à vectoriser"
                  value={phrase}
                  onChange={(e) => setPhrase(e.target.value)}
                  lang="en"
                  className="w-full rounded-xl border-2 border-[#7856ec] bg-[#0c0b13] text-white font-mono-code text-[clamp(1.4rem,2.25vw,2.55rem)] p-6 focus:border-[#d5ff60]"
                />
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="rounded-lg border border-white/10 bg-[#11101a] p-3.5 text-center">
                    <span className="block slide-tech text-[#a6a0b8]">Mots extraits</span>
                    <strong className="font-mono-code slide-statement text-[#d5ff60] tabular-nums">
                      {ngramPreview.unigrams.length}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#11101a] p-3.5 text-center">
                    <span className="block slide-tech text-[#a6a0b8]">Bigrammes</span>
                    <strong className="font-mono-code slide-statement text-[#6ee7b7] tabular-nums">
                      {ngramPreview.bigrams.length}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#11101a] p-3.5 text-center">
                    <span className="block slide-tech text-[#a6a0b8]">Espace vectoriel</span>
                    <strong className="font-mono-code slide-statement text-white tabular-nums">
                      15 000 dim.
                    </strong>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 1: Visually Connected Tokens */}
            {pipeStep === 1 && (
              <motion.div
                key="m-1"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col justify-center gap-4"
              >
                <div className="slide-label text-[#b5a7ff] font-semibold">
                  Découpage direct en {ngramPreview.unigrams.length} jetons (tokens) :
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {ngramPreview.unigrams.slice(0, 5).map((u, idx) => (
                    <motion.div
                      key={`${u}-${idx}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      className="rounded-xl border-2 border-[#7856ec] bg-[#211a3a] p-4 flex flex-col items-center justify-center gap-2 text-center shadow-md"
                    >
                      <span className="slide-tech font-mono-code text-[#b5a7ff]">
                        Token #{idx + 1}
                      </span>
                      <span className="font-mono-code text-[clamp(1.2rem,1.65vw,1.95rem)] font-bold text-white break-all">
                        {u}
                      </span>
                    </motion.div>
                  ))}
                </div>
                <div className="rounded-xl border border-white/10 bg-[#100f18] px-4 py-3 flex items-center justify-between slide-label text-[#cfcbe0]">
                  <span>Chaque mot devient une brique de base comptable par Python.</span>
                  <span className="font-mono-code text-[#d5ff60] font-bold">
                    [{ngramPreview.unigrams.slice(0, 5).join(', ')}]
                  </span>
                </div>
              </motion.div>
            )}

            {/* Stage 2: Connected Unigrams & Bigrams */}
            {pipeStep === 2 && (
              <motion.div
                key="m-2"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="slide-label text-[#e8e5f4] font-semibold">
                    Capture du contexte par paires de mots consécutifs :
                  </span>
                  <div className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#100f18]">
                    {(['1,1', '1,2'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={ngramRange === r}
                        onClick={() => setNgramRange(r)}
                        className={`px-3.5 py-1.5 slide-label font-mono-code rounded-sm ${
                          ngramRange === r
                            ? 'bg-[#d5ff60] text-[#0e1208] font-bold'
                            : 'text-[#d4d2e0] hover:text-white'
                        }`}
                      >
                        ngram_range=({r})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 my-auto">
                  <div className="rounded-xl border border-[#7856ec]/45 bg-[#1c1632] p-4 space-y-2">
                    <div className="slide-tech font-bold text-[#b5a7ff]">
                      Unigrammes (1 mot) — Mots isolés
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {ngramPreview.unigrams.map((u, idx) => (
                        <span
                          key={`u-${idx}`}
                          className="px-4 py-2 rounded-lg border border-[#7856ec] bg-[#241c3d] font-mono-code slide-body font-semibold text-white"
                        >
                          {u}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border p-4 space-y-2 transition-opacity ${
                      ngramRange === '1,2'
                        ? 'border-[#10B981]/55 bg-[#11221d]'
                        : 'border-[#332e44] bg-[#12111a] opacity-55'
                    }`}
                  >
                    <div className="slide-tech font-bold text-[#6ee7b7]">
                      Bigrammes (2 mots) — Expressions bancaires clés
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {ngramPreview.bigrams.map((b, idx) => (
                        <span
                          key={`b-${idx}`}
                          className={`px-4 py-2 rounded-lg border font-mono-code slide-body font-bold ${
                            ngramRange === '1,2'
                              ? 'border-[#10B981] bg-[#142d26] text-[#6ee7b7]'
                              : 'border-[#332e44] bg-[#14131e] text-[#6d6584] line-through'
                          }`}
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 3: Visual TF & IDF -> Connected Numerical Weights */}
            {pipeStep === 3 && (
              <motion.div
                key="m-3"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col justify-between gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#3d3659] bg-[#100f18] p-4 space-y-1">
                    <div className="slide-label font-bold text-[#d5ff60]">
                      TF · Fréquence locale
                    </div>
                    <p className="slide-tech text-[#dcd8eb] m-0">
                      Plus un terme apparaît dans cette plainte, plus son poids TF augmente.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#3d3659] bg-[#100f18] p-4 space-y-1">
                    <div className="slide-label font-bold text-[#b5a7ff]">
                      IDF · Rareté dans les 15 975 textes
                    </div>
                    <p className="slide-tech text-[#dcd8eb] m-0">
                      Pénalise les mots banals (<em>bank</em>) et amplifie les termes discriminants (<em>atm</em>).
                    </p>
                  </div>
                </div>

                <div className="space-y-3 my-auto">
                  {ILLUSTRATIVE_TFIDF_WEIGHTS.map((item, i) => (
                    <motion.div
                      key={item.term}
                      initial={{ opacity: 0.3, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="grid grid-cols-12 items-center gap-3 font-mono-code slide-body"
                    >
                      <span className="col-span-5 text-white font-bold truncate flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-xs slide-tech ${
                            item.kind === '2-gram'
                              ? 'bg-[#132620] text-[#6ee7b7]'
                              : 'bg-[#241c3d] text-[#b5a7ff]'
                          }`}
                        >
                          {item.kind}
                        </span>
                        <span className="truncate">{item.term}</span>
                      </span>
                      <div className="col-span-5 h-5 rounded-md bg-[#262235] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.weight * 175}%` }}
                          transition={{ duration: 0.4 }}
                          className={`h-full ${item.kind === '2-gram' ? 'bg-[#10B981]' : 'bg-[#7856ec]'}`}
                        />
                      </div>
                      <span className="col-span-2 text-right text-[#d5ff60] font-extrabold tabular-nums">
                        {item.weight.toFixed(2).replace('.', ',')}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Stage 4: Connected Words -> Weights -> Numerical Vector */}
            {pipeStep === 4 && (
              <motion.div
                key="m-4"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="slide-label text-[#d5ff60] font-semibold flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Projection dans le vecteur creux (extrait sur 15 000 colonnes)
                  </span>
                  <span className="font-mono-code slide-tech text-[#b5a7ff]">
                    99,9 % de zéros · matrice creuse CSR
                  </span>
                </div>

                {/* Connected Feature Vector Grid */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 my-auto">
                  {sparseCells.map((cell) => (
                    <div
                      key={cell.colIdx}
                      className={`rounded-xl border-2 px-2 py-3 2xl:px-3 2xl:py-4 text-center font-mono-code tabular-nums flex flex-col justify-between gap-2 ${
                        cell.entry
                          ? cell.entry.isBigram
                            ? 'border-[#10B981] bg-[#132620] text-[#6ee7b7] shadow-md'
                            : 'border-[#7856ec] bg-[#241c3d] text-white shadow-md'
                          : 'border-white/10 bg-[#100f18] text-[#7a7391]'
                      }`}
                    >
                      <div className="text-[11px] xl:text-xs opacity-75">col {cell.colIdx + 1}</div>
                      <div className="font-display font-extrabold text-[clamp(1.3rem,1.9vw,2.15rem)] leading-none">
                        {cell.entry ? cell.entry.val.toFixed(2).replace('.', ',') : '0,00'}
                      </div>
                      <div className="text-[11px] xl:text-xs font-semibold truncate">
                        {cell.entry ? cell.entry.feat : '—'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#100f18] px-4 py-3 font-mono-code slide-label text-[#e6e1f5] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Vecteur x = [{sparseCells.map((c) => (c.entry ? c.entry.val.toFixed(2).replace('.', ',') : '0')).join(' ; ')} ; …]
                  </span>
                  <span className="text-[#6ee7b7] font-bold">Prêt pour Linear SVM</span>
                </div>
              </motion.div>
            )}

            {/* Stage 5: Connected Vector -> Linear SVM Classifier */}
            {pipeStep === 5 && (
              <motion.div
                key="m-5"
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 grid grid-cols-1 sm:grid-cols-12 items-center gap-5"
              >
                <div className="sm:col-span-6 space-y-4">
                  <div className="rounded-xl border border-[#3d3659] bg-[#100f18] p-3.5 font-mono-code slide-tech text-[#b5a7ff]">
                    Entrée SVM : vecteur TF-IDF de 15 000 dimensions
                  </div>
                  <div className="rounded-xl border-2 border-[#10B981] bg-[#132620] p-5 space-y-1.5 shadow-lg">
                    <div className="slide-tech text-[#6ee7b7] font-bold uppercase tracking-wider">
                      Décision Linear SVM
                    </div>
                    <div className="font-display slide-statement font-bold text-white">
                      {prediction.predictedDepartment}
                    </div>
                    <div className="slide-body text-[#d5ff60] font-semibold">
                      {prediction.predictedFrenchLabel}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-6 flex justify-center">
                  <svg viewBox="0 0 240 150" className="w-full max-w-[340px] h-auto" role="img" aria-label="Schéma pédagogique 2D de séparation Linear SVM">
                    <rect width="240" height="150" rx="12" fill="#090d0c" stroke="#2f4a3f" strokeWidth="1.5" />
                    <line x1="24" y1="130" x2="216" y2="18" stroke="#10B981" strokeWidth="4" />
                    <line x1="12" y1="108" x2="196" y2="4" stroke="#10B981" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.55" />
                    <line x1="42" y1="142" x2="228" y2="38" stroke="#10B981" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.55" />
                    <circle cx="56" cy="40" r="8.5" fill="#10B981" />
                    <circle cx="90" cy="28" r="8.5" fill="#10B981" />
                    <circle cx="42" cy="70" r="8.5" fill="#10B981" />
                    <circle cx="174" cy="94" r="8.5" fill="#8B5CF6" />
                    <circle cx="198" cy="64" r="8.5" fill="#8B5CF6" />
                    <circle cx="144" cy="116" r="8.5" fill="#8B5CF6" />
                    <text x="16" y="22" className="fill-[#6ee7b7] text-[11px] font-mono font-bold">Classe cible</text>
                    <text x="150" y="138" className="fill-[#b5a7ff] text-[11px] font-mono font-bold">Autres services</text>
                  </svg>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Supporting Card (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-6 flex flex-col justify-between gap-4">
            <div className="my-auto space-y-3">
              <span className="slide-tech font-semibold text-[#b5a7ff] block">
                Étape {pipeStep + 1} sur 6
              </span>
              <h3 className="slide-statement font-bold text-[#d5ff60] m-0">
                {guide.title}
              </h3>
              <p className="slide-body text-[#e8e5f4] m-0 leading-snug">
                {guide.why}
              </p>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#100f18] p-4 space-y-2">
              <div className="flex items-center gap-2 slide-label font-semibold text-[#6ee7b7]">
                <Lock className="w-4 h-4 shrink-0" />
                Protocole réel sans fuite
              </div>
              <div className="slide-tech text-[#dcd8eb] space-y-1">
                <div>15 975 Train (80 %) · <code className="text-[#d5ff60]">fit_transform</code></div>
                <div>3 994 Test (20 %) · <code className="text-[#b5a7ff]">transform</code></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Jury Code & Parameters Modal */}
      {showCodeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tfidf-code-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCodeModal(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-xl border border-[#5d5472] bg-[#171622] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="tfidf-code-title" className="slide-statement font-bold text-white m-0">
                Paramètres &amp; Code réel — TF-IDF + SVM
              </h3>
              <button
                type="button"
                aria-label="Fermer le code"
                onClick={() => setShowCodeModal(false)}
                className="p-2 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <LiveCodeRunner
              compact
              title="notebook_cell_4.py"
              runLabel="Simuler l'exécution"
              autoResetKey={`${phrase}-${ngramRange}`}
              lines={[
                [{ text: 'X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=' }, { text: '0.20', type: 'num' }, { text: ', random_state=' }, { text: '42', type: 'num' }, { text: ', stratify=y)' }],
                [{ text: 'tfidf = TfidfVectorizer(max_features=' }, { text: '15000', type: 'num' }, { text: `, ngram_range=(${ngramRange}), stop_words='english')` }],
                [{ text: 'X_train_vec = tfidf.fit_transform(X_train)' }],
                [{ text: 'X_test_vec = tfidf.transform(X_test)' }],
                [{ text: 'svm = LinearSVC(class_weight=' }, { text: "'balanced'", type: 'str' }, { text: ', random_state=' }, { text: '42', type: 'num' }, { text: ').fit(X_train_vec, y_train)' }],
              ]}
              steps={[
                { lineIndex: 0, log: '1. Split stratifié : 15 975 train / 3 994 test', status: 'info' },
                { lineIndex: 2, log: '2. Vocabulaire appris uniquement sur X_train (15 000 colonnes)', status: 'info' },
                { lineIndex: 3, log: '3. X_test transformé sans fuite de données', status: 'info' },
                { lineIndex: 4, log: `4. Test phrase -> "${prediction.predictedDepartment}"`, status: 'ok' },
              ]}
            />
          </div>
        </div>
      )}
    </SlideShell>
  );
};
