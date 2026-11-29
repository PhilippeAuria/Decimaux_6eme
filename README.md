# Comprendre les décimaux · Fractions et nombres décimaux en manipulant

Comprendre les décimaux accompagne tous les élèves en difficulté avec les nombres décimaux, quel que soit leur niveau, des fractions simples jusqu'aux opérations sur les nombres décimaux et aux problèmes. Chaque notion suit la méthode de Singapour : on manipule des objets virtuels, puis on représente, et enfin on écrit avec des nombres. Sans compte, rien ne quitte l'appareil.

🔗 **Utiliser en ligne :** https://auriaphilippe.forge.apps.education.fr/Decimaux_6eme/
📄 Licence [GNU GPL v3](LICENSE) · 📜 [Nouveautés](CHANGELOG.md) · 🛡️ [Sécurité](SECURITY.md) · ♿ [Accessibilité](accessibilite.html)

> **État : toutes les séances sont écrites, à essayer en classe.** Module 1 « Fractions et partages » (5 séances), module 2 « Fractions décimales » (5 séances), module 3 « Nombres décimaux » (8 séances, jusqu'à « Arrondir »), module 4 « Les opérations » (8 séances, de l'addition avec les jetons à l'estimation d'un résultat) et module 5 « Problèmes » (4 séances avec le modèle en barres : le modèle, problèmes d'addition et de soustraction, de multiplication, à deux étapes).

## Pour quoi faire ?

Faire comprendre les fractions et les nombres décimaux avant de calculer :

1. **Fractions et partages** : couper, colorier, nommer et écrire des fractions.
2. **Fractions décimales** : dixièmes, centièmes, millièmes, avec le grand carré.
3. **Les nombres décimaux** : virgule, tableau de numération, droite graduée, comparer, ranger, arrondir.
4. **Les opérations** : additionner, soustraire et multiplier, avec les jetons et la monnaie.
5. **Problèmes** : le modèle en barres.

Chaque séance enchaîne cinq temps : *Je manipule*, *Je représente*, *J'écris*, *Je m'entraîne* et *Défi*.

## Pour qui ?

Tous les élèves en difficulté avec les fractions et les nombres décimaux, quel que soit leur niveau : en autonomie, en salle informatique avec leur professeur, ou chez eux sur téléphone.

## Comment l'utiliser

1. Ouvrez la page (rien à installer). L'élève crée son profil avec son prénom et sa classe.
2. Il choisit un module, puis une séance.
3. En cas d'erreur, l'aide arrive par étapes : un message, puis une aide visuelle, puis la réponse expliquée.
4. À la fin de la séance, il gagne de une à trois étoiles.
5. Le professeur ouvre l'**espace professeur** (bouton en bas de l'accueil, code par défaut `6eme`, à changer dans l'espace professeur) : résultats par élève, erreurs les plus fréquentes, classeur Excel à télécharger.

Sans mode classe, les résultats sont gardés sur le poste utilisé. Pour l'utiliser hors ligne, téléchargez le dépôt et ouvrez `index.html` dans un navigateur.

## Mode classe (salle informatique)

Le **mode classe** s'installe une seule fois sur le PC du professeur (Windows), sans droits d'administrateur. Les postes des élèves n'ont besoin de rien : ils ouvrent l'adresse du PC du professeur dans leur navigateur. Tous les résultats arrivent sur le PC du professeur.

1. Dans l'espace professeur de l'appli, téléchargez `installation/Installer Decimaux 6eme.bat` et double-cliquez dessus. Il télécharge l'appli depuis la Forge, Node.js portable si besoin, et crée l'icône « Comprendre les décimaux - mode classe » sur le Bureau. Mode d'emploi détaillé : [fiche d'installation](installation/fiche-installation.html).
2. À chaque séance, double-cliquez sur l'icône : la page professeur s'ouvre, avec l'adresse à donner aux élèves et son QR code. L'appli se met à jour toute seule si Internet est disponible.
3. Onglet **Paramétrage** : vos classes (proposées aux élèves dans un menu), les seuils « à aider » et « inactif ».
4. Onglet **Supervision** : chaque élève en direct sur une vignette colorée (étapes de la séance, exercice, taux de réussite en direct, dernière erreur d'un élève à aider), réussite de la classe, tri « à aider d'abord », alerte sonore (bouton « Son » pour la couper), message affiché en grand sur l'écran d'un élève, erreurs fréquentes avec les élèves qui les font.
5. Onglet **Résultats** : un tableau par module avec le taux de réussite de chaque séance en couleur (vert, orange, rouge) et les moyennes, les erreurs à retravailler en classe, la fiche de chaque élève (progression d'un essai à l'autre), et un classeur Excel à cinq onglets : synthèse, bilan par séance, séances faites, détail de chaque exercice, erreurs de chaque élève.

À la première connexion, l'élève écrit son nom et son prénom et choisit sa classe ; il reçoit un code de 4 lettres. Ce code servira plus tard pour le travail à la maison.

**Prévu plus tard (déjà pris en compte dans l'architecture) :** import des listes de classes, retour du travail fait à la maison (fichier déposé dans l'ENT, ou accès par Internet avec ngrok).

## Fonctionnalités

- Objets virtuels à manipuler : tablette de chocolat et ruban à couper, bande à plier, bandes à colorier, bonbons à distribuer, pizzas à partager, morceaux à reporter bout à bout, point à faire glisser sur la droite, grenouilles qui sautent, nombres et fractions à glisser.
- Droite graduée : une bande coupée qui devient la droite, une grenouille qui saute de graduation en graduation, des fractions à placer et à lire.
- Fractions plus grandes que 1 avec plusieurs unités : écrire, décomposer (par exemple sept quarts = 1 + trois quarts), encadrer entre deux entiers.
- Questions de réflexion (« A-t-il raison ? ») avec une règle pour mesurer.
- Consignes et messages lus à voix haute, texte agrandi, thème sombre.
- Exercices d'entraînement générés au hasard.
- Espace professeur : taux de réussite, étoiles, nombre d'essais, erreurs fréquentes en clair, classeur Excel.

## Données et vie privée

Aucun cookie, aucune mesure d'audience, aucun serveur. Le prénom, la classe et les résultats restent dans le navigateur du poste (clés `decimaux6-eleves`, `decimaux6-eleve-courant`, `decimaux6-reglages`). Rien n'est envoyé sur le réseau. Le professeur peut tout effacer depuis l'espace professeur.

## Accessibilité

**Accessibilité : non conforme** (aucun audit réalisé). Les contenus connus comme non accessibles sont listés dans la [déclaration d'accessibilité](accessibilite.html).

## Sécurité

Aucune bibliothèque ni police chargée depuis un site tiers, aucune requête réseau, pas d'`eval`, politique de sécurité du contenu (CSP) stricte : seuls les fichiers du dépôt sont exécutés, aucun script ni style en ligne. Voir [SECURITY.md](SECURITY.md).

## Lancer en local / publier

- En local : ouvrir `index.html` dans un navigateur (double-clic). Aucune étape de construction.
- Mode classe en développement : `node serveur/serveur.js`, puis http://localhost:3100/prof.html (variables `DECIMAUX6_PORT` et `DECIMAUX6_DONNEES` pour changer le port et le dossier des résultats, `donnees/` par défaut).
- Tests : `node --test tests/serveur.test.js tests/qrcode.test.js`.
- Publication : GitLab Pages, via `.gitlab-ci.yml`, à chaque envoi sur la branche `main`. Changer `version.json` à chaque nouvelle version : c'est lui qui déclenche la mise à jour automatique chez les professeurs.

## Architecture

L'application est découpée en petits fichiers pour être enrichie facilement.

```text
index.html                 Page de l'application (charge les scripts dans l'ordre)
prof.html                  Espace professeur du mode classe (supervision, résultats, paramétrage)
version.json               Numéro de version (mises à jour automatiques du mode classe)
serveur/                   Serveur du mode classe, sans dépendance (Node.js seul)
  serveur.js               Adresses, fichiers servis, routes élèves et professeur
  donnees.js               Classes, élèves, résultats, historique versionné (fichiers JSON)
  direct.js                Suivi en direct et messages (en mémoire)
installation/              Installateur Windows, lanceur et fiche d'installation
tests/                     Tests du serveur et du QR code (node --test)
js/classe/                 Côté élève du mode classe (connexion, présence, messages)
js/prof/                   Pages de l'espace professeur du mode classe, générateur de QR code
js/noyau/exports.js        Onglets et colonnes du classeur Excel (une ligne par colonne : facile à enrichir)
js/noyau/xlsx.js           Fabrication d'un fichier .xlsx dans le navigateur (sans bibliothèque)
js/noyau/bilans.js         Taux de réussite, couleurs, moyennes, erreurs fréquentes
css/app.css                Styles de l'application
css/pages.css              Styles des pages annexes
js/noyau/                  Le moteur, qui ne change pas quand on ajoute du contenu
  outils.js                Création d'éléments, hasard, fractions écrites et lues
  fractions.js             Comparer des fractions (calcul exact en nombres entiers)
  decimaux.js              Écriture à virgule (sans calcul approché), saisie d'un nombre décimal, grands carrés
  voix.js                  Lecture à voix haute
  stockage.js              Élèves, résultats, réglages (localStorage)
  catalogue.js             Liste des modules, des activités et des erreurs
  glisser.js               Étiquettes à glisser ou à placer par clic
  seance.js                Déroulé d'une séance, aides, étoiles
  prof.js                  Espace professeur
  app.js                   Écrans de l'élève et réglages
js/manipulations/          Objets virtuels (bande.js : tablette, ruban, bande ; droite.js : droite graduée, grenouille)
js/activites/              Un fichier par type d'exercice (couper, colorier, choix, nommer, associer, retenir, assembler, decomposer, graduer, sauter, placer, lire, plier, distribuer, pizzas, reporter, convertir, curseur, grenouilles, superposer, comparer-parts, course, affiner, signe, ranger, replier, mur, deux-droites, completer, tirelire, verre, carre, monnaie, echanges, loupe, balance, tableau, glisse, virgule, rangs, jetons, chiffre, zeros, comparer, encadrer, intercaler, arrondir, calcul, poser)
js/modules/                Le contenu : un fichier par module, et un fichier par séance ajoutée (module1-seance2.js...)
mentions-legales.html      Mentions légales
accessibilite.html         Déclaration d'accessibilité
assets/                    Icône et polices (Syne, DM Sans) avec leur licence OFL
```

### Ajouter une séance

Créer un fichier par séance, sur le modèle de `js/modules/module1-seance2.js`, chargé dans `index.html` et `prof.html` juste après le fichier de son module. Il appelle `D6.ajouterSeance('m2', { ... })`, qui remplace la séance annoncée (`bientot: true`) du même identifiant :

```js
D6.ajouterSeance('m2', {
  id: 'm2s1', titre: 'Les dixièmes', resume: 'Une bande coupée en 10 parts égales.',
  etapes: [
    { phase: 'decouvrir', exercices: [ { type: 'couper', objet: 'bande', longueur: 10, noms: [...], consigne: ['...'] } ] },
    { phase: 'representer', exercices: [ { type: 'colorier', parts: 10, cible: 3, consigne: ['...'] } ] },
    { phase: 'ecrire', exercices: [ ... ] },
    { phase: 'entrainer', generer: () => [ ... ] },   // exercices tirés au hasard
    { phase: 'defi', generer: () => [ ... ] }
  ]
});
```

Pour les fractions plus grandes que 1, une figure peut contenir plusieurs bandes identiques : `figure: { parts: 4, unites: 2, colories: [0, 1, 2, 3, 4] }` (les parts sont numérotées à la suite d'une bande à l'autre). Les exercices `colorier` et `nommer` acceptent aussi `unites`.

Dans les consignes, `{ f: [3, 10] }` écrit une fraction avec une barre horizontale (et la lit « trois dixièmes »), `{ g: 'mot' }` met un mot en gras, `{ n: 2.5 }` écrit un nombre décimal avec une virgule.

### Ajouter un type d'exercice

Créer un fichier dans `js/activites/`, sur le modèle de `colorier.js`, qui appelle `D6.ajouterActivite('nom', { erreurs, creer(zone, ex) })`. La fonction `creer` dessine l'exercice et renvoie un objet avec `verifier()`, et si besoin `aide()`, `reussite()` et `solution()`. Ajouter ensuite une ligne `<script>` dans `index.html`.

## Contribuer

- Signaler une erreur ou proposer une idée : [ouvrir un ticket](https://forge.apps.education.fr/auriaphilippe/Decimaux_6eme/-/issues).
- Proposer une modification : fourche du dépôt, puis demande de fusion.
- Règles : le français est la langue du projet (interface, commentaires, messages de commit) ; aucune dépendance externe ; aucun attribut `style` ni `onclick` dans le HTML (la CSP les bloque) ; tester l'application avant de proposer une modification.

## Crédits

- Activités écrites par l'auteur, d'après le programme de 6ème et la méthode de Singapour.
- Polices **Syne** (© The Syne Project Authors) et **DM Sans** (© The DM Sans Project Authors), licence SIL Open Font License 1.1, voir `assets/fonts/`.
- Conçu par Philippe Auria, Collège Fernand Donatien, Fort-de-France.

## Licence

Logiciel libre sous licence [GNU GPL v3](LICENSE).
