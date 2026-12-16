import React, { useEffect, useMemo, useState } from 'react';
import catalogRaw from '../../shared/data/cards.json';
import type {
  CardData,
  CardRarity,
  CardsCatalog,
  SkillDefinition,
  TelegramMeResponse,
} from '../../shared/types';
import {
  callServerless,
  getCardImageUrl,
  getTelegramWebApp,
  isInsideTelegram,
} from './api/serverless';
import { CardTile } from './components/CardTile';

type LocationTab = 'chambre' | 'bureau' | 'coloc' | 'monde';

const catalog = catalogRaw as unknown as CardsCatalog;

const RARITY_FILTERS: Array<{ key: 'all' | CardRarity; label: string }> = [
  { key: 'all', label: 'Toutes' },
  { key: 'common', label: '●' },
  { key: 'uncommon', label: '◆' },
  { key: 'rare', label: '★' },
  { key: 'ultra_rare', label: '★★' },
  { key: 'secret', label: '👑' },
];

export const App: React.FC = () => {
  const [tab, setTab] = useState<LocationTab>('chambre');
  const [rarityFilter, setRarityFilter] = useState<'all' | CardRarity>('all');
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [heldSkill, setHeldSkill] = useState<{
    card: CardData;
    active: SkillDefinition | null;
    passive: SkillDefinition | null;
  } | null>(null);

  const [authStatus, setAuthStatus] = useState<'loading' | 'telegram' | 'local' | 'error'>('loading');
  const [me, setMe] = useState<TelegramMeResponse | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchMe = async () => {
    setAuthStatus('loading');
    setAuthError(null);

    if (!isInsideTelegram()) {
      setMe({
        telegramId: 0,
        firstName: 'Fanfaron',
        lastName: 'Local',
        username: 'dev_preview',
        displayName: 'Fanfaron (Aperçu local)',
        startParam: null,
        serverTime: new Date().toISOString(),
      });
      setAuthStatus('local');
      return;
    }

    try {
      const res = await callServerless<TelegramMeResponse>('getMe');
      setMe(res);
      setAuthStatus('telegram');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : String(err));
      setAuthStatus('error');
    }
  };

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (tg) {
      tg.ready();
      tg.expand();
    }
    void fetchMe();
  }, []);

  const filteredCards = useMemo(() => {
    if (rarityFilter === 'all') return catalog.cards;
    return catalog.cards.filter((c) => c.rarity === rarityFilter);
  }, [rarityFilter]);

  const getSkill = (id: string | null): SkillDefinition | null =>
    id ? (catalog.skills[id] ?? null) : null;

  return (
    <div className="app-shell">
      <header className="top-banner">
        <div>
          <h1 className="brand-title">🎺 Joedissey</h1>
          <div className="brand-sub">La Band'à Joe · Phase 0</div>
        </div>
        <span
          className={`pill ${
            authStatus === 'telegram' ? 'ok' : authStatus === 'error' ? 'err' : 'local'
          }`}
        >
          {authStatus === 'telegram' && '● Telegram OK'}
          {authStatus === 'local' && '◆ Dev Local'}
          {authStatus === 'loading' && '… Connexion'}
          {authStatus === 'error' && '✕ Erreur Auth'}
        </span>
      </header>

      <main className="main-content">
        {tab === 'chambre' && (
          <>
            <section className="neo-card yellow">
              <h2>🛏️ La Chambre étudiante</h2>
              <p>
                {me
                  ? `Salut ${me.displayName}${me.username ? ` (@${me.username})` : ''} !`
                  : 'Connexion à Telegram Serverless en cours...'}
              </p>
              {authStatus === 'telegram' && me && (
                <p>
                  <strong>Auth vérifiée côté serveur</strong> (ID Telegram : <code>{me.telegramId}</code>)
                </p>
              )}
              {authStatus === 'local' && (
                <p>
                  Tu consultes la Mini App dans un navigateur classique. Une fois poussée sur{' '}
                  <code>tgcloud</code>, elle affichera ton vrai pseudo Telegram vérifié par le serveur.
                </p>
              )}
              {authStatus === 'error' && (
                <p>
                  <strong>Erreur :</strong> {authError}
                </p>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                <button type="button" className="neo-btn dark" onClick={() => setTab('bureau')}>
                  📚 Voir les {catalog.totalCards} cartes
                </button>
                <button type="button" className="neo-btn" onClick={() => void fetchMe()}>
                  ↻ Retester getMe
                </button>
              </div>
            </section>

            <section className="neo-card">
              <h2>📦 Boosters (Phase 1)</h2>
              <p>
                La jauge de <strong>6 boosters max</strong> (1 toutes les 2h, 5 cartes par booster) arrive
                juste après cette Phase 0 !
              </p>
            </section>
          </>
        )}

        {tab === 'bureau' && (
          <>
            <section className="neo-card">
              <h2>📚 Le Bureau — Classeur ({filteredCards.length} / {catalog.totalCards})</h2>
              <p style={{ marginBottom: 10 }}>
                <strong>Astuce Option A :</strong> maintiens ton doigt sur l'icône de pouvoir en haut à
                droite d'une carte pour lire sa compétence sans ouvrir le menu mobile.
              </p>
              <div className="filter-row">
                {RARITY_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`filter-chip ${rarityFilter === f.key ? 'active' : ''}`}
                    onClick={() => setRarityFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="cards-grid">
              {filteredCards.map((card) => (
                <CardTile
                  key={card.id}
                  card={card}
                  activeSkill={getSkill(card.activeSkillId)}
                  passiveSkill={getSkill(card.passiveSkillId)}
                  onSelect={setSelectedCard}
                  onSkillHoldStart={(c, active, passive) => setHeldSkill({ card: c, active, passive })}
                  onSkillHoldEnd={() => setHeldSkill(null)}
                />
              ))}
            </section>
          </>
        )}

        {tab === 'coloc' && (
          <section className="neo-card">
            <h2>🛋️ Le Salon de Coloc</h2>
            <p>
              Bientôt ici (Phase 3) : <strong>échanges 1 contre 1</strong> entre amis (3/jour max, même
              rareté), <strong>classement</strong> et <strong>codes secrets</strong> de répèt' !
            </p>
          </section>
        )}

        {tab === 'monde' && (
          <section className="neo-card">
            <h2>🗺️ Le Monde — Campus & Combats</h2>
            <p>
              Bientôt ici (Phases 2 à 4) : <strong>Mode Histoire</strong> à CentraleSupélec,{' '}
              <strong>Tour Mensuelle (30 étages)</strong> et <strong>PvP 5v5 Draft</strong> contre tes potes.
            </p>
          </section>
        )}
      </main>

      {/* Info-bulle d'appui long Option A */}
      {heldSkill && (
        <div className="skill-tooltip" role="tooltip">
          <div className="skill-tooltip-title">
            {heldSkill.card.name} —{' '}
            {heldSkill.active
              ? `${heldSkill.active.icon} ${heldSkill.active.name} (Énergie ${heldSkill.card.energyCost})`
              : '💪 Carte Pures Stats'}
          </div>
          <div className="skill-tooltip-desc">
            {heldSkill.active
              ? heldSkill.active.shortDesc
              : 'Pas de compétence active : tout le budget passe en stats brutes (PV/ATQ/VIT).'}
            {heldSkill.passive && (
              <div style={{ marginTop: 6, color: '#FFD600' }}>
                <strong>Passif ({heldSkill.passive.name}) :</strong> {heldSkill.passive.shortDesc}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modale Full Art / Détail */}
      {selectedCard && (
        <div className="modal-backdrop" onClick={() => setSelectedCard(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-preview">
              <img src={getCardImageUrl(selectedCard.fullPath)} alt={selectedCard.name} />
              <div className="stats-overlay">
                <span className="stat-badge hp">PV {selectedCard.hp}</span>
                <span className="stat-badge atk">ATQ {selectedCard.atk}</span>
                <span className="stat-badge spd">VIT {selectedCard.spd}</span>
              </div>
            </div>
            <div>
              <strong>{selectedCard.name}</strong> · <code>{selectedCard.id}</code> (Score{' '}
              {selectedCard.powerScore})
              {getSkill(selectedCard.activeSkillId) && (
                <p style={{ margin: '6px 0 0', fontSize: '0.85rem' }}>
                  {getSkill(selectedCard.activeSkillId)?.icon}{' '}
                  <strong>{getSkill(selectedCard.activeSkillId)?.name} :</strong>{' '}
                  {getSkill(selectedCard.activeSkillId)?.shortDesc}
                </p>
              )}
              {getSkill(selectedCard.passiveSkillId) && (
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>
                  <strong>Passif :</strong> {getSkill(selectedCard.passiveSkillId)?.shortDesc}
                </p>
              )}
            </div>
            <button type="button" className="neo-btn dark" onClick={() => setSelectedCard(null)}>
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Barre de navigation : 4 lieux étudiants */}
      <nav className="bottom-nav" aria-label="Lieux étudiants">
        <button
          type="button"
          className={`nav-item ${tab === 'chambre' ? 'active' : ''}`}
          onClick={() => setTab('chambre')}
        >
          <span className="nav-icon">🛏️</span>
          <span>Chambre</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'bureau' ? 'active' : ''}`}
          onClick={() => setTab('bureau')}
        >
          <span className="nav-icon">📚</span>
          <span>Bureau</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'coloc' ? 'active' : ''}`}
          onClick={() => setTab('coloc')}
        >
          <span className="nav-icon">🛋️</span>
          <span>Coloc</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'monde' ? 'active' : ''}`}
          onClick={() => setTab('monde')}
        >
          <span className="nav-icon">🗺️</span>
          <span>Monde</span>
        </button>
      </nav>
    </div>
  );
};
