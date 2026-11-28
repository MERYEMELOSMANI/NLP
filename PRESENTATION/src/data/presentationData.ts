export interface ChapterMeta {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  startSlideIndex: number;
}

export interface ProductDistributionItem {
  id: string;
  labelFr: string;
  labelEn: string;
  sharePct: number;
  exactSharePct: number;
  rawCount: number;
  sampleCount: number;
  testCount: number;
  precision: number;
  recall: number;
  f1: number;
  medianWords: number;
  q75Words: number;
  color: string;
}

export interface DataScienceStep {
  number: string;
  label: string;
  summary: string;
  rationale: string;
  targetPage: number;
}

export const PRODUCT_PALETTE = {
  debt: '#63E2BA',
  mortgage: '#6AB8FF',
  account: '#B9A0FF',
  'credit-report': '#FFB47F',
  'credit-card': '#FF7E9E',
} as const;

export const ANNUAL_COMPLAINTS_APPROX = [
  {year: '2015', count: 1380, label: '~ 1 380'},
  {year: '2016', count: 1830, label: '~ 1 830'},
  {year: '2017', count: 1860, label: '~ 1 860'},
  {year: '2018', count: 1800, label: '~ 1 800'},
  {year: '2019', count: 1660, label: '~ 1 660'},
  {year: '2020', count: 1870, label: '~ 1 870'},
  {year: '2021', count: 2300, label: '~ 2 300'},
  {year: '2022', count: 2410, label: '≈ 2 400'},
  {year: '2023', count: 4920, label: '~ 4 900'},
] as const;

export const DATA_SCIENCE_STEPS: DataScienceStep[] = [
  {
    number: '01',
    label: 'Cadrer',
    summary: 'Définir le besoin métier et la catégorie à prédire.',
    rationale: 'Le routage aide le conseiller sans décider à sa place.',
    targetPage: 1,
  },
  {
    number: '02',
    label: 'Collecter',
    summary: 'Contrôler la qualité des plaintes publiques du CFPB.',
    rationale: 'La lecture par blocs permet de traiter le CSV de 3,08 Go.',
    targetPage: 5,
  },
  {
    number: '03',
    label: 'Explorer',
    summary: 'Mesurer les récits manquants, les catégories et leur longueur.',
    rationale: 'Le ratio de 8,6:1 impose d’évaluer chaque catégorie.',
    targetPage: 8,
  },
  {
    number: '04',
    label: 'Préparer',
    summary: 'Nettoyer, vectoriser et séparer les données.',
    rationale: 'Les bigrammes gardent le contexte; le split est stratifié.',
    targetPage: 10,
  },
  {
    number: '05',
    label: 'Modéliser',
    summary: 'Comparer Naive Bayes, régression logistique et SVM.',
    rationale: 'Pondération balanced et F1 macro pour les catégories rares.',
    targetPage: 13,
  },
  {
    number: '06',
    label: 'Évaluer',
    summary: 'Mesurer les scores et les erreurs, puis présenter la démo.',
    rationale: 'SVM retenu; les décisions et brouillons restent revus par un humain.',
    targetPage: 14,
  },
];

export interface ConfusionCell {
  actualIndex: number;
  predictedIndex: number;
  count: number;
  note: string;
}

export interface ModelBenchmark {
  id: string;
  name: string;
  principle: string;
  setting: string;
  accuracyPct: number;
  weightedF1: number;
  macroF1: number;
  isWinner?: boolean;
  rationale: string;
}

export interface SlideMeta {
  id: string;
  chapterId: string;
  chapterLabel: string;
  title: string;
  oralNotes: string[];
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'intro',
    number: '01',
    shortLabel: 'Intro',
    title: 'Problème métier & Pourquoi l’IA',
    subtitle: 'Du SMS client non traité au besoin d’un routage et d’une rédaction assistés',
    startSlideIndex: 2,
  },
  {
    id: 'process-data',
    number: '02',
    shortLabel: 'Données',
    title: 'Processus, CFPB, Chronologie & Protection',
    subtitle: 'Source Kaggle (3,08 Go), timeline 2022–2023 et sécurité des données clients',
    startSlideIndex: 4,
  },
  {
    id: 'eda',
    number: '03',
    shortLabel: 'EDA',
    title: 'Investigation exploratoire (EDA)',
    subtitle: 'Déséquilibre des 5 classes, envolée annuelle et distribution des longueurs',
    startSlideIndex: 6,
  },
  {
    id: 'cleaning-split',
    number: '04',
    shortLabel: 'Traitement',
    title: 'Nettoyage, TF-IDF & Séparation 80/20',
    subtitle: 'Double prétraitement, filtre post-EDA et découpage stratifié anti-fuite',
    startSlideIndex: 7,
  },
  {
    id: 'models',
    number: '05',
    shortLabel: 'Modèles',
    title: 'Modèles NLP, Justification & Résultats',
    subtitle: 'Naive Bayes vs Régression Logistique vs Linear SVM (89,73 % sur 3 994 tests)',
    startSlideIndex: 9,
  },
  {
    id: 'errors',
    number: '06',
    shortLabel: 'Erreurs',
    title: 'Analyse des erreurs & Classe Carte',
    subtitle: 'Matrice de confusion 5×5 et zoom sur les 207 dossiers Carte de crédit',
    startSlideIndex: 10,
  },
  {
    id: 'genai-conclusion',
    number: '07',
    shortLabel: 'IA & App',
    title: 'NLP + IA Générative, BankPulse & Conclusion',
    subtitle: 'Transformer & Gemini JSON, cas SMS en production, garde-fous et audit',
    startSlideIndex: 12,
  },
];

export const SLIDES: SlideMeta[] = [
  {
    id: 'cover',
    chapterId: 'cover',
    chapterLabel: 'Master IASDO · Science des données',
    title: 'FinSight Analytics',
    oralNotes: [
      'Projet FinSight Analytics réalisé dans le cadre du Master IASDO (NLP et Deep Learning), encadré par Pr. Haloui.',
      'Objectif : combiner un classifieur NLP supervisé rapide et reproductible avec une brique générative Gemini sous contrôle humain.',
    ],
  },
  {
    id: 'toc',
    chapterId: 'cover',
    chapterLabel: 'Architecture de la soutenance',
    title: 'Plan logique de la démarche scientifique',
    oralNotes: [
      'La soutenance suit le cycle complet d’un projet Data & IA : problématique métier, collecte et protection des données, EDA, préparation, modélisation comparative, analyse d’erreurs et déploiement génératif.',
    ],
  },
  {
    id: 'problem',
    chapterId: 'intro',
    chapterLabel: '01 · Introduction — Le problème métier',
    title: 'Quand une plainte client attend plus de 45 jours.',
    oralNotes: [
      'Un client rapporte être relancé par SMS par Wakefield Associates pour une dette médicale malgré une demande écrite envoyée depuis plus de 45 jours.',
      'Sans outil automatique, des milliers de récits libres en anglais doivent être lus, orientés vers le bon département puis résumés manuellement.',
    ],
  },
  {
    id: 'why-ai',
    chapterId: 'intro',
    chapterLabel: '01 · Introduction — Pourquoi l’IA',
    title: 'Pourquoi combiner NLP supervisé et IA générative ?',
    oralNotes: [
      'Des règles par mots-clés échouent sur les recouvrements lexicaux (ex. « credit card » vs « credit report »).',
      'Le SVM classe vite et de façon déterministe parmi 5 produits, tandis que Gemini synthétise le récit brut et prépare un brouillon vérifiable par l’humain.',
    ],
  },
  {
    id: 'process-timeline',
    chapterId: 'process-data',
    chapterLabel: '02 · Processus, Source CFPB & Chronologie',
    title: 'De 3,08 Go de plaintes CFPB au guichet décisionnel.',
    oralNotes: [
      'Données publiques du CFPB téléchargées via Kaggle : 3,08 Go lus en streaming par blocs (chunksize=250 000) sur 6 colonnes clés.',
      'Un audit initial sur 200 000 lignes révèle 182 270 récits vides (91,1 %) et 336 États manquants : après filtrage sur 5 produits et déduplication, 486 416 récits valides subsistent.',
    ],
  },
  {
    id: 'data-protection',
    chapterId: 'process-data',
    chapterLabel: '02 · Protection des données & Gouvernance',
    title: 'Comment les données des clients sont protégées.',
    oralNotes: [
      'Le CFPB applique un masquage XXXX sur les informations nominatives (identités, comptes, téléphones) ; côté notebook, les États absents sont normalisés en "Unknown".',
      'Côté application : clé GEMINI_API_KEY chargée par variable d’environnement, bascule Flash automatique (2.5-flash → flash-latest → flash-lite-latest) et validation humaine obligatoire.',
    ],
  },
  {
    id: 'eda-investigation',
    chapterId: 'eda',
    chapterLabel: '03 · Investigation des données (EDA)',
    title: 'Déséquilibre 9:1 et récits jusqu’à 4 906 mots.',
    oralNotes: [
      'Le recouvrement domine à 44,67 % (8 933 / 20 000) contre 5,19 % pour la carte de crédit (1 038 / 20 000) : une métrique globale seule masquerait les échecs sur les classes rares.',
      'Distribution des longueurs : Q1 = 70 mots, médiane = 134, Q3 = 246, moyenne = 199,82 mots, écart-type = 234,20 mots et maximum = 4 906 mots.',
    ],
  },
  {
    id: 'cleaning-treatment',
    chapterId: 'cleaning-split',
    chapterLabel: '04 · Nettoyage & Double Traitement',
    title: 'Un récit nettoyé pour le SVM, brut pour Gemini.',
    oralNotes: [
      'La fonction clean_text supprime les masques x{2,} puis toute ponctuation/chiffre ([^a-z\\s]), comme sur le cas Capital One (df.iloc[0]).',
      'L’EDA révèle un minimum à 0 mot après retrait des masques : le filtre word_count >= 5 retire 31 lignes vides pour aboutir à 19 969 dossiers propres.',
    ],
  },
  {
    id: 'tfidf-split',
    chapterId: 'cleaning-split',
    chapterLabel: '04 · Vectorisation TF-IDF & Split 80/20',
    title: 'Bigrammes TF-IDF et séparation stricte sans fuite.',
    oralNotes: [
      'TF-IDF avec max_features=15000, ngram_range=(1, 2) et stop_words="english" permet de distinguer « credit card » de « credit report ».',
      'Split stratifié 80/20 (random_state=42) : 15 975 textes pour fit_transform(X_train) et 3 994 pour transform(X_test), sans fuite du vocabulaire test.',
    ],
  },
  {
    id: 'models-results',
    chapterId: 'models',
    chapterLabel: '05 · Modèles appliqués, Choix & Résultats',
    title: 'Pourquoi Linear SVM équilibré s’impose à 89,73 %.',
    oralNotes: [
      'Sur des vecteurs TF-IDF creux de 15 000 dimensions, les modèles linéaires à pondération balanced pénalisent les erreurs sur les classes rares.',
      'LinearSVC atteint 89,73 % d’exactitude (3 584 / 3 994) et 0,8515 de F1 macro, devant la Régression Logistique (0,8466) et Naive Bayes (0,7050).',
    ],
  },
  {
    id: 'confusion-matrix',
    chapterId: 'errors',
    chapterLabel: '06 · Analyse détaillée des résultats',
    title: 'Où se trompe le SVM ? Lecture de la matrice 5×5.',
    oralNotes: [
      'L’Immobilier (F1 0,94) et le Recouvrement (F1 0,92) sont très bien isolés sur la matrice Seaborn générée dans le notebook.',
      'Les deux principales confusions croisées concernent Dossier de crédit ↔ Recouvrement (53 et 54 dossiers) car un litige de dette évoque souvent son impact sur le rapport de crédit.',
    ],
  },
  {
    id: 'credit-card-deepdive',
    chapterId: 'errors',
    chapterLabel: '06 · Focus classe minoritaire',
    title: 'Pourquoi la « Carte de crédit » plafonne à 0,68 de rappel.',
    oralNotes: [
      'Sur 207 dossiers « Carte » en test, 141 sont bien routés (68,1 %), tandis que 31 partent vers les Comptes et 25 vers le Recouvrement.',
      'Ce recul s’explique à la fois par la rareté de la classe (5,19 %) et le vocabulaire partagé (frais/retraits bancaires ou relances d’impayés).',
    ],
  },
  {
    id: 'nlp-vs-genai',
    chapterId: 'genai-conclusion',
    chapterLabel: '07 · NLP Classique & IA Générative',
    title: 'Frontière linéaire vs Auto-attention et bascule Gemini.',
    oralNotes: [
      'Dans le notebook, call_gemini_with_fallback() découvre les modèles Flash et bascule automatiquement (2.5-flash 404 → flash-latest 503 → flash-lite-latest OK).',
      'Sur le cas Wakefield Associates (X_test.iloc[0]), Gemini détecte un risque réglementaire FDCPA élevé et prépare une fiche en 4 sections avant son intégration à BankPulse (React + Express).',
    ],
  },
  {
    id: 'bankpulse-demo',
    chapterId: 'genai-conclusion',
    chapterLabel: '07 · Démonstration',
    title: 'Le dossier Wakefield',
    oralNotes: [
      'Montrer les trois étapes du dossier, puis ouvrir BankPulse.',
      'Le score de 89,73 % appartient au SVM évalué dans le notebook. BankPulse illustre le routage avec des mots-clés pondérés.',
    ],
  },
  {
    id: 'conclusion-audit',
    chapterId: 'genai-conclusion',
    chapterLabel: '07 · Conclusion & Perspectives d’audit',
    title: 'Ce qui est mesuré aujourd’hui. Ce qu’il faut auditer demain.',
    oralNotes: [
      'Acquis mesurés : routage fiable à 89,73 % sur 3 994 dossiers test, architecture reproductible sans fuite, et démonstration locale avec BankPulse.',
      'Prochaine étape : auditer systématiquement les sorties Gemini sur un lot multi-produits (omissions, faits ajoutés, engagements non confirmés, propagation d’erreur SVM → LLM).',
    ],
  },
];

export const PRODUCT_METRICS: ProductDistributionItem[] = [
  {
    id: 'debt',
    labelFr: 'Recouvrement',
    labelEn: 'Debt collection',
    sharePct: 45,
    exactSharePct: 44.67,
    rawCount: 217261,
    sampleCount: 8933,
    testCount: 1784,
    precision: 0.93,
    recall: 0.91,
    f1: 0.92,
    medianWords: 118,
    q75Words: 212,
    color: PRODUCT_PALETTE.debt,
  },
  {
    id: 'mortgage',
    labelFr: 'Crédit immobilier',
    labelEn: 'Mortgage',
    sharePct: 23,
    exactSharePct: 22.97,
    rawCount: 111721,
    sampleCount: 4594,
    testCount: 919,
    precision: 0.93,
    recall: 0.94,
    f1: 0.94,
    medianWords: 185,
    q75Words: 318,
    color: PRODUCT_PALETTE.mortgage,
  },
  {
    id: 'account',
    labelFr: 'Compte bancaire',
    labelEn: 'Checking or savings account',
    sharePct: 17,
    exactSharePct: 17.28,
    rawCount: 84033,
    sampleCount: 3455,
    testCount: 690,
    precision: 0.88,
    recall: 0.93,
    f1: 0.90,
    medianWords: 142,
    q75Words: 256,
    color: PRODUCT_PALETTE.account,
  },
  {
    id: 'credit-report',
    labelFr: 'Dossier de crédit',
    labelEn: 'Credit reporting',
    sharePct: 10,
    exactSharePct: 9.90,
    rawCount: 48162,
    sampleCount: 1980,
    testCount: 394,
    precision: 0.81,
    recall: 0.80,
    f1: 0.81,
    medianWords: 112,
    q75Words: 204,
    color: PRODUCT_PALETTE['credit-report'],
  },
  {
    id: 'credit-card',
    labelFr: 'Carte de crédit',
    labelEn: 'Credit card',
    sharePct: 5,
    exactSharePct: 5.19,
    rawCount: 25239,
    sampleCount: 1038,
    testCount: 207,
    precision: 0.71,
    recall: 0.68,
    f1: 0.69,
    medianWords: 136,
    q75Words: 245,
    color: PRODUCT_PALETTE['credit-card'],
  },
];

export const CONFUSION_LABELS = [
  'Compte',
  'Carte',
  'Dossier crédit',
  'Recouvrement',
  'Immobilier',
] as const;

// Rows = Declared (Déclaré), Cols = Predicted (Prédit)
export const CONFUSION_MATRIX: number[][] = [
  [644, 12, 2, 21, 11],
  [31, 141, 8, 25, 2],
  [7, 11, 314, 53, 9],
  [36, 33, 54, 1623, 38],
  [18, 2, 8, 29, 862],
];

export const MODEL_BENCHMARKS: ModelBenchmark[] = [
  {
    id: 'nb',
    name: 'Naive Bayes multinomial',
    principle: 'Fréquences conditionnelles par classe',
    setting: 'Référence probabiliste standard',
    accuracyPct: 86.10,
    weightedF1: 0.8398,
    macroF1: 0.7050,
    rationale: 'Rapide en référence, mais pénalisé par le déséquilibre (F1 macro à 0,7050 sur les classes rares).',
  },
  {
    id: 'logreg',
    name: 'Régression logistique',
    principle: 'Frontière linéaire probabiliste',
    setting: 'class_weight = "balanced"',
    accuracyPct: 88.91,
    weightedF1: 0.8910,
    macroF1: 0.8466,
    rationale: 'Un bond de +0,1416 en F1 macro grâce à la pondération des classes minoritaires.',
  },
  {
    id: 'svm',
    name: 'Linear SVM (LinearSVC)',
    principle: 'Séparation linéaire à vaste marge',
    setting: 'class_weight = "balanced"',
    accuracyPct: 89.73,
    weightedF1: 0.8971,
    macroF1: 0.8515,
    isWinner: true,
    rationale: 'Idéal pour les matrices TF-IDF creuses (15 000 dim.) : maximise la marge et domine les 3 métriques.',
  },
];

export const SMS_DEMO_SCORES = [
  { label: 'Recouvrement', scorePct: 85.1, highlight: true },
  { label: 'Immobilier', scorePct: 5.9, highlight: false },
  { label: 'Compte bancaire', scorePct: 3.8, highlight: false },
  { label: 'Carte de crédit', scorePct: 2.9, highlight: false },
  { label: 'Dossier de crédit', scorePct: 2.4, highlight: false },
];

export const DEMO_NARRATIVE_SAMPLES = [
  {
    id: 'capital-one',
    label: 'Notebook Cell 4 (Capital One)',
    raw: "Nine fraudulent accounts have been opened through Capital One under my name, my wife 's name or under our address in the last 6 months. Account XXXX.",
  },
  {
    id: 'wakefield',
    label: 'Cas Démo SMS (Wakefield)',
    raw: 'Wakefield Associates keeps contacting me by SMS about a medical debt of $480. I sent a written verification request more than 45 days ago to XXXX.',
  },
  {
    id: 'card-dispute',
    label: 'Litige Carte / Compte (Ambiguïté)',
    raw: 'My XXXX credit card ATM cash advance fee of $35 was debited twice from my checking account and sent to debt collection.',
  },
];
