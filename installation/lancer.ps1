# Lanceur du mode classe : met l'appli à jour si une nouvelle version existe sur la Forge, puis démarre le serveur.
# Lancé par l'icône « Comprendre les décimaux - mode classe » du Bureau.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = 'Comprendre les décimaux - mode classe (ne pas fermer pendant la séance)'
$Depot = 'https://forge.apps.education.fr/auriaphilippe/Decimaux_6eme'
$Port = 3100

$Appli = Split-Path -Parent $PSScriptRoot
$Racine = Split-Path -Parent $Appli
$Resultats = Join-Path $Racine 'resultats'
# On ne travaille pas dans le dossier appli : il doit pouvoir être remplacé par une mise à jour
Set-Location $Racine

# Compare deux versions nombre par nombre (« 2026.11.27-18 » est plus récente que « 2026.11.27-9 »)
function Version-Plus-Recente([string]$A, [string]$B) {
  $na = @($A -split '[^0-9]+' | Where-Object { $_ -ne '' } | ForEach-Object { [long]$_ })
  $nb = @($B -split '[^0-9]+' | Where-Object { $_ -ne '' } | ForEach-Object { [long]$_ })
  for ($i = 0; $i -lt [Math]::Max($na.Count, $nb.Count); $i++) {
    $x = if ($i -lt $na.Count) { $na[$i] } else { 0 }
    $y = if ($i -lt $nb.Count) { $nb[$i] } else { 0 }
    if ($x -ne $y) { return $x -gt $y }
  }
  return $false
}

function Version-Locale {
  try { return (Get-Content -Raw (Join-Path $Appli 'version.json') | ConvertFrom-Json).version } catch { return '0' }
}

# 1. Mise à jour automatique (sans Internet, on garde la version installée)
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $Distante = (Invoke-RestMethod -UseBasicParsing -TimeoutSec 6 -Uri "$Depot/-/raw/main/version.json").version
  if ($Distante -and (Version-Plus-Recente ([string]$Distante) ([string](Version-Locale)))) {
    Write-Host "  Nouvelle version $Distante disponible : mise à jour..."
    $Temp = Join-Path $env:TEMP ('decimaux6-' + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $Temp | Out-Null
    $Zip = Join-Path $Temp 'appli.zip'
    Invoke-WebRequest -UseBasicParsing -TimeoutSec 60 -Uri "$Depot/-/archive/main/Decimaux_6eme-main.zip" -OutFile $Zip
    Expand-Archive -Path $Zip -DestinationPath $Temp
    $Source = (Get-ChildItem $Temp -Directory | Select-Object -First 1).FullName
    & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Source 'installation\installer.ps1') -Source $Source -MiseAJour -Racine $Racine
    if ($LASTEXITCODE) { throw 'La mise à jour a échoué.' }
    Remove-Item -Recurse -Force $Temp
    Write-Host '  Mise à jour terminée.'
  }
} catch {
  Write-Host "  Pas de mise à jour (pas d'Internet ou Forge injoignable). On continue avec la version installée."
}

# 2. Moteur Node.js : portable (dossier node) ou celui du PC
$Node = Join-Path $Racine 'node\node.exe'
if (-not (Test-Path $Node)) {
  $Commande = Get-Command node -ErrorAction SilentlyContinue
  if (-not $Commande) {
    Write-Host '  Node.js est introuvable : relancez « Installer Decimaux 6eme.bat ».'
    Read-Host '  Appuyez sur Entrée pour fermer'
    exit 1
  }
  $Node = $Commande.Source
}

# 3. Ouverture de la page professeur dans le navigateur, puis démarrage du serveur
$env:DECIMAUX6_DONNEES = $Resultats
$env:DECIMAUX6_PORT = "$Port"
if (-not $env:DECIMAUX6_SANS_NAVIGATEUR) { Start-Process -WindowStyle Hidden powershell -ArgumentList '-NoProfile', '-Command', "Start-Sleep -Seconds 2; Start-Process 'http://localhost:$Port/prof.html'" }
& $Node (Join-Path $Appli 'serveur\serveur.js')
Write-Host ''
Read-Host '  Le serveur est arrêté. Appuyez sur Entrée pour fermer'
