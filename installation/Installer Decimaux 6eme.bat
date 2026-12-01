@echo off
chcp 65001 >nul
title Installation de Comprendre les decimaux (mode classe)
echo.
echo  ==========================================================
echo    Installation de Comprendre les decimaux, mode classe
echo    Rien a installer sur les postes des eleves.
echo    Aucun droit d'administrateur n'est necessaire.
echo  ==========================================================
echo.
set "DEPOT=https://forge.apps.education.fr/auriaphilippe/Decimaux_6eme"

rem Si ce fichier est dans une copie complete de l'appli (dossier installation), on installe cette copie sans Internet.
if exist "%~dp0installer.ps1" if exist "%~dp0..\serveur\serveur.js" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0installer.ps1" -Source "%~dp0.."
  goto :fin
)

echo  Telechargement de l'application depuis la Forge...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; $t=Join-Path $env:TEMP ('decimaux6-'+[guid]::NewGuid()); New-Item -ItemType Directory $t | Out-Null; $z=Join-Path $t 'appli.zip'; Invoke-WebRequest -UseBasicParsing -Uri '%DEPOT%/-/archive/main/Decimaux_6eme-main.zip' -OutFile $z; Expand-Archive $z $t; $s=(Get-ChildItem $t -Directory | Select-Object -First 1).FullName; & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $s 'installation\installer.ps1') -Source $s; if ($LASTEXITCODE) { exit $LASTEXITCODE }; Remove-Item -Recurse -Force $t"

:fin
if errorlevel 1 (
  echo.
  echo  L'installation n'a pas abouti. Lisez le message en rouge ci-dessus.
  echo  S'il parle de telechargement, verifiez la connexion Internet, puis relancez ce fichier.
  echo  Si le probleme continue, montrez ce message au referent numerique du college.
  echo.
  pause
  exit /b 1
)
echo.
pause
