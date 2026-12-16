# 05 — Roadmap & Suivi de Création

Ce document sert de tableau de bord pour piloter le développement (fait dans d'autres conversations). On avance par **jalons jouables** : à la fin de chaque phase, tu as quelque chose qui tourne vraiment dans Telegram.

---

## Phase 0 — Fondations & Pipeline Cartes
*Objectif : avoir la Mini App vide qui s'ouvre dans Telegram et le script qui génère des cartes.*

- [x] Créer le bot via `@BotFather` et lier le projet **Telegram Serverless (`tgcloud`)** (`app8904044586` connecté et déployé)
- [x] Mettre en place la structure du dépôt Git (`frontend/`, `tgcloud/`, `shared/`, `tools/`, workflow GitHub Pages)
- [x] Vérifier l'authentification `Telegram.WebApp.Serverless.call` dans Telegram (`● Telegram OK`, pseudo & ID vérifiés côté serveur)
- [x] Créer le script `tools/card-generator/` (génération `.webp` `thumb/` + `full/` + `shared/data/cards.json` depuis `data/cards.csv`)
- [x] Générer un premier lot de **24 cartes placeholder** (dont les 7 cartes exemples) *(hébergement GitHub Pages prêt via workflow, à activer sur ton dépôt)*

---

## Phase 1 — Collection & Ouverture de Boosters (MVP 1)
*Objectif : les premiers testeurs peuvent ouvrir des boosters et voir leur classeur de cartes.*

- [ ] Définir `schema.js` (`users`, `user_cards`) et déployer la BDD `tgcloud`
- [ ] Implémenter la jauge de boosters à recharge côté serveur (1 toutes les 2h, max 6 stockés, anti-cheat)
- [ ] Mettre en place les **4 lieux étudiants** (Chambre, Bureau, Coloc, Monde) en UI néo-brutaliste jaune/noir + dessins goofy / photos
- [ ] Créer l'écran d'ouverture de booster (5 cartes, animation tactile fun, effet brillant sur les rares)
- [ ] Créer le **Bureau (Classeur)** : grille virtualisée `thumb/`, filtres, progression `X / 1000`, affichage **Option A** (stats + icône sur la carte + appui long pour détail du pouvoir)

---

## Phase 2 — Moteur Autobattler 5v5 & Mode Histoire (MVP 2)
*Objectif : on peut construire un deck de 10 cartes et faire de vrais combats 5v5 contre l'IA.*

- [ ] Concevoir le catalogue de ~18–20 briques de compétences orientées Draft + passifs courts
- [ ] Coder le moteur `shared/battle-engine/` (déterministe, ticks continus *seamless*, 5v5 semi-libre 1–3 devant) + tests unitaires
- [ ] Ajouter le **Deckbuilder (10 cartes uniques)** dans le **Bureau** + équipe de défense asynchrone
- [ ] Créer l'écran **Combat** (replay fluide, barres de PV/énergie, icônes de pouvoir avec appui long, vitesse ×1/×2/Passer)
- [ ] Implémenter le **Mode Histoire** dans **Le Monde** (chapitres Centrale/Band'à Joe, dialogues JSON, limite quotidienne, Niveau PvE)
- [ ] Ajouter les **Quêtes quotidiennes** plafonnées (cron `schedules`)

---

## Phase 3 — Social : PvP (Draft) & Échanges (MVP 3)
*Objectif : jouer et échanger avec ses potes directement dans Telegram.*

- [ ] **PvP Asynchrone** : affronter l'équipe de défense d'un ami
- [ ] **PvP Temps Réel + Draft (10→5)** : invitation via lien Telegram (`startapp=pvp_...`), synchro `kv`/`cache`, draft alterné (1→2→2→2→2→1, timer 10–12s)
- [ ] **Amical + Classement PvP** : mode libre + classement mensuel fair-play (plafond de matchs classés/jour)
- [ ] **Salon de Coloc (Échanges)** : 1 contre 1 de même rareté, limite 3/jour, Exclusives (`👑`) non échangeables
- [ ] **Recyclage (Option C)** : 15 doublons → 1 booster aléatoire OU 10 doublons → 1 Commune (`●`) manquante

---

## Phase 4 — Tour Mensuelle (30 étages) & Lancement 1 000 Cartes (V1 Publique)
*Objectif : contenu complet, équilibrage et ouverture à toute la fanfare.*

- [ ] Implémenter la **Tour des Combats mensuelle** (30 étages, twists tous les 5/10 étages, ennemis boostés au-dessus du niveau max, carte Exclusive du mois, reset cron le 1er du mois)
- [ ] Système de **codes secrets** (optionnel, pour distribuer des boosters/cartes en répèt' ou soirée)
- [ ] Production en masse des **1 000 cartes** via `data/cards.csv` + script générateur (vérification auto du budget de stats `≈ 100 pts`)
- [ ] Session de **bêta-test** avec 10–15 membres de la Band'à Joe (équilibrage stats + ergonomie mobile)
- [ ] **Lancement officiel** sur les groupes Telegram de la fanfare !

---

## ✅ Décisions verrouillées pendant le brainstorming
- **Placement 5v5** : semi-libre (**1 à 3 devant**, le reste derrière), rendu **seamless** (continu).
- **Deck** : **10 cartes uniques** (standard + Alt Art comptent comme la même carte), Draft alterné en PvP Temps Réel.
- **Économie** : **5 cartes/booster**, 1 booster / **2h** (max **6** stockés), ratio casual/tryhard **1,5×–2× max**, **Recyclage Option C**, 3 échanges/jour.
- **Interface** : **4 lieux étudiants** (Chambre, Bureau, Coloc, Monde), UI affiche/fanzine jaune & noir + photos/dessins goofy, affichage cartes **Option A** (stats + icône sur la carte + appui long sur l'icône).
