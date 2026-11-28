import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  Database,
  FileWarning,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { CHAPTERS, SLIDES } from '../../data/presentationData';
import PresentationArtwork from '../PresentationArtwork';
import { SlideFrame } from '../SlideFrame';

interface CoverSlideProps {
  onStart: () => void;
  onGoToSlide: (index: number) => void;
}

export function CoverSlide({ onStart, onGoToSlide }: CoverSlideProps) {
  return (
    <section
      aria-label="Couverture FinSight Analytics"
      className="slide-enter relative w-full rounded-2xl overflow-hidden bg-[#0A1628] text-white ring-1 ring-white/12 shadow-[0_24px_60px_-15px_rgba(4,12,24,0.65)] deck-dark-grid"
    >
      <div className="cover-layout">
        <div className="cover-copy">
          <p className="cover-kicker">Master IASDO <span> / </span> NLP &amp; IA générative</p>
          <div><p className="cover-brand">FinSight Analytics</p>
          <h1>À qui confier<br />cette <em>réclamation ?</em></h1></div>
          <p className="cover-intro">Un client reçoit une relance par SMS pour une dette qu’il conteste. Comment orienter son dossier et préparer une réponse que le conseiller pourra vérifier ?</p>
          <div className="flex flex-wrap items-center gap-5">
            <button onClick={onStart} className="cover-action">Démarrer la soutenance <ArrowRight size={17}/></button>
            <button onClick={() => onGoToSlide(13)} className="cover-link">Accéder à la démo ↗</button>
          </div>
          <div className="classic-cover-credits">
            <p>Présenté par</p>
            <strong>Nissrine BESTOUT · Meryem EL OSMANI</strong>
            <p>Encadrement · Pr. Haloui</p>
          </div>
        </div>
        <figure className="cover-figure"><PresentationArtwork variant="cover"/>
          <figcaption><span>Corpus CFPB</span><strong>486 416</strong><small>récits dans les cinq catégories étudiées</small></figcaption>
        </figure>
      </div>
    </section>
  );
}

interface TocSlideProps {
  onGoToSlide: (index: number) => void;
}

const CHAPTER_ICONS = [
  Target,
  Database,
  BarChart3,
  Layers,
  Cpu,
  GitBranch,
  Bot,
];

export function TocSlide({ onGoToSlide }: TocSlideProps) {
  const slide = SLIDES[1];

  return (
    <SlideFrame
      slideNum="02"
      chapterLabel={slide.chapterLabel}
      title="Architecture de la démarche scientifique"
      subtitle="Sept chapitres visuels, du litige SMS non traité jusqu’à l’application BankPulse (React + Express) et son protocole d’audit."
    >
      {/* Visual Keynote 7-Node Connected Pipeline Map */}
      <div className="relative space-y-3.5">
        {/* Top Row: Chapters 01 to 04 */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CHAPTERS.slice(0, 4).map((chap, idx) => {
            const Icon = CHAPTER_ICONS[idx];
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => onGoToSlide(chap.startSlideIndex)}
                className="group relative flex flex-col justify-between rounded-xl bg-slate-50/90 hover:bg-[#F0FDFA] p-4 text-left ring-1 ring-slate-200/80 hover:ring-[#0D9488] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488]"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A1628] text-white group-hover:bg-[#0D9488] transition-colors">
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono tabular-nums text-xs font-bold text-[#0D9488]">
                    {chap.number}
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-[15px] font-bold text-[#0A1628] group-hover:text-[#0D9488] transition-colors leading-snug">
                    {chap.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                    {chap.subtitle}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-[#0D9488]">
                  <span>Diapo {String(chap.startSlideIndex + 1).padStart(2, '0')}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Flow Connector SVG between Tier 1 and Tier 2 */}
        <div className="hidden lg:flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 900 22" className="w-full max-w-[900px] h-5">
            <path
              d="M 110 4 L 790 4 C 830 4, 830 18, 790 18 L 160 18"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <circle cx="110" cy="4" r="3.5" fill="#0D9488" />
            <circle cx="340" cy="4" r="3.5" fill="#0D9488" />
            <circle cx="565" cy="4" r="3.5" fill="#0D9488" />
            <circle cx="790" cy="4" r="3.5" fill="#0D9488" />
            <circle cx="160" cy="18" r="3.5" fill="#1D4ED8" />
            <circle cx="450" cy="18" r="3.5" fill="#1D4ED8" />
            <circle cx="740" cy="18" r="3.5" fill="#059669" />
          </svg>
        </div>

        {/* Bottom Row: Chapters 05 to 07 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CHAPTERS.slice(4).map((chap, idx) => {
            const Icon = CHAPTER_ICONS[idx + 4];
            const isFinal = idx === 2;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => onGoToSlide(chap.startSlideIndex)}
                className={`group flex flex-col justify-between rounded-xl p-5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  isFinal
                    ? 'bg-[#0A1628] text-white ring-1 ring-[#0A1628] hover:ring-[#34D399]'
                    : 'bg-slate-50/90 hover:bg-[#F0FDFA] text-[#0A1628] ring-1 ring-slate-200/80 hover:ring-[#0D9488]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isFinal
                        ? 'bg-[#34D399] text-[#08121E]'
                        : 'bg-[#0A1628] text-white group-hover:bg-[#0D9488]'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`font-mono tabular-nums text-xs font-bold ${
                      isFinal ? 'text-[#34D399]' : 'text-[#0D9488]'
                    }`}
                  >
                    {chap.number}
                  </span>
                </div>
                <div>
                  <h2
                    className={`font-display text-base font-bold transition-colors leading-snug ${
                      isFinal
                        ? 'text-white group-hover:text-[#34D399]'
                        : 'text-[#0A1628] group-hover:text-[#0D9488]'
                    }`}
                  >
                    {chap.title}
                  </h2>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      isFinal ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {chap.subtitle}
                  </p>
                </div>
                <div
                  className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                    isFinal
                      ? 'border-white/15 text-[#34D399]'
                      : 'border-slate-200/70 text-slate-600 group-hover:text-[#0D9488]'
                  }`}
                >
                  <span>Diapo {String(chap.startSlideIndex + 1).padStart(2, '0')}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </SlideFrame>
  );
}

export function ProblemSlide() {
  const slide = SLIDES[2];
  const [selectedSignal, setSelectedSignal] = useState<'canal' | 'objet' | 'delai'>('delai');

  const signalDetails = {
    canal: {
      title: 'Canal & Répétition (« keeps contacting me by SMS »)',
      desc: 'Relance automatisée répétée : indice fort vers le recouvrement, souvent noyé dans une narration longue et émotionnelle.',
      routeTarget: 'Recouvrement',
    },
    objet: {
      title: 'Objet du litige (« medical debt »)',
      desc: 'Créance médicale cédée à un tiers (Wakefield Associates). Sans NLP, le tri manuel confond facture santé, carte et recouvrement.',
      routeTarget: 'Recouvrement',
    },
    delai: {
      title: 'Délai légal critique (« > 45 days ago »)',
      desc: 'Attente > 45 jours après demande écrite de justification : risque réglementaire FDCPA élevé que le Regex SVM seul supprime.',
      routeTarget: 'Alerte FDCPA',
    },
  };

  return (
    <SlideFrame
      slideNum="03"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Pourquoi le tri manuel des réclamations sature face à des récits longs et réglementairement sensibles."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left: Interactive Customer Narrative Breakdown */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Extrait réel de réclamation · Cas fil rouge</span>
            <span className="font-mono text-[#0A1628]">Langue : EN</span>
          </div>

          <blockquote className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-5 sm:p-6 font-display text-xl sm:text-2xl leading-[1.4] text-[#0A1628]">
            “
            <button
              type="button"
              onClick={() => setSelectedSignal('canal')}
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                selectedSignal === 'canal'
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#99F6E4]'
              }`}
            >
              Wakefield Associates keeps contacting me by SMS
            </button>{' '}
            about a{' '}
            <button
              type="button"
              onClick={() => setSelectedSignal('objet')}
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                selectedSignal === 'objet'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#DBEAFE] text-[#1E40AF] hover:bg-[#BFDBFE]'
              }`}
            >
              medical debt
            </button>
            … I sent a written verification request and have waited{' '}
            <button
              type="button"
              onClick={() => setSelectedSignal('delai')}
              className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                selectedSignal === 'delai'
                  ? 'bg-[#D97706] text-white'
                  : 'bg-[#FEF3C7] text-[#B45309] hover:bg-[#FDE68A]'
              }`}
            >
              more than 45 days
            </button>
            .”
          </blockquote>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'canal', label: '1. Canal SMS' },
                { id: 'objet', label: '2. Dette médicale' },
                { id: 'delai', label: '3. Délai > 45 jours' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSelectedSignal(btn.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSignal === btn.id
                    ? btn.id === 'delai'
                      ? 'bg-[#D97706] text-white'
                      : btn.id === 'objet'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#0D9488] text-white'
                    : 'bg-slate-100 text-[#0A1628] hover:bg-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200/80 p-4 space-y-1">
            <p className="text-sm font-semibold text-[#0A1628]">
              {signalDetails[selectedSignal].title}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {signalDetails[selectedSignal].desc}
            </p>
          </div>
        </div>

        {/* Right: Rich Banking Bottleneck & 5 Bank Departments Infographic */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1628] text-white p-6 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Goulot d’étranglement du service client bancaire
            </span>
            <span className="font-mono text-[#34D399]">5 métiers banque · 4 906 mots max</span>
          </div>

          <svg
            viewBox="0 0 500 235"
            className="w-full h-auto"
            role="img"
            aria-label="Infographie bancaire : réclamations clients par SMS et courrier face au tri manuel vers les 5 pôles de la banque"
          >
            {/* Left incoming client + bank SMS card */}
            <rect x="8" y="34" width="128" height="164" rx="12" fill="#132642" stroke="#334155" strokeWidth="1.2" />
            {/* Mini Bank Building pediment icon */}
            <polygon points="72,44 50,55 94,55" fill="#34D399" />
            <rect x="53" y="57" width="4" height="10" fill="#34D399" />
            <rect x="64" y="57" width="4" height="10" fill="#34D399" />
            <rect x="77" y="57" width="4" height="10" fill="#34D399" />
            <rect x="87" y="57" width="4" height="10" fill="#34D399" />
            <rect x="49" y="68" width="46" height="2.5" fill="#34D399" />
            <text x="72" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
              Plaintes Banque
            </text>

            <rect x="20" y="93" width="104" height="22" rx="4" fill="#1E3A5F" />
            <text x="72" y="108" textAnchor="middle" fontSize="9.5" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace">
              ~2 400 (2022)
            </text>
            <rect x="20" y="121" width="104" height="24" rx="4" fill="#0D9488" />
            <text x="72" y="137" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              ~5 000 (2023)
            </text>
            <text x="72" y="164" textAnchor="middle" fontSize="9.5" fill="#94A3B8">
              Doublement ×2/an
            </text>
            <text x="72" y="180" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#FBBF24">
              SMS · Courriers · Litiges
            </text>

            {/* Bottleneck funnel center */}
            <path
              d="M 142 74 L 210 98 L 210 134 L 142 158 Z"
              fill={selectedSignal === 'delai' ? '#D97706' : '#1E3A5F'}
              opacity="0.92"
            />
            <text x="176" y="113" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
              Tri
            </text>
            <text x="176" y="127" textAnchor="middle" fontSize="9.5" fill="#FDE68A">
              manuel
            </text>
            <text x="176" y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill="#F59E0B">
              Attente &gt; 45 j
            </text>

            {/* 5 Target Bank Departments with vector icons */}
            {[
              { y: 18, name: 'Recouvrement (44,7 %)', icon: 'bill', color: '#34D399' },
              { y: 60, name: 'Crédit immobilier (23,0 %)', icon: 'home', color: '#38BDF8' },
              { y: 102, name: 'Compte bancaire (17,3 %)', icon: 'bank', color: '#60A5FA' },
              { y: 144, name: 'Dossier crédit (9,9 %)', icon: 'file', color: '#94A3B8' },
              { y: 186, name: 'Carte de crédit (5,2 %)', icon: 'card', color: '#F59E0B' },
            ].map((dept, idx) => (
              <g key={dept.name}>
                <path
                  d={`M 214 116 C 254 116, 252 ${dept.y + 16}, 288 ${dept.y + 16}`}
                  fill="none"
                  stroke={idx === 0 ? '#34D399' : '#334155'}
                  strokeWidth={idx === 0 ? '2.5' : '1.4'}
                  strokeDasharray={idx === 0 ? undefined : '4 3'}
                />
                <rect
                  x="288"
                  y={dept.y}
                  width="204"
                  height="32"
                  rx="7"
                  fill={idx === 0 ? '#0F293A' : '#132238'}
                  stroke={idx === 0 ? '#34D399' : '#1E3A5F'}
                  strokeWidth={idx === 0 ? '1.6' : '1'}
                />
                {/* Banking domain mini icon */}
                {dept.icon === 'bill' && (
                  <g transform={`translate(297, ${dept.y + 8})`}>
                    <rect x="1" y="1" width="12" height="14" rx="2" fill="none" stroke={dept.color} strokeWidth="1.5" />
                    <line x1="4" y1="6" x2="10" y2="6" stroke={dept.color} strokeWidth="1.4" />
                    <line x1="4" y1="10" x2="8" y2="10" stroke={dept.color} strokeWidth="1.4" />
                  </g>
                )}
                {dept.icon === 'home' && (
                  <g transform={`translate(297, ${dept.y + 8})`}>
                    <polygon points="7,1 1,7 13,7" fill="none" stroke={dept.color} strokeWidth="1.5" strokeLinejoin="round" />
                    <rect x="3" y="7" width="8" height="7" fill="none" stroke={dept.color} strokeWidth="1.5" />
                  </g>
                )}
                {dept.icon === 'bank' && (
                  <g transform={`translate(297, ${dept.y + 8})`}>
                    <polygon points="7,1 1,5 13,5" fill={dept.color} />
                    <line x1="3" y1="6" x2="3" y2="13" stroke={dept.color} strokeWidth="1.6" />
                    <line x1="7" y1="6" x2="7" y2="13" stroke={dept.color} strokeWidth="1.6" />
                    <line x1="11" y1="6" x2="11" y2="13" stroke={dept.color} strokeWidth="1.6" />
                    <line x1="1" y1="14" x2="13" y2="14" stroke={dept.color} strokeWidth="1.6" />
                  </g>
                )}
                {dept.icon === 'file' && (
                  <g transform={`translate(297, ${dept.y + 8})`}>
                    <circle cx="7" cy="8" r="5.5" fill="none" stroke={dept.color} strokeWidth="1.5" />
                    <line x1="7" y1="8" x2="10" y2="5" stroke={dept.color} strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                )}
                {dept.icon === 'card' && (
                  <g transform={`translate(297, ${dept.y + 9})`}>
                    <rect x="0.5" y="1" width="14" height="10" rx="2" fill="none" stroke={dept.color} strokeWidth="1.5" />
                    <line x1="1" y1="4.5" x2="14" y2="4.5" stroke={dept.color} strokeWidth="1.5" />
                  </g>
                )}
                <text x="319" y={dept.y + 20} fontSize="10.5" fontWeight={idx === 0 ? '700' : '500'} fill="#FFFFFF">
                  {dept.name}
                </text>
              </g>
            ))}
          </svg>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/12 text-center">
            <div>
              <p className="font-mono tabular-nums text-lg font-bold text-white">4 906</p>
              <p className="text-[11px] text-slate-400">mots max / récit</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-lg font-bold text-[#34D399]">×2 / an</p>
              <p className="text-[11px] text-slate-400">volume 2022 → 2023</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-lg font-bold text-[#FBBF24]">&gt; 45 j</p>
              <p className="text-[11px] text-slate-400">alerte FDCPA</p>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

export function WhyAiSlide() {
  const slide = SLIDES[3];
  const [mode, setMode] = useState<'rules' | 'llm-only' | 'hybrid'>('hybrid');

  const modes = {
    rules: {
      title: 'Règles par mots-clés (Regex / Dictionnaires)',
      verdict: 'Échoue sur les recouvrements lexicaux (« credit card » vs « credit report »)',
      scores: [
        { label: 'Vitesse & coût local', val: 95, color: '#0D9488' },
        { label: 'Précision sur cas ambigus', val: 38, color: '#D97706' },
        { label: 'Traçabilité statistique', val: 32, color: '#64748B' },
        { label: 'Synthèse & rédaction EN', val: 5, color: '#D97706' },
      ],
    },
    'llm-only': {
      title: 'LLM seul en bout-en-bout',
      verdict: 'Coût API élevé et absence de matrice de confusion figée sur 3 994 dossiers',
      scores: [
        { label: 'Vitesse & coût local', val: 25, color: '#D97706' },
        { label: 'Précision sur cas ambigus', val: 82, color: '#3B82F6' },
        { label: 'Traçabilité statistique', val: 40, color: '#D97706' },
        { label: 'Synthèse & rédaction EN', val: 92, color: '#0D9488' },
      ],
    },
    hybrid: {
      title: 'Architecture hybride FinSight (SVM + Gemini)',
      verdict: 'Routage local déterministe à 89,73 % + fiche structurée vérifiée par l’humain',
      scores: [
        { label: 'Vitesse & coût local', val: 92, color: '#0D9488' },
        { label: 'Précision sur cas ambigus', val: 90, color: '#0D9488' },
        { label: 'Traçabilité statistique', val: 96, color: '#0D9488' },
        { label: 'Synthèse & rédaction EN', val: 94, color: '#1D4ED8' },
      ],
    },
  };

  const active = modes[mode];

  return (
    <SlideFrame
      slideNum="04"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Comparaison visuelle des trois approches techniques pour justifier le pipeline hybride."
    >
      {/* Segmented Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100"
          role="group"
          aria-label="Comparer les approches"
        >
          <button
            type="button"
            onClick={() => setMode('rules')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'rules' ? 'bg-white text-[#0A1628] shadow-xs' : 'text-slate-600 hover:text-[#0A1628]'
            }`}
          >
            <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
            <span>1. Règles sans IA</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('llm-only')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'llm-only' ? 'bg-white text-[#0A1628] shadow-xs' : 'text-slate-600 hover:text-[#0A1628]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>2. LLM seul</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('hybrid')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'hybrid'
                ? 'bg-[#0D9488] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0A1628]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3. Hybride FinSight (Retenu)</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
          <span>Validation humaine obligatoire avant envoi</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left: Visual 4-Axis Benchmark Bar Graphic */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0A1628]">{active.title}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{active.verdict}</p>
          </div>

          <div className="space-y-3.5">
            {active.scores.map((sc) => (
              <div key={sc.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-[#0A1628]">{sc.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-700">{sc.val} %</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${sc.val}%`, backgroundColor: sc.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Dual-Branch Hybrid Flow SVG Diagram */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0A1628] text-white p-6 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Architecture retenue : double flux complémentaire
            </span>
            <span className="font-mono text-[#34D399]">Temps réel + Contrôle</span>
          </div>

          <svg
            viewBox="0 0 600 225"
            className="w-full h-auto"
            role="img"
            aria-label="Flux parallèle : récit brut orienté vers Linear SVM et Google Gemini, convergeant vers le conseiller humain"
          >
            {/* Bezier ribbons */}
            <path
              d="M 118 112 C 175 112, 170 48, 222 48"
              fill="none"
              stroke={mode === 'llm-only' ? '#334155' : '#34D399'}
              strokeWidth={mode === 'hybrid' ? '3.5' : '1.5'}
            />
            <path
              d="M 118 112 C 175 112, 170 176, 222 176"
              fill="none"
              stroke={mode === 'rules' ? '#334155' : '#38BDF8'}
              strokeWidth={mode === 'hybrid' ? '3.5' : '1.5'}
            />
            <line
              x1="330"
              y1="82"
              x2="330"
              y2="136"
              stroke="#34D399"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <polygon points="325,131 335,131 330,140" fill="#34D399" />
            <text x="342" y="114" fontSize="10.5" fontWeight="600" fill="#34D399">
              produit prédit injecté
            </text>

            <path
              d="M 438 48 C 468 48, 468 112, 492 112"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <path
              d="M 438 176 C 468 176, 468 112, 492 112"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
            />

            {/* Input node */}
            <rect x="6" y="76" width="112" height="72" rx="10" fill="#132642" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="62" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
              Récit client
            </text>
            <text x="62" y="126" textAnchor="middle" fontSize="10" fill="#38BDF8">
              Texte brut (EN)
            </text>

            {/* Branch 1: SVM */}
            <rect
              x="222"
              y="14"
              width="216"
              height="68"
              rx="10"
              fill="#112438"
              stroke={mode === 'llm-only' ? '#334155' : '#34D399'}
              strokeWidth="1.8"
            />
            <text x="238" y="38" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
              Branche 1 · NLP Classique
            </text>
            <text x="238" y="55" fontSize="10" fill="#94A3B8">
              Regex + TF-IDF + LinearSVC
            </text>
            <text x="238" y="70" fontSize="10" fontWeight="700" fill="#34D399">
              Routage 5 produits (89,73 %)
            </text>

            {/* Branch 2: Gemini */}
            <rect
              x="222"
              y="142"
              width="216"
              height="68"
              rx="10"
              fill="#112438"
              stroke={mode === 'rules' ? '#334155' : '#38BDF8'}
              strokeWidth="1.8"
            />
            <text x="238" y="166" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
              Branche 2 · IA Générative
            </text>
            <text x="238" y="183" fontSize="10" fill="#94A3B8">
              Gemini Flash (récit brut + contexte)
            </text>
            <text x="238" y="198" fontSize="10" fontWeight="700" fill="#38BDF8">
              Fiche FR + Brouillon EN
            </text>

            {/* Human gate */}
            <rect x="492" y="70" width="102" height="84" rx="10" fill="#0D9488" />
            <text x="543" y="101" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
              Conseiller
            </text>
            <text x="543" y="118" textAnchor="middle" fontSize="10" fill="#CCFBF1">
              Relit &amp; valide
            </text>
            <text x="543" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
              avant envoi
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  );
}
