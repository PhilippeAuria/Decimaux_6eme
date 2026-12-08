# Historique des versions

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## 2026-12-08 · Coupures de réseau pendant la séance

### Ajouté
- Un résultat de séance qui ne peut pas être envoyé (Wi-Fi coupé, PC du professeur injoignable) est gardé sur le poste de l'élève, même s'il recharge la page, puis envoyé tout seul dès que la connexion revient. L'élève en est informé, et un message lui confirme l'envoi.
- Un résultat renvoyé n'est compté qu'une fois, et il garde l'heure à laquelle la séance a été terminée.
- Supervision : un avertissement bien visible, avec une alerte sonore, quand l'adresse du PC change en pleine séance (Wi-Fi coupé, câble réseau branché). Il explique comment retrouver l'ancienne adresse ou donner la nouvelle aux élèves.

### Modifié
- Les adresses automatiques en 169.254, injoignables par les élèves, ne sont plus proposées.

## 2026-12-01 · Installation sur un PC protégé

### Corrigé
- L'installation échouait sur les PC où Windows protège le dossier Documents (« accès contrôlé aux dossiers ») : l'appli et les résultats des élèves sont maintenant rangés dans `AppData\Local\Decimaux 6eme`, un dossier non protégé et non synchronisé par OneDrive.
- L'icône est ajoutée au menu Démarrer, et sur le Bureau si Windows le permet ; sinon, l'installateur explique comment la faire glisser sur le Bureau.
- En cas d'échec, l'installateur ne parle plus seulement de la connexion Internet : il renvoie au message affiché.

## 2026-11-29 · Corriger ses erreurs dans les manipulations

### Ajouté
- Partager les bonbons : un bouton « Reprendre » sous chaque assiette, à côté de « Donner » (avant, il fallait deviner qu'on pouvait cliquer sur un bonbon de l'assiette).
- Colorier plusieurs bandes : un bouton « Rendre la dernière bande » pour corriger une bande prise en trop.
- Échanges avec retrait (monnaie, grands carrés) : un bouton « Remettre » pour annuler un retrait.
- Étiquettes : une étiquette placée, glissée hors de sa case, retourne dans la réserve.

### Modifié
- Un bouton impossible à utiliser apparaît maintenant estompé, dans toute l'appli.

## 2026-11-29 · Mise à jour automatique

### Corrigé
- Le lanceur du mode classe compare les versions nombre par nombre : « 2026.11.27-18 » est bien reconnue plus récente que « 2026.11.27-9 ». Avant, la comparaison se faisait comme du texte, et certaines mises à jour automatiques n'auraient pas été faites.

## 2026-11-27 · Plein écran

### Ajouté
- Bouton « Plein écran » dans l'en-tête de la page élève et de l'espace professeur (à côté de « Sombre »). Il devient « Quitter le plein écran » ; la touche Échap fonctionne aussi. Il n'apparaît pas sur les appareils qui ne savent pas passer en plein écran (iPhone).

## 2026-11-27 · Supervision, résultats et classeur Excel

### Ajouté
- Supervision : vignettes à bord coloré (vert, rouge pour « À aider », jaune pour « Inactif »), étapes de la séance en petits segments, taux de réussite en direct pour chaque élève, dernière erreur d'un élève à aider (« Place mal la virgule… (9 fois) »), compteur « Réussite de la classe », tri (à aider d'abord, alphabétique, avancement), erreurs fréquentes cliquables avec la liste des élèves concernés.
- Résultats : un tableau par module avec le taux de réussite du premier coup en couleur (80 % ou plus, de 50 à 79 %, moins de 50 %), la moyenne de chaque élève sur le module et la moyenne de la classe par séance ; bloc « À retravailler en classe » ; fiche élève avec les chiffres clés et la progression d'un essai à l'autre.
- Classeur Excel (.xlsx, s'ouvre aussi dans LibreOffice) à cinq onglets : Synthèse, Par séance, Séances, Exercices (une ligne par exercice : étape, consigne, résultat, erreurs), Erreurs. Il remplace les deux fichiers CSV, y compris en mode autonome.
- Chaque séance terminée enregistre le détail de ses exercices (vérifié par le serveur). Les séances faites avant cette version n'ont que leur bilan.

## 2026-11-27 · Module 5 complet

### Supprimé
- La séance annoncée « Inventer la question » est retirée : l'élève aurait dû écrire une question, ce que l'appli ne peut pas corriger. Le module 5 « Problèmes » compte 4 séances, et toutes les séances de l'appli sont maintenant écrites (30 séances en 5 modules).

## 2026-11-27 · Module 5, séance 4 « Problèmes à deux étapes »

### Ajouté
- Module 5, séance 4 « Problèmes à deux étapes » : ce qui reste après des achats (20 € et 3 cahiers à 1,35 €), des achats de deux sortes (2 croissants et une baguette), deux sommes à réunir (Lina a 4,50 €, Hugo 2,30 € de plus, combien ensemble ?), deux rubans ; « que faut-il calculer d'abord ? » ; défis.
- Le modèle en barres accepte plusieurs étapes de calcul : l'étape 2 apparaît quand l'étape 1 est réussie. Nouvelle erreur suivie : oublier une étape.

### Modifié
- Le schéma en barres est dessiné sous forme de grille : les accolades tombent exactement sous les segments, sur ordinateur comme sur téléphone, et les très petites parts sont agrandies pour que leur case reste lisible.

## 2026-11-27 · Module 5, séance 3 « Problèmes de multiplication »

### Ajouté
- Module 5, séance 3 « Problèmes de multiplication » : parts égales (6 bouteilles de 1,25 L, la farine de 4 gâteaux), « 5 fois plus » (le stylo et le livre, le chiot et le chien), « 3 € de plus » à distinguer de « 3 fois plus » ; prix, recettes et poids d'animaux ; défis.
- Nouveau schéma « n fois plus » : la grande barre est faite de n barres comme la petite.

### Modifié
- Parts égales : le nombre se place une seule fois, dans la première part ; les autres parts sont coloriées sans case.

## 2026-11-27 · Module 5, séance 2 « Problèmes d'addition et de soustraction »

### Ajouté
- Module 5, séance 2 « Problèmes d'addition et de soustraction » : courses à trois articles, randonnée en trois étapes (partie inconnue), temps de course (« de moins »), bouteille et canette (« combien de plus ? »), et des énoncés piégés : « Lina a 3,50 € de plus que Hugo » (on soustrait), « le chat pèse 1,8 kg de moins que le chien » (on ajoute) ; « quelle barre est la plus longue ? » ; défis.
- Le modèle en barres accepte trois parties (placées dans n'importe quel ordre) et la recherche de la petite barre. Nouvelle erreur suivie : choisir l'opération d'après un mot de l'énoncé.

### Modifié
- Les schémas du module 5 sont fabriqués par un fichier commun (`js/modules/module5-modeles.js`). La colonne des noms des barres est plus large.

## 2026-11-27 · Module 5, séance 1 « Le modèle en barres »

### Ajouté
- Module 5, séance 1 « Le modèle en barres » : un ruban coupé en deux (partie inconnue), deux achats (tout inconnu), deux tailles (« de plus »), deux sacs (« combien de plus ? »), des cahiers au même prix (parts égales) ; schémas à compléter sans calcul ; « quel calcul donne l'autre partie ? » ; problèmes de prix, de longueurs et de masses ; défis.
- Nouvelle activité « modèle en barres » : l'élève place les nombres de l'énoncé et le « ? » sur le schéma (barres proportionnelles, accolade pour le total), choisit le calcul, puis écrit le résultat. Les deux parties d'une barre peuvent être placées dans n'importe quel ordre. Deux nouvelles erreurs suivies : représenter mal le problème, choisir la mauvaise opération.

## 2026-11-27 · Module 4, séance 8 « Estimer un résultat »

### Ajouté
- Module 4, séance 8 « Estimer un résultat » : arrondir chaque nombre à l'unité, calculer de tête, puis retrouver le résultat exact parmi des nombres qui ne diffèrent que par la virgule (19,8 + 30,9 ; 4,8 × 3,1 ; 12,1 − 3,92 ; 0,9 × 21,3) ; Lina et sa calculatrice (6,2 × 4,9 = 303,8) ; Hugo (3,8 × 2,1 = 79,8) ; des courses à payer sans poser l'addition ; défis. Le module 4 est complet.
- Nouvelle activité « estimer » : quatre étapes avec étiquettes (arrondir chaque nombre, l'ordre de grandeur, le résultat exact), chaque mauvaise étiquette ayant son explication. Nouvelle erreur suivie : ne pas contrôler un résultat avec un ordre de grandeur.

### Corrigé
- Module 4, séance 3 : la question « Quelle addition permet de vérifier ? » pouvait proposer deux réponses identiques quand on enlève la moitié d'un nombre.

## 2026-11-27 · Module 4, séance 7 « Multiplier deux décimaux »

### Ajouté
- Module 4, séance 7 « Multiplier deux décimaux » : le produit vu comme l'aire d'un rectangle tracé sur le grand carré (0,3 × 0,4 ; 0,6 × 0,7 ; 1,2 × 0,3 sur deux grands carrés ; 0,5 × 0,8 = 0,4) ; placer la virgule quand on connaît 24 × 13 ; Tom (0,3 × 0,4 = 1,2) ; multiplier par un nombre plus petit que 1 ; calculs jusqu'aux millièmes ; aires en m² ; défis.
- Nouvelle activité « rectangle sur le grand carré » : l'élève trace le rectangle (clic sur la case du coin ou boutons), compte les petits carrés, puis écrit le produit.
- L'activité « calcul » accepte le produit de deux décimaux, avec une correction qui compte les chiffres après la virgule. Deux nouvelles erreurs suivies : la virgule mal placée dans un produit, et l'idée qu'une multiplication agrandit toujours.

## 2026-11-27 · Module 4, séance 6 « Multiplier un décimal par un entier »

### Ajouté
- Module 4, séance 6 « Multiplier un décimal par un entier » : bandes de 0,4, 0,7 et 1,5 mises bout à bout sur une droite graduée en dixièmes ; 1,35 × 3 et 0,85 × 4 avec les jetons (chaque jeton devient 3 ou 4 jetons) ; Inès (0,4 × 3 = 0,12) ; produit et addition répétée ; calculs en dixièmes et en centièmes ; problèmes de prix, de litres et de kilomètres ; défis.
- Nouvelle activité « bandes bout à bout » : l'élève ajoute les bandes une par une, compte les dixièmes, puis écrit le produit.
- L'activité « calcul » accepte un décimal multiplié par un entier, avec une correction en dixièmes ou en centièmes.

## 2026-11-27 · Module 4, séance 5 « Multiplier par 10, 100 et 1 000 »

### Ajouté
- Module 4, séance 5 « Multiplier par 10, 100 et 1 000 » : avec les jetons, chaque jeton devient 10 jetons puis change de colonne (0,3 × 10 ; 2,45 × 10 ; 24,5 × 10 pour obtenir 2,45 × 100) ; 0,4 × 1 000 au glisse-nombre ; Léo (3,4 × 10 = 3,40) ; trouver le résultat, le facteur ou le nombre de départ ; problèmes de prix et de masses ; défis.
- Nouvelle activité « égalité à trou » (a × 10 = …) : les étiquettes proposées repèrent le zéro écrit à la fin et le décalage d'un rang de trop ou de pas assez.

### Modifié
- L'appli s'appelle désormais « Comprendre les décimaux » (titre, en-tête, pages légales, mode classe). L'installateur remplace l'ancienne icône du Bureau par la nouvelle. Les noms de dossiers et l'adresse de la Forge ne changent pas.

## 2026-11-27 · Module 4, séance 4 « Poser une soustraction »

### Ajouté
- Module 4, séance 4 « Poser une soustraction » : aligner les virgules pour 5,7 − 2,35 et 8 − 3,6 ; 5,2 − 1,75 avec les jetons puis posé ; 12,4 − 5,86 (trois échanges) ; rendre la monnaie sur un billet de 5 € ; Sofia (6,4 − 2,15 = 4,35) ; soustractions posées ; défis.

### Modifié
- Correction détaillée des soustractions : elle dit ce qui reste dans une colonne après avoir cassé (« il reste 3, on en a cassé 1 »).

## 2026-11-27 · Module 4, séance 3 « Soustraire avec des échanges »

### Ajouté
- Module 4, séance 3 « Soustraire avec des échanges » : 3,2 − 1,5 ; 4,35 − 1,8 et 5 − 2,46 (casser deux fois) avec les jetons ; enlever 4 barres de 2,1 sur le plateau ; payer 50 centimes avec 3 pièces de 1 € ; Malik (4,3 − 1,8 = 3,5) ; vérifier une soustraction par une addition ; soustractions écrites.

### Modifié
- Jetons en mode opération : le tableau n'affiche plus le résultat (« Le tableau représente… ») pendant l'exercice, pour que l'élève le lise lui-même.

## 2026-11-27 · Module 4, séance 2 « Poser une addition »

### Ajouté
- Module 4, séance 2 « Poser une addition » : décaler le second nombre pour aligner les virgules (3,4 + 1,25 ; 12,5 + 3,75 ; 5 + 2,4 ; 0,8 + 0,35), puis calculer avec les retenues (46,8 + 7,57) ; Emma (3,4 + 1,25 = 1,59) ; additions posées, sommes en euros ; défi « quel est le bon résultat ? ».
- Exercice « poser » : opération posée en colonnes (titres de rangs en couleur), second nombre à décaler, cases pour les retenues, zéros gris en aide ; erreurs suivies : virgules non alignées, retenue oubliée, colonne fausse.

## 2026-11-27 · Module 4, séance 1 « Additionner avec les jetons »

### Ajouté
- Module 4, séance 1 « Additionner avec les jetons » : 2,7 + 1,5 ; 3,46 + 2,38 et 1,85 + 0,67 (deux échanges) avec les jetons ; 0,4 + 0,35 dans le grand carré ; 1,45 € + 0,98 € avec les pièces ; Tom (2,7 + 1,5 = 3,12) ; additions écrites ; défis avec des 9.
- Tableau à jetons : mode « opération » (un bouton ajoute ou enlève d'un coup les jetons du second nombre, puis échanges et écriture du résultat).
- Exercice « calcul » : addition ou soustraction écrite, correction détaillée rang par rang avec les retenues ; deux erreurs suivies : oublier une retenue, ne pas aligner les virgules.
- Plateau d'échanges : écriture du total en nombre à virgule (en euros pour la monnaie).

## 2026-11-27 · Module 3, séance 8 « Arrondir » (module 3 complet)

### Ajouté
- Module 3, séance 8 « Arrondir » : arrondir 3,7 à l'unité, 3,42 puis 3,47 au dixième, 2,35 (le cas du milieu), 0,682 au centième, un prix de 12,80 € à l'euro, en cliquant sur la grande graduation la plus proche ; Yanis (4,68 arrondi à 4,6) ; 9,96 arrondi au dixième ; cocher les nombres dont l'arrondi est donné ; défis avec des 9.
- Exercice « arrondir » (droite graduée facultative, unité € ou m), avec quatre erreurs suivies : couper au lieu d'arrondir, le cas du 5, le mauvais rang, l'erreur d'arrondi en général.

## 2026-11-27 · Module 3, séance 7 « Encadrer et intercaler »

### Ajouté
- Module 3, séance 7 « Encadrer et intercaler » : encadrer 5,8 entre deux entiers, 3,47 entre deux dixièmes, 0,472 entre deux centièmes sur la droite ; trouver un nombre entre 2,3 et 2,4, entre 0,45 et 0,46, entre 1,9 et 2 avec la loupe ; Tom (« aucun nombre entre 2,3 et 2,4 ») ; cocher les nombres compris entre deux autres ; défi « combien de nombres entre 2,3 et 2,4 ? ».
- Exercice « encadrer » : cliquer sur les deux grandes graduations qui entourent le point, puis compléter … < 3,47 < … avec des étiquettes ; erreur suivie quand l'encadrement est juste mais pas au rang demandé.
- Exercice « intercaler » : regarder à la loupe l'espace entre deux nombres qui se suivent, choisir une graduation et écrire le nombre avec les étiquettes.

## 2026-11-27 · Module 3, séance 6 « Comparer et ranger »

### Ajouté
- Module 3, séance 6 « Comparer et ranger » : colorier 0,4 puis 0,35 dans le grand carré, comparer les deux carrés, comparer 3,47 et 3,5 puis 12,3 et 9,87 rang par rang dans le tableau, placer trois nombres sur la droite, ranger 0,7 ; 0,65 ; 0,8 ; 0,605 ; Léa (2,15 > 2,5 ?) ; défi « le plus grand de quatre nombres ».
- Exercice « comparer » : les deux nombres l'un sous l'autre dans le tableau, l'élève clique sur le premier rang où les chiffres diffèrent, puis choisit le plus grand ; l'aide complète les cases vides avec des zéros gris.
- Nombres à virgule dans « ranger », avec repérage de l'erreur « les chiffres après la virgule comparés comme des entiers » ; grands carrés et aide « même nombre de chiffres après la virgule » dans « signe ».

## 2026-11-26 · Module 3, séance 5 « Placer sur une droite graduée »

### Ajouté
- Module 3, séance 5 « Placer sur une droite graduée » : placer 2,7 sur une droite de 2 à 3, lire 1,3, placer trois nombres, placer et lire jusqu'aux millièmes avec la loupe (0,347 ; 0,582) ; Yanis (4,06 au lieu de 4,6) ; défi sur une droite graduée en quarts ou en cinquièmes.
- Droite graduée qui peut commencer à n'importe quel nombre entier, avec des étiquettes à virgule ; « placer », « lire » et la loupe en écriture décimale.

## 2026-11-26 · Glisse-nombre : les zéros

### Modifié
- Glisse-nombre : les zéros des cases vides qui comptent s'affichent en gris, comme sur le matériel (0 des unités et des dixièmes dans 0,01 ou 0,056, 0 des unités dans 270).

## 2026-11-26 · Module 3, séance 4 « Les zéros utiles et inutiles »

### Ajouté
- Module 3, séance 4 « Les zéros utiles et inutiles » : jetons pour 2,50 puis 2,05, porte-monnaie 3,50 € et 3,05 €, grand carré (0,5 = 0,50), barrer les zéros inutiles de 02,500 ; Malik (2,05 = 2,5 ?) et Léa (3,40 > 3,4 ?) ; barrer, comparer des nombres à virgule ; défi « cochez les nombres égaux ».
- Exercice « zeros » (barrer les zéros inutiles, refus motivé des zéros utiles) ; nombres à virgule dans « signe », avec deux nouvelles erreurs suivies : croire qu'un zéro final change le nombre, croire que le nombre qui a le plus de décimales est le plus grand.

## 2026-11-26 · Module 3, séance 3 « Le rôle de chaque chiffre »

### Ajouté
- Module 3, séance 3 « Le rôle de chaque chiffre » : cliquer sur le chiffre des dixièmes, casser les unités en dixièmes avec les jetons (2,34 = 23 dixièmes et 4 centièmes), compter les centièmes avec le glisse-nombre (3,4 = 340 centièmes), nombre de dixièmes dans 23,47, pièces de 10 centimes dans 4,35 € ; Tom et le nombre de dixièmes ; défis.
- Exercice « chiffre » (cliquer sur un chiffre, écrire un nombre de dixièmes ou de centièmes, avec les chiffres utiles surlignés en aide) ; état visé et question dans « jetons ».
- Nouvelles erreurs suivies : se tromper de rang, confondre chiffre des dixièmes et nombre de dixièmes.

### Modifié
- Tableau à jetons : une couleur par rang (dizaines en rouge, unités en vert, dixièmes en bleu, centièmes en orange, millièmes en violet), reprise dans le titre des colonnes.

## 2026-11-26 · Module 3, séance 2 « Le tableau de numération »

### Ajouté
- Module 3, séance 2 « Le tableau de numération » : tableau à jetons (placer 3,42, échanger 13 dixièmes, ajouter 8 centièmes à 2,35, enlever 5 centièmes à 4,02 en cassant une unité puis un dixième), glisse-nombre pour 3,42 × 10 et 5,6 : 100 ; Sofia et la lecture d'un tableau non échangé ; écrire, multiplier et diviser par 10, 100 ; défis (5 − 0,07, 4 : 1000).
- Exercice « jetons » (tableau de numération avec échanges dans les deux sens).

## 2026-11-26 · Module 2, séance 5 « Décomposer » (module 2 complet)

### Ajouté
- Module 2, séance 5 « Décomposer une fraction décimale » : 23 barres à échanger en plaques (2 unités et 3 dixièmes), décomposer 23 dixièmes avec les bandes, plateau de barres et petits carrés, porte-monnaie à réduire, décomposer 347 centièmes ; Inès (2 + trois dixièmes) et Malik (23 unités) ; décomposer et recomposer jusqu'aux millièmes ; défis.
- Exercice « rangs » (décomposer et recomposer en unités, dixièmes, centièmes, millièmes) ; phrase « … unités, … dixièmes et … centièmes » dans le plateau d'échanges.
- Nouvelle erreur suivie : se tromper en décomposant en unités, dixièmes, centièmes.

## 2026-11-26 · Module 3, séance 1 « De la fraction à la virgule »

### Ajouté
- Module 3, séance 1 « De la fraction à la virgule » : tableau de numération à remplir à partir de grands carrés, de bandes ou d'un porte-monnaie, avec le nombre qui s'écrit au fur et à mesure ; glisse-nombre (235 centièmes = 235 : 100 = 2,35 ; 47 dixièmes = 4,7) ; Tom et l'erreur 3,10 ; passer de la fraction à la virgule et inversement ; défis.
- Exercices « tableau » (de numération), « glisse » (glisse-nombre, réutilisable pour multiplier et diviser par 10, 100, 1000) et « virgule » ; `js/noyau/decimaux.js`.
- Nouvelles erreurs suivies : virgule mal placée, position des chiffres, mauvais sens ou mauvais nombre de rangs au glisse-nombre.

## 2026-11-26 · Module 2, séance 4 « Les millièmes »

### Ajouté
- Module 2, séance 4 « Les millièmes » : la loupe sur la droite graduée (dixièmes, puis centièmes, puis millièmes) pour placer et lire un point, la balance avec des masses de 100 g, 10 g et 1 g (fraction de kilogramme et décomposition en dixièmes, centièmes et millièmes) ; Emma et Lina ; compléter, comparer, ranger ; défis des paquets et du rangement.
- Exercices « loupe » et « balance ».
- Nouvelles erreurs suivies : confondre centième et millième, composer mal une masse.

## 2026-11-26 · Module 2, séance 3 « Les échanges »

### Ajouté
- Module 2, séance 3 « Dixièmes et centièmes : les échanges » : plateau avec plaques, barres et petits carrés (échanger 1 contre 10 dans les deux sens), porte-monnaie à réduire, casser une barre pour enlever des petits carrés, casser une plaque pour enlever des barres, décomposer le grand carré en dixièmes et centièmes ; Ryan (trois dixièmes + quatre centièmes) ; compléter, comparer, ranger ; défis.
- Exercice « echanges » et mode « decomposer » du grand carré.
- Nouvelle erreur suivie : ne pas faire les échanges entre unités, dixièmes et centièmes.

## 2026-11-26 · Module 2, séance 2 « Les centièmes »

### Ajouté
- Module 2, séance 2 « Les centièmes » : découper le grand carré en 10 bandes puis en 100 petits carrés, colorier vingt-trois centièmes (en glissant la souris), lire le grand carré, trois dixièmes = trente centièmes, le mètre ruban (45 cm), payer 35 centimes avec des pièces ; Malik (dixièmes et centièmes), Sofia (un centième et un dixième) ; lire, payer, compléter ; défis du prix et du rangement dixièmes-centièmes.
- Exercices « carre » (grand carré : découper, colorier, lire) et « monnaie » ; mètre ruban (traits plus longs tous les 10) et phrase à compléter dans « curseur ».
- Nouvelles erreurs suivies : confondre dixième et centième, compter mal les cases du grand carré, composer mal une somme d'argent.

## 2026-11-26 · Module 2, séance 1 « Les dixièmes »

### Ajouté
- Module 2, séance 1 « Les dixièmes » : graduer une bande de 10 cm avec la règle, remplir une tirelire avec des pièces de 10 centimes, remplir une bouteille jusqu'à sept dixièmes de litre, colorier des dixièmes (aussi plus de 1), la grenouille par dixièmes, le mur des demis, cinquièmes et dixièmes ; Tom et la confusion dixième-dizaine, Inès et un dixième comparé à un demi ; écrire, placer, lire, décomposer, compléter ; défis des pièces de Léa et de trois fractions à placer.
- Exercices « tirelire » et « verre » (bouteille graduée, à la souris, au doigt ou au clavier) ; règle en option dans « graduer ».
- Nouvelles erreurs suivies : confondre dixième et dizaine, lire mal le niveau d'un récipient.

## 2026-11-26 · Séance 5 du module 1 (module 1 complet)

### Ajouté
- Module 1, séance 5 « Des fractions égales » : replier une bande (un demi = deux quarts = quatre huitièmes), regrouper les parts pour simplifier, le mur des fractions, deux droites graduées l'une sous l'autre, trois quarts d'une tablette de 12 barres, associer des bandes et des fractions écrites autrement ; question de Noah (erreur additive), compléter des égalités avec et sans « × 2 », simplifier ; défis vers les dixièmes et centièmes, trouver l'intrus.
- Exercices « replier », « mur », « deux-droites » et « completer » ; « associer » accepte une fraction écrite autrement que la bande.
- Nouvelles erreurs suivies : ajouter le même nombre en haut et en bas, ne multiplier qu'un des deux nombres, simplification.

## 2026-11-26 · Séance 4 du module 1

### Ajouté
- Module 1, séance 4 « Comparer des fractions » : superposer deux bandes, couper deux pizzas pour comparer un tiers et un cinquième, la course des escargots sur la droite, plier les tiers en sixièmes pour comparer, ranger des rubans ; question de Lina, comparer deux points ; compléter avec <, > ou =, ranger ; défis de la tarte et du rangement avec des fractions plus grandes que 1.
- Exercices « superposer », « comparer-parts », « course », « affiner », « signe » et « ranger », calculs exacts dans `js/noyau/fractions.js`.
- Nouvelles erreurs suivies : plus grand dénominateur pris pour plus grande fraction, numérateurs comparés sans les dénominateurs, signes < et > confondus, rangement, fraction égale.

## 2026-11-26 · Plus de manipulations

### Ajouté
- Séance 1 : plier une bande pour obtenir des huitièmes, distribuer 12 bonbons dans 3 assiettes (fraction d'une quantité), retrouver la bande entière à partir d'un tiers.
- Séance 2 : couper les rubans entiers pour écrire 2 + un tiers en tiers, mesurer un ruban avec un quart d'unité, partager 3 pizzas entre 4 enfants (fraction-quotient).
- Séance 3 : plier l'unité pour graduer la droite, faire glisser un point qui allonge une bande colorée, deux grenouilles (demis et quarts) qui se retrouvent au même endroit.
- Exercices « plier », « distribuer », « pizzas », « reporter », « convertir », « curseur » et « grenouilles ».

### Modifié
- Séance 2 : le coloriage de cinq tiers est retiré (doublon de sept quarts).

## 2026-11-26 · Séance 3 du module 1

### Ajouté
- Module 1, séance 3 « Les fractions sur une droite graduée » : la bande coupée devient la droite graduée, la grenouille qui saute par tiers jusqu'à cinq tiers, placer et lire des fractions (aussi plus grandes que 1), questions de Yanis et d'Emma, défis (trois fractions à placer, droite où 1 n'est pas écrit).
- Droite graduée (`js/manipulations/droite.js`), utilisable au clavier, et exercices « graduer », « sauter », « placer » et « lire ».
- Nouvelles erreurs suivies : compter les traits au lieu des espaces, confondre une graduation avec une unité, point mal placé, grenouille arrêtée au mauvais endroit.

## 2026-11-26 · Séance 2 du module 1

### Ajouté
- Module 1, séance 2 « Plus d'une unité » : colorier des quarts de tablette jusqu'à en prendre une deuxième, ranger des tiers de ruban bout à bout, reconnaître une fraction plus petite, égale ou plus grande que 1, écrire, décomposer et encadrer une fraction plus grande que 1, problème de rubans à acheter.
- Exercices « assembler » (morceaux à ranger) et « decomposer » (décomposer ou encadrer entre deux entiers).
- Figures à plusieurs unités pour colorier, nommer et les questions de réflexion ; questions à plusieurs réponses justes.
- Nouvelles erreurs suivies : dénominateur pris sur toutes les unités, fraction qui ne pourrait pas dépasser 1, partie entière, reste, encadrement, comparaison à 1.

### Modifié
- Fiche d'un élève en supervision : seulement ses 2 dernières erreurs, une par ligne.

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
