# Lame d'Encre

Jeu de rôle et d'action pour téléphone, en français, dans l'univers du murim.
On trace un trait du doigt : le héros le suit, sabre en main, et tranche tout ce qu'il traverse.

## Deux façons de jouer

- **Histoire** : huit chapitres, un par trait du caractère 永. Dialogues et choix, huit maîtres à battre, huit figures à apprendre, un atelier pour faire progresser le héros, trois fins, puis un « nouveau cycle » qui change le récit.
- **Partie rapide** : dix tableaux et deux maîtres en huit minutes environ. 62 techniques à combiner, six combattants à débloquer, des atouts permanents, un défi du jour, des duels et un mode sans fin.

Tout s'enregistre tout seul sur l'appareil. Un code de sauvegarde (Réglages, Sauvegarde) permet de changer de téléphone.

## Jouer

Aucune installation, aucun outil à lancer : c'est un site fait de simples fichiers.
Il suffit de déposer le dossier sur n'importe quel hébergement web en HTTPS et d'ouvrir `index.html`.
Sur iPhone : Safari, bouton Partager, « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran et fonctionne sans réseau.

## Où trouver quoi

| Fichier | Contenu |
| --- | --- |
| `js/recit.js` | Le scénario : chapitres, dialogues, choix, combats |
| `js/techniques.js` | Les écoles, les 62 techniques, les lames |
| `js/ennemis.js` | Les adversaires et les huit maîtres |
| `js/combat.js`, `js/rendu.js` | Les règles du combat, son dessin |
| `js/partie.js`, `js/rapide.js` | La partie rapide : tableaux, combattants, atouts |
| `js/histoire.js` | Le déroulé de l'histoire, l'atelier, les leçons |
| `js/carnet.js` | Le carnet : figures, techniques, exploits |
| `js/figures.js`, `js/decors.js`, `js/encre.js` | Combattants, lieux et coups de pinceau, dessinés par le code |
| `images/`, `js/images.js`, `js/portraits.js` | Les portraits (illustrations), leurs mesures, leur affichage |
| `js/son.js` | La musique et les bruitages, joués en direct |
| `js/sauve.js` | La sauvegarde |

Les portraits sont des illustrations faites pour ce jeu avec un générateur d'images à licence libre (Animagine XL 4.0 et SDXL-Lightning, licence CreativeML Open RAIL++-M). Tout le reste, sons compris, est dessiné et joué par le code.

## Polices

Zhi Mang Xing, Protest Revolution, Alegreya et Alegreya Sans, sous licence libre SIL Open Font License 1.1, réduites aux seuls caractères du jeu.
