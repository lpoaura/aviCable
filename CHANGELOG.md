# CHANGELOG

## 1.1.0 2026-12-15

### :tada: New features
- **Carte** : légende interactive par groupe de couches (lignes, supports, mortalité, communes, réseaux externes) avec panneau dépliable
- **Carte** : persistance des réglages (fond de carte, couches visibles) dans le localStorage
- **Carte** : chargement des couches à la demande selon le niveau de zoom (données infra/mortalité à partir de zoom 10, ENEDIS à partir de zoom 13)
- **Mobile** : adaptation responsive avec bottom sheet et navigation mobile (WIP)
- **PWA** : popup d'invitation à installer l'application
- **Mortalité** : ajout d'un compteur de cas par espèce/cause
- **Export** : script SQL d'export des données ENEDIS (`data/exports/enedis.sql`)
- **DevOps** : migration vers Nuxt 4, mise en place des devcontainers

### :wrench: Improvements
- **Carte** : annulation des requêtes API en cours lors des déplacements (évite les incohérences d'affichage)
- **Carte** : correction de l'affichage des réseaux ENEDIS manquants
- **UX** : meilleure cohérence entre les onglets mortalité et infrastructures
- **UX** : améliorations cosmétiques des formulaires d'authentification, restauration du stepper
- **Backend** : révision des processus de gestion utilisateurs (emails de confirmation, bienvenue, activation)
- **Backend** : tests ajoutés sur les opérations
- **CI** : workflow mis à jour pour suivre la branche main, migration vers ruff/precommit

### :bug: Bug fixes
- Formulaires (saisie, build frontend, redirect après suppression)
- Nomenclature au chargement initial
- Mise à jour du statut des opérations
- Longueur des lignes, vérification email

## 1.0.0 2026-01-26

### :tada: New features

Display and edit electric infrastructure and mortality cases.
