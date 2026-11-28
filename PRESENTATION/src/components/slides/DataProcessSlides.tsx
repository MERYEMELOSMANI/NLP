import React, { useState } from 'react';
import { CreditCard, EyeOff, FileText, Home, Landmark, Lock, Receipt, UserCheck } from 'lucide-react';
import { ANNUAL_COMPLAINTS_APPROX, PRODUCT_METRICS, PRODUCT_PALETTE, SLIDES } from '../../data/presentationData';
import { SlideFrame } from '../SlideFrame';

export function ProcessTimelineSlide() {
  const slide = SLIDES[4];
  const [activeStage, setActiveStage] = useState(0);

  const stages = [
    {
      step: '01',
      title: 'Streaming 250k',
      detail: 'Lecture par blocs du CSV Kaggle (3,08 Go, 6 colonnes). Audit initial sur 200 000 lignes : 182 270 récits vides (91,1 %) et 336 États manquants.',
    },
    {
      step: '02',
      title: 'Filtrage & Dédup',
      detail: 'Suppression des récits nuls, filtrage des 5 produits bancaires, drop_duplicates et State.fillna("Unknown") → 486 416 textes valides.',
    },
    {
      step: '03',
      title: 'Tirage stratifié',
      detail: 'Échantillon stratifié selon Product (20 000 récits, clean_bank_complaints.csv) pour préserver la classe Carte (5,19 %).',
    },
    {
      step: '04',
      title: 'Nettoyage & 80/20',
      detail: 'Regex clean_text (SVM) vs brut (Gemini), seuil word_count ≥ 5 (19 969 récits), puis split stratifié 15 975 / 3 994.',
    },
    {
      step: '05',
      title: 'Modèles NLP',
      detail: 'TF-IDF (15 000 bigrammes) + benchmark 3 algorithmes → LinearSVC balanced retenu à 89,73 %.',
    },
    {
      step: '06',
      title: 'Gemini & BankPulse',
      detail: 'Chargement joblib (.pkl), bascule Flash automatique et fiche JSON structurée sous validation humaine.',
    },
  ];

  const funnelSteps = [
    { label: 'CSV Kaggle CFPB (91,1 % vides)', val: '3,08 Go', width: 380, color: '#0A1628' },
    { label: '5 produits dédupliqués', val: '486 416', width: 320, color: '#1E3A5F' },
    { label: 'Tirage stratifié (seed=42)', val: '20 000', width: 255, color: '#0D9488' },
    { label: 'Filtre qualité (≥ 5 mots)', val: '19 969', width: 215, color: '#059669' },
    { label: 'Split Train / Test (80/20)', val: '15 975 · 3 994', width: 185, color: '#0284C7' },
  ];

  return (
    <SlideFrame
      slideNum="05"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Pipeline de collecte Kaggle (3,08 Go), entonnoir de filtrage et accélération des volumes 2022–2023."
    >
      {/* Interactive 6-Node Connected Pipeline Ribbon */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {stages.map((st, idx) => {
            const isActive = activeStage === idx;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  isActive
                    ? 'bg-[#0A1628] text-white shadow-sm'
                    : 'bg-slate-100/90 text-[#0A1628] hover:bg-slate-200/80'
                }`}
              >
                <span className="font-mono text-[11px] font-bold text-[#34D399] block">
                  Étape {st.step}
                </span>
                <span className="text-xs font-semibold block mt-0.5 truncate">{st.title}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#F0FDFA] ring-1 ring-[#0D9488]/25 px-4 py-2.5 text-xs sm:text-sm text-[#0A1628]">
          <strong className="text-[#0F766E]">{stages[activeStage].title} : </strong>
          {stages[activeStage].detail}
        </div>
      </div>

      {/* Graphic Duo: Geometric Trapezoid Funnel SVG + Smooth Area Surge Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: True Trapezoid Volumetric Funnel SVG */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between mb-2">
            <h2 className="font-display text-base font-bold text-[#0A1628]">
              Entonnoir volumétrique des données CFPB
            </h2>
            <span className="font-mono text-xs text-slate-500">chunksize = 250 000</span>
          </div>

          <svg
            viewBox="0 0 560 215"
            className="w-full h-auto"
            role="img"
            aria-label="Entonnoir des données : 3,08 Go bruts, 486 416 textes valides, 20 000 stratifiés, 19 969 filtrés, 15 975 train et 3 994 test"
          >
            {funnelSteps.map((step, i) => {
              const y = i * 42 + 6;
              const nextW = funnelSteps[i + 1]?.width ?? step.width - 24;
              const x1 = (396 - step.width) / 2;
              const x2 = x1 + step.width;
              const nx1 = (396 - nextW) / 2;
              const nx2 = nx1 + nextW;
              return (
                <g key={step.label}>
                  <polygon
                    points={`${x1},${y} ${x2},${y} ${nx2},${y + 34} ${nx1},${y + 34}`}
                    fill={step.color}
                  />
                  <text
                    x="198"
                    y={y + 21}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill="#FFFFFF"
                  >
                    {step.label}
                  </text>
                  <text
                    x="410"
                    y={y + 21}
                    fontSize="12"
                    fontWeight="700"
                    fill="#0A1628"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {step.val}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Smooth Area Trend Chart (2015 → 2023) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0A1628] text-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Chronologie des plaintes (2015 → 2023)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Doublement brutal entre 2022 (~2 400) et 2023 (~5 000) dans l’échantillon
            </p>
          </div>

          <svg
            viewBox="0 0 380 175"
            className="w-full h-auto my-2"
            role="img"
            aria-label="Courbe temporelle 2015 à 2023 montrant l'envolée de 2400 à près de 5000 réclamations"
          >
            <defs>
              <linearGradient id="surgeArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {/* Horizontal grid lines */}
            {[35, 75, 115, 145].map((gy) => (
              <line key={gy} x1="34" y1={gy} x2="355" y2={gy} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            ))}
            {/* Area + Line */}
            <path
              d="M 42 138 L 80 132 L 118 128 L 156 124 L 194 118 L 232 108 L 270 96 L 308 88 L 346 28 L 346 145 L 42 145 Z"
              fill="url(#surgeArea)"
            />
            <path
              d="M 42 138 L 80 132 L 118 128 L 156 124 L 194 118 L 232 108 L 270 96 L 308 88 L 346 28"
              fill="none"
              stroke="#34D399"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Key Points: 2022 & 2023 */}
            <circle cx="308" cy="88" r="5" fill="#38BDF8" stroke="#0A1628" strokeWidth="2" />
            <text x="292" y="76" textAnchor="end" fontSize="11" fontWeight="700" fill="#38BDF8" fontFamily="JetBrains Mono, monospace">
              ≈ 2 400
            </text>
            <circle cx="346" cy="28" r="6" fill="#34D399" stroke="#0A1628" strokeWidth="2" />
            <text x="346" y="16" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#34D399" fontFamily="JetBrains Mono, monospace">
              ~ 5 000
            </text>

            {/* Year labels */}
            <text x="42" y="162" textAnchor="middle" fontSize="10" fill="#94A3B8">2015</text>
            <text x="194" y="162" textAnchor="middle" fontSize="10" fill="#94A3B8">2019</text>
            <text x="308" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#38BDF8">2022</text>
            <text x="346" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#34D399">2023</text>
          </svg>

          <p className="text-xs text-slate-300 leading-relaxed">
            Cette accélération brutale confirme la nécessité d’un tri NLP automatisé dès l’entrée.
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}

export function DataProtectionSlide() {
  const slide = SLIDES[5];
  const [layer, setLayer] = useState<'cfpb' | 'pipeline' | 'human'>('cfpb');

  const layers = {
    cfpb: {
      icon: EyeOff,
      title: 'Couche 1 · Masquage CFPB (XXXX) & Champs',
      summary:
        'Avant publication Kaggle, le CFPB remplace toute donnée identifiante (noms, comptes, téléphones) par des jetons XXXX.',
      bullets: [
        '336 États absents normalisés via State.fillna("Unknown") ; aucune identité nominative présente dans le corpus.',
        'Regex SVM : re.sub(r"x{2,}", "", text) retire aussi ces masques avant vectorisation TF-IDF.',
      ],
    },
    pipeline: {
      icon: Lock,
      title: 'Couche 2 · Clé GEMINI_API_KEY & Isolation joblib',
      summary:
        'Les artefacts SVM persistés (joblib) ne stockent aucune donnée client et le connecteur Gemini protège la clé API.',
      bullets: [
        'Clé chargée exclusivement via variable d’environnement os.getenv("GEMINI_API_KEY") (zéro secret en dur).',
        'Bascule automatique call_gemini_with_fallback() : 2.5-flash → flash-latest → flash-lite-latest sur erreur 404/503.',
      ],
    },
    human: {
      icon: UserCheck,
      title: 'Couche 3 · Garde-fou Humain (100 % relu)',
      summary:
        'FinSight rédige le brouillon mais interdit tout envoi autonome : le conseiller valide faits et délais promis.',
      bullets: [
        'Contrôle systématique des délais engagés (« within the next 3 business days ») et du niveau d’urgence.',
        'Score relatif softmax(decision_function) affiché pour alerter si deux produits sont proches.',
      ],
    },
  };

  const ActiveIcon = layers[layer].icon;

  return (
    <SlideFrame
      slideNum="06"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Trois boucliers successifs protégeant la confidentialité des clients de la source brute jusqu’à l’écran."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left: Interactive 3-Ring Concentric Security Shield SVG (replaces static glass photo) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0A1628] text-white p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">Architecture de défense à 3 anneaux</span>
            <span className="font-mono text-[#34D399]">Cliquer un anneau</span>
          </div>

          <svg
            viewBox="0 0 340 250"
            className="w-full h-auto"
            role="img"
            aria-label="Bouclier concentrique à 3 niveaux : Source XXXX, Pipeline GEMINI_API_KEY, Validation Humaine"
          >
            {/* Ring 1: CFPB */}
            <circle
              cx="170"
              cy="128"
              r="112"
              fill={layer === 'cfpb' ? 'rgba(13, 148, 136, 0.20)' : 'rgba(255,255,255,0.03)'}
              stroke={layer === 'cfpb' ? '#34D399' : '#334155'}
              strokeWidth={layer === 'cfpb' ? '3' : '1.5'}
              className="cursor-pointer transition-all"
              onClick={() => setLayer('cfpb')}
            />
            <rect x="64" y="29" width="212" height="18" rx="4" fill="#0A1628" opacity="0.88" />
            <text x="170" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={layer === 'cfpb' ? '#34D399' : '#94A3B8'}>
              01 · Source CFPB (Masquage XXXX)
            </text>

            {/* Ring 2: Pipeline */}
            <circle
              cx="170"
              cy="128"
              r="76"
              fill={layer === 'pipeline' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.03)'}
              stroke={layer === 'pipeline' ? '#38BDF8' : '#334155'}
              strokeWidth={layer === 'pipeline' ? '3' : '1.5'}
              className="cursor-pointer transition-all"
              onClick={() => setLayer('pipeline')}
            />
            <rect x="82" y="64" width="176" height="18" rx="4" fill="#0A1628" opacity="0.88" />
            <text x="170" y="77" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={layer === 'pipeline' ? '#38BDF8' : '#94A3B8'}>
              02 · joblib + GEMINI_API_KEY
            </text>

            {/* Core 3: Human */}
            <circle
              cx="170"
              cy="128"
              r="40"
              fill={layer === 'human' ? '#0D9488' : '#132642'}
              stroke={layer === 'human' ? '#FFFFFF' : '#475569'}
              strokeWidth="2"
              className="cursor-pointer transition-all"
              onClick={() => setLayer('human')}
            />
            <text x="170" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
              03 · Humain
            </text>
            <text x="170" y="140" textAnchor="middle" fontSize="9.5" fill="#CCFBF1">
              100 % relu
            </text>
          </svg>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'cfpb', label: '01. CFPB XXXX' },
                { id: 'pipeline', label: '02. Clé & API' },
                { id: 'human', label: '03. Humain' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setLayer(btn.id)}
                className={`py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  layer === btn.id
                    ? 'bg-[#34D399] text-[#08121E]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Active Layer Detail + Visual Redaction Flow */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <ActiveIcon className="w-4 h-4" aria-hidden="true" />
              <span>Mécanisme actif</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0A1628]">{layers[layer].title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{layers[layer].summary}</p>
            <ul className="space-y-2 pt-3 border-t border-slate-200 text-sm text-[#0A1628]">
              {layers[layer].bullets.map((b, i) => (
                <li key={i} className="leading-relaxed">
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual Bank Card & Account Redaction Strip */}
          <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Anonymisation des données bancaires client (CFPB)</span>
              <span className="font-mono text-[#0F766E]">IBAN / Carte / Identité</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="rounded-lg bg-amber-50/80 ring-1 ring-amber-200 p-3 flex items-center gap-3">
                <svg viewBox="0 0 46 32" className="w-11 h-8 shrink-0" aria-hidden="true">
                  <rect x="1" y="1" width="44" height="30" rx="5" fill="#78350F" />
                  <rect x="7" y="9" width="9" height="7" rx="1.5" fill="#FBBF24" />
                  <text x="7" y="25" fontSize="6.5" fill="#FEF3C7" fontFamily="monospace">4592-8810</text>
                </svg>
                <div>
                  <span className="text-[#B45309] font-semibold block">Avant publication</span>
                  <p className="text-slate-700 text-[11px]">“Acct #4592-8810 · John Doe”</p>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50/80 ring-1 ring-emerald-200 p-3 flex items-center gap-3">
                <svg viewBox="0 0 46 32" className="w-11 h-8 shrink-0" aria-hidden="true">
                  <rect x="1" y="1" width="44" height="30" rx="5" fill="#0A1628" />
                  <rect x="7" y="9" width="9" height="7" rx="1.5" fill="#34D399" />
                  <text x="7" y="25" fontSize="6.5" fill="#34D399" fontFamily="monospace">XXXX-XXXX</text>
                </svg>
                <div>
                  <span className="text-[#0F766E] font-semibold block">Corpus Kaggle masqué</span>
                  <p className="text-[#0A1628] font-semibold text-[11px]">“Acct XXXX · XXXX”</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-200">
            <div>
              <p className="font-mono text-lg font-bold text-[#0D9488]">0 PII</p>
              <p className="text-xs text-slate-500">dans les poids SVM</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-[#0A1628]">GEMINI_API_KEY</p>
              <p className="text-xs text-slate-500">variable d’environnement</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-[#0D9488]">100 %</p>
              <p className="text-xs text-slate-500">validation humaine</p>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

export function EdaInvestigationSlide() {
  const slide = SLIDES[6];
  const [chartTab, setChartTab] = useState<'timeline' | 'byProduct'>('timeline');
  const [activeYearIdx, setActiveYearIdx] = useState<number>(8);

  const annualSeries = ANNUAL_COMPLAINTS_APPROX.map(({ year, label, count }) => ({
    year,
    approx: label,
    val: count,
  }));

  // Per-product length ranges (< 600 words) matching Notebook Cell 4 right-hand boxplot
  const productBoxplots = [
    { label: 'Recouvrement', min: 5, q1: 55, med: 110, q3: 185, whisker: 375, color: PRODUCT_PALETTE.debt },
    { label: 'Crédit immobilier', min: 10, q1: 105, med: 180, q3: 300, whisker: 575, color: PRODUCT_PALETTE.mortgage },
    { label: 'Compte bancaire', min: 5, q1: 80, med: 145, q3: 250, whisker: 505, color: PRODUCT_PALETTE.account },
    { label: 'Dossier de crédit', min: 5, q1: 55, med: 95, q3: 175, whisker: 335, color: PRODUCT_PALETTE['credit-report'] },
    { label: 'Carte de crédit', min: 5, q1: 75, med: 140, q3: 235, whisker: 465, color: PRODUCT_PALETTE['credit-card'] },
  ];

  const toX = (i: number) => 46 + i * 44;
  const toY = (v: number) => 168 - ((v - 1000) / 4200) * 138;
  const polyPoints = annualSeries.map((pt, i) => `${toX(i)},${toY(pt.val).toFixed(1)}`).join(' ');
  const areaPath = `M ${toX(0)},168 ${annualSeries
    .map((pt, i) => `L ${toX(i)},${toY(pt.val).toFixed(1)}`)
    .join(' ')} L ${toX(annualSeries.length - 1)},168 Z`;

  return (
    <SlideFrame
      slideNum="07"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Investigation statistique sur 20 000 dossiers stratifiés (issus de 486 416 récits valides)."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Product Horizontal Bar Chart + Global Word Length Boxplot */}
        <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0A1628]">
                1. Répartition des 5 produits (ratio 8,6 : 1)
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                20 000 tirés / 486 416 bruts
              </span>
            </div>

            <div className="space-y-2">
              {PRODUCT_METRICS.map((p) => {
                const Icon =
                  p.id === 'debt'
                    ? Receipt
                    : p.id === 'mortgage'
                      ? Home
                      : p.id === 'account'
                        ? Landmark
                        : p.id === 'credit-report'
                          ? FileText
                          : CreditCard;
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A1628]">
                        <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: p.color }} aria-hidden="true" />
                        <span>
                          {p.labelFr}{' '}
                          <span className="font-normal text-slate-500">({p.labelEn})</span>
                        </span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#0A1628] whitespace-nowrap">
                        {p.sampleCount.toLocaleString('fr-FR')} ({p.exactSharePct.toFixed(2).replace('.', ',')} %)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(p.exactSharePct / 50) * 100}%`,
                          backgroundColor: p.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Global Boxplot + Skew Density Curve SVG */}
          <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0A1628]">
                2. Distribution globale des longueurs (en mots)
              </h2>
              <span className="font-mono text-xs font-semibold text-[#0D9488] tabular-nums">
                Moy. 199,82 · Std 234,20
              </span>
            </div>

            <svg
              viewBox="0 0 540 112"
              className="w-full h-auto"
              role="img"
              aria-label="Courbe asymétrique et boîte à moustaches : min 0, Q1 70, médiane 134, moyenne 199.82, Q3 246, max 4906 mots"
            >
              <path
                d="M 28 80 Q 90 18, 165 32 T 320 70 T 508 80 Z"
                fill="rgba(13, 148, 136, 0.12)"
              />
              <line x1="28" y1="60" x2="430" y2="60" stroke="#94A3B8" strokeWidth="2" />
              <line x1="430" y1="60" x2="508" y2="60" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="28" y1="46" x2="28" y2="74" stroke="#D97706" strokeWidth="2.5" />
              <text x="28" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
                Min 0
              </text>
              <rect x="105" y="36" width="213" height="48" rx="6" fill="#CCFBF1" stroke="#0D9488" strokeWidth="1.8" />
              <line x1="176" y1="28" x2="176" y2="86" stroke="#0A1628" strokeWidth="3" />
              <text x="176" y="19" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0A1628" fontFamily="JetBrains Mono, monospace">
                Médiane : 134
              </text>
              <text x="105" y="103" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569" fontFamily="JetBrains Mono, monospace">
                Q1 = 70
              </text>
              <text x="318" y="103" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569" fontFamily="JetBrains Mono, monospace">
                Q3 = 246
              </text>
              <circle cx="264" cy="60" r="5" fill="#D97706" />
              <text x="274" y="19" textAnchor="start" fontSize="10.5" fontWeight="700" fill="#D97706">
                Moy. 199,82
              </text>
              <circle cx="508" cy="60" r="4.5" fill="#0A1628" />
              <text x="512" y="42" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0A1628" fontFamily="JetBrains Mono, monospace">
                Max : 4 906
              </text>
            </svg>

            <p className="text-xs text-slate-600">
              Un minimum à <strong>0 mot</strong> après retrait des masques motive le filtre{' '}
              <code className="font-mono font-semibold text-[#0D9488]">word_count ≥ 5</code> (−31 dossiers).
            </p>
          </div>
        </div>

        {/* Right: Theme-matched Interactive Dark-Navy EDA Charts (no ugly screenshots) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0A1628] text-white p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                {chartTab === 'timeline'
                  ? '3. Évolution annuelle (2015–2023)'
                  : '3. Longueur par produit (< 600 mots)'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {chartTab === 'timeline'
                  ? 'Doublement brutal entre 2022 et 2023 dans l’échantillon'
                  : 'Dispersion des récits selon les 5 produits CFPB'}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setChartTab('timeline')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartTab === 'timeline' ? 'bg-[#34D399] text-[#08121E]' : 'text-slate-300 hover:text-white'
                }`}
              >
                2015–2023
              </button>
              <button
                type="button"
                onClick={() => setChartTab('byProduct')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartTab === 'byProduct' ? 'bg-[#34D399] text-[#08121E]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Par produit
              </button>
            </div>
          </div>

          {chartTab === 'timeline' ? (
            <div className="space-y-3 my-auto">
              <svg
                viewBox="0 0 430 198"
                className="w-full h-auto"
                role="img"
                aria-label="Courbe annuelle 2015 à 2023 : plateau autour de 1800 puis hausse de 2400 en 2022 à près de 5000 en 2023"
              >
                <defs>
                  <linearGradient id="edaAnnualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#34D399" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {[1500, 2500, 3500, 5000].map((tick) => {
                  const gy = toY(tick);
                  return (
                    <g key={tick}>
                      <line x1="40" y1={gy} x2="412" y2={gy} stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                      <text x="34" y={gy + 3.5} textAnchor="end" fontSize="9.5" fill="#94A3B8" fontFamily="JetBrains Mono, monospace">
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <path d={areaPath} fill="url(#edaAnnualGrad)" />
                <polyline
                  points={polyPoints}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {annualSeries.map((pt, i) => {
                  const cx = toX(i);
                  const cy = toY(pt.val);
                  const isSel = activeYearIdx === i;
                  const isPeak = i >= 7;
                  return (
                    <g
                      key={pt.year}
                      onClick={() => setActiveYearIdx(i)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSel ? 6.5 : 4}
                        fill={isSel ? '#FFFFFF' : isPeak ? '#38BDF8' : '#34D399'}
                        stroke="#0A1628"
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y="187"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isSel ? '700' : '500'}
                        fill={isSel ? '#34D399' : '#94A3B8'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pt.year}
                      </text>
                    </g>
                  );
                })}

                {/* Highlight badge for selected point */}
                <g>
                  <rect
                    x={Math.min(316, Math.max(48, toX(activeYearIdx) - 42))}
                    y={Math.max(6, toY(annualSeries[activeYearIdx].val) - 28)}
                    width="84"
                    height="20"
                    rx="5"
                    fill="#132642"
                    stroke="#34D399"
                    strokeWidth="1.2"
                  />
                  <text
                    x={Math.min(358, Math.max(90, toX(activeYearIdx)))}
                    y={Math.max(19, toY(annualSeries[activeYearIdx].val) - 14.5)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#34D399"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {annualSeries[activeYearIdx].approx}
                  </text>
                </g>
              </svg>

              <div className="rounded-xl bg-[#11233A] ring-1 ring-white/10 p-3 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-300">
                  Année <strong className="text-white">{annualSeries[activeYearIdx].year}</strong> :{' '}
                  <span className="font-mono font-bold text-[#34D399]">{annualSeries[activeYearIdx].approx}</span> plaintes
                </span>
                <span className="font-mono text-[#38BDF8] font-semibold whitespace-nowrap">
                  ×2 entre 2022 et 2023
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3 my-auto">
              <svg
                viewBox="0 0 430 198"
                className="w-full h-auto"
                role="img"
                aria-label="Boîtes à moustaches par produit sous 600 mots : Immobilier le plus long, Dossier de crédit le plus court"
              >
                {[0, 150, 300, 450, 600].map((tick) => {
                  const gx = 128 + (tick / 600) * 284;
                  return (
                    <g key={tick}>
                      <line x1={gx} y1="10" x2={gx} y2="170" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                      <text x={gx} y="186" textAnchor="middle" fontSize="9.5" fill="#94A3B8" fontFamily="JetBrains Mono, monospace">
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {productBoxplots.map((bp, i) => {
                  const y = 26 + i * 31;
                  const scale = (w: number) => 128 + (w / 600) * 284;
                  return (
                    <g key={bp.label}>
                      <text x="120" y={y + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#E2E8F0">
                        {bp.label}
                      </text>
                      {/* Whisker line */}
                      <line x1={scale(bp.min)} y1={y} x2={scale(bp.whisker)} y2={y} stroke="#64748B" strokeWidth="1.8" />
                      <line x1={scale(bp.min)} y1={y - 6} x2={scale(bp.min)} y2={y + 6} stroke="#94A3B8" strokeWidth="1.8" />
                      <line x1={scale(bp.whisker)} y1={y - 6} x2={scale(bp.whisker)} y2={y + 6} stroke="#94A3B8" strokeWidth="1.8" />
                      {/* IQR Box */}
                      <rect
                        x={scale(bp.q1)}
                        y={y - 9}
                        width={Math.max(8, scale(bp.q3) - scale(bp.q1))}
                        height="18"
                        rx="4"
                        fill={bp.color}
                        fillOpacity="0.28"
                        stroke={bp.color}
                        strokeWidth="1.8"
                      />
                      {/* Median line */}
                      <line x1={scale(bp.med)} y1={y - 9} x2={scale(bp.med)} y2={y + 9} stroke="#FFFFFF" strokeWidth="2.5" />
                    </g>
                  );
                })}
              </svg>

              <div className="rounded-xl bg-[#11233A] ring-1 ring-white/10 p-3 text-xs text-slate-300 leading-relaxed">
                Le <strong className="text-[#38BDF8]">Crédit immobilier</strong> rédige les dossiers les plus longs, tandis que <strong className="text-white">Dossier de crédit</strong> et <strong className="text-[#34D399]">Recouvrement</strong> restent plus concis.
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-400">
            Source : Notebook Kaggle Cellule 4 · 20 000 plaintes stratifiées (<code className="font-mono text-[#34D399]">seed=42</code>).
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}
