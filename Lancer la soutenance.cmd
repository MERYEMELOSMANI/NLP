@echo off
setlocal
cd /d "%~dp0"
for %%D in (PRESENTATION PROJECT) do (
  pushd "%%D"
  if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 goto failed
  )
  if not exist "dist\index.html" (
    call npm.cmd run build
    if errorlevel 1 goto failed
  )
  popd
)
cd PROJECT
set NODE_ENV=production
set PORT=0
if not defined FINSIGHT_OPEN set FINSIGHT_OPEN=1
echo Gardez cette fenetre ouverte pendant la soutenance.
node server.ts
if errorlevel 1 goto failed
exit /b 0
:failed
echo Le lancement a echoue. Consultez le message ci-dessus.
pause
exit /b 1
