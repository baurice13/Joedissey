# 06 — Guide de Reprise pour Agents & Points de Vigilance

> **À lire en priorité** au début de toute nouvelle conversation sur **Joedissey**, avec [05-roadmap-et-suivi.md](05-roadmap-et-suivi.md).

---

## 1. État actuel & Infra en production

- **Bot & Mini App Telegram** : `@joedissey_bot`
- **App Telegram Serverless (`tgcloud`)** : `app8904044586` — URL statique `https://app8904044586.tgcloud.ai/`
- **Dépôt GitHub** : `https://github.com/baurice13/Joedissey` (branche `main`)
- **CDN Images Cartes (GitHub Pages)** : `https://baurice13.github.io/Joedissey/cards/` (`thumb/`, `full/`, `token/`), configuré dans `frontend/.env.production` (`VITE_CARDS_BASE_URL`) et publié automatiquement via `.github/workflows/publish-cards.yml`.
- **Compte Admin / Dev (boosters infinis en test)** : Telegram ID `6462122351` (`@SirAladakk`), géré dans `tgcloud/lib/boosters.js` (`DEV_INFINITE_BOOSTER_IDS`). **Penser à demander à l'utilisateur s'il veut le désactiver avant le lancement public.**

---

## 2. Façon de travailler avec l'utilisateur

- **Langue & niveau technique** : toujours répondre en français, de façon concise et pédagogique. L'utilisateur a peu de connaissances techniques : expliquer clairement toute étape manuelle éventuelle.
- **Déploiement & Git automatiques** : après chaque modification prête à tester, l'agent doit exécuter lui-même :
  1. `npm.cmd --prefix frontend run build` (vérifier 0 erreur TS/Vite)
  2. `npx.cmd tgcloud push` (et `npx.cmd tgcloud migrate --yes` si `tgcloud/schema.js` a changé)
  3. `git add .` → `git commit -m "..."` → `git push`
- **Règle d'or DA** : **ZÉRO image générée par IA**. Tous les visuels sont soit dessinés par l'utilisateur sur iPad (Adobe Fresco → déposés dans `assets-raw/`), soit des photos réelles / montages Canva, soit de l'UI codée.

---

## 3. Points de vigilance techniques (erreurs déjà rencontrées & réglées)

### A. Windows & PowerShell
1. **`npm` et `npx` bloqués par `PSSecurityException`** : toujours utiliser **`npm.cmd`** et **`npx.cmd`** dans PowerShell.
2. **Sandbox & réseau / `.git/`** : `npx.cmd tgcloud push`, `npx.cmd tgcloud migrate --yes`, `git add/commit/push` nécessitent `BypassSandbox: true` (réseau et verrou `.git/index.lock` bloqués dans le sandbox). Les builds (`npm.cmd --prefix frontend run build`) et scripts locaux (`node ...`) tournent très bien dans le sandbox.
3. **Verrou de fichier Windows sur `edit_file`** : ne jamais lancer plusieurs `edit_file` en parallèle sur le **même fichier** (erreur `user-mapped section open`). Regrouper les modifications d'un même fichier dans un seul appel `edit_file` avec `Edits: [...]`.

### B. Telegram Serverless (`tgcloud`)
1. **Zéro dépendance runtime dans `tgcloud/`** : tout le code sous `tgcloud/` (`schema.js`, `endpoints/`, `handlers/`, `tasks/`, `lib/`) doit être du pur ES Module JavaScript sans `node_modules`.
2. **Synchronisation `shared/` → `tgcloud/lib/`** : si tu modifies `shared/battle-engine/engine.mjs` ou `shared/data/cards.json`, pense à garder `tgcloud/lib/battle-engine.js` et `tgcloud/lib/cards-data.js` synchronisés (et relancer `node --test shared/battle-engine/engine.test.mjs`).
3. **Syntaxe `schedules` dans `tgcloud.jsonc`** : `schedules` doit être un **objet nommé** (`{ "daily-reset": { "cron": "...", "task": "..." } }`), jamais un tableau `[]`.
4. **GitHub Actions Pages** : garder `actions/upload-pages-artifact@v4` dans `.github/workflows/publish-cards.yml` (`v3` échoue).

### C. Frontend, CSS & Telegram WebView mobile
1. **Piège `position: fixed` + modales sous la barre de navigation** :
   - `.scene-fullscreen` est en `position: fixed`, ce qui crée un **stacking context** isolé dans Chromium/WebKit même sans `z-index`.
   - **Règle stricte** : ne JAMAIS rendre une `.modal-backdrop` (`z-index: 60`) *à l'intérieur* d'un `<div className="scene-fullscreen">`, sinon elle passe sous `.bottom-nav` (`z-index: 30`). Utiliser un fragment React `<> <div className="scene-fullscreen">...</div> {showModal && <div className="modal-backdrop">...</div>} </>` (comme dans `TowerPanel.tsx`).
2. **Cadre de modale dessiné à la main (`.modal-box`)** :
   - Utilise `modal-frame-contour.webp` en `border-image` (`56 / 28px / 0px stretch`) avec `border-width: 6px 5px`, `background: #fffdf7; background-clip: padding-box; border-radius: 28px;`.
   - Ne pas remettre `modal-frame-fond.webp` en background image ni de `border-image-outset` positif, sinon un filet sombre apparaît entre le trait noir et le papier ou le scroll repasse sur la bordure du haut.
3. **Pions pentagones en combat (`.battle-pentagon-shell`)** :
   - `.battle-pentagon-inner` est calé sur la ligne médiane mesurée des dessins : `inset: 0; clip-path: polygon(50% 2.5%, 97.5% 37.5%, 80.5% 94%, 19% 94%, 2.5% 37%);`.
   - `.battle-pentagon-frame` est à `z-index: 3`.
   - `.battle-skill-icon` et `.battle-shield-tag` doivent impérativement rester à **`z-index: 5`** pour passer *au-dessus* du trait du pentagone.
4. **Menu contextuel natif mobile sur appui long** :
   - Sur téléphone, un appui long sur une `<img>` déclenche le menu natif (« Ouvrir le lien de l'image »). C'est bloqué globalement via `img { pointer-events: none; -webkit-touch-callout: none; user-select: none; }` + `window.addEventListener('contextmenu', e => e.preventDefault())` dans `main.tsx`. Ne pas réactiver `pointer-events` sur les `<img>` de cartes.
5. **Bandeau d'erreur global** :
   - Utiliser `.error-toast` (`position: fixed; top: 12px; z-index: 120`) dans `App.tsx` (fermable via `✕`), jamais un bloc inline qui se fait recouvrir par les scènes plein écran (`Chambre`, `3DKR`, `Monde`, `Tour`).
6. **Pipeline d'assets UI dessinés (`tools/ui-assets/build-scenes.mjs`)** :
   - Chaque fois que l'utilisateur ajoute/modifie un PNG dans `assets-raw/`, relancer `node tools/ui-assets/build-scenes.mjs` pour régénérer `frontend/public/ui/*.webp` et `frontend/src/data/scene-layouts.json`.
   - Attention à `sharp` : ne pas chaîner `.resize()` et `.extract()` sur la même instance (`extract_area: bad extract area`), passer par un buffer brut intermédiaire.
   - Les 5 frames de déchirure du booster (`booster-haut-1..5.webp`) sont recalibrées automatiquement sur la couture bas-droit de `haut1` sur un canvas `500×860`.

---

## 4. Décisions produit & gameplay déjà actées

- **4 lieux** : `Bureau` (Classeur + Deck 10 cartes + Recyclage par carte en jetons + Boutique jetons), `Chambre` (plein écran avec 4 objets lumineux : Porte, Tableau quêtes, Bureau, Carton boosters), `Le 3DKR` (coloc plein écran avec 5 calques en profondeur + Easter Egg cannettes + Social/PvP/Échanges), `Monde` (hub sans scroll avec 3 icônes : Histoire, Tour, Événements).
- **Formation 5v5** : verrouillée sur **`2 Avant / 3 Arrière`** ou **`3 Avant / 2 Arrière`** (pas de 1 Avant).
- **Combat** : pas de bouton « Passer » (vitesse `×1` / `×2`), bannières Victoire & Défaite animées en 3 calques avec texte lumineux.
- **PvP Temps Réel** : invitation uniquement par lien/message Telegram (`startapp=pvp_CODE`), sans champ manuel de code de salle.
- **PvP Asynchrone** : le joueur choisit ses 5 cartes (comme en Histoire/Tour) avant de lancer, avec le bot permanent `Babaj` pour tester seul.
- **Recyclage** : se fait carte par carte depuis le Classeur du Bureau (pour éviter de recycler par erreur une rare échangeable), converti en jetons (`1 / 3 / 8 / 20 / 40` selon la rareté — ratios à ajuster plus tard).
- **Boosters** : deux piles séparées dans le Carton (Jauge `6/6` toutes les 2h vs Boosters Quêtes/Bonus `bonus_boosters`).
- **Codes secrets** : reportés volontairement à plus tard.
- **Stratégie pour la suite** : garder les **24 cartes placeholder** le temps de finir le **polish combat/sélection**, le **tuto d'arrivée**, et l'**Histoire avec cinématiques**, puis faire la **refonte & production des vraies cartes + équilibrage** en dernier.
