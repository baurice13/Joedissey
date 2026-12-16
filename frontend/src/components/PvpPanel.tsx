import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  BattleLog,
  CardData,
  FormationSlot,
  PvpOpponent,
  PvpRoomState,
  SkillDefinition,
} from '../../../shared/types';
import { callServerless, getCardImageUrl, isInsideTelegram } from '../api/serverless';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';

interface PvpPanelProps {
  deck: string[];
  cardsById: Record<string, CardData>;
  skillsById: Record<string, SkillDefinition>;
  initialRoomCode: string | null;
  onClearInitialRoom: () => void;
  onGoDeckBuilder: () => void;
  onShowBattle: (title: string, battle: BattleLog, winnerLabel: string, subtitle: string) => void;
}

const DRAFT_STEPS = [
  { side: 'p1', count: 1 },
  { side: 'p2', count: 2 },
  { side: 'p1', count: 2 },
  { side: 'p2', count: 2 },
  { side: 'p1', count: 2 },
  { side: 'p2', count: 1 },
] as const;

export const PvpPanel: React.FC<PvpPanelProps> = ({
  deck,
  cardsById,
  skillsById,
  initialRoomCode,
  onClearInitialRoom,
  onGoDeckBuilder,
  onShowBattle,
}) => {
  const [pvpMode, setPvpMode] = useState<'draft' | 'async'>('draft');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  // --- PvP Asynchrone ---
  const [asyncMode, setAsyncMode] = useState<'friendly' | 'ranked'>('ranked');
  const [opponents, setOpponents] = useState<PvpOpponent[]>([]);
  const [rankedInfo, setRankedInfo] = useState({ points: 0, count: 0, limit: 5 });
  const [selectedOpp, setSelectedOpp] = useState<PvpOpponent | null>(null);
  const [asyncFormation, setAsyncFormation] = useState<'2-3' | '3-2'>('2-3');
  const [asyncChosenIds, setAsyncChosenIds] = useState<string[]>([]);

  // --- PvP Temps Réel (Draft 10→5) ---
  const [room, setRoom] = useState<PvpRoomState | null>(null);
  const [mySide, setMySide] = useState<'p1' | 'p2' | null>(null);
  const [turnPicks, setTurnPicks] = useState<string[]>([]);
  const [secLeft, setSecLeft] = useState<number>(12);
  const battleShownForRoomRef = useRef<string | null>(null);

  const loadAsyncOverview = useCallback(async () => {
    if (!isInsideTelegram()) return;
    try {
      const res = await callServerless<{
        mySeasonPoints: number;
        dailyRankedCount: number;
        dailyRankedLimit: number;
        opponents: PvpOpponent[];
      }>('pvpAsync', { action: 'overview' });
      setOpponents(res.opponents);
      setRankedInfo({
        points: res.mySeasonPoints,
        count: res.dailyRankedCount,
        limit: res.dailyRankedLimit,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    if (pvpMode === 'async') void loadAsyncOverview();
  }, [pvpMode, loadAsyncOverview]);

  const handleJoinRoom = useCallback(
    async (codeToJoin: string) => {
      const clean = codeToJoin.trim().toUpperCase();
      if (!clean) return;
      setBusy(true);
      setError(null);
      try {
        const res = await callServerless<{
          room: PvpRoomState;
          mySide: 'p1' | 'p2';
          nowSec: number;
        }>('pvpRoom', { action: 'join', roomId: clean });
        setRoom(res.room);
        setMySide(res.mySide);
        setTurnPicks([]);
        if (res.room.turnDeadline) {
          setSecLeft(Math.max(0, res.room.turnDeadline - res.nowSec));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  // Auto-join si ouvert depuis un lien d'invitation Telegram ?startapp=pvp_XXXXXX
  useEffect(() => {
    if (initialRoomCode && deck.length === 10) {
      setPvpMode('draft');
      void handleJoinRoom(initialRoomCode);
      onClearInitialRoom();
    }
  }, [initialRoomCode, deck.length, handleJoinRoom, onClearInitialRoom]);

  const handleCreateRoom = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await callServerless<{
        room: PvpRoomState;
        mySide: 'p1' | 'p2';
      }>('pvpRoom', { action: 'create' });
      setRoom(res.room);
      setMySide(res.mySide);
      setTurnPicks([]);
      battleShownForRoomRef.current = null;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  // Polling temps réel léger (1.2s) pendant l'attente et le Draft
  useEffect(() => {
    if (!room || room.status === 'finished') return;
    const poll = window.setInterval(async () => {
      try {
        const res = await callServerless<{
          unchanged?: boolean;
          room?: PvpRoomState;
          nowSec: number;
        }>('pvpRoom', { action: 'state', roomId: room.roomId, lastRev: room.rev });

        if (!res.unchanged && res.room) {
          setRoom(res.room);
          if (res.room.turnDeadline) {
            setSecLeft(Math.max(0, res.room.turnDeadline - res.nowSec));
          }
        } else if (room.turnDeadline) {
          setSecLeft(Math.max(0, room.turnDeadline - res.nowSec));
        }
      } catch {
        // Ignorer les erreurs réseau transitoires pendant le polling
      }
    }, 1200);
    return () => window.clearInterval(poll);
  }, [room]);

  // Lancer le replay automatiquement dès que le Draft se termine
  useEffect(() => {
    if (
      room &&
      room.status === 'finished' &&
      room.battle &&
      mySide &&
      battleShownForRoomRef.current !== room.roomId
    ) {
      battleShownForRoomRef.current = room.roomId;
      const iWon =
        (mySide === 'p1' && room.battle.winner === 'player') ||
        (mySide === 'p2' && room.battle.winner === 'enemy');
      const oppName = mySide === 'p1' ? room.p2?.displayName || 'Adversaire' : room.p1.displayName;
      onShowBattle(
        `⚔️ Draft PvP vs ${oppName}`,
        room.battle,
        iWon ? '🏆 Victoire en Draft !' : '💥 Défaite en Draft…',
        `Match PvP Temps Réel (Salle ${room.roomId})`,
      );
    }
  }, [room, mySide, onShowBattle]);

  const activeStep =
    room && room.status === 'drafting' ? DRAFT_STEPS[room.stepIndex] ?? null : null;
  const isMyTurn = Boolean(activeStep && mySide && activeStep.side === mySide);
  const myPlayer = room && mySide ? room[mySide] : null;
  const oppPlayer = room && mySide ? (mySide === 'p1' ? room.p2 : room.p1) : null;

  const toggleDraftCard = (cardId: string) => {
    if (!isMyTurn || !activeStep || !myPlayer) return;
    if (myPlayer.picked.includes(cardId)) return;
    if (turnPicks.includes(cardId)) {
      setTurnPicks(turnPicks.filter((id) => id !== cardId));
      return;
    }
    if (turnPicks.length >= activeStep.count) return;
    setTurnPicks([...turnPicks, cardId]);
  };

  const confirmDraftPick = async () => {
    if (!room || !activeStep || turnPicks.length !== activeStep.count || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await callServerless<{ room: PvpRoomState; nowSec: number }>('pvpRoom', {
        action: 'pick',
        roomId: room.roomId,
        cardIds: turnPicks,
      });
      setRoom(res.room);
      setTurnPicks([]);
      if (res.room.turnDeadline) {
        setSecLeft(Math.max(0, res.room.turnDeadline - res.nowSec));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSetDraftFormation = async (formation: '2-3' | '3-2') => {
    if (!room) return;
    try {
      const res = await callServerless<{ room: PvpRoomState }>('pvpRoom', {
        action: 'setFormation',
        roomId: room.roomId,
        formation,
      });
      setRoom(res.room);
    } catch {
      // ignore
    }
  };

  // --- PvP Asynchrone : préparation 5v5 ---
  const asyncSlots: FormationSlot[] = useMemo(() => {
    const frontSize = asyncFormation === '3-2' ? 3 : 2;
    return asyncChosenIds.map((cardId, idx) => ({
      cardId,
      row: idx < frontSize ? 'front' : 'back',
    }));
  }, [asyncChosenIds, asyncFormation]);

  const handleStartAsyncBattle = async () => {
    if (!selectedOpp || asyncSlots.length !== 5 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await callServerless<{
        mode: 'friendly' | 'ranked';
        opponentName: string;
        battle: BattleLog;
        pointsDelta: number;
        newSeasonPoints: number;
        dailyRankedCount: number;
        dailyRankedLimit: number;
      }>('pvpAsync', {
        action: 'battle',
        opponentId: selectedOpp.telegramId,
        mode: asyncMode,
        playerSlots: asyncSlots,
      });

      setRankedInfo({
        points: res.newSeasonPoints,
        count: res.dailyRankedCount,
        limit: res.dailyRankedLimit,
      });
      setSelectedOpp(null);
      onShowBattle(
        `⚔️ PvP vs ${res.opponentName}`,
        res.battle,
        res.battle.winner === 'player' ? '🏆 Victoire PvP !' : '💥 Défaite PvP…',
        res.mode === 'ranked'
          ? `+${res.pointsDelta} pts Saison (Total : ${res.newSeasonPoints} pts)`
          : 'Match Amical (sans enjeu)',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const bindDraftHold = useCardHold<CardData>(
    (card) => toggleDraftCard(card.id),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
  );

  const bindAsyncHold = useCardHold<CardData>(
    (card) => {
      if (asyncChosenIds.includes(card.id)) {
        setAsyncChosenIds(asyncChosenIds.filter((id) => id !== card.id));
      } else if (asyncChosenIds.length < 5) {
        setAsyncChosenIds([...asyncChosenIds, card.id]);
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

  if (deck.length !== 10) {
    return (
      <section className="panel welcome-panel">
        <h3 className="panel-title" style={{ marginBottom: 6 }}>
          Deck de 10 cartes requis pour le PvP
        </h3>
        <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
          Enregistre ton deck de 10 cartes dans le Bureau pour défier tes potes en Draft ou en
          Asynchrone !
        </p>
        <button type="button" className="btn btn-primary" onClick={onGoDeckBuilder}>
          📚 Aller au Deckbuilder
        </button>
      </section>
    );
  }

  const inviteUrl = room ? `https://t.me/joedissey_bot?startapp=pvp_${room.roomId}` : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="subtabs">
        <button
          type="button"
          className={`subtab-btn ${pvpMode === 'draft' ? 'active' : ''}`}
          onClick={() => setPvpMode('draft')}
        >
          ⚡ Draft Temps Réel
        </button>
        <button
          type="button"
          className={`subtab-btn ${pvpMode === 'async' ? 'active' : ''}`}
          onClick={() => setPvpMode('async')}
        >
          🛡️ PvP Asynchrone
        </button>
      </div>

      {error && (
        <div className="panel" style={{ borderColor: 'var(--joe-red)', background: '#fff5f5' }}>
          <strong style={{ color: 'var(--joe-red)' }}>Oups :</strong> {error}
        </div>
      )}

      {/* === 1. PVP TEMPS RÉEL (DRAFT 10→5) === */}
      {pvpMode === 'draft' && (
        <>
          {!room ? (
            <section className="panel">
              <h3 className="panel-title" style={{ marginBottom: 6 }}>
                Défier un ami en Draft alterné (10→5)
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Crée le défi puis envoie l’invitation par message Telegram à un ami ou dans un
                groupe : dès qu’il clique, le Draft (1→2→2→2→2→1) démarre !
              </p>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void handleCreateRoom()}
              >
                ⚔️ Créer un défi et inviter par message
              </button>
            </section>
          ) : room.status === 'waiting' ? (
            <section className="panel welcome-panel" style={{ textAlign: 'center' }}>
              <h3 className="panel-title" style={{ marginBottom: 6 }}>
                ⏳ En attente de ton adversaire…
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.83rem', color: 'var(--ink-muted)' }}>
                Envoie le message d’invitation à un pote sur Telegram : dès qu’il clique sur le
                lien, le Draft démarre automatiquement ici !
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <a
                  className="btn btn-primary"
                  style={{ textDecoration: 'none' }}
                  href={`https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(
                    '🎺 Je te défie en Draft 5v5 sur Joedissey ! Clique pour rejoindre le combat :',
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  📤 Envoyer l’invitation par message Telegram
                </a>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => setRoom(null)}
                >
                  Annuler le défi
                </button>
              </div>
            </section>
          ) : (
            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title">
                  Salle {room.roomId} · vs {oppPlayer?.displayName || 'Adversaire'}
                </h3>
                <span className="panel-meta">
                  {room.status === 'drafting' ? `⏱ ${secLeft}s` : 'Terminé'}
                </span>
              </div>

              {room.status === 'drafting' && activeStep && (
                <div className={`draft-turn-banner ${isMyTurn ? 'mine' : ''}`}>
                  {isMyTurn
                    ? `👉 À TON TOUR ! Choisis ${activeStep.count} carte(s)`
                    : `⏳ Tour de ${oppPlayer?.displayName} (${activeStep.count} carte(s))…`}
                </div>
              )}

              {/* Cartes déjà posées par l'adversaire */}
              <div className="panel-meta" style={{ margin: '10px 0 6px' }}>
                Choix adverses ({oppPlayer?.picked.length || 0}/5) :
              </div>
              <div className="mini-lineup">
                {Array.from({ length: 5 }, (_, i) => {
                  const cid = oppPlayer?.picked[i];
                  const c = cid ? cardsById[cid] : null;
                  return (
                    <div key={i} className="mini-lineup-item">
                      {c && <img src={getCardImageUrl(c.thumbPath)} alt={c.name} />}
                    </div>
                  );
                })}
              </div>

              {/* Ma formation */}
              {myPlayer && (
                <div className="subtabs" style={{ margin: '10px 0' }}>
                  <button
                    type="button"
                    className={`subtab-btn ${myPlayer.formation === '2-3' ? 'active' : ''}`}
                    onClick={() => void handleSetDraftFormation('2-3')}
                  >
                    🛡️ 2 Avant · 3 Arrière
                  </button>
                  <button
                    type="button"
                    className={`subtab-btn ${myPlayer.formation === '3-2' ? 'active' : ''}`}
                    onClick={() => void handleSetDraftFormation('3-2')}
                  >
                    ⚔️ 3 Avant · 2 Arrière
                  </button>
                </div>
              )}

              {/* Mon deck de 10 cartes pour le Draft */}
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Ton deck (choisis : {myPlayer?.picked.length || 0}/5 · appui long = voir) :
              </div>
              <div className="deck-slots-strip">
                {myPlayer?.deck.map((cid) => {
                  const c = cardsById[cid];
                  if (!c) return null;
                  const locked = myPlayer.picked.includes(cid);
                  const pendingPick = turnPicks.includes(cid);
                  return (
                    <div
                      key={cid}
                      className={`deck-mini-slot filled ${locked || pendingPick ? 'picked' : ''}`}
                      style={{ opacity: locked ? 0.45 : 1 }}
                      {...bindDraftHold(c)}
                    >
                      <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
                    </div>
                  );
                })}
              </div>

              {isMyTurn && activeStep && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ marginTop: 12 }}
                  disabled={busy || turnPicks.length !== activeStep.count}
                  onClick={() => void confirmDraftPick()}
                >
                  ✅ Valider ({turnPicks.length}/{activeStep.count})
                </button>
              )}

              {room.status === 'finished' && (
                <button
                  type="button"
                  className="btn btn-soft"
                  style={{ marginTop: 10 }}
                  onClick={() => setRoom(null)}
                >
                  Nouvelle salle
                </button>
              )}
            </section>
          )}
        </>
      )}

      {/* === 2. PVP ASYNCHRONE (AMICAL & CLASSÉ) === */}
      {pvpMode === 'async' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">🏆 Saison : {rankedInfo.points} pts</h3>
              <span className="panel-meta">
                Classés : {rankedInfo.count} / {rankedInfo.limit} aujourd’hui
              </span>
            </div>
            <div className="subtabs">
              <button
                type="button"
                className={`subtab-btn ${asyncMode === 'ranked' ? 'active' : ''}`}
                onClick={() => setAsyncMode('ranked')}
              >
                🏆 Classé (+25/+5 pts)
              </button>
              <button
                type="button"
                className={`subtab-btn ${asyncMode === 'friendly' ? 'active' : ''}`}
                onClick={() => setAsyncMode('friendly')}
              >
                🤝 Amical (libre)
              </button>
            </div>
          </section>

          <section className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Défenses des joueurs ({opponents.length})
            </h3>
            {opponents.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Aucun autre joueur n’a encore enregistré de défense. Dès qu’un pote enregistre son
                deck de 10 cartes, il apparaîtra ici !
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {opponents.map((opp) => (
                  <button
                    key={opp.telegramId}
                    type="button"
                    className="story-stage-btn"
                    onClick={() => {
                      setSelectedOpp(opp);
                      setAsyncFormation('2-3');
                      setAsyncChosenIds(deck.slice(0, 5));
                    }}
                  >
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{opp.displayName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                        {opp.pvpSeasonPoints} pts · Équipe de défense 5v5 prête
                      </div>
                    </div>
                    <span className="chip">⚔️ Défier</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Modale prépa PvP Asynchrone (identique à l'Histoire) */}
      {selectedOpp && (
        <div className="modal-backdrop" onClick={() => !busy && setSelectedOpp(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">⚔️ Défier {selectedOpp.displayName}</h3>
              <button type="button" className="chip" onClick={() => setSelectedOpp(null)}>
                ✕
              </button>
            </div>

            {/* Aperçu de la défense adverse */}
            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Défense adverse (appui long = voir) :
              </div>
              <div className="mini-lineup">
                {selectedOpp.defenseTeam.map((slot, i) => {
                  const c = cardsById[slot.cardId];
                  return (
                    <div
                      key={`${slot.cardId}-${i}`}
                      className={`mini-lineup-item ${slot.row}`}
                      {...(c ? bindEnemyHold(c) : {})}
                    >
                      {c && (
                        <img
                          src={getCardImageUrl(c.thumbPath)}
                          alt={c.name}
                          draggable={false}
                        />
                      )}
                      <span>{slot.row === 'front' ? 'AV' : 'AR'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="subtabs">
              <button
                type="button"
                className={`subtab-btn ${asyncFormation === '2-3' ? 'active' : ''}`}
                onClick={() => setAsyncFormation('2-3')}
              >
                🛡️ 2 Avant · 3 Arrière
              </button>
              <button
                type="button"
                className={`subtab-btn ${asyncFormation === '3-2' ? 'active' : ''}`}
                onClick={() => setAsyncFormation('3-2')}
              >
                ⚔️ 3 Avant · 2 Arrière
              </button>
            </div>

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Tes 5 titulaires ({asyncChosenIds.length}/5 — touche une carte pour la retirer) :
              </div>
              <div className="prep-chosen-row">
                {asyncSlots.map((slot) => {
                  const c = cardsById[slot.cardId];
                  if (!c) return null;
                  return (
                    <button
                      key={slot.cardId}
                      type="button"
                      className={`defense-pill ${slot.row}`}
                      onClick={() =>
                        setAsyncChosenIds(asyncChosenIds.filter((id) => id !== slot.cardId))
                      }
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
                  const picked = asyncChosenIds.includes(cid);
                  return (
                    <div
                      key={cid}
                      className={`deck-mini-slot filled ${picked ? 'picked' : ''}`}
                      {...bindAsyncHold(c)}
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
              disabled={busy || asyncChosenIds.length !== 5}
              onClick={() => void handleStartAsyncBattle()}
            >
              {busy
                ? 'Simulation…'
                : asyncChosenIds.length !== 5
                  ? `Choisis encore ${5 - asyncChosenIds.length} carte(s)`
                  : asyncMode === 'ranked' && selectedOpp.telegramId !== -1
                    ? '🏆 Lancer en Classé'
                    : '🤝 Lancer en Amical'}
            </button>
          </div>
        </div>
      )}

      <CardHoldPreview card={previewCard} skillsById={skillsById} />
    </div>
  );
};
