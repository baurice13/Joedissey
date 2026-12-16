# 01 — Game Design Document (GDD)

## 1. Pitch & Univers
**Joedissey** est un jeu de cartes à collectionner + autobattler 5v5 jouable directement dans Telegram.
Le jeu célèbre l'univers de **La Band'à Joe** (fanfare de CentraleSupélec) :
- Membres de chaque promo
- Mascottes (**Babaj** l'éléphant-abeille, **Le Chigre** le tigre à l'air débile)
- Fanfares amies et leurs membres (ex. *Otter Blast Band*, *Volcanic Cocopuls*…)
- Événements, soirées, week-ends, lieux cultes
- Écosystème CentraleSupélec (profs, assos étudiantes, anecdotes)

---

## 2. Public & Échelle cible
- **Communauté** : ~150 à 200 comptes actifs (fanfarons, anciens, fanfares amies, étudiants CS).
- **Charge estimée** : ~15 joueurs simultanés en moyenne, ~50 au pic (ex. sortie d'un événement ou soirée fanfare).
- **Rythme de session** : parties courtes de **30 secondes à 1 minute**, pensées pour jouer sur téléphone entre deux cours ou en répèt'.

---

## 3. Système de Collection & Raretés

### Volume de cartes
- **Dev / Prototypage** : 20 à 30 cartes *placeholder* pour tester tout le jeu rapidement.
- **Lancement public (V1)** : **1 000 cartes** (Set 1, ex. `BAJ-2026-01`).
- **Extensions futures** : nouveaux sets (nouvelles promos, événements de l'année, éditions limitées).

### Les niveaux de rareté (style Pokémon — noms & icônes simples)
Raretés pensées pour le plaisir de collectionner (dont des **Illustrations Alternatives / Full Art** façon Pokémon), avec des noms et icônes simples :

| Rareté | Icône | Style visuel | Rôle en jeu |
| :--- | :---: | :--- | :--- |
| **Commune** | `●` | Cadre standard | Base de la collection |
| **Peu commune** | `◆` | Cadre stylisé | Cartes un peu plus marquées |
| **Rare** | `★` | Cadre travaillé + effet brillant | Cartes phares / effets intéressants |
| **Ultra Rare / Full Art** | `★★` | Plein cadre (montage détouré / visuel spécial) | Cartes stars & variantes **Illustration Alternative** |
| **Secrète / Exclusive** | `👑` | Full Art dorée / spéciale | Cartes ultra-rares de boosters ou récompenses exclusives (Tour mensuelle, Events, Histoire) |

> *Astuce collection & équilibrage* :
> - Une carte **Illustration Alternative** peut partager les mêmes stats/effet que sa version standard (prestige collectionneur pur, zéro déséquilibre en combat), ce qui aide aussi à enrichir les 1 000 cartes sans alourdir l'équilibrage.
> - La répartition exacte du nombre de cartes par rareté reste **libre** : le serveur tire d'abord la rareté (selon des taux configurables), puis une carte aléatoire de cette rareté.
> - **Toutes les cartes** (membres, mascottes, lieux, événements, fanfares, profs, assos) se battent sur le plateau 5v5 de la même manière — plus simple, plus lisible et plus fun.

### Double affichage (Collection vs Combat)
- **Vue Collection** : carte complète (visuel généré par script + stats/pouvoir lisibles + tags d'ambiance).
- **Vue Combat** : miniature ultra-lisible sur le plateau 5v5 (portrait, barre de PV, ATQ, énergie + **petite icône de pouvoir** pour identifier instantanément le rôle/effet de la carte).

---

## 4. Économie & Progression (Anti-burnout & Longue durée)

### Objectifs clés
1. **Collection fun & gratifiante** : viser environ **3 semaines à 1 mois** pour compléter les **1 000 cartes** (en combinant boosters, échanges entre amis et recyclage), pour que les joueurs puissent se faire plaisir rapidement.
2. **Ratio casual vs tryhard maîtrisé** : un gros joueur gagne au maximum **1,5× à 2× plus de cartes** qu'un joueur régulier (2–3 connexions/jour), plus des **cartes exclusives** (`👑`) d'événements/Tour mensuelle.
3. **Échanges sains** : limite quotidienne d'échanges (3/jour) + 1 contre 1 de même rareté pour éviter tout abus ou multi-compte.

### Boosters & Plafonds (calibrés pour ~3–4 semaines)
- **Pack de Bienvenue (onboarding)** : à la création du compte, le joueur reçoit **10 cartes uniques de départ** (ex. 2 boosters d'intro offerts par Babaj) pour pouvoir immédiatement composer son 1er deck de 10 cartes et lancer l'Histoire.
- **Contenu d'un booster** : **5 cartes** (dont au moins 1 `◆` Peu commune ou mieux garantie).
- **Recharge gratuite** : **1 booster toutes les 2h** avec une jauge max de **6 boosters stockés** (= 12h de marge pour la nuit sans rien perdre). Un joueur qui passe 2–3 fois/jour ouvre facilement **8 à 10 boosters/jour** (40–50 cartes/jour).
- **Gains actifs plafonnés (ratio ~1,6×–1,8× max)** :
  - **Quêtes quotidiennes rapides** : +2 à +3 boosters/jour max.
  - **Combats / Histoire / Tour mensuelle** : plafond hebdomadaire d'environ +20 à +25 boosters/semaine + **cartes exclusives (`👑`)**.
  - **Codes secrets (optionnel)** : distribués en répèt', concert ou soirée fanfare.

### Doublons, Échanges & Recyclage (Option C)
- **Zéro montée de niveau infinie** : stats fixes, un doublon ne renforce jamais une carte.
- **Échanges entre amis** :
  - **1 contre 1 de même rareté** (cartes Exclusives `👑` **non échangeables**).
  - **Limite quotidienne** : **3 échanges/jour max** (anti-triche / anti-multi-comptes).
- **Recyclage des doublons (Option C — limité, pas de craft de rares)** :
  - **15 doublons** → **1 booster aléatoire** (surprise), **OU**
  - **10 doublons** → **1 Commune (`●`) manquante** au choix (pour finir les trous de collection sans jamais pouvoir crafter directement les Rares / Ultra Rares).

---

## 5. Modes de jeu

### V1 (Lancement)
1. **Mode Histoire (PvE scénarisé)** :
   - Parcours étudiant à CentraleSupélec en chapitres :
     - *Chapitre 1* : L'Intégration (avec une asso aléatoire/choisie que tu rejoins ou affrontes)
     - *Chapitre 2* : Les Premiers Cours (lore de Centrale, profs, amphis)
     - *Chapitre 3* : La Première Répèt' (rencontre de La Band'à Joe, Babaj, Le Chigre…)
     - *Chapitres suivants* : Campus, fanfares amies, gala…
   - **Dialogues** courts avec de nouveaux intervenants à chaque rencontre/boss (stockés en JSON simple).
   - **Rythme maîtrisé** : limite quotidienne d'avancement (ex. X combats d'Histoire/jour) pour éviter de tout finir le jour 1.
   - **Progression PvE** : système de **Niveau d'Histoire / Fanfaron** (XP) donnant une vraie sensation de montée en puissance (déblocage de chapitres, petits bonus *PvE uniquement* pour ne jamais déséquilibrer le PvP).
   - **Récompenses** : boosters à la 1re victoire + **carte Exclusive (`👑`)** de fin de chapitre.
   - *(Post-V1 : ajouter un intérêt au re-farming des anciens niveaux, ex. défis 3★ ou mode Difficile).*

2. **Tour des Combats (Événement Mensuel)** :
   - **30 étages** le premier mois, avec reset automatique le 1er de chaque mois (cron `tgcloud`).
   - **Twists de règles tous les 5 ou 10 étages** (modificateurs de combat thématiques) + **ennemis boostés** (y compris au-dessus du niveau max) pour une vraie montée en difficulté.
   - **Récompenses** : boosters par palier + **carte Exclusive du mois (`👑`)** + classement de la Tour.

3. **Combats entre amis (PvP)** :
   - **Temps réel** : bouton *"Défier un ami"* (lien d'invitation dans un chat/groupe Telegram) → **Draft alterné 10→5** → combat.
   - **Asynchrone** : affronter l'équipe de défense enregistrée d'un autre joueur à tout moment.
   - **Amical + Classement simple** : mode **Amical** libre sans enjeu + **Classement mensuel** pensé pour rester fair-play même si tout le monde ne joue pas autant (ex. système de points/ligue avec plafond de matchs classés comptabilisés par jour).

### Idées pour plus tard (Post-V1)
- Intérêt au re-farming de l'Histoire (mode Difficile / défis 3★).
- Boss communautaire (toute la fanfare tape un gros boss sur un week-end).
- Tournois bracket automatisés sur un groupe Telegram.
- Succès / titres cosmétiques pour le profil.
