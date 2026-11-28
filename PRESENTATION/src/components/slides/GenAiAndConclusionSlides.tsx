import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { SLIDES, SMS_DEMO_SCORES } from '../../data/presentationData';
import PresentationArtwork from '../PresentationArtwork';
import { SlideFrame } from '../SlideFrame';

export function NlpVsGenAiSlide() {
  const slide = SLIDES[12];
  const [activeToken, setActiveToken] = useState<'medical' | 'sms' | '45days'>('45days');
  const [outputFormat, setOutputFormat] = useState<'notebook' | 'bankpulse'>('notebook');

  const attentionLinks = {
    sms: {
      label: '“SMS”',
      note: 'Relie la relance répétée par SMS (« keeps contacting me by SMS ») à l’organisme de recouvrement Wakefield Associates.',
    },
    medical: {
      label: '“medical debt”',
      note: 'Contextualise la créance médicale et la demande écrite de justification envoyée au tiers.',
    },
    '45days': {
      label: '“> 45 days”',
      note: 'Contrairement au Regex SVM qui retire les chiffres, l’auto-attention sur le texte brut capture le retard > 45 jours pour fixer le risque FDCPA.',
    },
  };

  return (
    <SlideFrame
      slideNum="13"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="De la séparation linéaire TF-IDF au mécanisme d’auto-attention Transformer et à la cascade Flash."
    >
      {/* Top Row: Two-Engine Architecture + Visual Gemini Fallback Cascade SVG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 flex flex-col justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0D9488]">NLP Classique · Entraîné localement</p>
            <h2 className="font-display text-lg font-bold text-[#0A1628] mt-0.5">
              TF-IDF + LinearSVC
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Entraîné sur <strong className="text-[#0A1628]">15 975</strong> couples récit–produit. Trace 5 hyperplans sur 15 000 n-grammes pour élire une catégorie en millisecondes.
          </p>
        </div>

        {/* Visual Gemini Flash Fallback Cascade Flowchart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0A1628] text-white p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Cascade résiliente google-genai · call_gemini_with_fallback()
            </span>
            <span className="font-mono text-[#34D399]">Bascule automatique</span>
          </div>

          <svg
            viewBox="0 0 560 64"
            className="w-full h-auto"
            role="img"
            aria-label="Cascade Flash : gemini-2.5-flash (404) bascule vers gemini-flash-latest (503) puis gemini-flash-lite-latest (OK)"
          >
            <line x1="158" y1="32" x2="196" y2="32" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="192,27 200,32 192,37" fill="#64748B" />
            <line x1="360" y1="32" x2="398" y2="32" stroke="#34D399" strokeWidth="2.2" />
            <polygon points="394,27 402,32 394,37" fill="#34D399" />

            {/* Node 1 */}
            <rect x="4" y="8" width="154" height="48" rx="8" fill="#132642" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="81" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              2.5-flash
            </text>
            <text x="81" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FBBF24">
              Erreur 404 → Bascule
            </text>

            {/* Node 2 */}
            <rect x="200" y="8" width="160" height="48" rx="8" fill="#132642" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="280" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              flash-latest
            </text>
            <text x="280" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FBBF24">
              Erreur 503 → Bascule
            </text>

            {/* Node 3 */}
            <rect x="402" y="8" width="154" height="48" rx="8" fill="#0F2D36" stroke="#34D399" strokeWidth="2" />
            <text x="479" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              flash-lite-latest
            </text>
            <text x="479" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#34D399">
              Statut OK · Fiche générée
            </text>
          </svg>
        </div>
      </div>

      {/* Bottom Row: Transformer Self-Attention SVG + Clean Structured Executive Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Transformer Attention Arcs */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 ring-1 ring-slate-200/80 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0A1628]">
              Mécanisme d’auto-attention Transformer
            </h3>
            <span className="font-mono text-xs font-semibold text-[#0D9488]">
              softmax(QKᵀ / √d_k) · V
            </span>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white ring-1 ring-slate-200">
            {(
              [
                { id: 'sms', label: '1. Token « SMS »' },
                { id: 'medical', label: '2. Token « medical debt »' },
                { id: '45days', label: '3. Token « > 45 days »' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setActiveToken(btn.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeToken === btn.id ? 'bg-[#0D9488] text-white' : 'text-slate-600 hover:text-[#0A1628]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <svg
            viewBox="0 0 540 120"
            className="w-full h-auto"
            role="img"
            aria-label="Illustration des relations contextuelles entre tokens dans le récit brut"
          >
            {activeToken === 'sms' && (
              <>
                <path d="M 182 78 Q 112 18 55 78" fill="none" stroke="#0D9488" strokeWidth="2.5" />
                <path d="M 182 78 Q 236 26 290 78" fill="none" stroke="#0284C7" strokeWidth="2.2" />
              </>
            )}
            {activeToken === 'medical' && (
              <>
                <path d="M 290 78 Q 172 16 55 78" fill="none" stroke="#0D9488" strokeWidth="2" />
                <path d="M 290 78 Q 345 26 398 78" fill="none" stroke="#0284C7" strokeWidth="2.5" />
                <path d="M 290 78 Q 392 18 485 78" fill="none" stroke="#D97706" strokeWidth="2" />
              </>
            )}
            {activeToken === '45days' && (
              <>
                <path d="M 485 78 Q 440 26 398 78" fill="none" stroke="#D97706" strokeWidth="2.8" />
                <path d="M 485 78 Q 388 16 290 78" fill="none" stroke="#0D9488" strokeWidth="2.4" />
                <path d="M 485 78 Q 270 10 55 78" fill="none" stroke="#0A1628" strokeWidth="1.6" strokeDasharray="4 3" />
              </>
            )}

            {[
              { x: 10, w: 92, label: 'Wakefield' },
              { x: 136, w: 92, label: 'by SMS' },
              { x: 244, w: 94, label: 'medical debt' },
              { x: 352, w: 94, label: 'verification' },
              { x: 458, w: 72, label: '> 45 days' },
            ].map((tok, i) => {
              const isFocus =
                (activeToken === 'sms' && i === 1) ||
                (activeToken === 'medical' && i === 2) ||
                (activeToken === '45days' && i === 4);
              return (
                <g key={tok.label}>
                  <rect
                    x={tok.x}
                    y="78"
                    width={tok.w}
                    height="32"
                    rx="8"
                    fill={isFocus ? '#0A1628' : '#E2E8F0'}
                  />
                  <text
                    x={tok.x + tok.w / 2}
                    y="98"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isFocus ? '#34D399' : '#0A1628'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tok.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-[#0A1628]">{attentionLinks[activeToken].label} : </strong>
            {attentionLinks[activeToken].note}
          </p>
        </div>

        {/* Right: Structured Fiche Card Preview (replaces <dl> and static prism photo) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0A1628] text-white p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#34D399]">
                Cas test · <code className="font-mono">X_test.iloc[0]</code>
              </p>
              <h3 className="font-display text-base font-bold text-white">
                {outputFormat === 'notebook'
                  ? 'Sortie Notebook (4 sections)'
                  : 'Sortie BankPulse (Contrat JSON)'}
              </h3>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setOutputFormat('notebook')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  outputFormat === 'notebook' ? 'bg-[#34D399] text-[#08121E]' : 'text-slate-300'
                }`}
              >
                Notebook
              </button>
              <button
                type="button"
                onClick={() => setOutputFormat('bankpulse')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  outputFormat === 'bankpulse' ? 'bg-[#34D399] text-[#08121E]' : 'text-slate-300'
                }`}
              >
                BankPulse JSON
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl bg-[#132642] p-3 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">Synthèse conseillée (FR)</span>
              <p className="text-xs sm:text-sm font-medium text-white">
                Relances SMS répétées par Wakefield Associates pour dette médicale (&gt; 45 j sans justification).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#2B1D12] ring-1 ring-[#F59E0B]/40 p-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Risque / Urgence</span>
                </div>
                <p className="text-xs font-semibold text-white mt-1">
                  {outputFormat === 'notebook'
                    ? 'Risque FDCPA : Élevé'
                    : 'Urgence : Élevée'}
                </p>
              </div>
              <div className="rounded-xl bg-[#0F2D36] ring-1 ring-[#34D399]/35 p-2.5">
                <span className="text-xs font-bold text-[#34D399] block">Promesse EN</span>
                <p className="font-mono text-xs text-white mt-1">
                  {outputFormat === 'notebook'
                    ? '3 to 5 business days'
                    : '3 business days'}
                </p>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Modèle actif après bascule : <span className="font-mono text-[#34D399]">gemini-flash-lite-latest</span>
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}

const demoSteps = [
  { label: 'Récit', title: 'Une dette médicale contestée', body: 'Le client dit avoir demandé une vérification par courrier. Il reçoit ensuite un nouveau SMS de recouvrement.', caption: 'Lecture du récit client' },
  { label: 'Routage', title: 'Debt collection', body: 'Dans le notebook, le SVM classe ce récit dans la catégorie recouvrement. La catégorie de référence du dossier confirme ce résultat.', caption: 'Prédiction du modèle évalué' },
  { label: 'Réponse', title: 'Une vérification avant envoi', body: 'Gemini propose un résumé et un brouillon en anglais. Le conseiller doit vérifier les faits et le délai annoncé avant de répondre.', caption: 'Relecture du brouillon' }
];

export function BankPulseDemoSlide() {
  const [step, setStep] = useState(0);
  const item = demoSteps[step];
  return <SlideFrame slideNum="14" chapterLabel="07 · Démonstration" title="Le dossier Wakefield" subtitle="Suivez le cas du notebook, puis ouvrez le poste de triage pour manipuler un dossier.">
    <div className="case-layout">
      <div className="case-photo"><PresentationArtwork variant="complaint"/><span>Wakefield Associates · Recouvrement</span></div>
      <div className="case-story"><div className="case-tabs" aria-label="Étapes du dossier">{demoSteps.map((entry,i)=><button key={entry.label} aria-pressed={i===step} onClick={()=>setStep(i)}>{entry.label}</button>)}</div>
        <div key={step} aria-live="polite" className="case-detail slide-enter"><small>{item.caption}</small><h2>{item.title}</h2><p>{item.body}</p></div>
        <div className="case-launch"><a className="cover-action" href="/demo/?from=slides">Ouvrir BankPulse <span aria-hidden="true">↗</span></a><p>Démo locale · Routage par mots-clés pondérés. Le mode hors ligne prépare une fiche de travail.</p></div>
      </div>
    </div>
  </SlideFrame>
}

export function ConclusionAuditSlide() {
  const slide = SLIDES[14];
  const [auditStep, setAuditStep] = useState<0 | 1 | 2>(0);

  const auditSteps = [
    {
      num: '01',
      title: 'Constituer un lot stratifié',
      desc: 'Échantillonner des récits dans chacun des cinq produits CFPB en figeant le modèle Gemini et la version du prompt.',
    },
    {
      num: '02',
      title: 'Double annotation humaine',
      desc: 'Classer chaque affirmation générée : étayée par le récit, contredite ou absente ; relever omissions et promesses de délai.',
    },
    {
      num: '03',
      title: 'Mesurer la propagation d’erreurs',
      desc: 'Comparer la fiche générée avec le produit prédit vs le produit déclaré pour quantifier l’impact des 10,27 % d’erreurs SVM.',
    },
  ];

  return (
    <SlideFrame
      slideNum="15"
      chapterLabel={slide.chapterLabel}
      title={slide.title}
      subtitle="Bilan quantifié du projet et feuille de route méthodologique pour l’audit des générations Gemini."
      dark
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: 2 Big Visual Progress Rings + Key Findings */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#34D399]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Acquis mesurés sur le projet</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#11233A] ring-1 ring-white/12 p-5 flex items-center gap-4">
              <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="6"
                  strokeDasharray="163.36"
                  strokeDashoffset="17"
                  strokeLinecap="round"
                  transform="rotate(-90 32 32)"
                />
                <text x="32" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="#34D399" fontFamily="JetBrains Mono, monospace">
                  89,7%
                </text>
              </svg>
              <div>
                <p className="font-mono tabular-nums text-2xl font-bold text-white">89,73 %</p>
                <p className="text-xs text-slate-300 mt-0.5">Exactitude LinearSVC (3 994 test)</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#11233A] ring-1 ring-white/12 p-5 flex items-center gap-4">
              <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="6"
                  strokeDasharray="163.36"
                  strokeDashoffset="8"
                  strokeLinecap="round"
                  transform="rotate(-90 32 32)"
                />
                <text x="32" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#38BDF8" fontFamily="JetBrains Mono, monospace">
                  100%
                </text>
              </svg>
              <div>
                <p className="font-mono tabular-nums text-2xl font-bold text-white">19 969</p>
                <p className="text-xs text-slate-300 mt-0.5">Récits filtrés sans fuite</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#11233A] ring-1 ring-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Chaîne de valeur bancaire FinSight</span>
              <span className="font-mono text-[#FBBF24]">Carte : rappel 0,68</span>
            </div>

            <svg
              viewBox="0 0 460 76"
              className="w-full h-auto"
              role="img"
              aria-label="Flux bancaire FinSight : Client bancaire vers SVM joblib puis Fiche Gemini puis Conseiller Banque"
            >
              <line x1="102" y1="38" x2="124" y2="38" stroke="#34D399" strokeWidth="2" />
              <line x1="226" y1="38" x2="248" y2="38" stroke="#38BDF8" strokeWidth="2" />
              <line x1="348" y1="38" x2="368" y2="38" stroke="#FBBF24" strokeWidth="2" />

              {/* Node 1: Bank Client */}
              <rect x="4" y="10" width="98" height="56" rx="8" fill="#0B192C" stroke="#34D399" strokeWidth="1.2" />
              <polygon points="53,19 41,25 65,25" fill="#34D399" />
              <rect x="44" y="26" width="3" height="6" fill="#34D399" />
              <rect x="51.5" y="26" width="3" height="6" fill="#34D399" />
              <rect x="59" y="26" width="3" height="6" fill="#34D399" />
              <text x="53" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Client Banque</text>
              <text x="53" y="57" textAnchor="middle" fontSize="8.5" fill="#94A3B8">5 produits</text>

              {/* Node 2: SVM */}
              <rect x="124" y="10" width="102" height="56" rx="8" fill="#0B192C" stroke="#38BDF8" strokeWidth="1.2" />
              <text x="175" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#38BDF8">LinearSVC</text>
              <text x="175" y="49" textAnchor="middle" fontSize="9.5" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">89,73 % · pkl</text>

              {/* Node 3: Gemini */}
              <rect x="248" y="10" width="100" height="56" rx="8" fill="#0B192C" stroke="#34D399" strokeWidth="1.2" />
              <text x="298" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#34D399">Gemini JSON</text>
              <text x="298" y="49" textAnchor="middle" fontSize="9" fill="#E2E8F0">Résumé + Draft</text>

              {/* Node 4: Advisor */}
              <rect x="368" y="10" width="88" height="56" rx="8" fill="#0D9488" />
              <text x="412" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Conseiller</text>
              <text x="412" y="49" textAnchor="middle" fontSize="9" fill="#CCFBF1">Audit &amp; Envoi</text>
            </svg>
          </div>
        </div>

        {/* Right: Interactive 3-Stage Audit Roadmap */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#FBBF24]">
              Perspectives · Prochaine étape d’audit
            </p>
            <h2 className="font-display text-2xl font-bold text-white mt-1">
              Protocole proposé pour évaluer Gemini
            </h2>
          </div>

          <div className="space-y-3">
            {auditSteps.map((s, idx) => {
              const active = auditStep === idx;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setAuditStep(idx as 0 | 1 | 2)}
                  className={`w-full rounded-xl p-4 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#132945] ring-2 ring-[#34D399]'
                      : 'bg-[#11233A] ring-1 ring-white/10 hover:bg-[#152B47]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        active ? 'bg-[#34D399] text-[#08121E]' : 'bg-white/10 text-[#34D399]'
                      }`}
                    >
                      {s.num}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white">{s.title}</span>
                  </div>
                  {active && (
                    <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed pl-10">
                      {s.desc}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
