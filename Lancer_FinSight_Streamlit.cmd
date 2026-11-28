@echo off
title FinSight Analytics - Streamlit Launcher
color 0B
echo ======================================================================
echo           FINSIGHT ANALYTICS - NLP BANCAIRE & IA GENERATIVE
echo                        Lancement sur Streamlit
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/2] Verification des dependances Python...
python -c "import streamlit, pandas, sklearn, plotly" 2>nul
if errorlevel 1 (
    echo Installation des bibliotheques requises...
    python -m pip install -r requirements.txt
)

echo [2/2] Demarrage de l'application Streamlit sur http://localhost:8501...
echo.
echo Gardez cette fenetre ouverte pendant l'utilisation.
echo.

python -m streamlit run app.py --server.port 8501 --server.headless false

pause
