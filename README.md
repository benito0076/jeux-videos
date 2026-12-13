# Atelier IV — Quatre Jeux Vidéo Originaux (Édition Augmentée)

Collection de quatre jeux vidéo originaux en HTML5 Canvas + Web Audio API procédurale, accessibles depuis un menu de sélection animé — avec **30 niveaux scénarisés, de nouvelles mécaniques et des combats de Boss dans chaque jeu**.

## Les 4 jeux

1. **Écho-Chrono** *(Puzzle · Action Temporel — 10 salles + Boss)*
   - Enregistrez vos mouvements, appuyez sur `Espace` pour créer jusqu'à 3 clones temporels (Échos).
   - **Mécaniques** : plaques de pression, faisceaux optiques à couper, lasers, drones, **Téléporteurs de Phase**.
   - **Boss (Salle 10) — Le Gardien Chrono** : esquivez ses aiguilles-lasers rotatives et synchronisez 2 Échos + Vous sur les 3 plaques de surcharge simultanées pendant 3 phases.

2. **Synth-Dérive** *(Roguelite · Arcade Musical — infini + 3 Boss)*
   - Chaque action compose une piste synthétique en direct. Esquivez ou tirez sur le tempo pour activer le **SYNC** (`x1` → `x8`).
   - **Nouveautés** : jauge **OVERDRIVE** (`F` ou `Clic droit` : ralenti temporel + cadence doublée + ondes dorées), ennemis **Arpège** (dash sur le tempo) & **Dissonance** (tir laser télégraphié), **11 améliorations roguelite** (*Basse Sismique* perforante, *Distorsion Critique*, *Sustain Magnétique*, *Surcharge Overdrive*…).
   - **3 Boss** : **Crescendo** (vague 3), **Polyrythme** (vague 6, boucliers orbitaux) et **Symphonia** (vague 9+).

3. **Gravité & Portails** *(Plateforme · Physique — 10 chambres + Boss)*
   - Inversez la gravité (`Espace`) et ouvrez des portails liés (`Clic gauche` = Bleu, `Clic droit` / `E` = Orange) sur les panneaux blancs en conservant votre vitesse.
   - **Mécaniques** : cristaux de recharge aérienne, **Plaques de Saut Cinétiques**, **Champs d'Émancipation** (effacent vos portails), **Plateformes Mobiles**.
   - **Boss (Chambre 10) — La Tourelle Oméga** : redirigez ses propres Sphères de Plasma à travers vos portails pour la frapper 3 fois !

4. **Lumen** *(Poétique · Lumière & Ombres — 10 clairières + Boss)*
   - Déplacez des lanternes projetant des ombres temps réel par raycasting 2D et guidez vos Lumières vers les Fleurs de Lune.
   - **Mécaniques** : miroirs cristallins, **Prismes Séparateurs** (divisent un rayon en 2 faisceaux), ronces d'ombre, **Mites d'Ombre** à purifier à la lumière.
   - **Boss (Clairière 10) — L'Éclipse** : suivez son orbite avec vos miroirs et votre prisme pour la purifier 3 fois et ramener l'Aube.

## Lancer localement

- **Option 1 (sans serveur)** : ouvrez directement `standalone.html` dans votre navigateur.
- **Option 2 (version modulaire)** :

```bash
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`.
