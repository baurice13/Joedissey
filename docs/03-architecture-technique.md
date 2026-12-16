# 03 — Architecture Technique (Zéro compte en plus)

## 1. Philosophie & Contraintes
- **Zéro nouveau compte** : uniquement **Telegram Serverless (`tgcloud`)** + ton compte **GitHub** existant.
- **Anti-cheat strict** : le client (Mini App) n'est qu'un affichage. Toute logique critique (ouverture de boosters, tirage des cartes, échanges, calcul des combats, validation des quêtes) tourne côté serveur sur `tgcloud`.
- **Faible entretien & mises à jour rapides** : déploiement en une commande (`npx tgcloud push`), code 100 % TypeScript.

---

## 2. Stack Technique Recommandée

| Couche | Technologie | Rôle |
| :--- | :--- | :--- |
| **Frontend (Mini App)** | React + TypeScript + Vite (hébergé sur `tgcloud`) | Interface mobile fluide, animations légères, appel backend via `Telegram.WebApp.Serverless.call` |
| **Backend & Bot** | Telegram Serverless (`tgcloud`, isolats V8 JS/TS) | Endpoints API sécurisés, bot Telegram (invitations PvP, notifs boosters), logique anti-cheat |
| **Base de données** | Base SQL intégrée `tgcloud` (`schema.js`) | Utilisateurs, collections, decks, échanges, historique, Tour mensuelle |
| **État temps réel / Cache** | `kv` & `cache` intégrés `tgcloud` | Salles de PvP temps réel (draft + statut) et rate-limiting |
| **Tâches planifiées** | `schedules` dans `tgcloud.jsonc` | Reset mensuel de la Tour des Combats, rotation des quêtes quotidiennes |
| **Images (1 000 cartes)** | `.webp` optimisés (~30–50 Ko/carte ≈ 40 Mo total) | Servis via **GitHub Pages** (repo dédié ou branche `gh-pages`) pour garder le bundle `tgcloud` ultra léger et rapide à déployer |
| **Moteur de combat** | Package TS partagé (`shared/battle-engine/`) | Moteur pur exécuté côté serveur (vérité) et réutilisable côté client pour previews/tests |

> **Pourquoi GitHub Pages pour les 1 000 images ?**
> 1 000 images WebP pèsent ~35–50 Mo. Les héberger sur GitHub Pages (gratuit, CDN Fastly intégré, ton compte GitHub existant) évite d'alourdir chaque `tgcloud push` et permet de mettre à jour une image ou d'ajouter un set sans même redéployer le serveur.

---

## 3. Sécurité & Anti-Cheat

1. **Authentification native** : `Telegram.WebApp.Serverless.call` valide automatiquement la signature cryptographique `initData` de Telegram avant d'exécuter un endpoint. Impossible d'usurper l'ID Telegram d'un autre joueur.
2. **Tirage serveur** : l'ouverture d'un booster vérifie le timestamp de dernière recharge en base SQL, génère les cartes côté serveur, les insère en BDD, puis renvoie le résultat au client.
3. **Combats serveur** : le client envoie uniquement les IDs des 5 cartes + leurs positions. Le serveur vérifie que le joueur possède bien ces cartes, simule le combat et renvoie le `battleLog`.
4. **Transactions atomiques pour les échanges** : les deux joueurs confirment l'offre → le serveur vérifie la possession + même rareté + limite quotidienne (3/jour), puis effectue l'échange en une transaction SQL.

---

## 4. PvP Temps Réel sans serveur WebSocket

Telegram Serverless fonctionne sur des fonctions éphémères (pas de serveur WebSocket persistant). Pour un jeu de draft + autobattler à 15–50 joueurs simultanés, c'est très simple à gérer proprement :
1. **Création de salle** : Joueur A crée une salle PvP → un code/lien `t.me/TonBot/app?startapp=pvp_<roomId>` est généré et partageable dans n'importe quel chat Telegram.
2. **Stockage d'état** : l'état de la salle (joueurs, phase de draft, cartes posées, timer) est stocké dans `kv`/`cache` (accès ultra rapide).
3. **Synchronisation** : pendant le draft (~40 secondes), le front interroge l'endpoint `pvp.getState` toutes les **1 à 1,5 seconde** (polling court avec numéro de version `rev` pour ne rien renvoyer si rien n'a changé).
4. **Fin du draft** : dès que la 10e carte est posée (ou timer expiré avec placement auto), le serveur simule le combat une seule fois, stocke le `battleLog` dans la salle, et les deux clients lancent le replay en même temps !

---

## 5. Schéma de Base de Données (`schema.js` — Aperçu V1)

- `users` : `telegram_id` (PK), `username`, `display_name`, `booster_energy`, `last_booster_at`, `pve_xp`, `pve_level`, `daily_story_runs`, `daily_trades_count`, `daily_ranked_count`, `pvp_season_points`, `last_daily_reset`, `defense_deck_json` (5 cartes + placement Avant/Arrière), `created_at`
- `user_cards` : `telegram_id`, `card_id`, `quantity`, `first_obtained_at` (PK composite)
- `decks` : `id`, `telegram_id`, `name`, `card_ids_json` (10 cartes uniques), `slot_index`
- `trades` : `id`, `from_user_id`, `to_user_id`, `offered_card_id`, `requested_card_id`, `status` (`pending` / `accepted` / `cancelled`), `created_at`
- `pve_progress` : `telegram_id`, `stage_id`, `cleared_at`
- `tower_progress` : `telegram_id`, `season_id` (ex. `2026-12`), `current_floor`, `updated_at`
- `daily_quests` : `telegram_id`, `date`, `quest_type`, `progress`, `claimed`

---

## 6. Structure cible du dépôt Git

```text
Joedissey/
├── docs/                   # Documentation de conception & suivi
├── data/                   # Source de vérité des cartes (CSV + JSON généré)
├── tools/
│   └── card-generator/     # Script Node/Python qui assemble les images WebP
├── assets-raw/             # Photos brutes, logos, fonds de rareté (non déployés)
├── shared/
│   ├── types/              # Types TS partagés (Card, BattleLog, User…)
│   └── battle-engine/      # Moteur autobattler 5v5 déterministe
├── frontend/               # Mini App React + Vite
└── backend/                # Handlers Telegram Serverless (tgcloud)
```
