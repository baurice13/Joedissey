# 05 — Roadmap & Suivi de Création

Ce document sert de tableau de bord pour piloter le développement (fait dans d'autres conversations). On avance par **jalons jouables** : à la fin de chaque phase, tu as quelque chose qui tourne vraiment dans Telegram.

---

## Phase 0 — Fondations & Pipeline Cartes
*Objectif : avoir la Mini App vide qui s'ouvre dans Telegram et le script qui génère des cartes.*

- [x] Créer le bot via `@BotFather` et lier le projet **Telegram Serverless (`tgcloud`)** (`app8904044586` connecté et déployé)
- [x] Mettre en place la structure du dépôt Git (`frontend/`, `tgcloud/`, `shared/`, `tools/`, workflow GitHub Pages)
- [x] Vérifier l'authentification `Telegram.WebApp.Serverless.call` dans Telegram (`● Telegram OK`, pseudo & ID vérifiés côté serveur)
- [x] Créer le script `tools/card-generator/` (génération `.webp` `thumb/` + `full/` + `shared/data/cards.json` depuis `data/cards.csv`)
- [x] Générer un premier lot de **24 cartes placeholder** (dont les 7 cartes exemples) et les héberger sur GitHub Pages (`https://baurice13.github.io/Joedissey/cards/`)

---

## Phase 1 — Collection & Ouverture de Boosters (MVP 1)
*Objectif : les premiers testeurs peuvent ouvrir des boosters et voir leur classeur de cartes.*

- [x] Définir `tgcloud/schema.js` (`users`, `user_cards`) et déployer la BDD `tgcloud` (`tgcloud push` + `tgcloud migrate`)
- [x] Implémenter la jauge de boosters à recharge côté serveur (1 toutes les 2h, max 6 stockés, Pack de Bienvenue 10 cartes, anti-cheat)
- [x] Mettre en place les **4 lieux étudiants** (Chambre, Bureau, Coloc, Monde) en style fanfare/fanzine doux (fond papier texturé, bordures fines, accents jaune fanfare)
- [x] Créer l'écran d'ouverture de booster (5 cartes, animation tactile pour retourner chaque carte, badge NOUVEAU, effet brillant sur les rares)
- [x] Créer le **Bureau (Classeur)** : vignettes `thumb/` hébergées sur GitHub Pages, filtres rareté/possédées/manquantes, compteur doublons `×2`, progression `X / 24`, affichage **Option A** (stats + icône + appui long)

---

## Phase 2 — Moteur Autobattler 5v5 & Mode Histoire (MVP 2)
*Objectif : on peut construire un deck de 10 cartes et faire de vrais combats 5v5 contre l'IA.*

- [x] Concevoir le catalogue de 23 briques de compétences orientées Draft (19 actives + 4 passifs courts)
- [x] Coder le moteur `shared/battle-engine/engine.mjs` (déterministe, ticks continus *seamless*, 5v5 semi-libre 1–3 devant) + tests unitaires (`node --test`)
- [x] Ajouter le **Deckbuilder (10 cartes uniques)** dans le **Bureau** + équipe de défense asynchrone (`saveDeck.js`)
- [x] Créer l'écran **Combat** (`BattleReplayModal.tsx` : replay fluide, barres PV/bouclier/énergie, icônes de pouvoir avec appui long, vitesse ×1/×2/Passer)
- [x] Implémenter le **Mode Histoire** dans **Le Monde** (3 chapitres / 9 stages Centrale & Band'à Joe, dialogues JSON, limite quotidienne 6/jour, Niveau PvE, carte Exclusive `👑 BAJ-007`)
- [x] Ajouter les **Quêtes quotidiennes** plafonnées (+3 boosters/jour max + cron `daily-reset` dans `tgcloud.jsonc`)

---

## Phase 3 — Social : PvP (Draft) & Échanges (MVP 3)
*Objectif : jouer et échanger avec ses potes directement dans Telegram.*

- [x] **PvP Asynchrone** : affronter l'équipe de défense d'un ami (`pvpAsync.js` + `PvpPanel.tsx`)
- [x] **PvP Temps Réel + Draft (10→5)** : invitation via lien Telegram (`startapp=pvp_...`), synchro `kv` (`pvpRoom.js`), draft alterné (1→2→2→2→2→1, timer 12s + auto-pick)
- [x] **Amical + Classement PvP** : mode Amical libre + classement mensuel fair-play (plafond 5 matchs classés/jour)
- [x] **Salon de Coloc (Échanges)** : 1 contre 1 de même rareté, limite 3/jour, Exclusives (`👑`) non échangeables (`trades.js` + `ColocPanel.tsx`)
- [x] **Recyclage (Option C)** : 15 doublons → 1 booster aléatoire OU 10 doublons → 1 Commune (`●`) manquante (`recycleDuplicates.js`)

---

## Phase 4 — Tour Mensuelle (30 étages) & Lancement 1 000 Cartes (V1 Publique)
*Objectif : contenu complet, équilibrage et ouverture à toute la fanfare.*

- [x] Implémenter la **Tour des Combats mensuelle** (`tower.js`, `tower-data.js`, `TowerPanel.tsx` : 30 étages, twists tous les 5 étages, ennemis boostés jusqu'à ×1.55, carte Exclusive `👑 BAJ-024 Gala de Centrale`, classement mensuel, reset cron `monthly-reset` le 1er du mois)
- [ ] *(Reporté volontairement)* Système de **codes secrets** (optionnel, pour plus tard)
- [ ] Production en masse des **1 000 cartes** via `data/cards.csv` + script générateur (vérification auto du budget de stats `≈ 100 pts`)
- [ ] Session de **bêta-test** avec 10–15 membres de la Band'à Joe (équilibrage stats + ergonomie mobile)
- [ ] **Lancement officiel** sur les groupes Telegram de la fanfare !

---

## ✅ Décisions verrouillées pendant le brainstorming
- **Placement 5v5** : semi-libre (**1 à 3 devant**, le reste derrière), rendu **seamless** (continu).
- **Deck** : **10 cartes uniques** (standard + Alt Art comptent comme la même carte), Draft alterné en PvP Temps Réel.
- **Économie** : **5 cartes/booster**, 1 booster / **2h** (max **6** stockés), ratio casual/tryhard **1,5×–2× max**, **Recyclage Option C**, 3 échanges/jour.
- **Interface** : **4 lieux étudiants** (Chambre, Bureau, Coloc, Monde), UI affiche/fanzine jaune & noir + photos/dessins goofy, affichage cartes **Option A** (stats + icône sur la carte + appui long sur l'icône).
