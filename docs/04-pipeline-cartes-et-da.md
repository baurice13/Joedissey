# 04 — Pipeline des 1 000 Cartes & Direction Artistique

## 1. Direction Artistique (100 % Zéro IA)

### Identité visuelle de La Band'à Joe
- **Couleurs principales** : **Jaune vif / Or fanfare** (`#FFD600` / `#F5B700`) + **Noir encre** (`#111111`) + fond papier clair (`#FFFDF5`) + accents ponctuels.
- **Assets visuels (100 % humains, zéro IA)** : **photos réelles** + **petits dessins goofy faits main** + collages détourés (dont **Babaj** et **Le Chigre**).
- **UI codée (anti-look IA)** : style **fanfare / fanzine doux et chaleureux** (affinage post-Phase 0) :
  - Fond papier clair légèrement texturé (`#FFFDF5` / `#FAF6EA`), jaune fanfare (`#FFD600` / `#F5B700`) utilisé **en accents maîtrisés** (pas de gros blocs jaune flashy).
  - Bordures fines et nettes (`1px–1.5px` au lieu de grosses bordures noires épaisses), ombres légères et propres, priorité aux **photos, dessins goofy et textures**.
  - Typographie expressive et lisible, feedback tactile fluide sur mobile.

### Affichage des Cartes (Option A retenue)
- **Image `.webp` (générée par script)** : cadre de rareté, photo/dessin, nom, **logo unique**, icône de rareté, numéro de série et **texte d'info/lore** (promo, instrument, anecdote) sur les cartes standard.
- **Surcouche dynamique (affichée par l'app)** : **badges de stats (`PV`, `ATQ`, `VIT`) + petite icône de compétence** directement sur la carte (Option A, modifiable à chaud dans `cards.json` sans regénérer les images).
- **Appui long (hold) sur l'icône de pouvoir** : affiche une info-bulle claire avec le détail exact de la compétence active (et du passif éventuel) — aussi bien dans le Classeur qu'en Draft ou en Combat !

### Navigation & Lieux Étudiants (4 écrans principaux)
L'interface plonge le joueur dans la vie étudiante plutôt que dans des menus froids :
1. **🛏️ Menu Principal — La Chambre étudiante** : ouverture des boosters (jauge 6 max), quêtes quotidiennes, accès aux autres écrans.
2. **📚 Collection & Decks — Le Bureau d'étudiant** : classeur des 1 000 cartes, recyclage (Option C), création des decks de 10 cartes + équipe de défense.
3. **🛋️ Social — Le Salon de coloc étudiant** : échanges entre amis (3/jour), classement, profil, codes secrets.
4. **🗺️ Le Monde — Campus & Combats** : accès à l'Histoire, la Tour Mensuelle (30 étages) et le PvP (Temps réel Draft / Asynchrone / Amical).

---

## 2. Format, Qualité & Poids des Images (Fluidité 4G sur 1 000 cartes)

Pour que l'app charge instantanément sur téléphone (même avec 1 000 cartes) :
- **Ratio de carte** : **`5:7`** (format standard Pokémon/Magic, ex. `500×700 px`).
- **Format de sortie** : **`.webp`** (qualité `80–82` pour `full/`, `75` pour `thumb/`) — 3× à 5× plus léger que PNG à qualité visuelle équivalente, supporté par 100 % des téléphones.
- **2 tailles générées automatiquement par le script** :
  - **`thumb/` (`220×308 px`, ~10–15 Ko/carte)** → utilisé dans la grille du Classeur, le Deckbuilder et les vignettes de combat. Charger 50 cartes à l'écran = à peine ~600 Ko !
  - **`full/` (`500×700 px`, ~35–55 Ko/carte)** → chargé uniquement à la demande (ouverture d'un booster ou clic sur une carte).
- **Poids total des 1 000 cartes** : ~12 Mo (`thumb/`) + ~45 Mo (`full/`) = **~57 Mo au total** sur GitHub Pages (hébergé gratuitement, mis en cache par le navigateur : chaque carte déjà vue ne se retélécharge plus jamais).
- **Décors des 4 lieux** (Chambre, Bureau, Coloc, Monde) : 1 image `.webp` légère par lieu (`720×1280 px`, ~80–120 Ko chacune) ou composition SVG/CSS + tes photos/collages.
- **Bonnes pratiques Front** : *virtualisation* de la grille du classeur (seules les ~15 cartes visibles à l'écran sont rendues) + `loading="lazy"`.

---

## 3. Pipeline de Génération des Cartes (Script Build-Time)

Pour produire et maintenir **1 000 cartes** sans y passer des mois dans Canva, tout en gardant un jeu ultra fluide sur mobile :

### Séparation en 2 couches
1. **L'image de la carte (pré-rendue en `.webp`)** : générée par un script local (`tools/card-generator/`) qui additionne les calques graphiques. L'app n'a qu'une seule image légère à afficher !
2. **Les stats & effets de combat (dans `cards.json`)** : affichés par l'UI de la Mini App (en surcouche ou au clic/combat). Tu peux modifier l'équilibrage de 1 000 cartes en 10 secondes sans regénérer une seule image.

### Fonctionnement du script générateur
```text
[ data/cards.csv ] + [ assets-raw/photos/ ] + [ assets-raw/templates/ ] + [ assets-raw/logos/ ]
                                      │
                                      ▼
                     [ tools/card-generator (Node/Sharp ou Python/Pillow) ]
                                      │
                    ┌─────────────────┴─────────────────┐
                    ▼                                   ▼
      [ dist-cards/*.webp ]                    [ shared/data/cards.json ]
  (1000 images optimisées ~40 Ko)           (Métadonnées + stats + effets)
```

### Les 2 modes de rendu du script
- **Mode `standard`** (`common` `●`, `uncommon` `◆`, `rare` `★` — nouveau design pensé pour les badges de combat Option A) :
  1. Pose le fond/cadre correspondant à la rareté (`common.png`, `uncommon.png`, `rare.png`).
  2. Recadre et insère la photo ou le dessin goofy dans la zone visuelle.
  3. Ajoute le bandeau de nom et laisse des zones propres pour la surcouche des badges de stats (`PV / ATQ / VIT` + icône de skill).
  4. Écrit les 2 lignes d'info/lore (`info_line1`, `info_line2`).
  5. Colle automatiquement le **logo unique** de la fanfare/asso (si un membre appartient à 2 fanfares, on crée 2 cartes distinctes — plus propre visuellement et enrichit la collection).
  6. Ajoute l'icône de rareté (`●`, `◆`, `★`) et le numéro de série (`BAJ-2026-01 001/1000`).
- **Mode `fullart`** (`ultra_rare` `★★` dont les **Illustrations Alternatives**, et `secret` `👑`) :
  - Prend directement ton montage détouré / dessin plein cadre (PNG haute qualité) et rajoute proprement le nom + icône de rareté + numéro de série en bas pour une finition 100 % homogène.

### Astuces pour atteindre 1 000 cartes sans s'épuiser
- **Délégation communautaire** : créer un petit formulaire ou Google Sheet partagé avec 4–5 potes de la fanfare pour récolter photos + surnoms + anecdotes par promo/fanfare amie.
- **Déclinaisons intelligentes** : 1 carte par fanfare pour les multi-fanfarons + variantes **Illustrations Alternatives** (`base_card_id` identique) sur les cartes cultes.
- **Génération automatique des 2 tailles** : le script produit `thumb/` (`220×308 px`, ~10–15 Ko) et `full/` (`500×700 px`, ~35–55 Ko) en un seul passage.
