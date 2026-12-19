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

## Phase 4 — Tour Mensuelle (30 étages) & DA Dessinée à la Main (Concept 1)
*Objectif : boucle PvE mensuelle complète + identité visuelle 100 % dessinée à la main.*

- [x] Implémenter la **Tour des Combats mensuelle** (`tower.js`, `tower-data.js`, `TowerPanel.tsx` : 30 étages, twists tous les 5 étages, ennemis boostés jusqu'à ×1.55, carte Exclusive `👑 BAJ-024 Gala de Centrale`, classement mensuel, reset cron `monthly-reset` le 1er du mois)
- [x] Intégrer la **DA dessinée à la main (`docs/concept1.pdf`)** via `tools/ui-assets/build-scenes.mjs` :
  - Scènes plein écran **Ta Chambre** (4 objets lumineux), **Le 3DKR** (5 calques en profondeur + Easter Egg cannettes), **Le Monde** (3 icônes sans scroll), **La Tour** (`bg-tour`), **Arène de combat** (`bg-combat-tapis-degeux`)
  - Ouverture de booster style Pokémon TCG avec les 5 frames déchirées + lueur dorée sur la couture + choix Jauge 6/6 vs Boosters Quêtes
  - Barre de navigation, boutons, croix de fermeture, cadre de modale (`modal-frame-contour`), bannières Victoire/Défaite animées (3 calques + glow) et pions **pentagones** (13 styles disponibles)
- [ ] *(Reporté volontairement)* Système de **codes secrets** (optionnel, pour plus tard)

---

## Phase 5 — Polish, Tuto, Histoire & Production des Vraies Cartes (Prochaines conversations)
*Stratégie décidée : on garde les 24 cartes placeholder le temps de peaufiner toute l'expérience de jeu, et on fait la refonte/production des cartes + l'équilibrage en dernier.*

### Chantier A — Polish Combat & Sélection de cartes ✅
- [x] Peaufiner le *game feel* du combat 5v5 (animations élan/impact/soin, popups empilables, badges de statuts actifs, PV/bouclier en clair, pause, compteur de survivants, mini-ligne de stats sur l'écran de fin, pentagones par rareté + rouge réservé aux méchants de l'Histoire)
- [x] Peaufiner l'ergonomie de sélection des cartes (mini-plateau visuel 5v5 unifié Histoire/Tour/PvP Asynchrone avec échange en 2 taps et mémorisation de la dernière équipe, Deckbuilder avec badges Défense `AV`/`AR`, réorganisation en 2 taps, filtres et tri)

### Chantier B — Tutoriel d'arrivée (Nouveau joueur) ✅
- [x] Scénariser et coder l'accueil d'un nouveau joueur à sa toute première ouverture (duo Babaj & Le Chigre, mini-présentation modulaire des 4 lieux, Pack de Bienvenue guidé avec pré-remplissage auto du 1er deck 10 cartes + défense 5 cartes, bouton `?` pour revoir le tuto)

### Chantier C — Mode Histoire & Cinématiques (Discussions)
- [x] Scénariser et écrire les **vrais dialogues définitifs** des 3 premiers chapitres (30 stages : Ch.1 L'Intégration + Disclaimer + mini-quiz Choixpeau PCS, Ch.2 Les Premiers Jours jusqu'à Soubi, Ch.3 La Première Répèt' + mini-quiz unique Instrument avec carte offerte + Boss Faux Chigre #4)
- [x] Créer le système de cinématiques / dialogues illustrés (`StoryCinematicModal.tsx` : face-à-face gauche/droite avec miroir, 28 portraits dessinés recadrés, machine à écrire, intro avant combat + outro après 1re victoire + bouton Revoir), les mini-quiz PCS & Instrument (`PcsQuizModal.tsx`, `InstrumentQuizModal.tsx`), le verrouillage séquentiel front+back, et les cartes scrollables (Grande Carte chapitres + cartes de chapitres 10 stages)
- [ ] Déposer les cartes illustrées de fond (`bg-histoire-ch1..3.png`, `bg-histoire.png`) dans `assets-raw/` puis relancer `node tools/ui-assets/build-scenes.mjs` (auto-détection déjà prête)

### Chantier D — Refonte & Production des Vraies Cartes + Équilibrage Final
- [ ] Reprendre et faire évoluer l'ADN de l'ancien set (`BAJ-2026-01`, `630×880`, voir `resumé-cartes.md`) :
  - Plusieurs cartes par personnage (différentes fanfares, photos rigolotes)
  - Intégrer de nouvelles fanfares, des associations de CentraleSupélec et des concepts
  - Revoir les niveaux de rareté et le design des cartes + recadrage propre des pions `token/`
- [ ] Mettre à jour `tools/card-generator/index.mjs` + remplir `data/cards.csv` et `assets-raw/photos/`
- [ ] Ajuster l'équilibrage des stats, des compétences et du ratio de jetons de recyclage

### Chantier E — Sécurité, Anti-Cheat, Monitoring & Admin (Pré-Lancement)
- [ ] **Audit anti-cheat complet** des endpoints `tgcloud/` : validation stricte des payloads, protection contre les doubles requêtes / *race conditions* (ouverture de booster, recyclage, échanges, récompenses de quêtes et paliers de Tour), vérification de toutes les limites quotidiennes côté serveur
- [ ] **Monitoring & stats joueurs (panel Admin)** : vue réservée à l'admin (`6462122351`) ou commande bot dédiée pour suivre le nombre de joueurs inscrits, actifs par jour/semaine, boosters ouverts, combats joués, échanges, avancement Histoire & Tour
- [ ] **Quotas, sauvegardes & fiabilité** : vérifier les limites `tgcloud` (taille BDD, appels, crons `daily-reset` / `monthly-reset`), prévoir une méthode simple d'export/backup des données et de suivi des erreurs
- [ ] Session de **bêta-test** avec 10–15 membres de la Band'à Joe (PvP temps réel, échanges, Tour)
- [ ] Désactiver (ou confirmer) le mode boosters infinis admin (`6462122351`) et **lancement officiel** sur les groupes Telegram de la fanfare !

---

## ✅ Décisions verrouillées
- **Placement 5v5** : verrouillé sur **`2 Avant · 3 Arrière`** ou **`3 Avant · 2 Arrière`**, rendu **seamless** (continu), pions pentagones dessinés à la main, pas de bouton « Passer ».
- **Deck** : **10 cartes uniques** (standard + Alt Art comptent comme la même carte), Draft alterné en PvP Temps Réel (invitation par message Telegram uniquement).
- **Économie** : **5 cartes/booster**, 1 booster / **2h** (max **6** stockés) + pile séparée **Boosters Quêtes/Bonus**, recyclage carte par carte depuis le Bureau en jetons (ratios `1/3/8/20/40` à ajuster plus tard), 3 échanges/jour.
- **Interface** : **4 lieux étudiants** (`Bureau`, `Chambre`, `Le 3DKR`, `Monde`) 100 % dessinés à la main sur iPad (zéro IA), affichage cartes **Option A** (stats + icône sur la carte + appui long sur l'icône, menu contextuel natif mobile désactivé).
