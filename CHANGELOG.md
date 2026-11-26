# Historique des versions

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## 2026-11-26 · Mode classe

### Ajouté
- Serveur du mode classe sur le PC du professeur, sans dépendance (Node.js seul) : les élèves se connectent avec leur navigateur, rien à installer sur leurs postes.
- Élèves : choix de la classe dans un menu, inscription avec nom et prénom, code personnel de 4 lettres, message du professeur affiché en grand.
- Page professeur : supervision en direct (élèves à aider, inactifs, terminés, erreurs fréquentes), alerte sonore désactivable, messages aux élèves, adresse et QR code à projeter.
- Paramétrage : classes du collège, seuils « à aider » et « inactif ».
- Exports CSV en un seul fichier : synthèse (une ligne par élève) et détail (une ligne par séance faite), colonnes décrites dans `js/noyau/exports.js`.
- Résultats versionnés (`historique.jsonl`), pour pouvoir ajouter plus tard le travail à la maison.
- Installateur Windows sans droits d'administrateur, lanceur avec mise à jour automatique depuis la Forge, fiche d'installation.
- Tests du serveur et du QR code (`node --test`).

## 2026-11-26 · Maquette

### Ajouté
- Moteur de séance en cinq temps (Je manipule, Je représente, J'écris, Je m'entraîne, Défi), avec aides progressives et étoiles.
- Module 1, séance 1 « Partager en parts égales » : couper une tablette ou un ruban, colorier des parts, questions de réflexion avec une règle, écrire une fraction avec des étiquettes à glisser, entraînement tiré au hasard, défi.
- Modules 2 à 5 annoncés avec la liste de leurs séances.
- Profils élèves (prénom et classe) gardés sur le poste, espace professeur avec erreurs fréquentes et export CSV.
- Lecture à voix haute des consignes, texte agrandi, thème sombre, affichage adapté au téléphone.
- Pied de page de la Forge, mentions légales, déclaration d'accessibilité, `SECURITY.md`, politique de sécurité du contenu stricte.
