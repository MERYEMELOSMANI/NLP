import React, { useState } from 'react';
import {
  CONFUSION_LABELS,
  CONFUSION_MATRIX,
  MODEL_BENCHMARKS,
  PRODUCT_METRICS,
  SLIDES,
} from '../../data/presentationData';
import { computeMatrixSummary, getConfusionReading } from '../../utils/deckHelpers';
import { SlideFrame } from '../SlideFrame';

export function ModelsResultsSlide() {
  const slide = SLIDES[9];
  const [balanced, setBalanced] = useState(true);
  const summary = computeMatrixSummary(CONFUSION_MATRIX);

  return (
    <SlideFrame
      slideNum="10"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Comparaison de trois algorithmes sur les mêmes 3 994 réclamations et impact du rééquilibrage balanced."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
        {/* Left: Grouped Visual Metric Bar Chart SVG + Compact Summary */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0A1628]">
              Benchmark sur 3 994 dossiers test (Exactitude vs F1 macro)
            </h2>
            <span className="font-mono tabular-nums text-xs font-bold text-[#0D9488]">
              {summary.correct} bien routés · {summary.errors} erreurs
            </span>
          </div>

          {/* Visual Grouped Bar Chart SVG */}
          <svg
            viewBox="0 0 540 165"
            className="w-full h-auto"
            role="img"
            aria-label="Graphique comparatif : Naive Bayes 86,10 % (F1 macro 0,7050), Régression logistique 88,91 % (F1 macro 0,8466), LinearSVC 89,73 % (F1 macro 0,8515)"
          >
            {/* Baseline & Grid */}
            {[60, 70, 80, 90].map((pct) => {
              const y = 132 - ((pct - 55) / 40) * 112;
              return (
                <g key={pct}>
                  <line x1="36" y1={y} x2="520" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                  <text x="28" y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                    {pct}%
                  </text>
                </g>
              );
            })}

            {MODEL_BENCHMARKS.map((m, idx) => {
              const gx = 72 + idx * 158;
              const accH = ((m.accuracyPct - 55) / 40) * 112;
              const wf1H = ((m.weightedF1 * 100 - 55) / 40) * 112;
              const mf1H = ((m.macroF1 * 100 - 55) / 40) * 112;
              return (
                <g key={m.id}>
                  {/* Accuracy bar */}
                  <rect x={gx} y={132 - accH} width="26" height={accH} rx="4" fill={m.isWinner ? '#0A1628' : '#64748B'} />
                  <text x={gx + 13} y={126 - accH} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0A1628" fontFamily="JetBrains Mono, monospace">
                    {m.accuracyPct.toFixed(1)}
                  </text>
                  {/* Weighted F1 bar */}
                  <rect x={gx + 30} y={132 - wf1H} width="26" height={wf1H} rx="4" fill={m.isWinner ? '#0284C7' : '#94A3B8'} />
                  <text x={gx + 43} y={126 - wf1H} textAnchor="middle" fontSize="9" fontWeight="600" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
                    {(m.weightedF1 * 100).toFixed(1)}
                  </text>
                  {/* Macro F1 bar */}
                  <rect x={gx + 60} y={132 - mf1H} width="26" height={mf1H} rx="4" fill={m.isWinner ? '#0D9488' : '#D97706'} />
                  <text x={gx + 73} y={126 - mf1H} textAnchor="middle" fontSize="9" fontWeight="700" fill={m.isWinner ? '#0D9488' : '#B45309'} fontFamily="JetBrains Mono, monospace">
                    {(m.macroF1 * 100).toFixed(1)}
                  </text>

                  <text x={gx + 43} y="150" textAnchor="middle" fontSize="10.5" fontWeight={m.isWinner ? '700' : '600'} fill="#0A1628">
                    {m.id === 'nb' ? 'Naive Bayes' : m.id === 'logreg' ? 'LogReg' : 'LinearSVC (Retenu)'}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Legend & Key Takeaways */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
            <div className="flex items-center gap-4 text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0A1628]" /> Exactitude
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0284C7]" /> F1 pondéré
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0D9488]" /> F1 macro
              </span>
            </div>
            <span className="font-mono font-bold text-[#0D9488]">
              LinearSVC : 89,73 % · F1 macro 0,8515
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
            <p>
              <strong className="text-[#0A1628]">Pourquoi Linear SVM ?</strong> Sur 15 000 bigrammes TF-IDF creux, la marge maximale{' '}
              <code className="font-mono text-[#0D9488]">w_k^T x + b_k</code> généralise sans sur-apprentissage.
            </p>
            <p>
              <strong className="text-[#0A1628]">Effet balanced :</strong> le F1 macro gagne{' '}
              <span className="font-mono font-bold text-[#0D9488]">+0,1465</span> (0,7050 → 0,8515) en protégeant la classe Carte.
            </p>
          </div>
        </div>

        {/* Right: Interactive 2D Hyperplane & Support Margin Corridor SVG (replaces static art print) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0A1628] text-white p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-white">
              Géométrie de l’hyperplan
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setBalanced(false)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  !balanced ? 'bg-white text-[#0A1628]' : 'text-slate-300'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => setBalanced(true)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  balanced ? 'bg-[#34D399] text-[#08121E]' : 'text-slate-300'
                }`}
              >
                balanced
              </button>
            </div>
          </div>

          {/* Live 2D SVM Decision Boundary SVG */}
          <svg
            viewBox="0 0 340 215"
            className="w-full h-auto"
            role="img"
            aria-label="Visualisation interactive de l'hyperplan SVM entre la classe majoritaire Recouvrement et la classe minoritaire Carte"
          >
            {/* Background plane split */}
            <rect x="8" y="8" width="324" height="198" rx="10" fill="#102036" stroke="#1E3A5F" strokeWidth="1.2" />

            {/* Margin Corridor */}
            {balanced ? (
              <polygon points="105,8 235,206 285,206 155,8" fill="rgba(52, 211, 153, 0.14)" />
            ) : (
              <polygon points="180,8 295,206 328,206 213,8" fill="rgba(245, 158, 11, 0.14)" />
            )}

            {/* Decision Hyperplane */}
            {balanced ? (
              <line x1="130" y1="8" x2="260" y2="206" stroke="#34D399" strokeWidth="3" />
            ) : (
              <line x1="196" y1="8" x2="312" y2="206" stroke="#F59E0B" strokeWidth="3" />
            )}

            {/* Dashed Margin Bounds */}
            {balanced ? (
              <>
                <line x1="105" y1="8" x2="235" y2="206" stroke="#34D399" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="155" y1="8" x2="285" y2="206" stroke="#34D399" strokeWidth="1" strokeDasharray="4 4" />
              </>
            ) : (
              <>
                <line x1="180" y1="8" x2="295" y2="206" stroke="#F59E0B" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="213" y1="8" x2="328" y2="206" stroke="#F59E0B" strokeWidth="1" strokeDasharray="4 4" />
              </>
            )}

            {/* Majority class cluster (Recouvrement - cyan circles) */}
            {[
              [42, 54], [72, 50], [55, 82], [88, 74], [44, 114], [76, 106], [98, 134],
              [62, 152], [92, 170], [122, 162], [134, 184], [112, 96], [136, 132],
            ].map(([cx, cy], idx) => (
              <circle key={`maj-${idx}`} cx={cx} cy={cy} r="5.5" fill="#38BDF8" opacity="0.9" />
            ))}

            {/* Minority class cluster (Carte - emerald/amber circles) */}
            {[
              [216, 54], [248, 48], [274, 64], [256, 94], [290, 100], [298, 136], [220, 92],
            ].map(([cx, cy], idx) => (
              <circle
                key={`min-${idx}`}
                cx={cx}
                cy={cy}
                r="6"
                fill={balanced ? '#34D399' : idx >= 5 || idx === 0 || idx === 6 ? '#EF4444' : '#F59E0B'}
                stroke="#0A1628"
                strokeWidth="1.5"
              />
            ))}

            <text x="22" y="25" fontSize="10" fontWeight="700" fill="#38BDF8">
              Majoritaire (44,7 %)
            </text>
            <text x="318" y="25" textAnchor="end" fontSize="10" fontWeight="700" fill={balanced ? '#34D399' : '#F59E0B'}>
              Minoritaire (5,2 %)
            </text>
          </svg>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">
                {balanced ? 'Marge rééquilibrée (F1 macro 0,8515)' : 'Frontière attirée (F1 macro 0,7050)'}
              </span>
              <span className={`font-mono font-bold ${balanced ? 'text-[#34D399]' : 'text-[#F59E0B]'}`}>
                {balanced ? 'Retenu' : 'Écarté'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {balanced
                ? 'Avec class_weight="balanced", chaque erreur minoritaire coûte plus cher : la frontière recule pour sauver la classe Carte.'
                : 'Sans pondération, les 44,67 % de Recouvrement attirent la frontière et écrasent les dossiers minoritaires.'}
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

export function ConfusionMatrixSlide() {
  const slide = SLIDES[10];
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 2, c: 3 });
  const [matrixMode, setMatrixMode] = useState<'counts' | 'pct'>('counts');

  const reading = getConfusionReading(selectedCell.r, selectedCell.c);
  const sortedMetrics = [...PRODUCT_METRICS].sort((a, b) => b.f1 - a.f1);
  const topConfusions = [
    { pair: 'Dossier crédit ↔ Recouvrement', count: 107, detail: '53 + 54' },
    { pair: 'Immobilier ↔ Recouvrement', count: 67, detail: '29 + 38' },
    { pair: 'Carte ↔ Recouvrement', count: 58, detail: '25 + 33' },
    { pair: 'Compte ↔ Recouvrement', count: 57, detail: '21 + 36' },
  ];

  return (
    <SlideFrame
      slideNum="11"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Analyse des confusions sur les 3 994 dossiers test : scores par produit et matrice de confusion 5×5."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: SVG Multi-Metric Chart (F1, Precision, Recall) + Top Confusions Chart */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0A1628]">
                Précision, Rappel &amp; F1 par produit
              </h2>
              <span className="font-mono text-[11px] text-slate-500">LinearSVC (n=3 994)</span>
            </div>

            <svg
              viewBox="0 0 420 175"
              className="w-full h-auto"
              role="img"
              aria-label="Graphique Précision, Rappel et F1 par produit : Immobilier 0.94, Recouvrement 0.92, Compte 0.90, Dossier crédit 0.81, Carte 0.69"
            >
              {[0.5, 0.7, 0.85, 1.0].map((v) => {
                const gx = 114 + ((v - 0.5) / 0.52) * 240;
                return (
                  <g key={v}>
                    <line x1={gx} y1="6" x2={gx} y2="148" stroke="#E2E8F0" strokeWidth="1" />
                    <text x={gx} y="164" textAnchor="middle" fontSize="9.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                      {v.toFixed(2).replace('.', ',')}
                    </text>
                  </g>
                );
              })}

              {sortedMetrics.map((p, i) => {
                const y = 22 + i * 28;
                const scale = (v: number) => 114 + ((v - 0.5) / 0.52) * 240;
                const f1X = scale(p.f1);
                const prX = scale(p.precision);
                const recX = scale(p.recall);
                return (
                  <g key={p.id}>
                    <text x="106" y={y + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0A1628">
                      {p.labelFr}
                    </text>
                    {/* Base bar for F1 */}
                    <rect
                      x="114"
                      y={y - 6}
                      width={Math.max(4, f1X - 114)}
                      height="12"
                      rx="4"
                      fill={p.color}
                      fillOpacity="0.22"
                    />
                    <line
                      x1="114"
                      y1={y}
                      x2={f1X}
                      y2={y}
                      stroke={p.color}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    {/* Precision marker (navy square) & Recall marker (sky circle) */}
                    <rect x={prX - 3.5} y={y - 3.5} width="7" height="7" rx="1.5" fill="#0A1628" />
                    <circle cx={recX} cy={y} r="4" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.2" />
                    <text
                      x="412"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#0A1628"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {p.f1.toFixed(2).replace('.', ',')}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 pt-1 border-t border-slate-200/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded bg-[#0D9488]" /> Barre F1
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0A1628]" /> Précision
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" /> Rappel
              </span>
            </div>
          </div>

          {/* Top Cross-Class Confusions Horizontal Chart */}
          <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <h3 className="font-display font-bold text-[#0A1628]">Principales confusions croisées</h3>
              <span className="font-mono text-[#B45309] font-semibold">410 erreurs totales</span>
            </div>
            <div className="space-y-1.5">
              {topConfusions.map((c) => (
                <div key={c.pair} className="space-y-0.5">
                  <div className="flex items-baseline justify-between text-[11px]">
                    <span className="font-medium text-[#0A1628]">{c.pair}</span>
                    <span className="font-mono tabular-nums font-bold text-[#B45309]">
                      {c.count} <span className="font-normal text-slate-500">({c.detail})</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D97706]"
                      style={{ width: `${(c.count / 115) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive 5x5 Heatmap (Counts OR Row-Normalized %) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0A1628]">
                Matrice de confusion 5×5 (cliquer une case)
              </h2>
              <span className="text-xs text-slate-500">
                Ligne = Déclaré · Colonne = Prédit (LinearSVC balanced)
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setMatrixMode('counts')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  matrixMode === 'counts' ? 'bg-[#0A1628] text-white' : 'text-slate-600'
                }`}
              >
                Effectifs (3 994)
              </button>
              <button
                type="button"
                onClick={() => setMatrixMode('pct')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  matrixMode === 'pct' ? 'bg-[#0A1628] text-white' : 'text-slate-600'
                }`}
              >
                Taux par classe (%)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-3.5 space-y-2.5">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-1.5 text-left font-medium text-slate-500">Déclaré ↓ / Prédit →</th>
                  {CONFUSION_LABELS.map((lbl) => (
                    <th key={lbl} className="p-1.5 text-center font-bold text-[#0A1628]">
                      {lbl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CONFUSION_MATRIX.map((row, rIdx) => {
                  const rowTotal = row.reduce((acc, v) => acc + v, 0);
                  return (
                    <tr key={CONFUSION_LABELS[rIdx]}>
                      <th className="p-1.5 text-left font-bold text-[#0A1628] whitespace-nowrap">
                        {CONFUSION_LABELS[rIdx]}
                      </th>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        const isSelected = selectedCell.r === rIdx && selectedCell.c === cIdx;
                        const pct = (val / rowTotal) * 100;
                        const intensity =
                          matrixMode === 'pct'
                            ? isDiag
                              ? 0.25 + Math.min(0.65, pct / 130)
                              : 0.06 + Math.min(0.55, pct / 22)
                            : isDiag
                              ? 0.22 + Math.min(0.7, val / 1800)
                              : 0.07 + Math.min(0.55, val / 70);
                        const bg = isDiag
                          ? `rgba(13, 148, 136, ${intensity.toFixed(2)})`
                          : `rgba(217, 119, 6, ${intensity.toFixed(2)})`;
                        const darkTextNeeded =
                          matrixMode === 'pct'
                            ? isDiag && pct > 75
                            : isDiag && val > 600;
                        return (
                          <td key={cIdx} className="p-1">
                            <button
                              type="button"
                              onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                              aria-pressed={isSelected}
                              aria-label={`${CONFUSION_LABELS[rIdx]} prédit ${CONFUSION_LABELS[cIdx]} : ${val} dossiers (${pct.toFixed(1)} %)`}
                              style={{ backgroundColor: bg }}
                              className={`w-full py-2 px-1 rounded-lg font-mono tabular-nums font-bold text-sm transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1628] ${
                                darkTextNeeded ? 'text-white' : 'text-[#0A1628]'
                              } ${isSelected ? 'ring-2 ring-[#0A1628] scale-[1.03]' : ''}`}
                            >
                              {matrixMode === 'counts' ? val : `${pct.toFixed(1).replace('.', ',')}%`}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Color Scale Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <span>Diagonale exacte :</span>
                <span className="inline-block w-14 h-2 rounded-full bg-gradient-to-r from-[#0D9488]/25 to-[#0D9488]" />
                <span className="font-mono text-[#0F766E] font-semibold">3 584 (89,73 %)</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Confusions :</span>
                <span className="inline-block w-14 h-2 rounded-full bg-gradient-to-r from-[#D97706]/15 to-[#D97706]/70" />
                <span className="font-mono text-[#B45309] font-semibold">410 (10,27 %)</span>
              </div>
            </div>
          </div>

          <output
            aria-live="polite"
            className="block rounded-xl bg-[#0A1628] text-white p-3.5 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span className="font-semibold text-[#34D399]">
                {reading.actualLabel} → {reading.predictedLabel} ({reading.count} dossiers)
              </span>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {reading.rowSharePct} % de la classe réelle (n={reading.rowTotal})
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{reading.interpretation}</p>
          </output>
        </div>
      </div>
    </SlideFrame>
  );
}

export function CreditCardExplorerSlide() {
  const slide = SLIDES[11];
  const [focusKey, setFocusKey] = useState<'ok' | 'acct' | 'coll' | 'other'>('ok');

  const outcomes = {
    ok: {
      title: '141 dossiers bien routés (68,1 % · rappel 0,68)',
      count: 141,
      share: 68.1,
      color: '#0D9488',
      detail:
        'Sur 207 dossiers « Carte de crédit » du jeu de test, les deux tiers sont isolés grâce aux bigrammes propres aux cartes (credit card, statement, apr).',
    },
    acct: {
      title: '31 erreurs orientées vers Compte bancaire',
      count: 31,
      share: 15.0,
      color: '#D97706',
      detail:
        'Un litige de carte mentionnant un compte chèque lié, des frais courants ou un retrait DAB/ATM partage le vocabulaire de « Checking or savings account ».',
    },
    coll: {
      title: '25 erreurs orientées vers Recouvrement',
      count: 25,
      share: 12.1,
      color: '#EA580C',
      detail:
        'Lorsqu’un solde impayé de carte passe en relance, le lexique du recouvrement (« Debt collection ») domine le récit client.',
    },
    other: {
      title: '10 erreurs vers Dossier crédit (8) et Immobilier (2)',
      count: 10,
      share: 4.8,
      color: '#64748B',
      detail:
        'Avec seulement 5,19 % de représentation dans l’échantillon, la classe Carte dispose de moins d’exemples pour trancher les récits multi-produits.',
    },
  };

  return (
    <SlideFrame
      slideNum="12"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Dissection des 207 dossiers « Carte de crédit » du jeu de test pour expliquer la limite à 0,68 de rappel."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Left: Illustrated EMV Bank Credit Card + Smooth Sankey Ribbons SVG */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0A1628] text-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Ventilation bancaire des 207 dossiers « Carte de crédit »
            </span>
            <span className="font-mono text-[#34D399]">Cliquer une branche</span>
          </div>

          <svg
            viewBox="0 0 460 245"
            className="w-full h-auto"
            role="img"
            aria-label="Illustration carte bancaire à puce (207 dossiers test) : 141 vers Carte, 31 vers Compte bancaire/DAB, 25 vers Recouvrement, 10 vers Crédit/Immo"
          >
            {/* Illustrated Bank Credit Card with EMV Chip & Contactless waves */}
            <defs>
              <linearGradient id="bankCardGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#17324F" />
                <stop offset="100%" stopColor="#0E2238" />
              </linearGradient>
            </defs>
            <rect x="6" y="54" width="136" height="136" rx="12" fill="url(#bankCardGrad)" stroke="#38BDF8" strokeWidth="1.5" />
            {/* Card EMV Gold Chip */}
            <rect x="18" y="68" width="22" height="16" rx="3" fill="#FBBF24" />
            <line x1="25" y1="68" x2="25" y2="84" stroke="#92400E" strokeWidth="1" />
            <line x1="33" y1="68" x2="33" y2="84" stroke="#92400E" strokeWidth="1" />
            <line x1="18" y1="76" x2="40" y2="76" stroke="#92400E" strokeWidth="1" />
            {/* Contactless waves */}
            <path d="M 118 71 a 6 6 0 0 1 0 10 M 123 68 a 10 10 0 0 1 0 16 M 128 65 a 14 14 0 0 1 0 22" fill="none" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />

            {/* Donut Gauge inside Card */}
            <circle cx="74" cy="118" r="22" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
            <circle
              cx="74"
              cy="118"
              r="22"
              fill="none"
              stroke="#34D399"
              strokeWidth="5"
              strokeDasharray="138.2"
              strokeDashoffset="44"
              strokeLinecap="round"
              transform="rotate(-90 74 118)"
            />
            <text x="74" y="123" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              207
            </text>
            <text x="74" y="156" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#34D399" fontFamily="JetBrains Mono, monospace">
              •••• •••• CARTE
            </text>
            <text x="74" y="172" textAnchor="middle" fontSize="9.5" fill="#94A3B8">
              Rappel : 68,1 % (5,2 %)
            </text>

            {[
              { key: 'ok' as const, y: 16, label: 'Carte (Exact)', count: '141 · 68,1 %', stroke: '#34D399', w: 12, icon: 'card' },
              { key: 'acct' as const, y: 76, label: '→ Compte / DAB', count: '31 · 15,0 %', stroke: '#F59E0B', w: 5, icon: 'bank' },
              { key: 'coll' as const, y: 136, label: '→ Recouvrement', count: '25 · 12,1 %', stroke: '#FB923C', w: 4, icon: 'bill' },
              { key: 'other' as const, y: 196, label: '→ Crédit (8) / Immo (2)', count: '10 · 4,8 %', stroke: '#94A3B8', w: 2.5, icon: 'home' },
            ].map((b) => {
              const active = focusKey === b.key;
              return (
                <g key={b.key} onClick={() => setFocusKey(b.key)} className="cursor-pointer">
                  <path
                    d={`M 142 122 C 196 122, 196 ${b.y + 20}, 244 ${b.y + 20}`}
                    fill="none"
                    stroke={b.stroke}
                    strokeWidth={b.w}
                    opacity={active ? 1 : 0.28}
                  />
                  <rect
                    x="244"
                    y={b.y}
                    width="208"
                    height="40"
                    rx="8"
                    fill={active ? '#132642' : '#0F1E30'}
                    stroke={active ? b.stroke : '#1E3A5F'}
                    strokeWidth={active ? '2' : '1'}
                  />
                  {/* Mini Banking Icon per target */}
                  {b.icon === 'card' && (
                    <g transform={`translate(254, ${b.y + 13})`}>
                      <rect x="0" y="0" width="16" height="12" rx="2" fill="none" stroke={b.stroke} strokeWidth="1.5" />
                      <line x1="0" y1="4.5" x2="16" y2="4.5" stroke={b.stroke} strokeWidth="1.5" />
                    </g>
                  )}
                  {b.icon === 'bank' && (
                    <g transform={`translate(254, ${b.y + 12})`}>
                      <polygon points="8,0 1,5 15,5" fill={b.stroke} />
                      <line x1="4" y1="6" x2="4" y2="13" stroke={b.stroke} strokeWidth="1.6" />
                      <line x1="8" y1="6" x2="8" y2="13" stroke={b.stroke} strokeWidth="1.6" />
                      <line x1="12" y1="6" x2="12" y2="13" stroke={b.stroke} strokeWidth="1.6" />
                      <line x1="1" y1="14" x2="15" y2="14" stroke={b.stroke} strokeWidth="1.6" />
                    </g>
                  )}
                  {b.icon === 'bill' && (
                    <g transform={`translate(255, ${b.y + 12})`}>
                      <rect x="1" y="0" width="12" height="15" rx="2" fill="none" stroke={b.stroke} strokeWidth="1.5" />
                      <line x1="4" y1="5" x2="10" y2="5" stroke={b.stroke} strokeWidth="1.4" />
                      <line x1="4" y1="9" x2="9" y2="9" stroke={b.stroke} strokeWidth="1.4" />
                    </g>
                  )}
                  {b.icon === 'home' && (
                    <g transform={`translate(254, ${b.y + 12})`}>
                      <polygon points="8,0 1,7 15,7" fill="none" stroke={b.stroke} strokeWidth="1.5" strokeLinejoin="round" />
                      <rect x="3" y="7" width="10" height="7" fill="none" stroke={b.stroke} strokeWidth="1.5" />
                    </g>
                  )}
                  <text x="278" y={b.y + 17} fontSize="11" fontWeight="700" fill="#FFFFFF">
                    {b.label}
                  </text>
                  <text
                    x="278"
                    y={b.y + 32}
                    fontSize="10.5"
                    fontWeight="700"
                    fill={b.stroke}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {b.count}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Clickable Breakdown & Detail */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2.5">
            {(Object.keys(outcomes) as Array<'ok' | 'acct' | 'coll' | 'other'>).map((k) => {
              const item = outcomes[k];
              const isSelected = focusKey === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFocusKey(k)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-xl p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-100 ring-2 ring-[#0A1628]'
                      : 'bg-slate-50 ring-1 ring-slate-200/80 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0A1628] mb-1.5">
                    <span>{item.title}</span>
                    <span className="font-mono tabular-nums">{item.share} %</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.share}%`, backgroundColor: item.color }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <output
            aria-live="polite"
            className="block rounded-xl bg-[#F0FDFA] ring-1 ring-[#0D9488]/25 p-4 space-y-1"
          >
            <p className="font-display text-base font-bold text-[#0F766E]">
              {outcomes[focusKey].title}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {outcomes[focusKey].detail}
            </p>
          </output>
        </div>
      </div>
    </SlideFrame>
  );
}
