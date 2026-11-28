import React, { useState } from 'react';
import { DEMO_NARRATIVE_SAMPLES, SLIDES } from '../../data/presentationData';
import { buildTfidfTokens, simulateDualCleaning } from '../../utils/deckHelpers';
import { SlideFrame } from '../SlideFrame';

export function CleaningTreatmentSlide() {
  const slide = SLIDES[7];
  const [selectedSampleId, setSelectedSampleId] = useState<string>(DEMO_NARRATIVE_SAMPLES[0].id);
  const [customText, setCustomText] = useState<string>(DEMO_NARRATIVE_SAMPLES[0].raw);

  const cleaning = simulateDualCleaning(customText);

  const handleSelectPreset = (id: string, raw: string) => {
    setSelectedSampleId(id);
    setCustomText(raw);
  };

  return (
    <SlideFrame
      slideNum="08"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Chaque récit client alimente un double flux : normalisation Regex pour LinearSVC, texte brut pour Gemini."
    >
      {/* Interactive Input + Presets */}
      <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">
            Simulateur de double prétraitement (en direct)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_NARRATIVE_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectPreset(sample.id, sample.raw)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSampleId === sample.id && customText === sample.raw
                    ? 'bg-[#0A1628] text-white'
                    : 'bg-white text-[#0A1628] ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="cleaning-input" className="sr-only">
            Texte de réclamation à nettoyer
          </label>
          <input
            id="cleaning-input"
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-mono text-[#0A1628] focus:outline-2 focus:outline-[#0D9488]"
          />
        </div>
      </div>

      {/* Visual Dual-Stream Comparison + Post-EDA Gate Graphic */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Track A: SVM Regex */}
        <div className="rounded-2xl bg-[#F0FDFA] ring-1 ring-[#0D9488]/25 p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0F766E]">Voie A · Entrée LinearSVC</p>
              <h2 className="font-display text-lg font-bold text-[#0A1628]">Nettoyage Regex strict</h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F766E] tabular-nums">
              {cleaning.svmWordCount} mots retenus
            </span>
          </div>

          <p className="font-mono text-[11px] text-[#0F766E]">
            clean_text() : lower() → re.sub(r&apos;x&#123;2,&#125;&apos;,&apos;&apos;) → re.sub(r&apos;[^a-z\s]&apos;,&apos; &apos;)
          </p>

          <p className="font-mono text-xs sm:text-sm leading-relaxed bg-white ring-1 ring-[#0D9488]/20 rounded-xl p-3.5 text-[#0A1628] min-h-[68px] break-words">
            {cleaning.svmCleanedText || '(chaîne vide après suppression des masques et chiffres)'}
          </p>

          <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
            <div>
              <span className="text-slate-500 block">Masques XXXX</span>
              <strong className="font-mono tabular-nums text-sm text-[#0A1628]">
                {cleaning.removedMasksCount} retiré(s)
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Chiffres isolés</span>
              <strong className="font-mono tabular-nums text-sm text-[#0A1628]">
                {cleaning.removedIsolatedDigitsCount} retiré(s)
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Seuil ≥ 5 mots</span>
              <strong
                className={`font-mono text-sm ${
                  cleaning.passesLengthGate ? 'text-[#059669]' : 'text-[#D97706]'
                }`}
              >
                {cleaning.passesLengthGate ? 'VALIDÉ' : 'EXCLU (−31)'}
              </strong>
            </div>
          </div>
        </div>

        {/* Track B: Gemini Raw */}
        <div className="rounded-2xl bg-[#0A1628] text-white p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#38BDF8]">Voie B · Entrée Google Gemini</p>
              <h2 className="font-display text-lg font-bold text-white">Récit brut préservé</h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#38BDF8] tabular-nums">
              {cleaning.rawTokenCount} jetons bruts
            </span>
          </div>

          <p className="text-xs text-slate-300">
            Ponctuation, négations, montants et délais conservés pour la fiche JSON
          </p>

          <p className="font-mono text-xs sm:text-sm leading-relaxed bg-[#132642] ring-1 ring-white/15 rounded-xl p-3.5 text-slate-100 min-h-[68px] break-words">
            {cleaning.rawText}
          </p>

          <div className="text-xs pt-1">
            <span className="font-semibold text-slate-300 block mb-1">
              Signaux métier préservés :
            </span>
            {cleaning.preservedDetails.length > 0 ? (
              <p className="text-[#34D399] font-mono font-semibold">
                {cleaning.preservedDetails.join(' · ')}
              </p>
            ) : (
              <p className="text-slate-400">
                Structure grammaticale, négations et ponctuation intactes.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Visual Post-EDA Quality Gate SVG Strip */}
      <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200/80 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono tabular-nums text-lg font-bold text-[#0A1628]">20 000</span>
          <span className="text-xs text-slate-500">Tirage initial</span>
        </div>
        <div className="hidden sm:block text-[#D97706] font-mono text-xs font-bold">
          ── Filtre word_count ≥ 5 (−31 dossiers vides) ──▶
        </div>
        <div className="sm:hidden text-[#D97706] font-mono text-xs font-bold">
          Filtre word_count ≥ 5 : −31 dossiers
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono tabular-nums text-lg font-bold text-[#0D9488]">19 969 retenus</span>
          <span className="text-xs text-slate-500">Base commune des 3 modèles</span>
        </div>
      </div>
    </SlideFrame>
  );
}

export function TfidfSplitSlide() {
  const slide = SLIDES[8];
  const [phraseKey, setPhraseKey] = useState<'debt' | 'card' | 'report'>('card');

  const phrases = {
    debt: {
      label: '« debt collector »',
      sample: 'debt collector keeps contacting medical debt verification request',
      why: 'Le bigramme « debt collector » pèse fortement vers Recouvrement.',
      weights: [
        { term: 'debt collector', weight: 94, kind: 'Bigramme' },
        { term: 'medical debt', weight: 86, kind: 'Bigramme' },
        { term: 'verification', weight: 71, kind: 'Unigramme' },
        { term: 'debt', weight: 58, kind: 'Unigramme' },
      ],
    },
    card: {
      label: '« credit card »',
      sample: 'credit card statement late fee balance dispute',
      why: 'Sans bigramme, « credit » seul est ambigu entre carte de crédit et dossier de crédit.',
      weights: [
        { term: 'credit card', weight: 96, kind: 'Bigramme' },
        { term: 'late fee', weight: 82, kind: 'Bigramme' },
        { term: 'statement', weight: 68, kind: 'Unigramme' },
        { term: 'credit', weight: 34, kind: 'Ambigu' },
      ],
    },
    report: {
      label: '« credit report »',
      sample: 'credit report bureau inaccurate account dispute inquiry',
      why: 'Le bigramme « credit report » oriente directement vers Dossier de crédit.',
      weights: [
        { term: 'credit report', weight: 95, kind: 'Bigramme' },
        { term: 'bureau', weight: 79, kind: 'Unigramme' },
        { term: 'inquiry', weight: 74, kind: 'Unigramme' },
        { term: 'credit', weight: 32, kind: 'Ambigu' },
      ],
    },
  };

  const active = phrases[phraseKey];
  const { unigrams, bigrams } = buildTfidfTokens(active.sample);

  return (
    <SlideFrame
      slideNum="09"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Désambiguïsation lexicale par bigrammes TF-IDF et séparation stratifiée 80/20 sans fuite."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
        {/* Left: TF-IDF Bigram Weight Chart */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0A1628]">
              1. Pouvoir discriminant des bigrammes
            </h2>
            <span className="font-mono text-xs font-semibold text-[#0D9488]">
              max_features = 15 000
            </span>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white ring-1 ring-slate-200">
            {(Object.keys(phrases) as Array<'debt' | 'card' | 'report'>).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setPhraseKey(k)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  phraseKey === k ? 'bg-[#0D9488] text-white' : 'text-slate-600 hover:text-[#0A1628]'
                }`}
              >
                {phrases[k].label}
              </button>
            ))}
          </div>

          {/* Visual TF-IDF Weight Bars */}
          <div className="space-y-3">
            {active.weights.map((item) => (
              <div key={item.term} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs font-mono">
                  <span className="font-bold text-[#0A1628]">{item.term}</span>
                  <span className="text-slate-500">{item.kind}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${item.weight}%`,
                      backgroundColor:
                        item.kind === 'Bigramme'
                          ? '#0D9488'
                          : item.kind === 'Ambigu'
                            ? '#D97706'
                            : '#1D4ED8',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-mono text-[11px] text-[#0A1628]">
              1-gram : {unigrams.slice(0, 5).join(' · ')} | 2-gram :{' '}
              <strong className="text-[#0D9488]">{bigrams[0]}</strong>
            </p>
            <p>{active.why}</p>
          </div>
        </div>

        {/* Right: Stratified 80/20 Anti-Leakage Architecture SVG */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1628] text-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-base font-bold text-white">
              2. Séparation stratifiée 80 / 20 sans fuite
            </h2>
            <span className="font-mono text-xs text-[#34D399]">random_state = 42</span>
          </div>

          <svg
            viewBox="0 0 460 175"
            className="w-full h-auto"
            role="img"
            aria-label="Découpage 80/20 isolé : 15975 textes en fit_transform et 3994 textes en transform seul"
          >
            {/* Top 19 969 source */}
            <rect x="130" y="6" width="200" height="34" rx="8" fill="#132642" stroke="#38BDF8" strokeWidth="1.4" />
            <text x="230" y="27" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              19 969 récits (stratify=y)
            </text>

            {/* Branching paths */}
            <path d="M 190 40 C 170 62, 120 56, 110 76" fill="none" stroke="#34D399" strokeWidth="2.5" />
            <path d="M 270 40 C 290 62, 340 56, 350 76" fill="none" stroke="#38BDF8" strokeWidth="2.5" />

            {/* Firewall Divider */}
            <line x1="230" y1="68" x2="230" y2="168" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
            <text x="230" y="62" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FBBF24">
              ZÉRO FUITE
            </text>

            {/* Train box 80% */}
            <rect x="14" y="78" width="202" height="86" rx="10" fill="#0F2D36" stroke="#34D399" strokeWidth="1.8" />
            <text x="115" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill="#34D399" fontFamily="JetBrains Mono, monospace">
              80 % · 15 975 train
            </text>
            <text x="115" y="124" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              fit_transform(X_train)
            </text>
            <text x="115" y="146" textAnchor="middle" fontSize="9.5" fill="#94A3B8">
              Apprend les 15 000 poids IDF
            </text>

            {/* Test box 20% */}
            <rect x="244" y="78" width="202" height="86" rx="10" fill="#132642" stroke="#38BDF8" strokeWidth="1.8" />
            <text x="345" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill="#38BDF8" fontFamily="JetBrains Mono, monospace">
              20 % · 3 994 test
            </text>
            <text x="345" y="124" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              transform(X_test)
            </text>
            <text x="345" y="146" textAnchor="middle" fontSize="9.5" fill="#94A3B8">
              Évaluation aveugle figée
            </text>
          </svg>

          <p className="text-xs text-slate-300 leading-relaxed">
            Les proportions des 5 produits restent strictement identiques dans les deux jeux.
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}
