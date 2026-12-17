# R.O.I — l'app

## Livrer

- **Pousse directement sur `main`**, sans demander. Une fois le travail vérifié, fusionne-le dans `main` et pousse ; ne termine pas par « veux-tu que je fusionne ? ». Pas de pull request, sauf demande.
- Avant de pousser : `npm run build` doit passer, et tout écran modifié doit avoir été ouvert dans un navigateur (mode démo, largeur de téléphone).
- Si `main` a avancé entre-temps, fusionne-le d'abord ; jamais de push forcé sur `main`.
- Demande quand même avant ce qui ne se rattrape pas : supprimer des données, publier sur les stores, toucher aux secrets.

## Repères

- Réponds en français, au tutoiement. Le ton des textes de l'app est dans `CONTENU.md` ; la charte et l'architecture dans `README.md`.
- Le backend et le site sont dans le dépôt `Site-roi` : une fonction qui touche les deux se livre dans les deux.
- Il n'y a ni tests ni linter ici : la vérification, c'est le build et le parcours à l'écran.
