# Almageste — univers du site (22-12-2026)

**Palette : Galaxie** (choix de l'utilisateur) : `#2e1d7a · #7c3aed · #ff5fd2`, nuit `#07051a`.
Socle de départ : `socle_grandfeu` (22-12-2026).

## 1. L'idée
Chaque icône du dossier est une étoile : elle a un numéro, une classe spectrale, une magnitude et une place dans un ciel que l'on parcourt.

## 2. Projection : an 2077
Les satellites ont effacé le ciel nocturne. Les icônes prennent la place des étoiles, et le site en est le catalogue, comme l'Almageste de Ptolémée l'était du ciel antique.

- **66 764 étoiles** : 64 587 icônes seules (`64587_Curseur`) et 2 177 planches de six (`2177_Curseur_Par_6`), numérotées de 1 à 66 764.
- **26 constellations** = les 26 lettres des sous-dossiers, de X (272 icônes seules) à S (7 976). 1 364 galeries de 50 étoiles au plus.
- **Classe spectrale** (indice calculé, `etoiles.py`) : des trois couleurs dominantes, on garde la plus vive (chroma OKLab) et on lit sa teinte. Sous 0,045 de chroma,
  l'icône est A (blanche ou grise) ou N (noire) selon sa clarté. Dix classes : M rouges, K orange, G jaunes, V vertes, C turquoise, B bleues, P violettes, R roses, A, N.
- **Magnitude** (indice calculé) : flux = part couverte × clarté², puis −2,5 × log10(flux / flux maximal), bornée de 0 à 9,9. Plus le nombre est petit, plus l'icône brille. Médiane 1,9.
- **Parenté** (indice calculé) : analyse en composantes principales sur clarté, couleur, couverture, contraste, détail et croquis 8 × 8. Les deux axes gardent 45 % de l'information.

Aucun de ces nombres n'est une mesure d'astronomie. L'accueil dit que la magnitude est un indice calculé et que le V des vertes n'existe pas dans le vrai ciel.

## 3. Ambiance
**Vaste · nocturne · précise.** Tout le catalogue tient dans une scène ; cette scène reste de nuit, même en thème jour ; chaque étoile porte ses mesures.

## 4. Couleurs
| Couleur | Valeur | Origine |
|---|---|---|
| Indigo, violet, rose | `#2e1d7a` `#7c3aed` `#ff5fd2` | palette Galaxie : fond animé, titres, curseur au repos |
| Nuit, lait d'étoile, rose lumineux | `#07051a` `#f8f2ff` `#ff9be6` | fixes, de jour comme de nuit |
| Thème nuit : texte, accents | `#ece7f3` `#ff6ed6` `#9e6df2` | palette, éclaircie par `ajuster()` jusqu'au contraste voulu |
| Thème jour : fond, texte, accents | `#f0ebf9` `#1d1132` `#5d14db` `#c5008e` | palette, assombrie de la même façon |
| Dix couleurs de classe | de `#ff7a72` (M) à `#a99fc4` (N) | repères fixes, contrôlés à 4,5:1 sur la nuit |
| Couleurs d'une étoile | `--c1` `--c2` `--c3` | les trois dominantes de l'image |

La roue propose 10 palettes et 16 graines tirées des couleurs vives des icônes, chacune en jour et en nuit. Première visite : jour ou nuit selon le système.

## 5. Matières du futur
- **Miroir segmenté** : la barre de commandes est le miroir primaire d'un télescope, en sept segments hexagonaux à facettes.
- **Verre liquide** : les panneaux sont des hublots qui réfractent le fond (filtre SVG `feTurbulence` + `feDisplacementMap`).
- **Plasma d'accrétion** : le disque lumineux du puits, sur l'accueil, teinté par l'étoile qui y tombe.

## 6. Typographie
Polices du système, aucune police téléchargée. Titres : Segoe UI Black. Interface : Segoe UI. Mesures et étiquettes : Consolas.
Texte courant : la police choisie dans la barre, neuf choix, Calligraphie (Segoe Script) par défaut.

## 7. Shader « puits gravitationnel » (`lumiere.js`, WebGL2)
Dans le cadre du héros : un trou noir, son anneau de photons, son disque d'accrétion vu presque par la tranche et le ciel qu'il courbe. Ailleurs : filaments de nébuleuse, étoiles et flamme basse, à 16 % au plus du fond.

| Donnée du contenu | Effet |
|---|---|
| Étoile au cœur du puits (une autre toutes les 7 s) | sa couleur la plus vive et la plus éloignée de celle-ci teintent le disque |
| Étoile regardée | teinte une des trois couleurs du fond ; les trois en mode caméléon ou pendant la musique |
| Spectre du morceau (16 bandes, 20 trames/s, calculé d'avance) | anneaux du disque et flamme en bas d'écran |
| Défilement, pointeur, clic | la nébuleuse glisse, le fond se courbe sous la comète, une onde gravitationnelle part du clic |

Si la fluidité baisse, la résolution descend à 75 %, puis 50 %, puis l'aurore CSS prend le relais.

## 8. Signature animée
- **Titres** : chaque lettre passe par des glyphes d'étoiles (✦ ● ◆ ○ ✧ ◇ ◦ ∴), puis un reflet balaye le mot. Sous les titres de section : quatre étoiles reliées.
- **Passage de page** : saut dans l'hyperespace. Un cercle strié de rayons s'ouvre depuis le clic en 0,47 s, à la couleur vive de l'étoile choisie, puis s'efface sur la page d'arrivée.
- **Barre** : sept hexagones posés sur une orbite. L'arc s'étire et les segments se remplissent avec le niveau du son.
- **Ouverture** : un éclat et un compteur de 0 à 66 764, 1,3 s au plus, une fois par session, sur l'accueil.
- **Veille** : après 75 s sans action sur l'accueil, le grand ciel remplit la fenêtre ; toutes les 9 s il change de rangement et de thème.

## 9. Curseur « comète »
| Champ | Valeur |
|---|---|
| Forme | noyau dans une chevelure ronde de 28 px, coiffé des six aigrettes d'un miroir hexagonal |
| Centre | étoile laiteuse de 5 px cernée de nuit, au croisement des aigrettes, sur le point visé exact |
| Couleur | les trois couleurs réelles de l'icône survolée ; au repos, violet `#7c3aed`, rose `#ff5fd2` et lilas `#c3a2ff` |
| Traînée | deux queues : l'une droite, à l'opposé de la cible cliquable la plus proche (son soleil) ; l'autre de poussière, courbée par ce vent, 140 grains au plus |
| Survol | une orbite elliptique s'ouvre autour de la carte et une planète la parcourt + étiquette « ✦ Regarder · nom · classe · magnitude » |
| Clic | supernova : anneau de choc et 8 à 14 rayons, plus l'onde du shader |

Curseur du système au tactile et en couleurs forcées. Mouvement réduit : ni poussière ni supernova.

## 10. Modules signature
1. **Le grand ciel** (`EFFETS.ciel`, accueil, carte et veille) : 66 764 points dessinés en un seul appel WebGL2. Quatre rangements : galaxie (cinq bras, deux classes par bras, les plus brillantes au cœur),
   alphabet (chaque lettre dessinée par ses étoiles), solide des couleurs OKLab, parentés. En plongeant, les points redeviennent les vraies icônes. **Réagit au contenu en temps réel** :
   chaque étoile grossit et s'éclaire avec sa bande du spectre quand un morceau joue, et les résultats de la recherche s'allument.
2. **La marée des couleurs** (`EFFETS.maree`, accueil et galeries) : la carte survolée ou ciblée au clavier attire de 13 px au plus celles qui partagent sa couleur ; les autres images s'éteignent, jamais leur texte.
   L'onde part de la carte visée. **Capacité du radar : `attr()` typé.** Le script écrit la parenté dans `data-p`, la feuille de style la lit comme un nombre.
3. **L'astrographe** (`pages/astrographe.html`) : refait une photo, un mot ou une planète inventée avec un atlas de 4 096 vraies icônes, case par case, à la couleur la plus proche (OKLab), de 24 à 160 colonnes.
   Un clic sur une case ouvre son icône. Export PNG de 5 120 px de large au plus. La photo reste sur l'ordinateur.

## 11. Capacités du radar utilisées (`capacites.js`)
| Capacité | Emploi | Repli |
|---|---|---|
| `attrType` | marée des couleurs | variable `--p` posée par le script |
| `webgl2` | shader ; grand ciel | aurore CSS ; canvas 2D |
| `defilement` | arrivée des sections, étoile qui tombe dans le puits | IntersectionObserver ; l'étoile ne tombe pas au défilement |
| `vt` | changement de thème en cercle | changement direct |
| `popover` | curseur au-dessus des fenêtres | curseur du système dans les fenêtres |
| `closedby` · `debut` | fenêtres : clic extérieur · entrée animée | calcul du clic en script · ouverture sans animation |
| `coin` · `verreLiquide` | panneaux : angles « squircle » · réfraction | angles arrondis · flou simple |
| `selectPerso` · `equilibre` | listes déroulantes · titres équilibrés | liste du navigateur · coupure ordinaire |
| `surlignage` | lettres trouvées dans la console | balise `<mark>` |
| `pipette` | prélever une couleur à l'écran | bouton masqué |
| `visibiliteContenu` · `eveil` · `sessionMedia` | ruban · écran allumé pendant le spectacle · touches média | rendu ordinaire · rien · rien |

## 12. Retiré du socle Grand Feu
| Retiré | Remplacé par | Raison |
|---|---|---|
| Le Tourbillon (1 039 vignettes en atlas) | Le grand ciel | un atlas de 66 764 cases de 96 × 72 px ferait 461 millions de pixels ; de loin, un point suffit |
| Le Front de cuisson (`view-timeline` nommée) | La marée des couleurs | l'incandescence appartient au four |
| Le Poinçon et l'essai de pose des motifs | L'astrographe | ce dossier n'a ni bouton vierge ni motif à raccorder |
| Curseur goutte d'émail | Comète | un curseur par site |
| Gueule du four, craquelures, plaques vissées | Puits, nébuleuse, miroir hexagonal | décor propre à l'émail |
| Température, 4 familles, séries de boutons | Magnitude, 10 classes, 26 lettres | le rangement suit ce dossier |
| `images.py`, miniatures, paquets `four/` | `icones.py`, `etoiles.py`, originaux affichés tels quels | la plupart des icônes font déjà 96 px |
| Toutes les fiches dans `donnees.js` | `ciel/noms.js` et `ciel/mesures.js`, chargés au repos | la page s'affiche avant les 3,5 Mo de l'index |
| Carte à part, une coulure par image dans le ruban | scène du grand ciel ; une raie par galerie | même code pour deux pages ; ruban lisible |

Grand Feu n'avait déjà pas de page par image : la visionneuse et l'ancre `#i…` sont gardées. `medias.py` et `capacites.js` sont repris sans changement.

## 13. Comparaison avec les univers déjà faits
| Univers | Ce qui en sépare Almageste |
|---|---|
| Cire / bougie | matière chaude et proche, coulures ; ici, des points de lumière lointains |
| Laser / gravure | un faisceau creuse le bois ; ici, rien n'est gravé, tout émet |
| Salle de concert | rideau, velours bordeaux, or ; ici, ni scène ni étoffe |
| Studio MIDI et papier gravé | pixels, cyan et ambre sur une grille ; ici, orbites et dégradés |
| Magasin de composants jQuery (circuit imprimé) | pistes de cuivre à 45° sur vernis vert ; ici, aucune piste, que des courbes |
| Cabinet des merveilles | la poussière d'étoiles y est un décor ; ici, chaque étoile est un fichier, à une place calculée |
| Atelier du calligraphe | encre sur papier clair ; ici, lumière sur nuit |
| Planche à tracer (cyanotype) | bleu de plan, règle et tracés ; ici, ni plan ni quadrillage |
| Chromatorium | 50 dégradés à prélever ; ici, la couleur sert à classer et à placer des images |
| Prisme symphonique | une couleur fixée par pupitre ; ici, dix classes calculées sur les pixels |
| Phonarium | chambre en orbite et sable, contenu sonore ; ici, le ciel lui-même, contenu visuel |
| Cryothèque | le plus proche par le contenu (icônes, 26 lettres, planches de six) : elles y dorment dans la glace, une par alvéole ; ici, elles brillent toutes à la fois |
| Vitralium | verre et plomb que le soleil traverse ; ici, chaque icône est sa propre source |
| Sélénophone | sol lunaire, cuivre, vidéos ; ici, pas de sol. Parenté assumée : un satellite au survol là-bas, une planète ici |
| Pentafil | un fil d'or continu sur velours ; ici, des points séparés |
| Kinédrome | violet et rose voisins, mais tubes de néon, rue et enseignes ; ici, ni tube ni ville |
| Grand Feu | émail opaque et feu ; ici, vide et lumière. Gardé : le curseur prend les vraies couleurs de l'image |

## 14. Contrôles prévus
- `tests/banc.mjs` : socle, modules, retouches (défauts corrigés, rejoués), reduit, contraste (4,5:1 ; 3:1 pour le gros texte), optique (pixels réels), perf (interactions < 100 ms, socle < 220 Ko), a11y, horsligne, capacites (passe coupée comprise).
- `tests/verifier_liens.py` : liens, fichiers et ancres de toutes les pages. `tests/vues.mjs` : captures à relire à l'œil.
- `generer.py` sort en erreur, sans inscrire le site, si un contraste passe sous le seuil : texte 7:1, accent principal 4,5:1, accent secondaire et bordures 3:1.
