export type SlideTheme = 'dark' | 'light' | 'lilac';

export interface SlideMeta {
  id: string;
  index: number;
  name: string;
  stepTag: string;
  theme: SlideTheme;
}

export const SLIDES_META: readonly SlideMeta[] = [
  { id: 'cover', index: 0, name: 'Couverture', stepTag: 'Introduction', theme: 'dark' },
  { id: 'plan', index: 1, name: 'Plan du projet', stepTag: 'Plan en 6 étapes', theme: 'dark' },
  { id: 'problem', index: 2, name: 'Problème & DAB', stepTag: 'Étape 01 / 06', theme: 'dark' },
  { id: 'architecture', index: 3, name: 'Deux IA (SVM + Gemini)', stepTag: 'Étape 01 / 06', theme: 'dark' },
  { id: 'corpus', index: 4, name: 'Données CFPB', stepTag: 'Étape 02 / 06', theme: 'light' },
  { id: 'cleaning', index: 5, name: 'Nettoyage (Code Live)', stepTag: 'Étape 03 / 06', theme: 'dark' },
  { id: 'eda', index: 6, name: 'Exploration (EDA)', stepTag: 'Étape 04 / 06', theme: 'lilac' },
  { id: 'modeling', index: 7, name: 'TF-IDF & SVM (Code Live)', stepTag: 'Étape 05 / 06', theme: 'dark' },
  { id: 'benchmark', index: 8, name: 'Comparaison Modèles', stepTag: 'Étape 05 / 06', theme: 'light' },
  { id: 'matrix', index: 9, name: 'Tableau des Erreurs', stepTag: 'Étape 05 / 06', theme: 'dark' },
  { id: 'gemini', index: 10, name: 'Gemini (Code Live)', stepTag: 'Étape 06 / 06', theme: 'dark' },
  { id: 'deploy', index: 11, name: 'Mise en ligne', stepTag: 'Étape 06 / 06', theme: 'light' },
  { id: 'outro', index: 12, name: 'Conclusion', stepTag: 'Conclusion', theme: 'dark' },
] as const;

export interface PlanStep {
  num: string;
  title: string;
  whatWeDid: string;
  targetSlideIndex: number;
  targetSlideLabel: string;
  keyStat: string;
}

export const PLAN_STEPS: readonly PlanStep[] = [
  {
    num: '01',
    title: 'Le problème & les 2 IA',
    whatWeDid: 'Trier les plaintes vite avec SVM, puis rédiger avec Gemini.',
    targetSlideIndex: 2,
    targetSlideLabel: 'Problème & DAB',
    keyStat: '5 services · < 5 ms',
  },
  {
    num: '02',
    title: 'Les données CFPB',
    whatWeDid: 'Garder 486 416 vrais textes puis tirer 20 000 exemples.',
    targetSlideIndex: 4,
    targetSlideLabel: 'Données CFPB',
    keyStat: '3,08 Go → 486 416',
  },
  {
    num: '03',
    title: 'Le nettoyage Python',
    whatWeDid: 'Enlever les XXXX, les symboles et les 31 textes trop courts.',
    targetSlideIndex: 5,
    targetSlideLabel: 'Code Live',
    keyStat: '19 969 textes',
  },
  {
    num: '04',
    title: "L'exploration (EDA)",
    whatWeDid: 'Voir le déséquilibre 9:1, le pic ×2 en 2023 et 134 mots.',
    targetSlideIndex: 6,
    targetSlideLabel: 'Graphiques EDA',
    keyStat: '2022 → 2023 : ×2',
  },
  {
    num: '05',
    title: 'TF-IDF & Linear SVM',
    whatWeDid: 'Transformer les mots en chiffres et battre les 2 autres modèles.',
    targetSlideIndex: 7,
    targetSlideLabel: 'Code Live & Tests',
    keyStat: '89,73 % · F1 0,8515',
  },
  {
    num: '06',
    title: 'Gemini & Mise en ligne',
    whatWeDid: 'Créer la réponse avec bascule auto et publier sur Streamlit.',
    targetSlideIndex: 10,
    targetSlideLabel: 'Gemini & Cloud',
    keyStat: 'En ligne',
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
    label: 'Retrait DAB non reçu',
    cardTag: 'CARTE DÉBIT ··· 4829',
    complaint: 'The ATM debited my account, but I never received the cash.',
  },
  {
    id: 'debt',
    label: 'Recouvrement (FDCPA)',
    cardTag: 'DOSSIER ··· 7752',
    complaint:
      'Wakefield Associates keeps contacting me by SMS about a medical debt even though I sent a written debt verification request by certified mail over 45 days ago and never received a response.',
  },
  {
    id: 'mortgage',
    label: 'Prêt immobilier',
    cardTag: 'PRÊT IMMO ··· 3371',
    complaint:
      'My mortgage servicer increased my monthly escrow payment by $400 without explanation and applied my last two payments to suspense instead of principal and interest.',
  },
  {
    id: 'card',
    label: 'Fraude carte',
    cardTag: 'CARTE CRÉDIT ··· 9104',
    complaint:
      'Someone opened two fraudulent credit card accounts under my name and address. I reported the identity theft to the bank three weeks ago, yet late fees are still being charged.',
  },
  {
    id: 'report',
    label: 'Rapport de crédit',
    cardTag: 'SCORE CRÉDIT ··· 1180',
    complaint:
      'Equifax and Experian credit report shows an inaccurate hard inquiry that I never authorized.',
  },
];

export const ARCHITECTURE_NODES: readonly {
  id: number;
  step: string;
  title: string;
  short: string;
  latencyLabel: string;
  costLabel: string;
  whatWeDid: string;
  exampleOutput: string;
}[] = [
  {
    id: 0,
    step: '1 · PREPARER',
    title: 'TF-IDF (1, 2)',
    short: 'Mots → Chiffres',
    latencyLabel: '< 1 ms',
    costLabel: 'Gratuit',
    whatWeDid: 'On compte les mots importants et les paires de mots.',
    exampleOutput: 'atm (0,58) · debited (0,44) · cash (0,41)',
  },
  {
    id: 1,
    step: '2 · TRIER',
    title: 'Linear SVM',
    short: 'Choix du service',
    latencyLabel: '< 5 ms',
    costLabel: '0 € / message',
    whatWeDid: 'Le modèle trie le message vers 1 des 5 services bancaires.',
    exampleOutput: 'Checking or savings account (F1 = 0,90)',
  },
  {
    id: 2,
    step: '3 · RÉDIGER',
    title: 'Google Gemini',
    short: 'Résumé + Réponse',
    latencyLabel: '~1 200 ms',
    costLabel: 'Bascule auto',
    whatWeDid: 'Gemini écrit le résumé, la cause, l’urgence et l’e-mail.',
    exampleOutput: 'Résumé FR · Cause · Urgence Élevée · E-mail',
  },
];

export const CLEANING_PRESETS: readonly {
  label: string;
  text: string;
}[] = [
  {
    label: 'Texte court (< 5 mots)',
    text: 'On XX/XX/2023, XXXX Bank charged $400.00!!',
  },
  {
    label: 'Frais de retard (Gardé)',
    text: 'XXXX Bank charged me $40.00 on XX/XX/2023 for a late payment!',
  },
  {
    label: 'Retrait DAB (Gardé)',
    text: 'On XX/XX/2023 the ATM debited $300.00 from checking XXXX, no cash!',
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

export const MODEL_BENCHMARKS: readonly {
  id: number;
  name: string;
  values: readonly [number, number, number];
  codeLine: string;
  title: string;
  desc: string;
  note: string;
}[] = [
  {
    id: 0,
    name: 'F1-Macro',
    values: [0.8515, 0.8466, 0.705],
    codeLine: "f1_m = f1_score(y_test, preds, average='macro')",
    title: 'Meilleur sur toutes les classes',
    desc: 'Naive Bayes tombe à 0,7050 sur les petites classes (Credit card).',
    note: 'class_weight="balanced" équilibre chaque service.',
  },
  {
    id: 1,
    name: 'Réussite globale',
    values: [0.8973, 0.8891, 0.861],
    codeLine: 'acc = accuracy_score(y_test, preds)',
    title: 'Près de 9 dossiers sur 10',
    desc: '89,73 % de bonnes réponses dès la réception.',
    note: 'Testé sur 3 994 nouveaux messages.',
  },
  {
    id: 2,
    name: 'F1 pondéré',
    values: [0.8971, 0.891, 0.8398],
    codeLine: "f1_w = f1_score(y_test, preds, average='weighted')",
    title: 'Score stable',
    desc: 'Linear SVM reste devant sur tous les indicateurs.',
    note: 'Très bon équilibre entre précision et rappel.',
  },
];

export const CLASSIFIER_LABELS = [
  'Linear SVM',
  'Logistic Regression',
  'Naive Bayes',
] as const;

export interface GenAiPrescriptiveCase {
  id: string;
  tabLabel: string;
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
    tabLabel: 'Cas 1 : Recouvrement (FDCPA)',
    input:
      '"Wakefield Associates keeps contacting me by SMS about a medical debt even though I sent a written debt verification request by certified mail over 45 days ago and never received a response."',
    dept: 'Debt collection',
    urgency: 'Urgence : Élevée',
    summary:
      'Relances SMS pour une dette médicale malgré une lettre envoyée il y a 45 jours sans réponse.',
    rootCause:
      'Aucune réponse donnée dans le délai légal (non-respect de la loi FDCPA).',
    email:
      '"Dear Customer, thank you for bringing this matter to our attention. We have escalated your case to our compliance team and requested an immediate hold on all collection activities..."',
  },
  {
    id: 'mortgage',
    tabLabel: 'Cas 2 : Prêt immo (Escrow)',
    input:
      '"My mortgage servicer increased my monthly escrow payment by $400 without explanation and applied my last two payments to suspense instead of principal and interest."',
    dept: 'Mortgage',
    urgency: 'Urgence : Élevée',
    summary:
      'Hausse de 400 $ sans explication et deux paiements mis en attente au lieu de payer le prêt.',
    rootCause:
      'Hausse du compte séquestre non expliquée + erreur d’enregistrement.',
    email:
      '"Dear Customer, we sincerely apologize for the concern caused by the increase in your escrow payment. Our Mortgage Servicing Department is auditing your account..."',
  },
  {
    id: 'card',
    tabLabel: 'Cas 3 : Carte (Fraude)',
    input:
      '"Someone opened two fraudulent credit card accounts under my name and address. I reported the identity theft to the bank three weeks ago, yet late fees are still being charged."',
    dept: 'Credit card',
    urgency: 'Urgence : Élevée',
    summary:
      'Deux cartes ouvertes sans accord il y a 3 semaines, mais des frais de retard tombent encore.',
    rootCause:
      'Facturation non bloquée après le signalement de fraude.',
    email:
      '"Dear Customer, we take identity theft extremely seriously and deeply regret that late fees continued to accrue. We have placed an immediate freeze on both accounts..."',
  },
];
