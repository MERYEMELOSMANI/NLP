# 🏦 FinSight Analytics — NLP Bancaire & IA Générative

[![Streamlit App](https://static.streamlit.io/badges/streamlit_badge_black_white.svg)](https://share.streamlit.io/)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![React 19](https://img.shields.io/badge/react-19.0-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/typescript-5.0+-3178c6.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Système Hybride de Classification et de Résolution des Réclamations Bancaires**  
> *Master Parcours d'Excellence IASDO (Intelligence Artificielle & Science des Données)*  
> **Réalisé par :** Nissrine Bestout & Meryem El Osmani  
> **Encadré par :** Pr. Doha Haloui

---

## 🎯 Architecture du Projet : Dual-Brain

FinSight Analytics résout le goulot d'étranglement du traitement des réclamations bancaires non structurées (corpus officiel **CFPB** de 3,08 Go) grâce à un couplage innovant :

1. **Cerveau Prédictif (Machine Learning Supervisé - TF-IDF + Linear SVM) :**
   - Inférence locale ultra-rapide (**< 5 ms**).
   - Précision globale de **89,73 %** et **F1-Macro de 0,8515** sur 3 994 réclamations inédites.
   - Routage automatique vers les 5 départements bancaires cibles (*Debt collection*, *Mortgage*, *Checking or savings account*, *Credit reporting*, *Credit card*).
2. **Cerveau Prescriptif (IA Générative - Google Gemini) :**
   - Synthèse managériale exécutive en français.
   - Diagnostic de la cause racine et conformité réglementaire (ex. FDCPA, RESPA).
   - Évaluation du niveau d'urgence (*High*, *Medium*, *Low*).
   - Rédaction d'un e-mail empathique personnalisé prêt à l'envoi en anglais.

---

## 📂 Structure du Répertoire

```
├── app.py                                # Application Streamlit Cloud (Hub principal)
├── requirements.txt                      # Dépendances Python pour Streamlit Cloud
├── presentation_finsight_nlp_genai.html  # Présentation interactive complète en HTML/CSS/JS (12 slides)
├── notebookcbc2527969.ipynb              # Notebook Kaggle (Exploration, Prétraitement Regex, Entraînement)
├── data/
│   ├── model.pkl                         # Modèle sérialisé (TfidfVectorizer + LinearSVC)
│   ├── sample.parquet                    # Échantillon stratifié des 20 000 réclamations réelles
│   └── sample.csv.gz                     # Données compressées
├── PROJECT/                              # Application Web FinSight (React + TypeScript + Vite)
│   ├── src/
│   │   ├── App.tsx                       # Dashboard React FinSight
│   │   ├── components/                   # Composants (OverviewView, LiveTriageView, TicketView, ReportsView)
│   │   ├── utils/                        # Moteur d'inférence TypeScript SVM & Client Gemini
│   │   └── types.ts                      # Interfaces TypeScript
│   ├── server.ts                         # Serveur Express API
│   └── package.json
├── PRESENTATION/                         # Soutenance Interactive (React + TypeScript + Tailwind)
│   ├── src/
│   │   ├── Edition.tsx                   # Moteur de navigation des slides React
│   │   ├── components/slides/            # Composants de slides modulaires
│   │   └── edition.css                   # Styles éditoriaux
│   └── package.json
├── Lancer_FinSight_Streamlit.cmd         # Lanceur 1-clic pour Streamlit
├── Lancer la soutenance.cmd              # Lanceur 1-clic pour la soutenance React
└── Guide Complet du Projet — NLP et IA Générative.pdf
```

---

## 🚀 Déploiement Cloud (Streamlit Community Cloud — Gratuit)

L'application est optimisée pour un déploiement gratuit sans configuration complexe :

1. Rendez-vous sur **[share.streamlit.io](https://share.streamlit.io/)**.
2. Connectez votre compte GitHub et sélectionnez le dépôt **`MERYEMELOSMANI/NLP`**.
3. **Paramètres de déploiement :**
   - **Main file path :** `app.py`
   - **Branch :** `main`
4. Dans **Advanced Settings** → **Secrets**, ajoutez :
   ```toml
   GEMINI_API_KEY = "votre-cle-api-gemini"
   ```
5. Cliquez sur **Deploy** !

---

## 💻 Lancement en Local

### 1. Application Streamlit (Python)
Double-cliquez sur `Lancer_FinSight_Streamlit.cmd` ou exécutez :
```bash
pip install -r requirements.txt
streamlit run app.py
```
Accès : `http://localhost:8501`

### 2. Application Dashboard (React / TypeScript)
```bash
cd PROJECT
npm install
npm run dev
```
Accès : `http://localhost:3002`

### 3. Présentation de Soutenance
Ouvrez directement `presentation_finsight_nlp_genai.html` dans n'importe quel navigateur ou double-cliquez sur `Lancer la soutenance.cmd`.

---

## 👥 Auteurs
- **Nissrine Bestout** & **Meryem El Osmani**
- Master IASDO (Science des Données) — Encadré par le **Pr. Doha Haloui**
