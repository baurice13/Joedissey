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
import {
  TeamPrepBoard,
  buildFormationSlots,
  loadLastLineup,
} from './TeamPrepBoard';

interface TowerPanelProps {
  myTelegramId: number;
  deck: string[];
  cardsById: Record<string, CardData>;
  skillsById: Record<string, SkillDefinition>;
  onBack: () => void;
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
  onBack,
  onGoDeckBuilder,
  onTowerBattleDone,
}) => {
  const [overview, setOverview] = useState<TowerOverviewResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPrep, setShowPrep] = useState(false);
  const [showPastFloors, setShowPastFloors] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [formation, setFormation] = useState<'2-3' | '3-2'>('2-3');
  const [slotCardIds, setSlotCardIds] = useState<(string | null)[]>([null, null, null, null, null]);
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

  const chosenSlots: FormationSlot[] = useMemo(
    () => buildFormationSlots(formation, slotCardIds),
    [formation, slotCardIds],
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

  const displayFloor = overview
    ? Math.min(overview.totalFloors, overview.currentFloor + 1)
    : 1;

  return (
    <>
      <div className="scene-fullscreen tour-fullscreen">
      <img
        src="/ui/bg-tour.webp"
        alt="Tour des Combats"
        className="scene-bg-cover"
        draggable={false}
      />

      {/* Barre haute flottante (concept1.pdf : ← Monde | Étage X | 🏆 Top) */}
      <div className="scene-floating-topbar">
        <button type="button" className="floating-title-pill" onClick={onBack}>
          ← Monde
        </button>
        <span className="floating-title-pill">
          {overview?.completed ? 'Tour · 30/30 👑' : `🗼 Étage ${displayFloor}`}
        </span>
        <button
          type="button"
          className="floating-title-pill"
          onClick={() => setShowLeaderboard(true)}
        >
          🏆 Top
        </button>
      </div>

      {/* Boutons superposés sur la Tour dessinée */}
      <div className="tour-art-overlay">
        {error && (
          <div
            className="panel"
            style={{ width: '100%', borderColor: 'var(--joe-red)', background: '#fff5f5' }}
          >
            <strong style={{ color: 'var(--joe-red)' }}>Oups :</strong> {error}
          </div>
        )}

        <div className="tour-center-stack">
          {overview?.nextFloor?.twistLabel && (
            <div className="tower-twist-chip">{overview.nextFloor.twistLabel}</div>
          )}

          {overview?.completed ? (
            <div className="hotspot-pill tower-center-btn">👑 30/30 Terminée !</div>
          ) : (
            <button
              type="button"
              className="hotspot-pill tower-center-btn"
              disabled={busy}
              onClick={() => {
                if (deck.length !== 10) {
                  onGoDeckBuilder();
                  return;
                }
                const saved = loadLastLineup(deck);
                setFormation(saved.formation);
                setSlotCardIds(saved.cardIds);
                setShowPrep(true);
              }}
            >
              ⚔️ Combat · Étage {displayFloor}
              {overview?.nextFloor && (
                <small>Ennemis ×{overview.nextFloor.enemyStatMult}</small>
              )}
            </button>
          )}
        </div>

        <button
          type="button"
          className="hotspot-pill tower-bottom-btn"
          onClick={() => setShowPastFloors(true)}
        >
          📜 Étages précédents ({overview?.currentFloor ?? 0}/30)
        </button>
      </div>
      </div>

      {/* Modale Étages précédents & Paliers */}
      {showPastFloors && (
        <div className="modal-backdrop" onClick={() => setShowPastFloors(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">📜 Étages & Paliers ({overview?.seasonId})</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowPastFloors(false)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: '55vh', overflowY: 'auto' }}>
              {Array.from({ length: 30 }, (_, i) => {
                const floor = i + 1;
                const cleared = (overview?.currentFloor ?? 0) >= floor;
                const isMilestone = floor % 5 === 0;
                return (
                  <div
                    key={floor}
                    className={`quest-row ${cleared ? 'me-highlight' : ''}`}
                    style={{ opacity: cleared || floor === displayFloor ? 1 : 0.6 }}
                  >
                    <span>
                      {cleared ? '✅' : floor === displayFloor ? '⚔️' : '🔒'} Étage {floor}
                    </span>
                    <span className="panel-meta">
                      {floor === 30
                        ? '👑 Gala de Centrale + 2 Boosters'
                        : isMilestone
                          ? '🎁 +1 Booster + Twist'
                          : 'XP PvE'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modale Classement Tour */}
      {showLeaderboard && (
        <div className="modal-backdrop" onClick={() => setShowLeaderboard(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">🏆 Classement Tour ({overview?.seasonId})</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowLeaderboard(false)}
              />
            </div>
            {overview && overview.leaderboard.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {overview.leaderboard.map((entry) => (
                  <div
                    key={entry.telegramId}
                    className={`quest-row ${entry.telegramId === myTelegramId ? 'me-highlight' : ''}`}
                  >
                    <span>
                      <strong>#{entry.rank}</strong> {entry.displayName}
                    </span>
                    <strong>Étage {entry.floor}/30</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Personne n’a encore gravi la Tour ce mois-ci. Sois le premier !
              </p>
            )}
          </div>
        </div>
      )}

      {/* Modale prépa 5v5 */}
      {showPrep && overview?.nextFloor && (
        <div className="modal-backdrop" onClick={() => !busy && setShowPrep(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">🗼 {overview.nextFloor.title}</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowPrep(false)}
              />
            </div>

            {overview.nextFloor.twistLabel && (
              <div className="story-dialogue">
                <div className="story-speaker">🎲 Twist de l’étage</div>
                <div className="story-quote">{overview.nextFloor.twistLabel}</div>
              </div>
            )}

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Équipe de l’étage (×{overview.nextFloor.enemyStatMult} · appui long = voir) :
              </div>
              <div className="mini-lineup">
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
            </div>

            <TeamPrepBoard
              deck={deck}
              cardsById={cardsById}
              formation={formation}
              slotCardIds={slotCardIds}
              onChangeFormation={setFormation}
              onChangeSlots={setSlotCardIds}
              onPreviewCard={setPreviewCard}
            />

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || chosenSlots.length !== 5}
              onClick={() => void handleFight()}
            >
              {busy
                ? 'Simulation…'
                : chosenSlots.length === 5
                  ? `⚔️ Lancer l’étage ${overview.nextFloor.floor}`
                  : `Place encore ${5 - chosenSlots.length} carte(s)`}
            </button>
          </div>
        </div>
      )}

      <CardHoldPreview
        card={previewCard}
        skillsById={skillsById}
        onClose={() => setPreviewCard(null)}
      />
    </>
  );
};
