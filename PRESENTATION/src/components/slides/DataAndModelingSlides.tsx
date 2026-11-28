import React, { useMemo, useState } from 'react';
import {
  CORPUS_PRODUCTS,
  classifyBankingComplaint,
  cleanComplaintText,
  extractUnigramsAndBigrams,
  formatFrNumber,
  formatFrPercent,
} from '../../utils/nlpEngine';
import { CLEANING_PRESETS, EDA_YEARS } from '../../data/presentationData';
import { LiveCodeRunner, LiveCodeStep } from '../LiveCodeRunner';
import { WhatWeDidBanner } from '../WhatWeDidBanner';

interface JumpProps {
  onJump: (index: number) => void;
}

const DONUT_COLORS = ['#483393', '#7856ec', '#9d82f5', '#b5a7ff', '#d5ff60'];

export const CorpusSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [mode, setMode] = useState<'sample' | 'full'>('sample');
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);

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
        color: DONUT_COLORS[i],
      };
    });
  }, [mode, total]);

  const activeSegment = donutSegments[hoveredIdx];

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#575366]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#c9c6d3] text-[#6144c2] hover:border-[#6144c2] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 02 / 06
          </button>
          <span>Les données CFPB</span>
        </div>

        <div
          role="group"
          aria-label="Données affichées"
          className="inline-flex border border-[#c9c6d3] rounded-sm p-0.5 bg-white"
        >
          <button
            type="button"
            aria-pressed={mode === 'sample'}
            onClick={() => setMode('sample')}
            className={`px-3 py-1 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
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
            className={`px-3 py-1 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              mode === 'full'
                ? 'bg-[#181622] text-white font-semibold'
                : 'text-[#575366] hover:text-[#181622]'
            }`}
          >
            Total (486 416)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#d8d4e3] py-3">
        <div>
          <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#575366]">
            Fichier de départ
          </span>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#181622] tabular-nums">
            3,08 Go
          </span>
        </div>
        <div>
          <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#575366]">
            Textes gardés
          </span>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#181622] tabular-nums">
            486 416
          </span>
        </div>
        <div>
          <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#575366]">
            Services
          </span>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#181622]">
            5 Classes
          </span>
        </div>
        <div>
          <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#575366]">
            Jeu final
          </span>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#6144c2] tabular-nums">
            19 969
          </span>
        </div>
      </div>

      <WhatWeDidBanner
        stepLabel="Préparation"
        summary="On retire les lignes vides, puis on garde 20 000 exemples avec les mêmes proportions."
        theme="light"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-lg border border-[#d3cfdf] bg-white p-5 flex flex-col justify-between">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[#6144c2]">
              Sélection des données
            </span>
            <h2 className="font-display font-bold text-2xl text-[#181622] mt-0.5">
              De 3,08 Go à 19 969 textes
            </h2>
          </div>

          <svg viewBox="0 0 360 215" className="w-full h-auto my-2" role="img" aria-label="Sélection des données de 3,08 Go à 19 969 textes">
            {[
              { y: 8, w: 320, label: 'Fichier brut Kaggle / CFPB', val: '3,08 Go', fill: '#dcd8e8', text: '#181622' },
              { y: 60, w: 260, label: 'Textes non vides (5 services)', val: '486 416', fill: '#b5a7ff', text: '#181622' },
              { y: 112, w: 200, label: 'Tirage équilibré (stratifié)', val: '20 000', fill: '#7856ec', text: '#ffffff' },
              { y: 164, w: 165, label: 'Textes propres (≥ 5 mots)', val: '19 969', fill: '#181622', text: '#d5ff60' },
            ].map((stage, i) => {
              const x = (360 - stage.w) / 2;
              return (
                <g key={stage.label}>
                  <rect x={x} y={stage.y} width={stage.w} height="38" rx="6" fill={stage.fill} />
                  <text
                    x="180"
                    y={stage.y + 16}
                    textAnchor="middle"
                    fill={stage.text}
                    className="text-[11px] font-semibold"
                  >
                    {stage.label}
                  </text>
                  <text
                    x="180"
                    y={stage.y + 31}
                    textAnchor="middle"
                    fill={stage.text}
                    className="text-[12px] font-mono font-bold"
                  >
                    {stage.val}
                  </text>
                  {i < 3 && (
                    <path d={`M180 ${stage.y + 38} L180 ${stage.y + 52}`} stroke="#9d82f5" strokeWidth="2" />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[#d3cfdf] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3 className="font-display font-bold text-lg text-[#181622]">
              Part de chaque service bancaire
            </h3>
            <span className="font-mono-code text-xs text-[#6144c2] tabular-nums">
              {formatFrNumber(total)} textes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 flex flex-col items-center">
              <div className="relative w-44 h-44">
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
                        strokeWidth={active ? 28 : 22}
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
                  <span className="font-mono-code text-[10px] uppercase text-[#575366]">
                    {activeSegment.shortLabel}
                  </span>
                  <span className="font-display font-extrabold text-2xl text-[#181622] tabular-nums">
                    {formatFrPercent(activeSegment.sharePct, 1)}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#6144c2] tabular-nums">
                    {formatFrNumber(activeSegment.value)}
                  </span>
                </div>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2">
              {donutSegments.map((seg) => {
                const active = seg.index === hoveredIdx;
                return (
                  <button
                    key={seg.enLabel}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(seg.index)}
                    onClick={() => setHoveredIdx(seg.index)}
                    className={`w-full text-left p-2 rounded border transition-colors ${
                      active
                        ? 'border-[#6144c2] bg-[#f5f2ff]'
                        : 'border-transparent hover:bg-[#f7f6fa]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-medium text-[#181622]">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        {seg.label}
                      </span>
                      <strong className="font-mono-code text-xs text-[#181622] tabular-nums whitespace-nowrap">
                        {formatFrPercent(seg.sharePct, 1)}
                      </strong>
                    </div>
                    <div className="h-1.5 w-full bg-[#e6e3ef] rounded-xs mt-1 overflow-hidden">
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${seg.fraction * 100}%`,
                          backgroundColor: seg.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CleaningSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [rawText, setRawText] = useState<string>(CLEANING_PRESETS[0].text);

  const cleanedResult = useMemo(() => cleanComplaintText(rawText), [rawText]);

  const tokenDiff = useMemo(() => {
    const rawParts = rawText.trim().split(/\s+/).filter(Boolean);
    return rawParts.map((part) => {
      const lower = part.toLowerCase();
      const withoutMask = lower.replace(/x{2,}/g, '');
      const cleanToken = withoutMask.replace(/[^a-z]/g, '');
      const isDropped = cleanToken.length === 0;
      return { raw: part, cleanToken, isDropped };
    });
  }, [rawText]);

  const liveSteps: LiveCodeStep[] = useMemo(() => {
    const lower = rawText.toLowerCase();
    const noMask = lower.replace(/x{2,}/g, '');
    return [
      { lineIndex: 1, log: `1. lower()      -> "${lower.slice(0, 42)}${lower.length > 42 ? '...' : ''}"`, status: 'info' },
      { lineIndex: 2, log: `2. sans XXXX    -> "${noMask.slice(0, 42)}${noMask.length > 42 ? '...' : ''}"`, status: 'info' },
      { lineIndex: 4, log: `3. texte propre -> "${cleanedResult.cleaned || '(vide)'}"`, status: 'info' },
      {
        lineIndex: 5,
        log: cleanedResult.kept
          ? `4. ${cleanedResult.wordCount} mots (>= 5) -> Texte GARDÉ`
          : `4. ${cleanedResult.wordCount} mots (< 5)  -> Texte REJETÉ`,
        status: cleanedResult.kept ? 'ok' : 'warn',
      },
    ];
  }, [rawText, cleanedResult]);

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 03 / 06
          </button>
          <span>Nettoyage du texte · Simulation Python</span>
        </div>
        <span className="font-mono-code text-xs text-[#d5ff60] tabular-nums">
          20 000 → −31 (&lt; 5 mots) → 19 969
        </span>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
        Nettoyer le texte <span className="text-[#b5a7ff]">en direct.</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Nettoyage"
        summary="On enlève les XXXX, les chiffres et les 31 textes de moins de 5 mots."
        theme="dark"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Live Executable Python Code */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3">
          <LiveCodeRunner
            compact
            title="preprocess_nlp.py"
            runLabel="Exécuter clean_text()"
            autoResetKey={rawText}
            lines={[
              [{ text: 'def ', type: 'kw' }, { text: 'clean_text', type: 'fn' }, { text: '(text):' }],
              [{ text: '    text = str(text).lower()' }],
              [{ text: '    text = re.sub(' }, { text: "r'x{2,}'", type: 'str' }, { text: ", '', text)" }],
              [{ text: '    text = re.sub(' }, { text: "r'[^a-z\\s]'", type: 'str' }, { text: ", ' ', text)" }],
              [{ text: '    return ', type: 'kw' }, { text: "re.sub(r'\\s+', ' ', text).strip()" }],
              [{ text: "df = df[df['word_count'] >= " }, { text: '5', type: 'num' }, { text: ']' }],
            ]}
            steps={liveSteps}
          />
        </div>

        {/* Right: Editable Input + Live Visual Token Diff */}
        <div className="lg:col-span-6 rounded-lg border border-[#3a364b] bg-[#161522] p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-code text-xs uppercase tracking-wider text-[#d5ff60]">
              Texte à tester
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CLEANING_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setRawText(preset.text)}
                  className={`px-2.5 py-1 rounded-sm text-[11px] border transition-colors whitespace-nowrap shrink-0 ${
                    rawText === preset.text
                      ? 'border-[#d5ff60] bg-[#22291b] text-[#d5ff60]'
                      : 'border-[#3d3850] bg-[#1c1a29] text-[#cbc6d8] hover:border-[#b5a7ff]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            aria-label="Texte brut à nettoyer"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={2}
            lang="en"
            spellCheck={false}
            className="w-full rounded border border-[#514a65] bg-[#100f18] text-white font-mono-code text-xs sm:text-sm p-3 focus:border-[#d5ff60]"
          />

          <div>
            <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#bcbacb] mb-1.5">
              Mots gardés (vert) vs mots supprimés (rouge)
            </span>
            <div className="flex flex-wrap gap-1.5 rounded border border-white/10 bg-[#100f18] p-3 min-h-[54px] items-center">
              {tokenDiff.map((tok, i) => (
                <span
                  key={`${tok.raw}-${i}`}
                  className={`px-2 py-0.5 rounded-xs font-mono-code text-xs ${
                    tok.isDropped
                      ? 'bg-rose-950/60 text-rose-300 line-through border border-rose-500/30'
                      : 'bg-[#222b1a] text-[#d5ff60] border border-[#d5ff60]/35'
                  }`}
                >
                  {tok.isDropped ? tok.raw : tok.cleanToken}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`w-4 h-2.5 rounded-xs ${
                      cleanedResult.wordCount >= n
                        ? cleanedResult.kept
                          ? 'bg-[#d5ff60]'
                          : 'bg-amber-400'
                        : 'bg-[#2a2738]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-code text-xs text-white tabular-nums">
                {cleanedResult.wordCount} / 5 mots min.
              </span>
            </div>

            <span
              className={`font-mono-code text-xs font-bold ${
                cleanedResult.kept ? 'text-[#d5ff60]' : 'text-amber-300'
              }`}
            >
              {cleanedResult.kept ? '✓ Texte gardé' : '✕ Texte rejeté (< 5 mots)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EdaSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [tab, setTab] = useState<'imbalance' | 'time' | 'length'>('imbalance');
  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(EDA_YEARS.length - 1);
  const [selectedStat, setSelectedStat] = useState<'q1' | 'median' | 'mean' | 'q3'>('median');

  const statDetails: Record<typeof selectedStat, { value: string; title: string }> = {
    q1: { value: '70 mots', title: '25 % des messages sont courts (ex. retrait DAB)' },
    median: { value: '134 mots', title: 'Taille typique ; EDA a aussi vu min = 0 → filtre < 5 mots' },
    mean: { value: '199,8 mots', title: 'Moyenne relevée par les longs dossiers immo (max 4 906)' },
    q3: { value: '246 mots', title: '75 % des messages font moins de 246 mots' },
  };

  const activeYear = EDA_YEARS[selectedYearIdx];
  const prevYear = selectedYearIdx > 0 ? EDA_YEARS[selectedYearIdx - 1] : null;
  const yoyPct = prevYear ? ((activeYear.count - prevYear.count) / prevYear.count) * 100 : null;

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#452a81]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#8f7bc0] text-[#452a81] hover:bg-[#dfd4ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 04 / 06
          </button>
          <span>Explorer les données (EDA)</span>
        </div>

        <div
          role="group"
          aria-label="Graphiques EDA"
          className="inline-flex flex-wrap border border-[#8f7bc0] rounded-sm p-0.5 bg-[#dfd4ff]"
        >
          {[
            ['imbalance', '1. Classes (9:1)'],
            ['time', '2. Hausse 2015–2023'],
            ['length', '3. Taille des textes'],
          ].map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key as typeof tab)}
              className={`px-3 py-1.5 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                tab === key
                  ? 'bg-[#1f163c] text-white font-semibold'
                  : 'text-[#3c276d] hover:text-[#1f163c]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#1f163c] [text-wrap:balance]">
        3 découvertes <span className="text-[#5934b5]">dans les données.</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Exploration"
        summary="On voit 9× plus de recouvrement que de cartes, ×2 plaintes en 2023 et 134 mots en médiane."
        theme="lilac"
      />

      {tab === 'imbalance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 rounded-lg border border-[#9e8ec3] bg-[#f1ecff] p-5 flex flex-col justify-between">
            <div>
              <span className="font-mono-code text-xs uppercase text-[#5934b5]">
                Déséquilibre ~9 contre 1
              </span>
              <div className="font-display font-extrabold text-6xl text-[#1f163c] tabular-nums mt-1">
                9 : 1
              </div>
              <div className="font-mono-code text-xs text-[#452a81] mt-1">
                Recouvrement (44,7 %) vs Carte (5,2 %)
              </div>
            </div>
            <div className="pt-3 border-t border-[#c7b8eb] text-xs font-mono-code text-[#1f163c]">
              Choix : <strong>class_weight=&apos;balanced&apos;</strong> + <strong>F1-Macro</strong>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-lg border border-[#9e8ec3] bg-[#e5dcff] p-5 flex flex-col justify-between gap-3">
            <div className="h-5 w-full rounded-sm overflow-hidden flex border border-[#9e8ec3]">
              {CORPUS_PRODUCTS.map((p, idx) => (
                <div
                  key={p.enLabel}
                  title={`${p.shortLabel} ${formatFrPercent(p.sharePct, 1)}`}
                  style={{
                    width: `${p.sharePct}%`,
                    backgroundColor: ['#2d1b5c', '#452a81', '#5f3eb5', '#8264cc', '#d97706'][idx],
                  }}
                />
              ))}
            </div>

            <div className="space-y-2.5">
              {CORPUS_PRODUCTS.map((p) => {
                const isMinority = p.enLabel === 'Credit card';
                return (
                  <div key={p.enLabel} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-5 font-semibold text-[#1f163c] truncate">
                      {p.label}
                    </span>
                    <div className="col-span-5 h-3 rounded-xs bg-[#cfc0f4] overflow-hidden">
                      <div
                        className={`h-full ${isMinority ? 'bg-[#d97706]' : 'bg-[#452a81]'}`}
                        style={{ width: `${Math.min(100, p.sharePct * 2)}%` }}
                      />
                    </div>
                    <strong className="col-span-2 text-right font-mono-code tabular-nums text-[#1f163c]">
                      {formatFrPercent(p.sharePct, 1)}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'time' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 rounded-lg border border-[#9e8ec3] bg-[#f1ecff] p-5 flex flex-col justify-between">
            <div>
              <span className="font-mono-code text-xs uppercase text-[#5934b5]">
                Forte hausse
              </span>
              <div className="font-display font-extrabold text-6xl text-[#2b1752] tabular-nums mt-1">
                ×2
              </div>
              <div className="font-display font-bold text-lg text-[#1f163c] mt-1">
                2022 → 2023 (~5 000)
              </div>
            </div>
            <div className="pt-3 border-t border-[#c7b8eb] text-xs font-mono-code text-[#1f163c]">
              {activeYear.year} : <strong>{activeYear.year === 2023 ? '~5 000' : formatFrNumber(activeYear.count)}</strong>{' '}
              {yoyPct !== null ? `(${yoyPct >= 0 ? '+' : ''}${yoyPct.toFixed(1).replace('.', ',')} %)` : `(${activeYear.note})`}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-lg border border-[#9e8ec3] bg-[#e5dcff] p-5">
            <svg viewBox="0 0 540 205" className="w-full h-auto" role="img" aria-label="Courbe annuelle 2015-2023">
              <defs>
                <linearGradient id="edaArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#452a81" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#452a81" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0, 1500, 3000, 4500].map((val) => {
                const y = 168 - (val / 5300) * 140;
                return (
                  <g key={val}>
                    <line x1={48} y1={y} x2={522} y2={y} stroke="#c1b2e6" strokeDasharray="3 3" />
                    <text x={42} y={y + 4} textAnchor="end" className="fill-[#51456a] text-[10px] font-mono">
                      {val}
                    </text>
                  </g>
                );
              })}

              <polygon
                fill="url(#edaArea)"
                points={`75,168 ${EDA_YEARS.map((d, i) => `${75 + i * 53},${168 - (d.count / 5300) * 140}`).join(' ')} ${75 + (EDA_YEARS.length - 1) * 53},168`}
              />

              <polyline
                fill="none"
                stroke="#452a81"
                strokeWidth="2.5"
                points={EDA_YEARS.map((d, i) => `${75 + i * 53},${168 - (d.count / 5300) * 140}`).join(' ')}
              />

              {EDA_YEARS.map((d, i) => {
                const cx = 75 + i * 53;
                const x = cx - 18;
                const h = (d.count / 5300) * 140;
                const y = 168 - h;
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
                      width={36}
                      height={h}
                      rx="3"
                      fill={active ? '#1f163c' : d.year === 2023 ? '#452a81' : '#8567b7'}
                    />
                    <text x={cx} y={y - 7} textAnchor="middle" className="fill-[#1f163c] text-[9.5px] font-mono font-bold">
                      {d.year === 2023 ? '~5k' : formatFrNumber(d.count)}
                    </text>
                    <text x={cx} y={188} textAnchor="middle" className="fill-[#1f163c] text-[10.5px] font-mono font-bold">
                      {d.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {tab === 'length' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 rounded-lg border border-[#9e8ec3] bg-[#f1ecff] p-5 flex flex-col justify-between">
            <div>
              <span className="font-mono-code text-xs uppercase text-[#5934b5]">
                Nombre de mots
              </span>
              <div className="font-display font-extrabold text-6xl text-[#2b1752] tabular-nums mt-1">
                134
              </div>
              <div className="font-display font-bold text-lg text-[#1f163c] mt-1">
                mots en médiane · max 4 906
              </div>
            </div>
            <div className="pt-3 border-t border-[#c7b8eb] text-xs font-mono-code text-[#1f163c]">
              <strong>{statDetails[selectedStat].value} :</strong> {statDetails[selectedStat].title}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-lg border border-[#9e8ec3] bg-[#e5dcff] p-5 flex flex-col justify-between gap-3">
            <svg viewBox="0 0 600 135" className="w-full h-auto" role="img" aria-label="Courbe et boîte à moustaches des longueurs de textes">
              <path
                d="M 35 90 Q 95 25 200 22 T 420 75 T 545 89 L 545 90 Z"
                fill="#452a81"
                fillOpacity="0.16"
                stroke="#452a81"
                strokeWidth="1.5"
              />
              {[0, 100, 200, 300, 400].map((tick) => {
                const x = 30 + (tick / 400) * 510;
                return (
                  <g key={tick}>
                    <line x1={x} y1={18} x2={x} y2={95} stroke="#b6a6dc" strokeDasharray="3 3" />
                    <text
                      x={tick === 400 ? 590 : x}
                      y={118}
                      textAnchor={tick === 400 ? 'end' : 'middle'}
                      className="fill-[#452a81] text-[11px] font-mono"
                    >
                      {tick === 400 ? '400+ (max 4 906)' : tick}
                    </text>
                  </g>
                );
              })}

              <line x1={36} y1={58} x2={540} y2={58} stroke="#452a81" strokeWidth="2.5" />
              <rect
                x={30 + (70 / 400) * 510}
                y={34}
                width={((246 - 70) / 400) * 510}
                height={48}
                rx="4"
                fill="#8e6ed2"
                stroke="#2c1957"
                strokeWidth="2"
              />
              <line
                x1={30 + (134 / 400) * 510}
                y1={28}
                x2={30 + (134 / 400) * 510}
                y2={88}
                stroke="#d5ff60"
                strokeWidth="4.5"
              />
              <polygon
                points={`${30 + (200 / 400) * 510},48 ${30 + (200 / 400) * 510 + 8},58 ${30 + (200 / 400) * 510},68 ${30 + (200 / 400) * 510 - 8},58`}
                fill="#1f163c"
                stroke="#d5ff60"
                strokeWidth="1.5"
              />
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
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
                    className={`text-left p-2.5 rounded border transition-colors ${
                      active
                        ? 'bg-[#1f163c] text-white border-[#1f163c]'
                        : 'bg-[#f1ecff] text-[#1f163c] border-[#b2a2da] hover:border-[#452a81]'
                    }`}
                  >
                    <span className={`block font-display font-bold text-lg tabular-nums ${active ? 'text-[#d5ff60]' : 'text-[#452a81]'}`}>
                      {numLabel}
                    </span>
                    <span className="font-mono-code text-[11px]">{sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ModelingSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [ngramRange, setNgramRange] = useState<'1,1' | '1,2'>('1,2');
  const [phrase, setPhrase] = useState<string>('atm debited my account');

  const ngramPreview = useMemo(
    () => extractUnigramsAndBigrams(phrase.toLowerCase().replace(/[^a-z\s]/g, ' ')),
    [phrase]
  );

  const prediction = useMemo(() => classifyBankingComplaint(phrase), [phrase]);

  const activeFeatures =
    ngramRange === '1,2'
      ? [...ngramPreview.unigrams, ...ngramPreview.bigrams]
      : ngramPreview.unigrams;

  const liveSteps: LiveCodeStep[] = useMemo(
    () => [
      {
        lineIndex: 0,
        log: `1. TfidfVectorizer(ngram_range=(${ngramRange}), max_features=15000)`,
        status: 'info',
      },
      {
        lineIndex: 2,
        log: `2. ${activeFeatures.length} mots/paires extraits -> [${activeFeatures.slice(0, 4).join(', ')}]`,
        status: 'info',
      },
      {
        lineIndex: 3,
        log: '3. svm.fit(15 975 textes) terminé en 1,42 s',
        status: 'info',
      },
      {
        lineIndex: 4,
        log: `4. Prédiction -> "${prediction.predictedDepartment}" (${formatFrPercent(prediction.confidence * 100, 1)})`,
        status: 'ok',
      },
    ],
    [ngramRange, activeFeatures, prediction]
  );

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 05 / 06
          </button>
          <span>TF-IDF &amp; Linear SVM · Simulation Python</span>
        </div>
        <span className="font-mono-code text-xs text-[#d5ff60] tabular-nums">
          15 000 colonnes · Fit 1,42 s
        </span>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
        Transformer les mots en <span className="text-[#b5a7ff]">chiffres (TF-IDF).</span>
      </h2>

      {/* Split Bar 80% / 20% */}
      <div className="rounded-md border border-white/10 bg-[#151420] p-3 flex flex-col gap-1.5">
        <div className="flex justify-between font-mono-code text-xs">
          <span className="text-[#d5ff60] font-semibold tabular-nums">
            80 % pour apprendre · 15 975 textes
          </span>
          <span className="text-[#b5a7ff] font-semibold tabular-nums">
            20 % pour tester · 3 994 textes
          </span>
        </div>
        <div className="h-3 w-full rounded-xs overflow-hidden flex gap-0.5">
          <div className="h-full bg-[#d5ff60]" style={{ width: '80%' }} />
          <div className="h-full bg-[#7856ec]" style={{ width: '20%' }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Live Executable TF-IDF + SVM Runner */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-[#bcbacb]">
              Paramètre ngram_range :
            </span>
            <div className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#161522]">
              {(['1,1', '1,2'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={ngramRange === r}
                  onClick={() => setNgramRange(r)}
                  className={`px-2.5 py-1 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                    ngramRange === r
                      ? 'bg-[#d5ff60] text-[#141a0d] font-bold'
                      : 'text-[#bcbacb] hover:text-white'
                  }`}
                >
                  ({r}) {r === '1,1' ? 'Mots simples' : 'Mots + Paires'}
                </button>
              ))}
            </div>
          </div>

          <LiveCodeRunner
            compact
            title="train_svm.py"
            runLabel="Exécuter le modèle"
            autoResetKey={`${phrase}-${ngramRange}`}
            lines={[
              [{ text: 'tfidf = TfidfVectorizer(max_features=' }, { text: '15000', type: 'num' }, { text: `, ngram_range=(${ngramRange}))` }],
              [{ text: 'X_train_vec = tfidf.fit_transform(X_train)' }],
              [{ text: 'vec = tfidf.transform([phrase])' }],
              [{ text: 'svm = LinearSVC(class_weight=' }, { text: "'balanced'", type: 'str' }, { text: ').fit(X_train_vec, y_train)' }],
              [{ text: 'service = svm.' }, { text: 'predict', type: 'fn' }, { text: '(vec)[' }, { text: '0', type: 'num' }, { text: ']' }],
            ]}
            steps={liveSteps}
          />
        </div>

        {/* Right: Visual N-gram Token Explorer */}
        <div className="lg:col-span-6 rounded-lg border border-[#3a364b] bg-[#161522] p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              'atm debited my account',
              'debt collector escrow payment',
              'credit report vs credit card',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPhrase(sample)}
                className={`px-2.5 py-1 rounded-sm font-mono-code text-xs border transition-colors whitespace-nowrap shrink-0 ${
                  phrase === sample
                    ? 'bg-[#b5a7ff] text-[#14131c] border-[#b5a7ff] font-semibold'
                    : 'border-[#3d3850] bg-[#1c1a29] text-[#dbd6eb] hover:border-[#b5a7ff]'
                }`}
              >
                {sample}
              </button>
            ))}
          </div>

          <input
            type="text"
            aria-label="Phrase à tester"
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            lang="en"
            className="w-full rounded border border-[#514a65] bg-[#100f18] text-white font-mono-code text-xs sm:text-sm px-3 py-2 focus:border-[#d5ff60]"
          />

          <div className="space-y-2.5">
            <div>
              <span className="block font-mono-code text-[10px] uppercase text-[#bcbacb] mb-1">
                Mots simples (1-gram)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ngramPreview.unigrams.map((u, idx) => (
                  <span
                    key={`${u}-${idx}`}
                    className="px-2 py-0.5 rounded-xs border border-[#443e58] bg-[#211e2d] text-white font-mono-code text-xs"
                  >
                    {u}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="block font-mono-code text-[10px] uppercase text-[#d5ff60] mb-1">
                Paires de mots (2-gram) {ngramRange === '1,1' ? '· Désactivées' : ''}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ngramPreview.bigrams.map((b, idx) => (
                  <span
                    key={`${b}-${idx}`}
                    className={`px-2 py-0.5 rounded-xs border font-mono-code text-xs font-semibold ${
                      ngramRange === '1,2'
                        ? 'border-[#d5ff60]/45 bg-[#242c1a] text-[#d5ff60]'
                        : 'border-[#332e44] bg-[#14131e] text-[#6d6584] line-through'
                    }`}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
