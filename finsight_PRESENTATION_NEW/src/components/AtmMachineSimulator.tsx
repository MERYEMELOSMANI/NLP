import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CreditCard,
  ArrowRight,
  Receipt,
  Sparkles,
  AlertTriangle,
  Banknote,
} from 'lucide-react';
import { ATM_SCENARIOS } from '../data/presentationData';
import {
  CATEGORY_COLORS,
  classifyBankingComplaint,
} from '../utils/nlpEngine';
import { SubtleReplayButton } from './SubtleReplayButton';

export const AtmMachineSimulator: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('atm');
  const [customText, setCustomText] = useState<string>(ATM_SCENARIOS[0].complaint);
  const [submittedText, setSubmittedText] = useState<string>(ATM_SCENARIOS[0].complaint);
  const [showOptional, setShowOptional] = useState<boolean>(false);
  const [txStep, setTxStep] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (!autoPlay) return;
    if (txStep >= 3) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => setTxStep((s) => s + 1), 520);
    return () => window.clearTimeout(id);
  }, [autoPlay, txStep]);

  const activeScenario =
    ATM_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? ATM_SCENARIOS[0];

  const result = useMemo(
    () => classifyBankingComplaint(submittedText),
    [submittedText]
  );

  const handleSelectScenario = (id: string) => {
    const found = ATM_SCENARIOS.find((s) => s.id === id);
    if (!found) return;
    setSelectedScenarioId(id);
    setCustomText(found.complaint);
    setSubmittedText(found.complaint);
    setTxStep(0);
    setAutoPlay(true);
  };

  const handleReplayTx = () => {
    setTxStep(0);
    setAutoPlay(true);
  };

  const txStages = [
    { id: 0, label: '1. Carte insérée', sub: 'PIN validé' },
    { id: 1, label: '2. Compte débité', sub: '-300,00 $' },
    { id: 2, label: '3. Trappe espèces', sub: '0 billet' },
    { id: 3, label: '4. Réclamation → IA', sub: 'Routage auto' },
  ];

  const predictedColor = CATEGORY_COLORS[result.predictedDepartment];

  return (
    <div className="group h-full min-h-[390px] xl:min-h-[450px] 2xl:min-h-[540px] rounded-2xl border border-[#423d58] bg-[#12111b] overflow-hidden shadow-[0_24px_64px_rgba(10,8,20,0.65)] flex flex-col justify-between">
      {/* Terminal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#1a1828] border-b border-[#343044]">
        <div className="flex items-center gap-3 min-w-0">
          <CreditCard className="w-5 h-5 text-[#d5ff60] shrink-0" />
          <span className="font-display font-semibold slide-label text-white truncate">
            Simulateur DAB · {activeScenario.cardTag}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-expanded={showOptional}
            onClick={() => setShowOptional((v) => !v)}
            className="px-3 py-1 rounded-sm slide-tech font-medium border border-[#3c394b] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            {showOptional ? 'Masquer autres cas ▲' : 'Autres cas (facultatif) ▼'}
          </button>
          <SubtleReplayButton
            onClick={handleReplayTx}
            label="Relancer la séquence DAB"
          />
        </div>
      </div>

      {/* Optional Scenarios Bar */}
      <AnimatePresence>
        {showOptional && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden px-5 py-2.5 border-b border-[#2a2736] bg-[#161522] flex flex-wrap gap-2"
          >
            {ATM_SCENARIOS.map((sc) => {
              const active = sc.id === selectedScenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc.id)}
                  className={`px-3 py-1 rounded-sm slide-tech font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#d5ff60] text-[#141a0d] border-[#d5ff60] font-semibold'
                      : 'bg-[#201e2e] text-[#dbd6eb] border-[#3c394b] hover:border-[#b5a7ff]'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 1 of Story: 4-Stage ATM Incident Sequence */}
      <div className="px-5 py-3.5 bg-[#0d0c14] border-b border-[#292638] grid grid-cols-2 sm:grid-cols-4 gap-3">
        {txStages.map((st, idx) => {
          const reached = txStep >= idx;
          const isCurrent = txStep === idx;
          const isAlert = idx === 2 && reached;
          const isDebit = idx === 1 && reached;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setTxStep(idx);
              }}
              className={`text-left rounded-lg border px-3.5 py-3 flex items-center justify-between gap-2 transition-all ${
                reached ? 'opacity-100' : 'opacity-35'
              } ${
                isCurrent ? 'ring-1 ring-white/40' : ''
              } ${
                isAlert
                  ? 'border-rose-400/60 bg-rose-950/35'
                  : isDebit
                  ? 'border-amber-400/50 bg-amber-950/25'
                  : idx === 3 && reached
                  ? 'border-[#10B981]/60 bg-[#13261f]'
                  : 'border-[#2f2b40] bg-[#161522]'
              }`}
            >
              <div className="min-w-0">
                <span className="block slide-tech text-[#cfcbe0] truncate">
                  {st.label}
                </span>
                <span
                  className={`block font-mono-code slide-label font-bold tabular-nums ${
                    isAlert
                      ? 'text-rose-300'
                      : isDebit
                      ? 'text-amber-300'
                      : idx === 3 && reached
                      ? 'text-[#d5ff60]'
                      : 'text-white'
                  }`}
                >
                  {st.sub}
                </span>
              </div>
              {idx === 2 ? (
                <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />
              ) : idx === 1 ? (
                <Banknote className="w-5 h-5 text-amber-300 shrink-0" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Step 2 & 3 of Story: Complaint Input -> Predicted Banking Department */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Step 2: Client Complaint */}
        <div className="lg:col-span-6 p-5 2xl:p-6 flex flex-col justify-between gap-3 border-b lg:border-b-0 lg:border-r border-[#2d2a3a]">
          <div className="flex flex-col flex-1 gap-2.5">
            <div className="flex items-center justify-between slide-label text-[#b5a7ff]">
              <span className="font-semibold">Récit envoyé par le client (EN)</span>
              <span className="font-mono-code text-[#d5ff60] font-semibold">
                {result.cleaned.wordCount} mots
              </span>
            </div>
            <textarea
              aria-label="Message du client sur le terminal DAB"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={4}
              lang="en"
              spellCheck={false}
              className="flex-1 w-full rounded-lg border border-[#4a4460] bg-[#0d0c14] text-white font-mono-code slide-body p-4 leading-relaxed focus:border-[#d5ff60] resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="slide-tech text-[#bcbacb] flex flex-wrap items-center gap-1.5">
              <span>Indices :</span>
              {(result.scores[0]?.matchedTerms.slice(0, 3) ?? ['général']).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded bg-[#21291b] border border-[#d5ff60]/35 font-mono-code slide-tech text-[#d5ff60]"
                >
                  {t}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmittedText(customText);
                setTxStep(3);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#7856ec] hover:bg-[#8a6bf2] text-white slide-label font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Simuler le routage
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step 3: Predicted Service Story Outcome */}
        <div className="lg:col-span-6 p-5 2xl:p-6 bg-[#181625] flex flex-col justify-between gap-4">
          <div className="space-y-3 my-auto">
            <div className="flex items-center gap-2 slide-label text-[#d5ff60] font-semibold">
              <Receipt className="w-5 h-5" />
              <span>Service bancaire prédit</span>
            </div>

            <motion.div
              key={result.predictedDepartment}
              initial={{ opacity: 0.5, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ borderColor: predictedColor }}
              className="p-5 rounded-xl border-2 bg-[#13121e] space-y-1.5"
            >
              <span className="block font-display slide-statement font-bold text-white">
                {result.predictedDepartment}
              </span>
              <span className="block slide-body text-[#d5ff60] font-medium">
                {result.predictedFrenchLabel}
              </span>
            </motion.div>
          </div>

          <div className="rounded-lg border border-[#322e44] bg-[#12111b] p-4 slide-label text-[#e4ddff] flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-[#b5a7ff] shrink-0 mt-0.5" />
            <span className="leading-snug">{result.summaryFr}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
