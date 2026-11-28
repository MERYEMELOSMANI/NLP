"""
FinSight Analytics — Streamlit Application
Système Hybride de Classification et de Résolution des Réclamations Bancaires
Couplage Machine Learning Supervisé (TF-IDF + Linear SVM) & IA Générative (Google Gemini)
"""
from __future__ import annotations

import os
import pickle
import re
from pathlib import Path

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

# Load environment variables
try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent / ".env")
except ImportError:
    pass

# ──────────────────────────────────────────────────────────────
# Constants & Paths
# ──────────────────────────────────────────────────────────────
APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"
MODEL_PATH = DATA_DIR / "model.pkl"
PARQUET_PATH = DATA_DIR / "sample.parquet"
CSV_GZ_PATH = DATA_DIR / "sample.csv.gz"
HTML_PRESENTATION_PATH = (
    (APP_DIR / "presentation_finsight_nlp_genai.html")
    if (APP_DIR / "presentation_finsight_nlp_genai.html").exists()
    else (APP_DIR.parent / "presentation_finsight_nlp_genai.html")
)

SHORT_LABELS = {
    "Debt collection": "Debt collection",
    "Mortgage": "Mortgage",
    "Checking or savings account": "Checking & savings",
    "Credit reporting or other personal consumer reports": "Credit reporting",
    "Credit card": "Credit card",
}
PRODUCT_COLORS = {
    "Debt collection": "#0B4DA2",
    "Mortgage": "#0EA5E9",
    "Checking or savings account": "#10B981",
    "Credit reporting or other personal consumer reports": "#F59E0B",
    "Credit card": "#6366F1",
}


# ──────────────────────────────────────────────────────────────
# Helper Functions
# ──────────────────────────────────────────────────────────────
def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"x{2,}", "", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


@st.cache_resource
def load_model():
    if not MODEL_PATH.exists():
        st.error(
            "⚠️ Fichier de modèle non trouvé (data/model.pkl). Veuillez exécuter `python prepare_data.py` d'abord."
        )
        st.stop()
    with open(MODEL_PATH, "rb") as f:
        return pickle.load(f)


@st.cache_data
def load_sample():
    if PARQUET_PATH.exists():
        return pd.read_parquet(PARQUET_PATH)
    if CSV_GZ_PATH.exists():
        return pd.read_csv(CSV_GZ_PATH, compression="gzip")
    st.error("⚠️ Fichier d'échantillon introuvable (sample.parquet ou sample.csv.gz).")
    st.stop()


def classify_text(text: str, artifact: dict):
    cleaned = clean_text(text)
    words = cleaned.split()
    if len(words) < 5:
        return None, "Le texte doit contenir au moins 5 mots après nettoyage."

    vec = artifact["vectorizer"].transform([cleaned])
    clf = artifact["classifier"]
    prediction = clf.predict(vec)[0]

    # Decision scores for each class
    if hasattr(clf, "decision_function"):
        scores = clf.decision_function(vec)[0]
    else:
        scores = clf.predict_proba(vec)[0]

    classes = clf.classes_
    scored = sorted(zip(classes, scores), key=lambda x: x[1], reverse=True)

    # Top contributing features
    feature_names = artifact["vectorizer"].get_feature_names_out()
    tfidf_scores = vec.toarray()[0]
    pred_idx = list(clf.classes_).index(prediction)
    weights = clf.coef_[pred_idx]
    contributions = []
    for idx in vec.indices:
        contrib = weights[idx] * tfidf_scores[idx]
        if contrib > 0:
            contributions.append((feature_names[idx], contrib))
    contributions.sort(key=lambda x: x[1], reverse=True)
    top_terms = [t[0] for t in contributions[:6]]

    return {
        "predicted": prediction,
        "cleaned_text": cleaned,
        "word_count": len(words),
        "scores": scored,
        "top_terms": top_terms,
    }, None


def get_gemini_analysis(narrative: str, predicted_dept: str, api_key: str, language: str = "fr") -> dict | None:
    """Call Google Gemini for structured prescriptive decision analysis."""
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

        lang_instruction = (
            "Write managerSummary, rootCause, urgencyJustification, and recommendedAction in clear, professional French. "
            "Write empathicResponse in fluent, professional English ready to send to a US banking customer."
            if language == "fr"
            else "Write managerSummary, rootCause, urgencyJustification, recommendedAction, and empathicResponse in clear, professional English."
        )

        system_instruction = f"""You are a senior banking customer operations & regulatory compliance AI assistant (CFPB complaint triage).
A consumer complaint narrative has already been routed by the trained Kaggle text classifier into the department: "{predicted_dept}".
Analyze the raw consumer complaint narrative and produce structured prescriptive guidance for the banking operations team.
{lang_instruction}
Keep managerSummary to at most 2 concise sentences, rootCause to 1 precise sentence, urgencyJustification to 1 concise sentence, and recommendedAction to a short actionable escalation directive (max 10 words).
Return only one JSON object with exactly these string keys: managerSummary, rootCause, urgencyLevel (High, Medium, or Low), urgencyJustification, recommendedAction, empathicResponse. Do not include markdown fences or additional text."""

        # Fallback through standard models
        models_to_try = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
        response = None
        for m in models_to_try:
            try:
                response = client.models.generate_content(
                    model=m,
                    contents=f'Predicted NLP Department: {predicted_dept}\n\nComplaint narrative:\n"""\n{narrative[:6000]}\n"""',
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        max_output_tokens=600,
                        response_mime_type="application/json",
                    ),
                )
                if response and response.text:
                    break
            except Exception:
                continue

        if not response or not response.text:
            raise RuntimeError("Aucune réponse valide reçue de l'API Gemini.")

        import json
        clean_json = response.text.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.startswith("```"):
            clean_json = clean_json[3:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        return json.loads(clean_json.strip())
    except Exception as e:
        st.error(f"Erreur API Gemini : {e}")
        return None


# ──────────────────────────────────────────────────────────────
# Page Configuration & Theming
# ──────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="FinSight Analytics — NLP & IA Générative",
    page_icon="🏦",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.markdown(
    """
    <style>
    .main-header {
        font-family: 'Space Grotesk', sans-serif;
        font-weight: 700;
        color: #0B4DA2;
    }
    .metric-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 1.2rem;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .stTabs [data-baseweb="tab-list"] {
        gap: 8px;
    }
    .stTabs [data-baseweb="tab"] {
        border-radius: 8px;
        padding: 8px 16px;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

# Load artifacts
artifact = load_model()
df = load_sample()

# Detect Gemini API key
gemini_api_key = (
    os.getenv("GEMINI_API_KEY")
    or (st.secrets.get("GEMINI_API_KEY") if hasattr(st, "secrets") else None)
    or ""
)


# ──────────────────────────────────────────────────────────────
# Sidebar Navigation
# ──────────────────────────────────────────────────────────────
with st.sidebar:
    st.markdown(
        """
        <div style="text-align: center; padding: 0.8rem 0;">
            <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; background: #0B4DA2; color: #fff; font-size: 1.4rem; font-weight: 700; margin-bottom: 6px;">FS</div>
            <h2 style="font-size: 1.3rem; font-weight: 700; color: #0F172A; margin: 0;">FinSight Analytics</h2>
            <p style="font-size: 0.78rem; color: #64748B; margin: 2px 0 0 0;">NLP Bancaire & IA Générative</p>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.divider()

    page = st.radio(
        "Navigation",
        [
            "📊 Vue d'Ensemble",
            "📋 Explorateur de Réclamations",
            "🔬 Triage IA & Résolution",
            "📈 Rapports & Benchmark NLP",
            "📽️ Présentation de Soutenance",
        ],
        label_visibility="collapsed",
    )

    st.divider()
    st.markdown("### ⚙️ Modèle & Données")
    st.caption(f"**Modèle NLP :** {artifact['model_name']}")
    st.caption(f"**Précision (Test) :** {artifact['benchmarks'][0]['accuracy']:.2%}")
    st.caption(f"**F1-Macro :** {artifact['benchmarks'][0].get('f1_macro', artifact['benchmarks'][0].get('f1Macro', 0)):.4f}")
    st.caption(f"**Échantillon CFPB :** {artifact['sample_size']:,} réclamations")

    st.divider()
    api_key_input = st.text_input(
        "🔑 Clé API Gemini",
        value=gemini_api_key,
        type="password",
        help="Nécessaire pour le résumé managérial et l'analyse prescriptive. Si vide, la clé par défaut du projet est utilisée.",
    )
    active_gemini_key = api_key_input.strip() or gemini_api_key

    st.divider()
    st.markdown(
        """
        <div style="text-align: center; font-size: 0.72rem; color: #94A3B8;">
            <b>Master IASDO</b> · Parcours d'Excellence<br>
            Nissrine Bestout & Meryem El Osmani<br>
            Encadré par <b>Pr. Doha Haloui</b>
        </div>
        """,
        unsafe_allow_html=True,
    )


# ──────────────────────────────────────────────────────────────
# PAGE 1: Vue d'Ensemble
# ──────────────────────────────────────────────────────────────
if page == "📊 Vue d'Ensemble":
    st.markdown("## 📊 Vue d'Ensemble du Corpus CFPB")
    st.markdown(
        "Échantillon stratifié de **20 000 réclamations réelles** issues de la base *CFPB Consumer Complaint Database* (3,08 Go bruts, 486 416 textes valides)."
    )

    # KPI Row
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric(
            label="Échantillon Stratifié",
            value=f"{artifact['sample_size']:,}",
            help="Tirage stratifié respectant fidèlement les proportions du corpus réel",
        )
    with col2:
        st.metric(
            label="Textes Valides Uniques",
            value=f"{artifact['valid_top5_total']:,}",
            help="Sur les 5 départements bancaires cibles",
        )
    with col3:
        timely_yes = int((df["Timely response?"] == "Yes").sum())
        timely_known = int(df["Timely response?"].isin(["Yes", "No"]).sum())
        rate = (timely_yes / timely_known * 100) if timely_known > 0 else 0
        st.metric(
            label="Réponse dans les Délais",
            value=f"{rate:.1f} %",
            help="Conformité réglementaire des banques",
        )
    with col4:
        f1_m = artifact['benchmarks'][0].get('f1_macro', artifact['benchmarks'][0].get('f1Macro', 0))
        st.metric(
            label="Précision Linear SVM",
            value=f"{artifact['benchmarks'][0]['accuracy'] * 100:.2f} %",
            delta=f"F1-Macro {f1_m:.4f}",
            help="Évalué sur 3 994 réclamations inédites (Test Set 20%)",
        )

    st.markdown("<br>", unsafe_allow_html=True)

    # Charts Row
    c_left, c_right = st.columns([1.1, 0.9])

    with c_left:
        st.markdown("### 📦 Répartition par Produit Bancaire")
        cat_counts = df["Product"].value_counts()
        labels_friendly = [SHORT_LABELS.get(p, p) for p in cat_counts.index]
        colors = [PRODUCT_COLORS.get(p, "#0B4DA2") for p in cat_counts.index]

        fig_cat = px.bar(
            x=labels_friendly,
            y=cat_counts.values,
            color=labels_friendly,
            color_discrete_map={lbl: clr for lbl, clr in zip(labels_friendly, colors)},
            labels={"x": "Produit Bancaire", "y": "Nombre de Réclamations"},
            text_auto=True,
        )
        fig_cat.update_layout(
            showlegend=False,
            height=340,
            margin=dict(l=20, r=20, t=20, b=20),
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(0,0,0,0)",
        )
        st.plotly_chart(fig_cat, use_container_width=True)

    with c_right:
        st.markdown("### 📈 Évolution Temporelle des Réclamations")
        df["Date_dt"] = pd.to_datetime(df["Date received"], errors="coerce")
        yearly = df.dropna(subset=["Date_dt"]).groupby(df["Date_dt"].dt.year).size().reset_index()
        yearly.columns = ["Année", "Volume"]

        fig_year = px.line(
            yearly,
            x="Année",
            y="Volume",
            markers=True,
            color_discrete_sequence=["#0B4DA2"],
        )
        fig_year.update_traces(line=dict(width=3), marker=dict(size=8, color="#06B6D4"))
        fig_year.update_layout(
            height=340,
            margin=dict(l=20, r=20, t=20, b=20),
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(0,0,0,0)",
        )
        st.plotly_chart(fig_year, use_container_width=True)

    st.markdown("### 🕒 Dernières Réclamations Enregistrées")
    recent = df.dropna(subset=["Date received"]).sort_values("Date received", ascending=False).head(8)
    cols = ["Date received", "Company", "Product", "Issue", "Company response to consumer", "Timely response?"]
    available_cols = [c for c in cols if c in recent.columns]
    st.dataframe(
        recent[available_cols].rename(
            columns={
                "Date received": "Date",
                "Company": "Institution Financière",
                "Product": "Catégorie",
                "Issue": "Motif",
                "Company response to consumer": "Réponse Banque",
                "Timely response?": "Dans les Délais",
            }
        ),
        use_container_width=True,
        hide_index=True,
    )


# ──────────────────────────────────────────────────────────────
# PAGE 2: Explorateur de Réclamations
# ──────────────────────────────────────────────────────────────
elif page == "📋 Explorateur de Réclamations":
    st.markdown("## 📋 Explorateur de Réclamations CFPB")
    st.caption("Filtrez, recherchez et explorez les 20 000 dossiers réels du corpus.")

    f_col1, f_col2, f_col3 = st.columns([1, 1, 2])
    with f_col1:
        prod_filter = st.selectbox(
            "Produit bancaire",
            ["Tous"] + list(SHORT_LABELS.values()),
        )
    with f_col2:
        timely_filter = st.selectbox("Réponse dans les délais", ["Tous", "Yes", "No"])
    with f_col3:
        search_query = st.text_input("🔍 Recherche par mot-clé", placeholder="Ex : overdraft, foreclosure, identity theft...")

    filtered = df.copy()
    if prod_filter != "Tous":
        rev = {v: k for k, v in SHORT_LABELS.items()}
        full = rev.get(prod_filter, prod_filter)
        filtered = filtered[filtered["Product"] == full]
    if timely_filter != "Tous":
        filtered = filtered[filtered["Timely response?"] == timely_filter]
    if search_query.strip():
        q = search_query.strip().lower()
        mask = filtered["Consumer complaint narrative"].fillna("").str.lower().str.contains(q) | \
               filtered["Company"].fillna("").str.lower().str.contains(q) | \
               filtered["Issue"].fillna("").str.lower().str.contains(q)
        filtered = filtered[mask]

    st.caption(f"**{len(filtered):,}** réclamations correspondent aux critères.")

    st.dataframe(
        filtered[[
            "Date received",
            "Company",
            "Product",
            "Issue",
            "Consumer complaint narrative",
            "Timely response?",
        ]].rename(
            columns={
                "Date received": "Date",
                "Company": "Banque",
                "Product": "Département",
                "Issue": "Objet du Litige",
                "Consumer complaint narrative": "Récit du Consommateur",
                "Timely response?": "Délais",
            }
        ).head(100),
        use_container_width=True,
        hide_index=True,
        column_config={
            "Récit du Consommateur": st.column_config.TextColumn("Récit du Consommateur", width="large"),
        },
    )


# ──────────────────────────────────────────────────────────────
# PAGE 3: Triage IA & Résolution
# ──────────────────────────────────────────────────────────────
elif page == "🔬 Triage IA & Résolution":
    st.markdown("## 🔬 Triage Hybride & Résolution Prescriptive")
    st.markdown(
        "Ce module démontre l'architecture **Dual-Brain** : le classifieur **Linear SVM** identifie le département cible en < 5 ms, "
        "puis **Google Gemini** génère la synthèse managériale, l'audit de cause racine, le niveau d'urgence et une réponse client empathique."
    )

    tab_ex, tab_new = st.tabs(["📄 Depuis le Corpus CFPB", "✍️ Saisie Libre d'une Réclamation"])

    selected_text = ""
    selected_expected = None

    with tab_ex:
        st.markdown("#### Sélectionner une réclamation réelle du jeu de données")
        samples = df.dropna(subset=["Consumer complaint narrative"]).sample(n=30, random_state=123)
        options = [
            f"[{SHORT_LABELS.get(row['Product'], row['Product'])}] {str(row['Company'])[:35]} — {str(row['Consumer complaint narrative'])[:80]}..."
            for _, row in samples.iterrows()
        ]
        choice = st.selectbox("Choisir un dossier", range(len(options)), format_func=lambda i: options[i])
        selected_text = str(samples.iloc[choice]["Consumer complaint narrative"])
        selected_expected = str(samples.iloc[choice]["Product"])
        st.text_area("Récit complet du consommateur :", selected_text, height=180, disabled=True)

    with tab_new:
        st.markdown("#### Saisir ou coller un texte de réclamation (en anglais)")
        custom_input = st.text_area(
            "Texte de la réclamation",
            height=180,
            placeholder="Wakefield Associates keeps contacting me by SMS about an alleged medical debt even though I sent a written dispute letter with certified mail 45 days ago and received no validation...",
        )
        if custom_input.strip():
            selected_text = custom_input.strip()
            selected_expected = None

    st.markdown("<br>", unsafe_allow_html=True)
    lang_pref = st.radio("Langue de la synthèse décisionnelle :", ["Français (Opérations Banque)", "English"], horizontal=True)
    lang_code = "fr" if "Français" in lang_pref else "en"

    if st.button("🚀 Lancer le Triage & la Résolution Prescriptive", type="primary", use_container_width=True):
        if not selected_text.strip():
            st.warning("Veuillez choisir ou saisir un récit de réclamation.")
        else:
            with st.spinner("1/2 — Classification NLP rapide par Linear SVM..."):
                result, err = classify_text(selected_text, artifact)

            if err:
                st.error(err)
            else:
                pred_label = result["predicted"]
                friendly_pred = SHORT_LABELS.get(pred_label, pred_label)

                st.success(f"### 🎯 Département Prédit : **{friendly_pred}**")
                if selected_expected:
                    match = "✅ Prédiction conforme à l'étiquette réelle CFPB" if selected_expected == pred_label else f"ℹ️ Étiquette réelle : {SHORT_LABELS.get(selected_expected, selected_expected)}"
                    st.caption(match)

                # NLP Scores
                c_scores, c_meta = st.columns([1.2, 0.8])
                with c_scores:
                    st.markdown("**Scores de décision de l'hyperplan SVM :**")
                    scores_df = pd.DataFrame(
                        [{"Département": SHORT_LABELS.get(c, c), "Score": s} for c, s in result["scores"]]
                    )
                    fig_s = px.bar(
                        scores_df,
                        x="Score",
                        y="Département",
                        orientation="h",
                        color="Score",
                        color_continuous_scale="Blues",
                    )
                    fig_s.update_layout(height=240, margin=dict(l=10, r=10, t=10, b=10), coloraxis_showscale=False)
                    st.plotly_chart(fig_s, use_container_width=True)

                with c_meta:
                    st.markdown("**Informations NLP :**")
                    st.markdown(f"- **Nombre de mots nettoyés :** `{result['word_count']}`")
                    st.markdown(f"- **Modèle exécuté :** `{artifact['model_name']}`")
                    st.markdown(f"- **Temps d'inférence :** `< 5 ms (CPU local)`")
                    if result["top_terms"]:
                        st.markdown(f"- **Termes les plus contributeurs :** `{', '.join(result['top_terms'])}`")

                # Prescriptive GenAI section
                st.divider()
                st.markdown("### 🤖 Analyse Prescriptive & Décisionnelle (Google Gemini)")

                if not active_gemini_key:
                    st.info(
                        "💡 Pour générer la synthèse managériale, l'audit de cause racine, le niveau d'urgence et l'e-mail client prêt à l'envoi, "
                        "veuillez renseigner votre clé API Gemini dans le panneau latéral."
                    )
                else:
                    with st.spinner("2/2 — Génération de l'analyse prescriptive avec Google Gemini..."):
                        analysis = get_gemini_analysis(selected_text, pred_label, active_gemini_key, language=lang_code)

                    if analysis:
                        urg = analysis.get("urgencyLevel", "Medium")
                        urg_color = {"High": "🔴", "Medium": "🟡", "Low": "🟢"}.get(urg, "⚪")

                        st.markdown(
                            f"""
                            <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:1.4rem; margin-bottom:1rem; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                                    <h4 style="margin:0; color:#0B4DA2; font-size:1.15rem;">Fiche Prescriptive d'Escalade</h4>
                                    <span style="font-weight:700; padding:4px 12px; border-radius:999px; background:#f1f5f9; font-size:0.85rem;">
                                        {urg_color} Urgence : {urg}
                                    </span>
                                </div>
                                <p style="margin:0 0 0.5rem 0; font-size:0.9rem;"><b>📌 Résumé Managérial :</b> {analysis.get('managerSummary', 'N/A')}</p>
                                <p style="margin:0 0 0.5rem 0; font-size:0.9rem;"><b>🔍 Cause Racine Identifiée :</b> {analysis.get('rootCause', 'N/A')}</p>
                                <p style="margin:0 0 0.5rem 0; font-size:0.9rem;"><b>⚖️ Justification d'Urgence :</b> {analysis.get('urgencyJustification', 'N/A')}</p>
                                <p style="margin:0 0 0.5rem 0; font-size:0.9rem; color:#0B4DA2;"><b>⚡ Directive d'Action :</b> {analysis.get('recommendedAction', 'N/A')}</p>
                            </div>
                            """,
                            unsafe_allow_html=True,
                        )

                        st.markdown("**📧 Proposition de Réponse Client Empathique (Prête à l'envoi) :**")
                        st.markdown(
                            f"""
                            <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-left:4px solid #0B4DA2; border-radius:8px; padding:1.2rem; font-style:italic; font-size:0.92rem; color:#334155; line-height:1.6;">
                                {analysis.get('empathicResponse', 'N/A')}
                            </div>
                            """,
                            unsafe_allow_html=True,
                        )


# ──────────────────────────────────────────────────────────────
# PAGE 4: Rapports & Benchmark NLP
# ──────────────────────────────────────────────────────────────
elif page == "📈 Rapports & Benchmark NLP":
    st.markdown("## 📈 Rapports & Performance des Modèles")
    st.markdown("Évaluation rigoureuse des classifieurs supervisés sur le jeu de test indépendant (**3 994 réclamations inédites**).")

    # Benchmark bar chart
    st.markdown("### 🏆 Benchmark des 3 Modèles Supervisés")
    benchmarks = artifact["benchmarks"]
    b_df = pd.DataFrame(benchmarks)

    b_choice = st.radio(
        "Métrique de comparaison :",
        ["F1-Macro (Métrique Décisive)", "Accuracy Globale", "F1-Weighted"],
        horizontal=True,
    )
    metric_key = {
        "F1-Macro (Métrique Décisive)": "f1_macro",
        "Accuracy Globale": "accuracy",
        "F1-Weighted": "f1_weighted",
    }[b_choice]

    fig_b = px.bar(
        b_df,
        x="name",
        y=metric_key,
        color="name",
        color_discrete_sequence=["#10B981", "#0B4DA2", "#F59E0B"],
        text=b_df[metric_key].map(lambda v: f"{v * 100:.2f} %"),
        labels={"name": "Modèle", metric_key: b_choice},
    )
    fig_b.update_traces(textposition="outside")
    fig_b.update_layout(
        showlegend=False,
        height=340,
        yaxis=dict(range=[0, 1.05]),
        margin=dict(l=20, r=20, t=30, b=20),
    )
    st.plotly_chart(fig_b, use_container_width=True)

    # Detailed metrics per class
    st.divider()
    c_m1, c_m2 = st.columns([1.1, 0.9])

    with c_m1:
        st.markdown("### 📊 Rapport de Classification Détaillé")
        rep = artifact["classification_report"]
        labels = artifact["labels"]
        rows = []
        for l in labels:
            if l in rep:
                item = rep[l]
                rows.append({
                    "Département": SHORT_LABELS.get(l, l),
                    "Précision": f"{item['precision'] * 100:.1f} %",
                    "Rappel": f"{item['recall'] * 100:.1f} %",
                    "F1-Score": f"{item['f1-score']:.4f}",
                    "Support": int(item["support"]),
                })
        st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

    with c_m2:
        st.markdown("### 🔍 Métriques Globales du Pipeline")
        st.markdown(f"- **Corpus brut Kaggle :** `{artifact['source_rows']:,} lignes (3,08 Go)`")
        st.markdown(f"- **Textes valides (5 classes) :** `{artifact['valid_top5_total']:,}`")
        st.markdown(f"- **Échantillon stratifié :** `{artifact['sample_size']:,} récits`")
        st.markdown(f"- **Jeu d'entraînement (80%) :** `{artifact['train_count']:,} réclamations`")
        st.markdown(f"- **Jeu de test (20%) :** `{artifact['test_count']:,} réclamations`")
        st.markdown(f"- **Vectorisation :** `TF-IDF (1-2 grammes, 15 000 features)`")
        st.markdown(f"- **Meilleur modèle :** `Linear SVM (C=1.0, balanced)`")

    # Confusion Matrix Heatmap
    st.divider()
    st.markdown("### 🧮 Matrice de Confusion Interactive (Test Set : 3 994)")
    cm = artifact["confusion_matrix"]
    cm_friendly = [SHORT_LABELS.get(l, l) for l in artifact["confusion_labels"]]

    fig_cm = go.Figure(
        data=go.Heatmap(
            z=cm,
            x=cm_friendly,
            y=cm_friendly,
            colorscale="Blues",
            text=[[str(v) for v in row] for row in cm],
            texttemplate="%{text}",
            textfont={"size": 13},
            hovertemplate="Vraie classe : %{y}<br>Prédite : %{x}<br>Dossiers : %{z}<extra></extra>",
        )
    )
    fig_cm.update_layout(
        xaxis_title="Prédiction du Modèle",
        yaxis_title="Vraie Classe CFPB",
        height=480,
        yaxis=dict(autorange="reversed"),
        margin=dict(l=40, r=20, t=30, b=40),
    )
    st.plotly_chart(fig_cm, use_container_width=True)


# ──────────────────────────────────────────────────────────────
# PAGE 5: Présentation de Soutenance
# ──────────────────────────────────────────────────────────────
elif page == "📽️ Présentation de Soutenance":
    st.markdown("## 📽️ Support de Soutenance — FinSight Analytics")
    st.markdown(
        "Vous pouvez consulter ici la présentation complète du projet en 12 diapositives interactives, "
        "ou l'ouvrir en plein écran dans un nouvel onglet."
    )

    p_col1, p_col2 = st.columns([1, 1])
    with p_col1:
        st.markdown(
            """
            <a href="/presentation_finsight_nlp_genai.html" target="_blank" style="text-decoration: none;">
                <div style="background: linear-gradient(135deg, #0B4DA2, #06B6D4); color: white; padding: 12px 20px; border-radius: 10px; font-weight: 700; text-align: center; box-shadow: 0 4px 14px rgba(11,77,162,0.3);">
                    🚀 Ouvrir la Présentation en Plein Écran ↗
                </div>
            </a>
            """,
            unsafe_allow_html=True,
        )
    with p_col2:
        st.caption("Fichier local associé : `presentation_finsight_nlp_genai.html`")

    st.markdown("<br>", unsafe_allow_html=True)

    # Embed the presentation in an iframe
    if HTML_PRESENTATION_PATH.exists():
        with open(HTML_PRESENTATION_PATH, "r", encoding="utf-8") as f:
            html_content = f.read()
        import streamlit.components.v1 as components
        components.html(html_content, height=800, scrolling=True)
    else:
        st.info("Le fichier de présentation `presentation_finsight_nlp_genai.html` est accessible à la racine du projet.")
