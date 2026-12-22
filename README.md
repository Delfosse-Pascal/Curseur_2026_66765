# Almageste

Almageste est un site en français, sans serveur, qui présente 66 764 icônes comme les étoiles d'un catalogue du ciel. Chaque image devient une étoile : elle a un numéro, une couleur (sa « classe »), un éclat (sa « magnitude ») et une place dans le ciel. On explore l'ensemble dans une galaxie animée, sur une carte, dans des galeries classées par lettre ou par une recherche.

> **À lire avant de cloner ce dépôt.** Les médias (icônes, planches, musiques) ne sont **pas** dans le dépôt. Le site complet s'ouvre uniquement depuis le dossier local qui les contient. Voir [Ce que contient le dépôt](#ce-que-contient-le-dépôt).

## À quoi sert ce site

Le dossier d'origine contient des dizaines de milliers de petites images. Almageste permet de :

- les voir toutes à la fois, puis de plonger jusqu'à l'une d'elles ;
- retrouver une icône par son nom, son numéro ou sa couleur ;
- découvrir celles qui lui ressemblent ;
- refaire une photo ou un mot avec de vraies icônes.

## Ce que contient le site

| Partie | Contenu |
|---|---|
| Icônes seules | 64 587 images, rangées de A à Z |
| Planches | 2 177 planches de six icônes, rangées de A à Z |
| Galeries | 1 364 pages de 50 images au plus (1 306 pour les icônes, 58 pour les planches) |
| Le grand ciel | les 66 764 étoiles ensemble, sur la page d'accueil |
| La carte des parentés | les images qui se ressemblent sont voisines |
| L'astrographe | refait une photo ou un mot avec des icônes |
| La salle d'écoute | 13 morceaux de musique, avec leur onde et leur spectre |

La page d'accueil propose aussi une recherche, une étoile du jour et, comme les autres pages, un ruban de lumière en bas : une raie de couleur par galerie.

Un clic sur une icône ouvre la **visionneuse** : l'image en grand, ses tailles 64, 32 et 16 pixels sur fond clair et sombre, ses mesures, ses couleurs à copier, ses plus proches cousines et un lien vers l'original.

### Lire une étoile

- **La classe** est une lettre qui indique la couleur la plus vive de l'image : M rouges, K orange, G jaunes, V vertes, C turquoise, B bleues, P violettes, R roses, A blanches et grises, N noires.
- **La magnitude** indique l'éclat, calculé sur la clarté et sur la surface couverte. Comme en astronomie, plus le nombre est petit, plus l'étoile brille.

## Ouvrir le site

1. Ouvrir le dossier local complet, celui qui contient aussi les images et les musiques.
2. Double-cliquer sur `index.html`. Il n'y a rien à installer et aucun serveur à lancer.
3. Autoriser les fenêtres pop-up si le navigateur le demande : le lecteur de musique s'ouvre dans sa propre fenêtre, pour que la musique continue quand on change de page.

Le site fonctionne hors ligne. Avec une connexion, les pages chargent en plus quelques fichiers de style, de script et d'icône hébergés sur `filedn.eu` (dont un menu). Sans connexion, le site s'en passe et affiche un menu local.

Les réglages (thème, police, volume, etc.) sont gardés dans le navigateur.

## La barre de commandes

Elle reste fixée en haut de chaque page, toujours dans cet ordre :

| Bouton | Effet |
|---|---|
| **Accueil** | revient à la page d'accueil |
| **Police** | passe à la police suivante, parmi 9 ; le bouton affiche le nom de la police en cours (« Calligraphie » au départ) |
| **Thèmes** | ouvre la roue des thèmes |
| **Musique** | ouvre le lecteur dans une fenêtre à part |
| **Console** | ouvre la console de bord |
| **Hasard** | ouvre une étoile prise au hasard |
| **Spectacle** | fait défiler les étoiles en plein écran, une toutes les 7 secondes |

Le lecteur ne démarre jamais tout seul. Il propose lecture, précédent, suivant, ordre aléatoire, répétition de la liste, position et volume.

## La console et les raccourcis clavier

La console s'ouvre avec **Ctrl + K**. On y tape un nom (`saturn`), un numéro (`42`), une couleur (`#ff5fd2`) ou une commande. Elle tolère une faute de frappe dans les noms.

Commandes principales : `nuit`, `jour`, `auto`, `thèmes`, `hasard`, `musique`, `accueil`, `carte`, `astrographe`, `ciel`, `mur` (la recherche), `écoute`, `spectacle`, `veille` (depuis l'accueil), `caméléon`, `son` (sons d'interface, coupés au départ), `mes sites`. On peut aussi demander une classe, une constellation (`constellation b`), des planches (`planches b`), un thème (`thème océan`) ou une police (`police georgia`).

| Où | Touches | Effet |
|---|---|---|
| Partout, sauf dans la fenêtre du lecteur | `Ctrl` + `K` (ou `⌘` + `K`) | ouvrir ou fermer la console |
| Partout, hors d'un champ de saisie ou d'une fenêtre ouverte | `/` | ouvrir la console |
| Fenêtres du site | `Échap` | fermer |
| Fenêtres du site | `Tab`, `Maj` + `Tab` | passer d'un élément à l'autre sans sortir de la fenêtre |
| Console | `↑` `↓`, puis `Entrée` | choisir, puis lancer |
| Roue des thèmes | flèches, `Début`, `Fin` | parcourir les thèmes |
| Mes sites | flèches | passer d'une carte à l'autre |
| Visionneuse | `←` `→` | étoile précédente, suivante |
| Spectacle | `←` `→` | étoile précédente, suivante |
| Spectacle | `Espace` | pause ou reprise |
| Ciel et carte (étiquette de l'étoile sélectionnée) | `←` `→` | étoile précédente, suivante |
| Ciel et carte (étiquette) | `↑` `↓` | reculer ou avancer de 10 étoiles |
| Ciel et carte (étiquette) | `+` ou `=`, `-`, `0` | plonger, remonter, voir tout le ciel |
| Ciel et carte (étiquette) | `Entrée` | ouvrir l'étoile |
| Ruban de lumière (lien de la galerie) | `←` `→` | galerie précédente, suivante ; avec `Maj`, de 10 en 10 |
| Ruban de lumière (lien de la galerie) | `Début`, `Fin` | première, dernière galerie |
| Salle d'écoute (onde d'un morceau) | `←` `→` | reculer ou avancer de 5 secondes |

Le lecteur de musique répond aussi aux touches multimédia du clavier (lecture, pause, précédent, suivant) si le navigateur les prend en charge.

## Le grand ciel

Sur la page d'accueil, quatre boutons rangent les étoiles autrement :

- **Galaxie** : les plus brillantes au cœur, un bras pour deux classes voisines ;
- **Alphabet** : chaque lettre est dessinée par ses propres étoiles ;
- **Couleurs** : les étoiles sont placées selon leur teinte, leur vivacité et leur clarté ;
- **Parentés** : deux icônes voisines se ressemblent.

Commandes :

- **Glisser** fait tourner la Galaxie et les Couleurs, et déplace la vue dans les autres rangements ou de près.
- **Cliquer** de loin fait plonger. De près, les étoiles redeviennent des icônes et un clic ouvre l'icône.
- **Ctrl + molette** ou le pincement à deux doigts change le grossissement. Sur la page de la carte, la molette suffit.
- **Plonger**, **Remonter**, **Tout le ciel** et **Arrêter le mouvement** font la même chose avec des boutons.

Pointer une étoile relie à elle ses six plus proches cousines. Le bouton **Montrer dans le ciel** de la recherche allume seulement les étoiles trouvées. Quand une musique joue, les étoiles réagissent à son spectre.

Sur l'accueil, la **veille** se lance après 75 secondes sans action : le grand ciel remplit la fenêtre du navigateur et change de rangement toutes les 9 secondes. N'importe quel geste l'arrête.

## L'astrographe

L'astrographe refait une photo, un mot de 14 caractères au plus ou une planète inventée, avec un jeu de 4 096 icônes. Chaque case reçoit une icône choisie pour sa couleur.

- On choisit une photo avec le bouton, ou on la dépose sur l'image.
- La finesse va de 24 à 160 colonnes. La teinte de fond et la variété des icônes se règlent aussi.
- Un clic sur une case ouvre l'icône utilisée.
- Le résultat s'exporte en PNG.

**La photo ne quitte pas l'ordinateur** : elle est lue et transformée dans le navigateur. Les scripts du projet ne contiennent aucune fonction d'envoi.

## Les thèmes

- **10 palettes** : Inferno, Volcan, Néon futuriste, Océan, Nature, Royal, Glacial, Sunset, Élégance et **Galaxie**, le thème par défaut.
- **16 thèmes supplémentaires**, tirés des couleurs des icônes.
- Trois modes : **Jour**, **Nuit** ou **Auto**, qui suit le réglage du système. Auto est actif à la première visite.
- **Caméléon** : chaque galerie prend une couleur proche de ses icônes. Cette option est coupée par défaut.

Le générateur calcule le contraste de chaque thème, de jour et de nuit. Il s'arrête sur une erreur si un seuil n'est pas atteint (7:1 pour le texte).

## Accessibilité et mouvement réduit

- Un lien « Aller au contenu » en début de page, un contour de focus visible, des fenêtres qui gardent puis rendent le focus.
- Une version en liste de la carte, utilisable au clavier.
- Les réglages du système pour le contraste renforcé, la transparence réduite et les couleurs forcées (Windows) sont pris en compte.
- Le curseur décoratif n'apparaît qu'avec un pointeur précis (souris), et jamais avec les couleurs forcées.

Quand le système demande de **réduire les animations** :

- le fond lumineux devient une image fixe et le ciel ne tourne plus ;
- les changements de rangement et de thème sont immédiats ;
- l'écran d'allumage, la veille, les transitions colorées entre pages et la poussière laissée par le curseur sont supprimés ;
- le spectacle ne passe plus en plein écran.

Un garde-fou allège aussi les effets par étapes si l'affichage passe sous 50 images par seconde.

## Capacités du navigateur et solutions de repli

Au chargement, `_site/capacites.js` relève 38 capacités du navigateur. C'est un relevé : plusieurs d'entre elles (WebGPU, voix, manette, IA locale…) ne servent à aucun effet du site. Quand une capacité utilisée manque, l'effet est remplacé ou retiré.

| Capacité utilisée | Rôle | Si elle manque |
|---|---|---|
| WebGL2 | fond lumineux | dégradé animé en CSS |
| WebGL2 | grand ciel et carte | dessin en Canvas 2D |
| Animations liées au défilement | apparitions et barre de lecture | les mêmes effets, pilotés par script |
| View Transitions | nouveau thème qui s'ouvre en cercle depuis le bouton cliqué | changement immédiat |
| `attr()` typé en CSS | « marée » : au survol, les icônes de couleur proche ressortent | même effet, avec une variable posée par le script |
| `popover` | curseur décoratif au-dessus des fenêtres | curseur du système dans les fenêtres |
| `closedby` sur les fenêtres | fermeture par un clic à l'extérieur | même comportement, par script |
| Filtre SVG d'arrière-plan | effet de verre sur les panneaux | flou simple |
| `corner-shape` | coins arrondis plus doux | arrondis ordinaires |
| Surlignage CSS | lettres trouvées dans la console | balise `<mark>` |
| Pipette (EyeDropper) | prélever une couleur à l'écran | bouton masqué, le choix de couleur reste |
| Plein écran | spectacle | le spectacle occupe la fenêtre |
| Verrou d'écran (Wake Lock) | l'écran reste allumé pendant le spectacle | ignoré |
| Media Session | touches multimédia du lecteur | boutons du lecteur |
| Presse-papiers | copier une couleur ou un chemin | ancienne méthode de copie |

## Technologies

- HTML, CSS et JavaScript sans bibliothèque ni étape de compilation. Les scripts sont classiques, pour fonctionner en ouvrant le fichier directement.
- WebGL2 et Canvas 2D pour les dessins, Web Audio pour les sons d'interface.
- Python pour mesurer les médias et écrire les pages, avec NumPy et Pillow, plus FFmpeg pour le son.
- Node.js et Google Chrome pour les tests.

Les grosses données sont dans des fichiers JavaScript à part. L'index du ciel (3,5 Mo) se charge en arrière-plan sur chaque page, sauf dans la fenêtre du lecteur. L'atlas de l'astrographe et les spectres se chargent seulement quand il le faut.

## Organisation des fichiers

```text
index.html              page d'accueil (générée)
README.md               ce document
pages/                  1 364 galeries, carte.html, astrographe.html, ecoute.html (générées)
64587_Curseur/          icônes seules, dans Curseurs_A à Curseurs_Z     (hors dépôt)
2177_Curseur_Par_6/     planches de six, dans Curseurs_A à Curseurs_Z   (hors dépôt)
musique/                13 morceaux                                     (hors dépôt)
_site/
  icones.py             mesure les images
  medias.py             mesure les musiques
  etoiles.py            construit l'index du ciel
  generer.py            écrit les pages et les données légères
  site.css              la feuille de style unique
  capacites.js          relevé des capacités du navigateur
  capacites.json        dernier relevé enregistré par le test des capacités
  ambiances.js          thèmes et polices (généré)
  donnees.js            données légères (généré)
  site.js               socle : barre, console, thèmes, recherche, fenêtres, curseur
  effets.js             ciel, visionneuse, recherche de l'accueil, spectacle, veille
  lumiere.js            fond lumineux
  astrographe.js, .css  chargés seulement par la page de l'astrographe
  musique.html          fenêtre du lecteur (générée)
  lecteur.js            commandes du lecteur
  platine.js            affichage du lecteur
  univers.md            choix de conception : idée, couleurs, curseur, modules, replis
  ciel/                 noms.js, mesures.js, atlas.js : l'index du ciel (hors dépôt)
  spectres/             un fichier de spectre par morceau               (hors dépôt)
  cache/                mesures intermédiaires                          (hors dépôt)
  tests/                contrôles et captures                           (hors dépôt)
```

## Ce que contient le dépôt

Le fichier `.gitignore` est une **liste blanche** : il n'accepte que des fichiers texte, à la racine et dans les sous-dossiers directs. Tout le reste demeure sur le disque local.

Ne sont donc **pas** dans le dépôt :

- les médias : `64587_Curseur/`, `2177_Curseur_Par_6/` et `musique/` ;
- tout ce qui se trouve deux niveaux plus bas : `_site/tests/`, `_site/ciel/`, `_site/spectres/` et `_site/cache/` ;
- `_site/apercu.jpg`, parce que c'est une image.

Conséquences pour un clone :

- les pages s'ouvrent, mais sans images ni musiques ;
- il n'y a **aucun index des étoiles** : le ciel, la carte, la recherche, la visionneuse et l'astrographe ne fonctionnent pas tant que `etoiles.py` n'a pas été lancé sur les médias (après `icones.py`, dont il lit les mesures) ;
- les tests ne sont pas fournis.

## Régénérer le site

Cette partie demande les médias, placés dans les dossiers indiqués plus haut. Les scripts lisent les médias et ne les modifient jamais.

**À installer :**

- Python 3 (3.12 sur la machine d'origine) avec NumPy et Pillow : `pip install numpy pillow`
- FFmpeg, c'est-à-dire `ffmpeg` et `ffprobe`, accessibles dans le `PATH`. `generer.py` en a besoin lui aussi : il s'arrête s'il ne les trouve pas.

**Commandes, dans cet ordre, depuis la racine du projet :**

| Ordre | Commande | Ce qu'elle écrit |
|---|---|---|
| 1 | `python _site/icones.py` | `_site/cache/icones.json` : couleurs, clarté et empreinte de chaque image |
| 2 | `python _site/medias.py sondes` | `_site/cache/sondes.json` : durée et étiquettes des morceaux |
| 3 | `python _site/medias.py analyses` | `_site/cache/analyses.json` et `_site/cache/spectres/` : ondes et spectres |
| 4 | `python _site/etoiles.py` | `_site/cache/etoiles.npz`, puis `noms.js`, `mesures.js` et `atlas.js` dans `_site/ciel/` |
| 5 | `python _site/generer.py --sans-inscription` | `index.html`, `pages/*.html`, `_site/ambiances.js`, `_site/donnees.js`, `_site/spectres/p*.js`, `_site/musique.html` |

À savoir :

- `icones.py` et `medias.py` gardent leurs résultats : un fichier inchangé n'est pas mesuré à nouveau.
- `generer.py` supprime de `pages/` les pages HTML devenues inutiles, et de `_site/spectres/` les anciens fichiers `.js`.
- `--sans-inscription` est la seule option de `generer.py`. Sans elle, le script écrit aussi `_site/site.json`, met à jour un registre de sites placé hors du projet s'il existe, et produit `_site/apercu.jpg` avec Google Chrome. Pour un clone, garder l'option.
- `etoiles.py` attend toutes les images dans les deux dossiers prévus. Une image rangée ailleurs dans le projet l'arrête.

## Contrôles

Résultats du 22 décembre 2026, avec Chrome sans fenêtre visible, sur la machine d'origine :

| Contrôle | Résultat |
|---|---|
| `socle` | 44 sur 44 |
| `modules` | 25 sur 25 |
| `retouches` | 36 sur 36 |
| `reduit` | 2 sur 2 |
| `contraste` | 2 sur 2 : 52 010 textes mesurés, aucun sous 4,5:1 (3:1 pour les grands textes et les icônes) |
| `optique` | 2 sur 2 : 23 430 mesures sur les pixels, la plus basse à 4,93:1 |
| `perf` | 8 sur 8 : affichage principal en 0,33 s au plus, réponse à un clic en 96 à 112 ms au plus selon le passage |
| `a11y` | 5 sur 5 |
| `horsligne` | 3 sur 3 (échantillon de pages) |
| `capacites` | 70 sur 70, dont 69 avec toutes les capacités coupées |
| `verifier_liens.py` | 1 369 pages, 264 850 références, aucune erreur, aucune page orpheline |

La réponse la plus lente est l'ouverture du spectacle : 96 ms, parfois 112, autour de la limite fixée à 100 ms. La toute première ouverture d'une fenêtre est plus lente (jusqu'à 0,34 s dans un profil Chrome neuf).

### Lancer les tests en local

Les tests se trouvent dans `_site/tests/`, donc seulement dans le dossier local complet. Il faut Node.js 22 ou plus récent et Google Chrome, installé à son emplacement habituel sous Windows (`C:/Program Files/Google/Chrome/Application/chrome.exe`).

```text
node _site/tests/banc.mjs [mode]
python _site/tests/verifier_liens.py
node _site/tests/vues.mjs [nom...]
node _site/tests/capacites.mjs
```

**`banc.mjs`** pilote Chrome sans fenêtre visible. Les résultats et les captures vont dans `_site/tests/captures/`.

| Mode | Ce qui est contrôlé |
|---|---|
| `socle` | barre, menus, thèmes, polices, console, fenêtres |
| `modules` | ciel, carte, visionneuse, astrographe, musique, spectacle |
| `retouches` | défauts déjà corrigés, rejoués pour qu'ils ne reviennent pas |
| `reduit` | mouvement réduit |
| `contraste` | contraste des textes, calculé dans la page |
| `optique` | contraste mesuré sur les pixels affichés (`optique 0` et `optique 1` lancent chacun une moitié) |
| `perf` | rapidité et poids |
| `a11y` | accessibilité |
| `horsligne` | fonctionnement sans réseau |
| `capacites` | relevé des capacités, puis passage avec ces capacités coupées |
| `tout` | tous les modes ; c'est le choix par défaut |

Le mode `tout` ouvre deux Chrome à la fois, puis lance `perf` seul. Sur une machine sans carte graphique adaptée, définir la variable d'environnement `BANC_GPU=logiciel`.

**`verifier_liens.py`** vérifie les liens, les images, les ancres et les musiques, sans rien installer de plus. Il contrôle aussi le registre de sites placé hors du projet : sur une autre machine, son absence compte comme une erreur. Si les accents s'affichent mal, définir `PYTHONIOENCODING=utf-8`.

**`vues.mjs`** enregistre des captures d'écran. Sans nom, il les fait toutes ; avec des noms, seulement celles demandées, par exemple `node _site/tests/vues.mjs accueil-nuit carte`.

**`capacites.mjs`** relève les capacités du Chrome installé et réécrit `_site/capacites.json`.
