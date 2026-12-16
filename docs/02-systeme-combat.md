# 02 — Système de Combat (Autobattler 5v5)

## 1. Principes directeurs
- **Rapide, fluide & lisible** sur écran de téléphone (Telegram Mini App) : un combat dure **20 à 40 secondes** (avec bouton vitesse ×1 / ×2 / Passer).
- **Rendu "seamless" (continu)** : le combat se joue de manière fluide et vivante (pas de barre austère "Tour 1 / Tour 2" affichée à l'écran). En coulisses, la simulation reste 100 % déterministe basée sur des ticks et la `VIT` de chaque carte.
- **Stratégie > Chance** : stats fixes, zéro montée de niveau, pas de RNG abusif. Le placement, le choix des cartes et les interactions de compétences font la différence.
- **Méta ouverte** : pas de bonus forcés par promo/fanfare qui enferment les joueurs dans un seul deck.

---

## 2. Le Plateau : Format 5v5 Semi-Libre (Option B)

Chaque équipe aligne **5 cartes** sur deux lignes :
- **Ligne Avant (Frontline)** : **1 à 3 cartes** (au choix du joueur).
- **Ligne Arrière (Backline)** : le reste des cartes (2 à 4 cartes).
- **Ciblage standard** : une carte attaque la cible adverse de la ligne Avant la plus en face d'elle. La ligne Arrière est protégée tant qu'il reste au moins 1 carte vivante devant (sauf compétences spéciales *Ciblage arrière / Zone*).

```
   [ ARRIÈRE ADVERSE ]   [ A1 ]  [ A2 ]  [ A3 ]
   [ AVANT ADVERSE   ]       [ F1 ]  [ F2 ]
   ---------------------------------------------
   [ VOTRE AVANT     ]       [ F1 ]  [ F2 ]
   [ VOTRE ARRIÈRE   ]   [ A1 ]  [ A2 ]  [ A3 ]
```

---

## 3. Stats, Familles & Unicité

### Stats de base (dans `cards.json`)
- **PV** (Points de Vie)
- **ATQ** (Attaque)
- **VIT** (Vitesse / cadence d'action dans la simulation continue)
- **ÉNERGIE** (se charge à chaque attaque / coup reçu ; une fois pleine, la **Compétence Spéciale** se déclenche automatiquement — prévisible, zéro RNG).

### Familles d'instruments = Profils naturels (pas de synergie forcée)
Plutôt que d'imposer des bonus de synergie de faction qui figent la méta, les familles guident les **tendances de stats (PV / ATQ / VIT) et de compétences**, tout en autorisant des exceptions originales :
- **Percus (PerQ)** : tendance tank / PV élevés / défense & boucliers.
- **Gros Cuivres (Souba, Trombone, Baryton)** : tendance bruiser / gros impact / dégâts de zone.
- **Cuivres Aigus (Trompette, Cor)** : tendance rapide / burst / haute VIT.
- **Bois (Sax, Clarinette, Flûte)** : tendance soutien / contrôle / soin & buffs.
- **Mascottes / Lieux / Événements / Assos** : profils variés / effets uniques ou polyvalents.

### Règle d'unicité
- **1 seul exemplaire** d'une même carte autorisé par deck.
- Une carte standard et son **Illustration Alternative** comptent comme la même carte (impossible d'en mettre deux dans le même deck).

---

## 4. Un seul Deck de 10 cartes pour tous les modes

Chaque joueur construit des decks de **10 cartes** (toutes uniques) :
- **PvP Temps Réel (Draft alterné par défaut — Option B)** :
  - Chaque joueur choisit dans son deck de **10 cartes** et pose à tour de rôle ses **5 titulaires** sur le plateau Avant/Arrière (`1 → 2 → 2 → 2 → 2 → 1`, timer ~10–12s par choix).
  - Permet de lire et contrer le placement adverse en moins de 45 secondes !
- **PvE (Histoire / Tour mensuelle) & PvP Asynchrone** :
  - L'équipe adverse est déjà visible ; le joueur sélectionne et place directement ses **5 titulaires** depuis son deck de **10 cartes** (ultra rapide, ~10 secondes, pas de friction).

---

## 5. Moteur Déterministe Anti-Cheat

1. Le serveur (`tgcloud`) reçoit les 5 cartes + leurs positions Avant/Arrière pour chaque camp.
2. Le module partagé `shared/battle-engine/` simule le combat en mode **ticks continus** (pilotés par `VIT`) de manière 100 % déterministe.
3. Le serveur valide les récompenses en BDD et renvoie le `battleLog` (chronologie d'actions avec timestamps) au front.
4. La Mini App joue le combat de façon **seamless** (attaques fluides, projectiles, popups de dégâts, petites icônes de pouvoir qui s'allument quand la compétence part).

> **Note sur l'"IA" PvE** : il ne s'agit d'aucune IA payante/LLM. En Mode Histoire et Tour Mensuelle, les équipes adverses (5 cartes + placement) sont simplement pré-configurées dans un fichier JSON, puis simulées par le même moteur autobattler (0 €, instantané).

---

## 6. Architecture des Compétences (Pensée pour le Draft)

Pour rester lisible sur mobile en 5v5 (10 cartes à l'écran en 30s) tout en donnant une vraie profondeur au **Draft**, chaque carte possède :
- **1 Compétence Active** (déclenchée automatiquement à énergie pleine, représentée par une petite icône sur la carte en combat). *Quelques rares cartes "pures stats" n'ont pas d'active mais compensent par des stats brutes supérieures, idéales avec des soutiens à buffs `%`.*
- **0 ou 1 Passif ultra-court** (optionnel, 1 ligne max — ex. *"Début de combat : bouclier"*, *"Attaque la ligne arrière"*, *"Renvoie 15 % des dégâts"*).
- **Équité des raretés** : la rareté n'offre pas de skills "gamebreaker" ; au plus quelques effets originaux mais respectant le même budget de puissance.

### Catalogue de briques orienté Counter-Pick (Draft)
Avec ~18–20 briques paramétrables, on couvre 1 000 cartes tout en créant un vrai jeu de contre-placement en Draft :

| Famille | Icône | Briques d'effets (exemples) | Contre quoi en Draft ? |
| :--- | :---: | :--- | :--- |
| **Dégâts / Burst** | 🗡️ | Frappe lourde, Double coup, Dégâts `% PV max` | Gros Tanks à hauts PV |
| **Anti-Défense** | 🔨 | Brise-Bouclier (dégâts ×2 sur bouclier), Ignore armure | Compos Bouclier / Percus |
| **Assassin / Arrière** | 🎯 | Cible directement la ligne Arrière, Cible le plus faible en PV | Compos fragiles protégées par 1 tank |
| **Zone (AoE)** | 💥 | Touche toute la ligne Avant, Touche toute la ligne Arrière, Onde globale | Équipes qui empilent 3+ cartes sur une ligne |
| **Défense / Tank** | 🛡️ | Bouclier perso, Bouclier ligne Avant, **Provocation** (force le ciblage), Renvoi de dégâts | Assassins / Burst rapide |
| **Soin / Soutien** | 💚 | Soin allié le plus blessé, Soin d'équipe, Buff `+% ATQ` / `+% PV` / `+% VIT` | Combats longs + synergie avec cartes "pures stats" |
| **Contrôle / Disrupt** | ⚡ | Étourdissement bref, **Anti-Soin**, Vol/retrait d'énergie, Purge des buffs | Compos Soin, Compos Buffs, ultimes rapides |
| **Tempo / Fanfare** | 🎺 | Cri de guerre (effet à l'entrée), Dernier souffle (effet au KO), Don d'énergie | Synergies de rythme & surprises |

---

## 7. Formule de Budget de Puissance (Équilibrage des 1 000 cartes)

Pour équilibrer 1 000 cartes sans erreur humaine, le script de build vérifie automatiquement un **score de budget cible** (ex. `100 ± 5 pts`) pour chaque carte dans le CSV :

$$\text{Score} = \frac{\text{PV}}{4} + (\text{ATQ} \times 1.2) + (\text{VIT} \times 1.5) + \text{Coût\_Active} + \text{Coût\_Passif} \approx 100$$

- **Carte "pure stats"** : `Coût_Active = 0`, `Coût_Passif = 0` → tout le budget passe en PV/ATQ/VIT (très rentable sous buff `+%`).
- **Carte standard** : `Coût_Active ≈ 15–25 pts` selon la puissance/énergie de l'effet.
- **Carte avec active + passif** : `Coût_Active + Coût_Passif ≈ 25–35 pts` → stats de base légèrement plus modestes pour compenser.
- Ce score sert de **garde-fou automatique** dans le tableur ; on ajustera les coefficients exacts après les premiers playtests.
