import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BattleLog,
  BoosterState,
  CardData,
  FormationSlot,
  PlayStoryResponse,
  SkillDefinition,
  TowerOverviewResponse,
} from '../../../shared/types';
import { callServerless, getCardImageUrl, isInsideTelegram } from '../api/serverless';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';

interface TowerPanelProps {
  myTelegramId: number;
  deck: string[];
  cardsById: Record<string, CardData>;
  skillsById: Record<string, SkillDefinition>;
  onGoDeckBuilder: () => void;
  onTowerBattleDone: (payload: {
    title: string;
    battle: BattleLog;
    rewards: PlayStoryResponse['rewards'];
    boosters: BoosterState;
  }) => void;
}

export const TowerPanel: React.FC<TowerPanelProps> = ({
  myTelegramId,
  deck,
  cardsById,
  skillsById,
  onGoDeckBuilder,
  onTowerBattleDone,
}) => {
  const [overview, setOverview] = useState<TowerOverviewResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPrep, setShowPrep] = useState(false);
  const [formation, setFormation] = useState<'2-3' | '3-2'>('2-3');
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  const refreshTower = useCallback(async () => {
    if (!isInsideTelegram()) return;
    try {
      const res = await callServerless<TowerOverviewResponse>('tower', { action: 'overview' });
      setOverview(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    void refreshTower();
  }, [refreshTower]);

  const frontSize = formation === '3-2' ? 3 : 2;
  const chosenSlots: FormationSlot[] = useMemo(
    () =>
      chosenIds.map((cardId, idx) => ({
        cardId,
        row: idx < frontSize ? 'front' : 'back',
      })),
    [chosenIds, frontSize],
  );

  const bindDeckHold = useCardHold<CardData>(
    (card) => {
      if (chosenIds.includes(card.id)) {
        setChosenIds(chosenIds.filter((id) => id !== card.id));
      } else if (chosenIds.length < 5) {
        setChosenIds([...chosenIds, card.id]);
      }
    },
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
  );

  const bindEnemyHold = useCardHold<CardData>(
    (card) => setPreviewCard(card),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
    120,
  );

  const handleFight = async () => {
    if (chosenSlots.length !== 5 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await callServerless<{
        floorTitle: string;
        battle: BattleLog;
        rewards: PlayStoryResponse['rewards'];
        boosters: BoosterState;
      }>('tower', {
        action: 'fight',
        playerSlots: chosenSlots,
      });
      setShowPrep(false);
      onTowerBattleDone({
        title: `🗼 ${res.floorTitle}`,
        battle: res.battle,
        rewards: res.rewards,
        boosters: res.boosters,
      });
      await refreshTower();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  if (deck.length !== 10) {
    return (
      <section className="panel welcome-panel">
        <h3 className="panel-title" style={{ marginBottom: 6 }}>
          Deck de 10 cartes requis pour la Tour
        </h3>
        <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
          Enregistre ton deck de 10 cartes dans le Bureau pour grimper les 30 étages !
        </p>
        <button type="button" className="btn btn-primary" onClick={onGoDeckBuilder}>
          📚 Aller au Deckbuilder
        </button>
      </section>
    );
  }

  const pct = overview
    ? Math.round((overview.currentFloor / Math.max(1, overview.totalFloors)) * 100)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {error && (
        <div className="panel" style={{ borderColor: 'var(--joe-red)', background: '#fff5f5' }}>
          <strong style={{ color: 'var(--joe-red)' }}>Oups :</strong> {error}
        </div>
      )}

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">🗼 Tour Mensuelle ({overview?.seasonId || '…'})</h3>
          <span className="panel-meta">
            {overview ? `${overview.currentFloor} / ${overview.totalFloors} étages` : '…'}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p style={{ margin: '8px 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
          Reset le 1er de chaque mois · +1 Booster tous les 5 étages ·{' '}
          <strong>👑 Gala de Centrale</strong> à l’étage 30 !
        </p>
      </section>

      {overview?.completed ? (
        <section className="panel welcome-panel" style={{ textAlign: 'center' }}>
          <h3 className="panel-title">👑 Tour terminée (30/30) !</h3>
          <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Bravo, tu as vaincu le Boss Gala de Centrale ! Rendez-vous le 1er du mois prochain pour
            la nouvelle saison.
          </p>
        </section>
      ) : (
        overview?.nextFloor && (
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">{overview.nextFloor.title}</h3>
              <span className="panel-meta">Ennemis ×{overview.nextFloor.enemyStatMult}</span>
            </div>

            {overview.nextFloor.twistLabel && (
              <div className="story-dialogue" style={{ marginBottom: 10 }}>
                <div className="story-speaker">🎲 Twist de l’étage</div>
                <div className="story-quote">{overview.nextFloor.twistLabel}</div>
              </div>
            )}

            <div className="panel-meta" style={{ marginBottom: 6 }}>
              Équipe de l’étage (appui long = voir) :
            </div>
            <div className="mini-lineup" style={{ marginBottom: 12 }}>
              {overview.nextFloor.enemySlots.map((slot, i) => {
                const c = cardsById[slot.cardId];
                return (
                  <div
                    key={`${slot.cardId}-${i}`}
                    className={`mini-lineup-item ${slot.row}`}
                    {...(c ? bindEnemyHold(c) : {})}
                  >
                    {c && (
                      <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
                    )}
                    <span>{slot.row === 'front' ? 'AV' : 'AR'}</span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => {
                setFormation('2-3');
                setChosenIds(deck.slice(0, 5));
                setShowPrep(true);
              }}
            >
              ⚔️ Attaquer l’étage {overview.nextFloor.floor}
            </button>
          </section>
        )
      )}

      {/* Classement mensuel de la Tour */}
      {overview && overview.leaderboard.length > 0 && (
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">🏆 Classement de la Tour</h3>
            <span className="panel-meta">Saison {overview.seasonId}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {overview.leaderboard.map((entry) => (
              <div
                key={entry.telegramId}
                className={`quest-row ${entry.telegramId === myTelegramId ? 'me-highlight' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>#{entry.rank}</strong>
                  <span>
                    {entry.displayName}
                    {entry.telegramId === myTelegramId ? ' (Toi)' : ''}
                  </span>
                </div>
                <strong>Étage {entry.floor}/30</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modale prépa 5v5 identique à l'Histoire */}
      {showPrep && overview?.nextFloor && (
        <div className="modal-backdrop" onClick={() => !busy && setShowPrep(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">🗼 {overview.nextFloor.title}</h3>
              <button type="button" className="chip" onClick={() => setShowPrep(false)}>
                ✕
              </button>
            </div>

            <div className="subtabs">
              <button
                type="button"
                className={`subtab-btn ${formation === '2-3' ? 'active' : ''}`}
                onClick={() => setFormation('2-3')}
              >
                🛡️ 2 Avant · 3 Arrière
              </button>
              <button
                type="button"
                className={`subtab-btn ${formation === '3-2' ? 'active' : ''}`}
                onClick={() => setFormation('3-2')}
              >
                ⚔️ 3 Avant · 2 Arrière
              </button>
            </div>

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Tes 5 titulaires ({chosenIds.length}/5 — touche une carte pour la retirer) :
              </div>
              <div className="prep-chosen-row">
                {chosenSlots.map((slot) => {
                  const c = cardsById[slot.cardId];
                  if (!c) return null;
                  return (
                    <button
                      key={slot.cardId}
                      type="button"
                      className={`defense-pill ${slot.row}`}
                      onClick={() => setChosenIds(chosenIds.filter((id) => id !== slot.cardId))}
                    >
                      <span>{c.name.split(' ')[0]}</span>
                      <small>{slot.row === 'front' ? 'AVANT' : 'ARRIÈRE'}</small>
                    </button>
                  );
                })}
              </div>

              <div className="panel-meta" style={{ margin: '10px 0 6px' }}>
                Choisis dans ton deck (tap = choisir · appui long = voir) :
              </div>
              <div className="deck-slots-strip">
                {deck.map((cid) => {
                  const c = cardsById[cid];
                  if (!c) return null;
                  const picked = chosenIds.includes(cid);
                  return (
                    <div
                      key={cid}
                      className={`deck-mini-slot filled ${picked ? 'picked' : ''}`}
                      {...bindDeckHold(c)}
                    >
                      <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || chosenIds.length !== 5}
              onClick={() => void handleFight()}
            >
              {busy
                ? 'Simulation…'
                : chosenIds.length === 5
                  ? `⚔️ Lancer l’étage ${overview.nextFloor.floor}`
                  : `Choisis encore ${5 - chosenIds.length} carte(s)`}
            </button>
          </div>
        </div>
      )}

      <CardHoldPreview card={previewCard} skillsById={skillsById} />
    </div>
  );
};
