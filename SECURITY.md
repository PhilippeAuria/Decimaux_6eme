# Sécurité

Comprendre les décimaux est une suite de fichiers statiques (HTML, CSS, JavaScript). En ligne, elle n'a ni serveur, ni compte, ni base de données. En **mode classe**, un petit serveur sans dépendance (`serveur/`, Node.js seul) tourne sur le PC du professeur, dans le réseau de l'établissement.

## Mesures en place

| Risque | Mesure |
|--------|--------|
| Script tiers | Aucun CDN ni bibliothèque externe. Les polices (Syne, DM Sans) sont copiées dans `assets/fonts/`. |
| Fuite de données | En ligne : aucune requête réseau. En mode classe : les seules requêtes vont vers le PC du professeur qui a servi la page (`connect-src 'self'`). Rien n'est envoyé sur Internet, aucun cookie. |
| Script injecté | Politique CSP stricte : seuls les fichiers JavaScript et CSS du dépôt sont chargés (`'self'`). Aucun script en ligne, aucun style en ligne, aucun gestionnaire `onclick`. |
| Injection (XSS) | Les textes sont insérés avec `textContent` ou créés élément par élément, jamais avec `innerHTML`. Le prénom et la classe saisis sont vérifiés (lettres, chiffres, 30 et 10 caractères au plus). |
| `eval` | Interdit : ni `eval`, ni `new Function`. |
| Stockage local | Le prénom, la classe, les résultats et les réglages sont gardés dans `localStorage` (clés `decimaux6-eleves`, `decimaux6-eleve-courant`, `decimaux6-reglages`). |
| Espace professeur | Le code (`6eme` par défaut, modifiable) évite seulement qu'un élève y entre par hasard. Ce n'est pas une protection forte : les données restent lisibles par quiconque utilise le poste. |
| Espace professeur du mode classe | Les routes `/api/prof/` ne répondent qu'au PC du professeur lui-même (adresse locale `127.0.0.1`), et refusent toute requête relayée par un tunnel (en-tête `X-Forwarded-For`). Un élève ne peut donc ni lire les résultats, ni changer les réglages, ni envoyer de message. |
| Données du mode classe | Fichiers `config.json`, `eleves.json` et `historique.jsonl` dans `AppData\Local\Decimaux 6eme\resultats` du PC du professeur (hors des Documents, souvent synchronisés par OneDrive). Écriture sûre (fichier temporaire puis renommage). Le serveur refuse de servir les dossiers `serveur`, `donnees`, `tests`, `installation` et les fichiers cachés, ainsi que tout chemin qui sort du dossier de l'appli. Taille des requêtes limitée à 64 Ko, saisies vérifiées (noms, classes, nombres). |
| Identification des élèves | En mode classe, un élève choisit son nom dans la liste de sa classe, sans mot de passe : c'est suffisant dans une salle surveillée, mais un élève peut se faire passer pour un autre. Le code de 4 lettres ne contient aucune donnée personnelle. |
| Installateur | `installation/Installer Decimaux 6eme.bat` télécharge l'appli depuis ce dépôt de la Forge, et Node.js depuis nodejs.org (site officiel), en HTTPS. Tout est installé dans `AppData\Local\Decimaux 6eme`, sans droits d'administrateur (pas dans Documents, que Windows protège souvent). Le lanceur vérifie `version.json` sur la Forge pour les mises à jour. |
| Fichier exporté | Le classeur Excel est créé dans le navigateur, sans passer par le réseau. Les textes sont échappés pour le XML, sans aucune formule. |

## Politique de sécurité du contenu (CSP)

La page `index.html` contient une politique stricte, dans une balise `<meta http-equiv="Content-Security-Policy">` :

```text
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'none'; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'
```

- **Seuls les fichiers du dépôt s'exécutent** (`script-src 'self'`, `style-src 'self'`). Contrairement aux applis en un seul fichier, il n'y a pas d'empreinte à recalculer après une modification.
- **Aucun gestionnaire ni style en ligne** : les écouteurs sont posés par le code (`addEventListener`), les positions calculées passent par `element.style`, autorisé par la CSP.
- **Connexions limitées** à l'adresse qui a servi la page (`connect-src 'self'`) : sur la Forge, il n'y a aucun serveur à joindre ; en mode classe, c'est le PC du professeur. Aucun cadre, aucun objet intégré.
- Fonctionne aussi en ouvrant `index.html` directement depuis le disque (testé avec Edge).

## Limites de GitLab Pages

GitLab Pages ne permet pas de définir des en-têtes HTTP. Les protections `frame-ancestors`, `Permissions-Policy`, `X-Content-Type-Options: nosniff` et `Strict-Transport-Security` ne peuvent donc pas être posées par ce dépôt. Si l'outil est hébergé ailleurs, ajouter :

```text
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Avant d'ouvrir le mode classe sur Internet (ngrok, prévu plus tard)

Un tunnel comme ngrok relaie les requêtes vers `127.0.0.1` : c'est pourquoi le serveur refuse déjà les routes professeur dès que l'en-tête `X-Forwarded-For` est présent. Avant toute ouverture sur Internet, il faudra en plus un mot de passe professeur et un code personnel pour chaque élève.

## Signaler une faille

Ouvrez un **ticket confidentiel** sur https://forge.apps.education.fr/auriaphilippe/Decimaux_6eme/-/issues (case « Ce ticket est confidentiel ») ou écrivez à philippe.auria@ac-martinique.fr. Merci de ne pas publier les détails avant la correction.
