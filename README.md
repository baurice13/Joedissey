# 🎺 Joedissey — Mini App Telegram (La Band'à Joe)

**Joedissey** est un jeu de cartes à collectionner et d'autobattler (5v5) intégré directement dans Telegram, sur le thème de **La Band'à Joe** (fanfare étudiante de CentraleSupélec) et de tout son écosystème.

- **Zéro image générée par IA** : photos réelles, collages faits main et UI codée avec une vraie identité fanfare (jaune & noir, Babaj, Le Chigre).
- **Zéro serveur externe à maintenir** : 100 % **Telegram Serverless (`tgcloud`)** + **GitHub** (aucun nouveau compte à créer).
- **Objectif lancement public** : 1 000+ cartes à collectionner, combats PvE & PvP (temps réel et asynchrone), échanges entre amis et événements mensuels.

---

## 📚 Index de la documentation

| Document | Contenu |
| :--- | :--- |
| [01-game-design.md](docs/01-game-design.md) | Vision, collection, 5 raretés (style Pokémon), économie (ratio 1,5×–2×), échanges, modes de jeu |
| [02-systeme-combat.md](docs/02-systeme-combat.md) | Autobattler 5v5 Avant/Arrière, stats fixes, rôles/pupitres, moteur déterministe, mode Draft |
| [03-architecture-technique.md](docs/03-architecture-technique.md) | Stack Telegram Serverless (`tgcloud`), BDD SQL, anti-cheat, PvP temps réel, hébergement des images |
| [04-pipeline-cartes-et-da.md](docs/04-pipeline-cartes-et-da.md) | Charte DA (anti-IA), script de génération des 1 000 cartes (CSV + photos → WebP), séparation stats/visuels |
| [05-roadmap-et-suivi.md](docs/05-roadmap-et-suivi.md) | Plan de développement étape par étape, checklists de suivi et jalons |
| [cards-template.csv](data/cards-template.csv) | Modèle de tableur pour saisir les cartes et alimenter le script générateur |

---

## 🚀 Comment démarrer le dev (dans une autre conversation)

1. Pointer l'agent de dev vers ce dossier `Joedissey/` et lui demander de lire `docs/03-architecture-technique.md` et `docs/05-roadmap-et-suivi.md`.
2. Suivre les phases dans l'ordre (en commençant par **Phase 0 : Setup `tgcloud` + 20 cartes placeholder**).
3. Mettre à jour les cases à cocher dans `docs/05-roadmap-et-suivi.md` au fur et à mesure de l'avancement.
