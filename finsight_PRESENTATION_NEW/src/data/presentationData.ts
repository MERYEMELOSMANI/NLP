export type SlideTheme = 'dark' | 'light' | 'lilac';

export interface SlideMeta {
  id: string;
  index: number;
  name: string;
  stepTag: string;
  question: string;
  timing: string;
  theme: SlideTheme;
}

export const SLIDES_META: readonly SlideMeta[] = [
  { id: 'cover', index: 0, name: 'Couverture', stepTag: 'Introduction', question: 'Présentation du projet', timing: '45 s', theme: 'dark' },
  { id: 'plan', index: 1, name: 'Plan du projet', stepTag: 'Plan en 6 étapes', question: 'Quelle démarche scientifique suivons-nous ?', timing: '45 s', theme: 'dark' },
  { id: 'problem', index: 2, name: 'Problème & DAB', stepTag: 'Étape 01 / 06', question: 'Quel problème bancaire voulons-nous résoudre ?', timing: '1 min 45', theme: 'dark' },
  { id: 'architecture', index: 3, name: 'Architecture hybride', stepTag: 'Étape 01 / 06', question: "Pourquoi combiner deux approches d'intelligence artificielle ?", timing: '1 min 45', theme: 'dark' },
  { id: 'corpus', index: 4, name: 'Données CFPB', stepTag: 'Étape 02 / 06', question: 'Comment avons-nous constitué notre jeu de données ?', timing: '1 min', theme: 'light' },
  { id: 'cleaning', index: 5, name: 'Nettoyage Python', stepTag: 'Étape 03 / 06', question: 'Comment transformer une réclamation brute en texte exploitable ?', timing: '45 s', theme: 'dark' },
  { id: 'eda', index: 6, name: 'Exploration EDA', stepTag: 'Étape 04 / 06', question: 'Quelles caractéristiques des données influencent nos choix ?', timing: '1 min', theme: 'lilac' },
  { id: 'modeling', index: 7, name: 'TF-IDF & Protocole', stepTag: 'Étape 05 / 06', question: 'Comment transformer des mots en nombres ?', timing: '4 min', theme: 'dark' },
  { id: 'benchmark', index: 8, name: 'Comparaison Modèles', stepTag: 'Étape 05 / 06', question: 'Quel modèle classe le mieux les réclamations ?', timing: '4 min', theme: 'light' },
  { id: 'matrix', index: 9, name: 'Matrice de confusion', stepTag: 'Étape 05 / 06', question: 'Dans quelles situations notre modèle se trompe-t-il ?', timing: '4 min', theme: 'dark' },
  { id: 'gemini', index: 10, name: 'Gemini & Prompt', stepTag: 'Étape 06 / 06', question: 'Comment aller au-delà de la classification ?', timing: '3 min', theme: 'dark' },
  { id: 'deploy', index: 11, name: 'Déploiement & Démo', stepTag: 'Étape 06 / 06', question: 'Comment toutes les composantes fonctionnent-elles ensemble ?', timing: '3 min', theme: 'light' },
  { id: 'outro', index: 12, name: 'Conclusion', stepTag: 'Conclusion', question: 'Quel bilan scientifique et quelles perspectives ?', timing: '45 s', theme: 'dark' },
] as const;

export interface PlanStep {
  num: string;
  title: string;
  whatWeDid: string;
  targetSlideIndex: number;
  targetSlideLabel: string;
  keyStat: string;
  duration: string;
}

export const PLAN_STEPS: readonly PlanStep[] = [
  {
    num: '01',
    title: 'Problème & architecture',
    whatWeDid: 'Routage 5 services (SVM) + assistant Gemini.',
    targetSlideIndex: 2,
    targetSlideLabel: 'Problème & Archi',
    keyStat: '5 catégories',
    duration: '1 min 45',
  },
  {
    num: '02',
    title: 'Données CFPB (3,08 Go)',
    whatWeDid: 'Lecture par blocs et échantillon stratifié.',
    targetSlideIndex: 4,
    targetSlideLabel: 'Données CFPB',
    keyStat: '486 416 → 20 000',
    duration: '1 min',
  },
  {
    num: '03',
    title: 'Prétraitement du texte',
    whatWeDid: 'Retrait XXXX, chiffres et textes < 5 mots.',
    targetSlideIndex: 5,
    targetSlideLabel: 'Nettoyage',
    keyStat: '19 969 textes propres',
    duration: '45 s',
  },
  {
    num: '04',
    title: 'Exploration EDA',
    whatWeDid: 'Déséquilibre 9:1 → balanced et F1-Macro.',
    targetSlideIndex: 6,
    targetSlideLabel: 'Exploration EDA',
    keyStat: 'Ratio 9:1 · F1-Macro',
    duration: '1 min',
  },
  {
    num: '05',
    title: 'TF-IDF & évaluation',
    whatWeDid: 'Vecteurs sans fuite + benchmark 3 modèles.',
    targetSlideIndex: 7,
    targetSlideLabel: 'TF-IDF & Résultats',
    keyStat: '89,73 % · F1 0,8515',
    duration: '4 min',
  },
  {
    num: '06',
    title: 'Gemini & application',
    whatWeDid: 'Prompt structuré, fallback API et déploiement Railway.',
    targetSlideIndex: 10,
    targetSlideLabel: 'Gemini & Démo',
    keyStat: 'App Web + Railway',
    duration: '3 min',
  },
];

export const ATM_SCENARIOS: readonly {
  id: string;
  label: string;
  cardTag: string;
  complaint: string;
}[] = [
  {
    id: 'atm',
    label: 'Retrait DAB non délivré (Fil conducteur)',
    cardTag: 'Carte débit ··· 4829',
    complaint:
      'On XX/XX/2023, the ATM debited $300.00 from my checking account, but I never received the cash.',
  },
  {
    id: 'debt',
    label: 'Recouvrement (Option)',
    cardTag: 'Dossier ··· 7752',
    complaint:
      'Wakefield Associates keeps contacting me by SMS about a medical debt even though I sent a written debt verification request by certified mail over 45 days ago and never received a response.',
  },
  {
    id: 'mortgage',
    label: 'Prêt immobilier (Option)',
    cardTag: 'Prêt immo ··· 3371',
    complaint:
      'My mortgage servicer increased my monthly escrow payment by $400 without explanation and applied my last two payments to suspense instead of principal and interest.',
  },
  {
    id: 'card',
    label: 'Carte de crédit (Option)',
    cardTag: 'Carte crédit ··· 9104',
    complaint:
      'Someone opened two fraudulent credit card accounts under my name and address. I reported the identity theft to the bank three weeks ago, yet late fees are still being charged.',
  },
  {
    id: 'report',
    label: 'Rapport de crédit (Option)',
    cardTag: 'Score crédit ··· 1180',
    complaint:
      'Equifax and Experian credit report shows an inaccurate hard inquiry that I never authorized.',
  },
];

export const PIPELINE_STAGE_DETAILS: readonly {
  id: number;
  step: string;
  title: string;
  role: string;
  detail: string;
  exampleOut: string;
}[] = [
  {
    id: 0,
    step: '1 · Nettoyage',
    title: 'Texte normalisé',
    role: 'Suppression du bruit',
    detail: 'Retire majuscules, masques XXXX et symboles.',
    exampleOut: '"on the atm debited from my checking account but i never received the cash"',
  },
  {
    id: 1,
    step: '2 · Vectorisation',
    title: 'TF-IDF (1, 2)',
    role: 'Mots → nombres',
    detail: 'Convertit le texte en vecteur pondéré (15 000 mots).',
    exampleOut: '[atm : 0,43 · debited : 0,39 · checking account : 0,48]',
  },
  {
    id: 2,
    step: '3 · Classification',
    title: 'Linear SVM',
    role: 'Routage déterministe',
    detail: 'Assigne la plainte à l’un des 5 services bancaires.',
    exampleOut: 'Checking or savings account (Comptes courants)',
  },
  {
    id: 3,
    step: '4 · IA Générative',
    title: 'Google Gemini',
    role: 'Synthèse & brouillon',
    detail: 'Produit synthèse FR et projet de réponse (à valider).',
    exampleOut: 'Résumé FR · Cause · Urgence · Réponse à valider',
  },
];

export const CLEANING_PRESETS: readonly {
  label: string;
  text: string;
}[] = [
  {
    label: 'Cas DAB',
    text: 'On XX/XX/2023, ATM #402 debited $300.00 from XXXX checking, no cash!',
  },
  {
    label: 'Cas rejeté (< 5 mots)',
    text: 'On XX/XX/2023, XXXX Bank charged $400.00!!',
  },
  {
    label: 'Cas Capital One',
    text: 'Nine fraudulent accounts opened under XXXX in the last 6 months.',
  },
];

export const EDA_YEARS: readonly {
  year: number;
  count: number;
  note: string;
}[] = [
  { year: 2015, count: 1380, note: 'Début série' },
  { year: 2016, count: 1810, note: '+31,2 %' },
  { year: 2017, count: 1855, note: 'Stable' },
  { year: 2018, count: 1795, note: 'Légère baisse' },
  { year: 2019, count: 1650, note: 'Creux 2019' },
  { year: 2020, count: 1865, note: 'Reprise' },
  { year: 2021, count: 2295, note: 'Hausse' },
  { year: 2022, count: 2410, note: 'Avant le pic' },
  { year: 2023, count: 4940, note: 'Volume ×2 (~5 000)' },
];

export const ILLUSTRATIVE_TFIDF_WEIGHTS: readonly {
  term: string;
  weight: number;
  kind: '1-gram' | '2-gram';
}[] = [
  { term: 'checking account', weight: 0.48, kind: '2-gram' },
  { term: 'atm', weight: 0.43, kind: '1-gram' },
  { term: 'debited', weight: 0.39, kind: '1-gram' },
  { term: 'cash', weight: 0.31, kind: '1-gram' },
  { term: 'received', weight: 0.21, kind: '1-gram' },
];

export const MODEL_BENCHMARKS: readonly {
  id: number;
  name: string;
  values: readonly [number, number, number];
  codeLine: string;
  title: string;
  desc: string;
}[] = [
  {
    id: 0,
    name: 'F1-Macro',
    values: [0.8515, 0.8466, 0.705],
    codeLine: "f1_m = f1_score(y_test, preds, average='macro')",
    title: 'Équité entre les 5 classes',
    desc: 'Linear SVM (0,8515) surclasse Naive Bayes (0,7050) sur les classes rares.',
  },
  {
    id: 1,
    name: 'Accuracy',
    values: [0.8973, 0.8891, 0.861],
    codeLine: 'acc = accuracy_score(y_test, preds)',
    title: 'Précision globale (3 994 tests)',
    desc: 'Linear SVM (89,73 %) devant LogReg (88,91 %) et Naive Bayes (86,10 %).',
  },
  {
    id: 2,
    name: 'F1-Weighted',
    values: [0.8971, 0.891, 0.8398],
    codeLine: "f1_w = f1_score(y_test, preds, average='weighted')",
    title: 'Moyenne pondérée par effectif',
    desc: 'Linear SVM reste en tête (0,8971) devant LogReg (0,8910).',
  },
];

export const CLASSIFIER_LABELS = [
  'Linear SVM (Balanced)',
  'Logistic Regression (Balanced)',
  'Multinomial Naive Bayes',
] as const;

export interface PromptBlock {
  id: string;
  label: string;
  snippet: string;
  explanation: string;
}

export const REAL_PROMPT_BLOCKS: readonly PromptBlock[] = [
  {
    id: 'role',
    label: '1. Rôle',
    snippet: 'Tu es un assistant IA expert en service client bancaire.',
    explanation: 'Cadre le métier sans refaire la classification.',
  },
  {
    id: 'inputs',
    label: '2. Données',
    snippet: 'Département : "{predicted_dept}" | Plainte : "{raw_complaint}"',
    explanation: 'Injecte la classe SVM + le récit client.',
  },
  {
    id: 'instructions',
    label: '3. Rubriques',
    snippet: '1. Résumé · 2. Cause · 3. Urgence · 4. Réponse',
    explanation: 'Analyse interne FR + brouillon client EN.',
  },
  {
    id: 'constraints',
    label: '4. Contraintes',
    snippet: '2 phrases max (résumé) · 1 phrase (cause) · ton pro',
    explanation: 'Évite les réponses trop longues ou vagues.',
  },
  {
    id: 'format',
    label: '5. Format',
    snippet: 'Sortie structurée en 4 sections fixes.',
    explanation: 'Texte structuré (notebook) et JSON (app).',
  },
];

export interface GenAiPrescriptiveCase {
  id: string;
  tabLabel: string;
  sourceBadge: string;
  input: string;
  dept: string;
  urgency: string;
  summary: string;
  rootCause: string;
  email: string;
}

export const GENAI_PRESCRIPTIVE_CASES: readonly GenAiPrescriptiveCase[] = [
  {
    id: 'debt',
    tabLabel: 'Cas réel (Cell 5)',
    sourceBadge: 'Sortie authentique · gemini-flash-lite-latest',
    input:
      '"Wakefield Associates keeps contacting me by SMS about a medical debt despite a written verification request sent 45+ days ago with no response."',
    dept: 'Debt collection',
    urgency: 'Élevé — Risque FDCPA',
    summary:
      'Relance par SMS sur une dette médicale malgré une demande écrite de validation restée sans réponse depuis plus de 45 jours.',
    rootCause:
      'Dépassement potentiel du délai légal de vérification de dette (FDCPA).',
    email:
      '"Dear Customer, we sincerely apologize for the stress caused. All collection activities are being put on hold while your verification request is reviewed..."',
  },
  {
    id: 'atm',
    tabLabel: 'Cas DAB',
    sourceBadge: 'Exemple illustratif · Validation humaine requise',
    input:
      '"On XX/XX/2023, the ATM debited $300.00 from my checking account, but I never received the cash."',
    dept: 'Checking or savings account',
    urgency: 'Élevé — Fond non délivré',
    summary:
      'Débit de 300 $ au distributeur automatique sans délivrance des espèces sur le compte courant.',
    rootCause:
      'Écart entre l’autorisation carte et la distribution physique du DAB.',
    email:
      '"Dear Customer, we apologize for this ATM discrepancy. Our Deposit Operations team is reconciling the terminal journal to credit your account promptly..."',
  },
];
