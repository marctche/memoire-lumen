# Mémoire Lumen

Prototype interactif réalisé pour le Devoir 3 du cours SEG3525.

**Auteur :** Marc Tchetchenigbo — numéro d'étudiant 300350218

Mémoire Lumen est un jeu de mémoire de séquence visuelle. À chaque manche, le jeu
affiche une nouvelle séquence de tuiles que le joueur doit observer, puis
reproduire dans le bon ordre. La séquence s'allonge à mesure que le joueur
progresse.

## Niveaux de difficulté

- **Débutant** — thème des couleurs, séquence de départ de 3 tuiles, 2 erreurs
  permises, indices de progression actifs, rythme lent. Rappel en ordre normal.
- **Intermédiaire** — thème des formes, séquence de départ de 4 tuiles, 1 erreur
  permise, sans indices, rythme moyen. Rappel en ordre normal.
- **Avancé** — thème des symboles, séquence de départ de 5 tuiles, aucune erreur
  permise, rythme rapide. Rappel en ordre **inverse** (de la dernière tuile vers
  la première).

## Prérequis

- [Node.js](https://nodejs.org/) 18 ou plus récent (npm inclus).

## Installation et lancement

```bash
npm install      # installe les dépendances
npm run dev      # démarre le serveur de développement (Vite)
```

Le serveur de développement affiche l'URL locale à ouvrir dans le navigateur
(par défaut http://localhost:5173).

## Scripts disponibles

- `npm run dev` — lance le serveur de développement local.
- `npm run build` — génère la version de production dans `dist/`.
- `npm run preview` — sert localement la version construite pour vérification.

## Technologies

React 19 et Vite 7. Aucune dépendance externe ni variable d'environnement n'est
requise pour exécuter le projet.
