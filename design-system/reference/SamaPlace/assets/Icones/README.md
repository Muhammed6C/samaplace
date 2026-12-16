Les 19 icônes de SamaPlace en SVG, pour les maquettes, les e-mails, les vues Blade et Flutter (`flutter_svg`). Dans React, utilisez le composant `Icon` : il dessine les mêmes icônes depuis `components/src/icones.js`, la seule source.

- Grille de 24 px, trait de 2 px en `color-primaire` (#0B3D91), bouts arrondis.
- Forme pleine décalée de 1,2 px : `color-succes` (#7FE7D6) = positif (payer, encaisser, reçu, sécurité) ; `color-ciel-200` (#B3DEFB) = information (accueil, biens, locataires, rappel, marché, historique, aide) ; `color-corail-100` (#FFDCD5) = problème (signaler). Œil, coche, croix, info, retour et plus n'ont que le trait.
- Toujours avec un mot à côté. Taille 24 à 36 px, dans une zone de clic de 48 px (`spacing-cible`).
- Une icône manque ? Ajoutez-la à `icones.js` dans ce style, puis régénérez les SVG ; ne prenez pas une icône d'une autre bibliothèque.
