import React, { useMemo, useState } from 'react';
import { CreditCard, ArrowRight, Receipt, Sparkles } from 'lucide-react';
import { ATM_SCENARIOS } from '../data/presentationData';
import { classifyBankingComplaint, formatFrPercent } from '../utils/nlpEngine';

export const AtmMachineSimulator: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('atm');
  const [customText, setCustomText] = useState<string>(ATM_SCENARIOS[0].complaint);
  const [submittedText, setSubmittedText] = useState<string>(ATM_SCENARIOS[0].complaint);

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
  };

  return (
    <div className="keep-dark rounded-lg border border-[#3c394b] bg-[#14131d] overflow-hidden shadow-xl">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1e1c2b] border-b border-[#343044]">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#d5ff60]" />
          <span className="font-mono-code text-xs uppercase tracking-wider text-[#e8e5f4]">
            Guichet DAB · Test en direct
          </span>
        </div>
        <span className="font-mono-code text-[11px] text-[#b5a7ff]">
          {activeScenario.cardTag}
        </span>
      </div>

      <div className="px-4 pt-3 pb-2.5 border-b border-[#2a2736] bg-[#171622]">
        <div className="flex flex-wrap gap-1.5">
          {ATM_SCENARIOS.map((sc) => {
            const active = sc.id === selectedScenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`px-2.5 py-1 rounded-sm text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#d5ff60] text-[#141a0d] border-[#d5ff60] font-semibold'
                    : 'bg-[#201e2e] text-[#dbd6eb] border-[#3c394b] hover:border-[#b5a7ff]'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-4 flex flex-col justify-between gap-3 border-b lg:border-b-0 lg:border-r border-[#2d2a3a]">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-code text-[#b5a7ff] mb-1.5">
              <span>Message du client</span>
              <span>{result.cleaned.wordCount} mots gardés</span>
            </div>
            <textarea
              aria-label="Message du client sur le terminal DAB"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={3}
              lang="en"
              spellCheck={false}
              className="w-full rounded border border-[#4a4460] bg-[#0e0d15] text-white font-mono-code text-xs sm:text-sm p-3 leading-relaxed focus:border-[#d5ff60]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono-code text-[11px] text-[#bcbacb]">
              Mots clés :{' '}
              <span className="text-[#d5ff60]">
                {result.scores[0]?.matchedTerms.slice(0, 3).join(', ') || 'général'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedText(customText)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#7856ec] hover:bg-[#8a6bf2] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Trier ce message
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 bg-[#191724] flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-code text-[#d5ff60] mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" />
                Service choisi (SVM)
              </span>
              <span>{formatFrPercent(result.confidence * 100, 1)}</span>
            </div>

            <div className="p-2.5 rounded border border-[#d5ff60]/40 bg-[#20261b] mb-3">
              <span className="block font-display font-bold text-base text-[#d5ff60]">
                {result.predictedDepartment}
              </span>
              <span className="block font-mono-code text-[11px] text-[#e4ddff]">
                {result.predictedFrenchLabel}
              </span>
            </div>

            <div className="space-y-1.5">
              {result.scores.slice(0, 3).map((s, idx) => (
                <div key={s.department} className="text-xs">
                  <div className="flex justify-between font-mono-code text-[11px] mb-0.5">
                    <span className={idx === 0 ? 'text-white font-semibold' : 'text-[#bcbacb]'}>
                      {s.shortLabel}
                    </span>
                    <span className="tabular-nums text-[#b5a7ff]">
                      {formatFrPercent(s.probability * 100, 1)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#2a2739] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        idx === 0 ? 'bg-[#d5ff60]' : 'bg-[#7856ec]'
                      }`}
                      style={{ width: `${Math.max(4, s.probability * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#2f2c3d] text-[11px] text-[#d8d4e8] flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#b5a7ff] shrink-0 mt-0.5" />
            <span>{result.summaryFr}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
