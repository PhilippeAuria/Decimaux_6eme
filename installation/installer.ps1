# Installation (ou mise à jour) du mode classe de Comprendre les décimaux sur le PC du professeur.
# Appelé par « Installer Decimaux 6eme.bat » ou par le lanceur (mise à jour), avec -Source : dossier de l'appli à installer.
# Aucun droit d'administrateur n'est nécessaire : tout est rangé dans AppData\Local\Decimaux 6eme.
# Pas dans Documents : ce dossier est souvent protégé par Windows (accès contrôlé aux dossiers), qui bloque alors
# l'installation, et souvent synchronisé par OneDrive, où les résultats des élèves n'ont rien à faire.
# -Racine et -SansRaccourci servent aux essais (installer ailleurs, sans toucher au Bureau).
param(
  [Parameter(Mandatory = $true)][string]$Source,
  [switch]$MiseAJour,
  [string]$Racine = (Join-Path $env:LOCALAPPDATA 'Decimaux 6eme'),
  [switch]$SansRaccourci
)
$ErrorActionPreference = 'Stop'
$NodeMinimum = 18

function Ecrire($texte) { Write-Host "  $texte" }

$Source = (Resolve-Path $Source).Path
$Appli = Join-Path $Racine 'appli'
$Resultats = Join-Path $Racine 'resultats'
$DossierNode = Join-Path $Racine 'node'

if (-not (Test-Path (Join-Path $Source 'serveur\serveur.js'))) { throw "Le dossier $Source ne contient pas l'appli Comprendre les décimaux." }

# 1. Copie de l'appli (les résultats des élèves, rangés à part, ne sont jamais touchés)
Ecrire '[1/3] Copie de l''application...'
New-Item -ItemType Directory -Force -Path $Racine, $Resultats | Out-Null
$Temp = "$Appli.nouvelle"
if (Test-Path $Temp) { Remove-Item -Recurse -Force $Temp }
New-Item -ItemType Directory -Path $Temp | Out-Null
# On copie l'appli sans les données d'essai ni l'historique git
Get-ChildItem -Force $Source | Where-Object { @('.git', 'donnees', 'node') -notcontains $_.Name } |
  ForEach-Object { Copy-Item -Recurse -Force -Path $_.FullName -Destination $Temp }
Get-ChildItem -Recurse -File $Temp | Unblock-File
if (Test-Path $Appli) { Remove-Item -Recurse -Force $Appli }
Rename-Item -Path $Temp -NewName (Split-Path $Appli -Leaf)
Ecrire "      Application installée dans : $Appli"
Ecrire "      Résultats des élèves dans : $Resultats"
if ($MiseAJour) { return }

# 2. Node.js : celui du PC s'il est assez récent, sinon une version portable rangée dans le dossier
Ecrire '[2/3] Moteur Node.js...'
$NodePortable = Join-Path $DossierNode 'node.exe'
$NodeSysteme = Get-Command node -ErrorAction SilentlyContinue
$VersionSysteme = 0
if ($NodeSysteme) { $VersionSysteme = [int]((& node --version) -replace '^v(\d+).*', '$1') }
if ($VersionSysteme -ge $NodeMinimum) {
  Ecrire "      Node.js $VersionSysteme est déjà installé sur ce PC."
} elseif (Test-Path $NodePortable) {
  Ecrire '      Node.js portable est déjà présent.'
} else {
  Ecrire '      Téléchargement de Node.js portable (environ 30 Mo, depuis nodejs.org)...'
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $Architecture = 'win-x64'
  if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { $Architecture = 'win-arm64' }
  $Index = Invoke-RestMethod -UseBasicParsing -Uri 'https://nodejs.org/dist/index.json'
  $Lts = $Index | Where-Object { $_.lts -and ($_.files -contains "$Architecture-zip") } | Select-Object -First 1
  if (-not $Lts) { throw 'Impossible de trouver Node.js sur nodejs.org.' }
  $Nom = "node-$($Lts.version)-$Architecture"
  $Zip = Join-Path $env:TEMP "$Nom.zip"
  Invoke-WebRequest -UseBasicParsing -Uri "https://nodejs.org/dist/$($Lts.version)/$Nom.zip" -OutFile $Zip
  $Extrait = Join-Path $env:TEMP $Nom
  if (Test-Path $Extrait) { Remove-Item -Recurse -Force $Extrait }
  Expand-Archive -Path $Zip -DestinationPath $env:TEMP
  New-Item -ItemType Directory -Force -Path $DossierNode | Out-Null
  Copy-Item (Join-Path $Extrait 'node.exe') $NodePortable -Force
  Remove-Item -Recurse -Force $Extrait, $Zip
  Ecrire "      Node.js $($Lts.version) installé (version portable, sans droits d'administrateur)."
}

# 3. Icônes : dans le menu Démarrer (jamais bloqué) et sur le Bureau (Windows peut le protéger)
Ecrire '[3/3] Création de l''icône...'
if ($SansRaccourci) { Ecrire '      (essai : pas d''icône)'; return }
$NomIcone = 'Comprendre les décimaux - mode classe.lnk'
function Creer-Icone([string]$Dossier) {
  $Raccourci = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $Dossier $NomIcone))
  $Raccourci.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $Raccourci.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$Appli\installation\lancer.ps1`""
  $Raccourci.WorkingDirectory = $Racine
  $Raccourci.Description = 'Lancer Comprendre les décimaux en mode classe'
  $Raccourci.Save()
}
$Menu = Join-Path ([Environment]::GetFolderPath('Programs')) 'Comprendre les décimaux'
New-Item -ItemType Directory -Force -Path $Menu | Out-Null
Creer-Icone $Menu
Ecrire '      Icône ajoutée au menu Démarrer.'
$Bureau = [Environment]::GetFolderPath('Desktop')
# Ancien nom de l'appli : on retire l'ancienne icône
Remove-Item -LiteralPath (Join-Path $Bureau 'Décimaux 6ème - mode classe.lnk') -ErrorAction SilentlyContinue
$SurBureau = $true
try { Creer-Icone $Bureau; Ecrire '      Icône ajoutée sur le Bureau.' }
catch {
  $SurBureau = $false
  Ecrire '      Windows protège le Bureau : l''icône n''a pas pu y être posée.'
  Ecrire '      Pour l''y mettre : ouvrez le menu Démarrer, tapez « Comprendre les décimaux »,'
  Ecrire '      puis faites glisser l''icône sur le Bureau.'
}

Write-Host ''
Ecrire 'Installation terminée !'
if ($SurBureau) { Ecrire 'Pour chaque séance : double-cliquez sur l''icône « Comprendre les décimaux - mode classe » du Bureau.' }
else { Ecrire 'Pour chaque séance : menu Démarrer, tapez « Comprendre les décimaux », puis cliquez sur l''icône.' }
Ecrire "Résultats des élèves : $Resultats"
