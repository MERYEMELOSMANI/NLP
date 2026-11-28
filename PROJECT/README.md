# FinSight — démonstrateur de triage CFPB

FinSight explore un échantillon stratifié de 20 000 réclamations réelles issues du CSV Kaggle CFPB. Les graphiques, filtres, fiches, mesures de performance et prédictions du classifieur sont dérivés de ce corpus et du modèle entraîné avec le pipeline du notebook. L’application ne contient pas de dossiers de démonstration générés, de statut opérationnel inventé, ni de classifieur à mots-clés.

## Préparer les données Kaggle

Prérequis : Node.js et Python 3.10+.

Depuis PowerShell :

```powershell
cd PROJECT
python -m pip install -r requirements.txt
python scripts\prepare_kaggle_data.py
```

Par défaut, le script lit `..\complaints.csv`, le fichier Kaggle placé à côté du dossier `PROJECT`. Si le CSV est ailleurs, préciser son chemin :

```powershell
python scripts\prepare_kaggle_data.py --input "C:\chemin\vers\complaints.csv"
```

Le script lit le CSV par blocs, garde les cinq produits CFPB du notebook, retire les récits dupliqués, crée l’échantillon stratifié, reproduit le prétraitement et le split 80/20, entraîne et compare les trois modèles, puis exporte les données et le modèle dans `data\kaggle-artifacts.json`. Ce fichier local de 52 Mo est ignoré par Git car il contient les récits Kaggle; il faut le régénérer si le fichier source change ou si l’artifact est absent. Une génération incomplète ne remplace pas l’artifact précédent.

## Lancer l’application

```powershell
npm install
npm run dev
```

Ouvrir ensuite `http://127.0.0.1:3002`. Le serveur refuse de démarrer si l’artifact Kaggle est absent ou incohérent; il ne bascule pas vers des données de remplacement.

La classification NLP fonctionne localement avec le meilleur modèle réentraîné depuis le CSV. Le résumé prescriptif Gemini est facultatif. Pour l’activer, ajouter une clé valide dans `PROJECT/.env` :

```text
GEMINI_API_KEY=votre-cle
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3002
```

L’analyse Gemini envoie le récit à Google. Utiliser uniquement des exemples publics ou anonymisés; ne pas envoyer de données réelles de clients. Sans clé, les fiches et le classifieur Kaggle restent utilisables et aucun résumé fictif n’est proposé. L’urgence Gemini est une suggestion générée, pas un champ du dataset.

## Vérifications

Après avoir préparé l’artifact :

```powershell
npm run lint
npm run build
npx tsx --test src\utils\svmClassifier.test.ts src\utils\geminiApi.test.ts
```

Le test NLP compare les scores TypeScript aux scores du modèle scikit-learn sur de vrais récits du jeu de test Kaggle.
