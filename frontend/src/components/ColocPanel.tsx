import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BoosterState,
  CardData,
  FriendSummary,
  LeaderboardEntry,
  TradeItem,
} from '../../../shared/types';
import { callServerless, getCardImageUrl, isInsideTelegram } from '../api/serverless';

interface ColocPanelProps {
  myTelegramId: number;
  allCards: CardData[];
  collection: Record<string, number>;
  duplicatesCount: number;
  onCollectionUpdated: (payload: {
    collection: Record<string, number>;
    uniqueOwned: number;
    totalCopies: number;
    boosters?: BoosterState;
  }) => void;
}

type ColocSubTab = 'trades' | 'recycle' | 'leaderboard';

export const ColocPanel: React.FC<ColocPanelProps> = ({
  myTelegramId,
  allCards,
  collection,
  duplicatesCount,
  onCollectionUpdated,
}) => {
  const [subTab, setSubTab] = useState<ColocSubTab>('trades');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Échanges
  const [trades, setTrades] = useState<TradeItem[]>([]);
  const [friends, setFriends] = useState<FriendSummary[]>([]);
  const [dailyTrades, setDailyTrades] = useState({ count: 0, limit: 3 });
  const [selectedFriendId, setSelectedFriendId] = useState<number>(0);
  const [offeredCardId, setOfferedCardId] = useState<string>('');
  const [requestedCardId, setRequestedCardId] = useState<string>('');

  // Classement
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const cardsById = useMemo(
    () => Object.fromEntries(allCards.map((c) => [c.id, c])),
    [allCards],
  );

  const tradeableOwned = useMemo(
    () =>
      allCards.filter(
        (c) => (collection[c.id] || 0) > 0 && c.rarity !== 'secret' && !c.exclusiveSource,
      ),
    [allCards, collection],
  );

  const offeredRarity = offeredCardId ? cardsById[offeredCardId]?.rarity : null;

  const matchingRequestCards = useMemo(() => {
    if (!offeredRarity) return [];
    return allCards.filter(
      (c) =>
        c.rarity === offeredRarity &&
        c.id !== offeredCardId &&
        c.rarity !== 'secret' &&
        !c.exclusiveSource,
    );
  }, [allCards, offeredRarity, offeredCardId]);

  const missingCommons = useMemo(
    () =>
      allCards.filter(
        (c) => c.rarity === 'common' && !c.exclusiveSource && (collection[c.id] || 0) === 0,
      ),
    [allCards, collection],
  );

  const refreshTrades = useCallback(async () => {
    if (!isInsideTelegram()) return;
    try {
      const res = await callServerless<{
        dailyTradesCount: number;
        dailyTradesLimit: number;
        trades: TradeItem[];
        friends: FriendSummary[];
      }>('trades', { action: 'list' });
      setTrades(res.trades);
      setFriends(res.friends);
      setDailyTrades({ count: res.dailyTradesCount, limit: res.dailyTradesLimit });
      if (res.friends.length > 0 && !selectedFriendId) {
        setSelectedFriendId(res.friends[0].telegramId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [selectedFriendId]);

  const refreshLeaderboard = useCallback(async () => {
    if (!isInsideTelegram()) return;
    try {
      const res = await callServerless<{ leaderboard: LeaderboardEntry[] }>('pvpAsync', {
        action: 'overview',
      });
      setLeaderboard(res.leaderboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    if (subTab === 'trades') void refreshTrades();
    if (subTab === 'leaderboard') void refreshLeaderboard();
  }, [subTab, refreshTrades, refreshLeaderboard]);

  const handleCreateTrade = async () => {
    if (!selectedFriendId || !offeredCardId || !requestedCardId || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await callServerless('trades', {
        action: 'create',
        toUserId: selectedFriendId,
        offeredCardId,
        requestedCardId,
      });
      setNotice('Offre d’échange envoyée !');
      setRequestedCardId('');
      await refreshTrades();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleTradeAction = async (tradeId: string, action: 'accept' | 'cancel') => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await callServerless<{
        ok: boolean;
        collection?: Record<string, number>;
        uniqueOwned?: number;
        totalCopies?: number;
      }>('trades', { action, tradeId });
      if (action === 'accept' && res.collection) {
        onCollectionUpdated({
          collection: res.collection,
          uniqueOwned: res.uniqueOwned || 0,
          totalCopies: res.totalCopies || 0,
        });
        setNotice('Échange validé ! Ta collection a été mise à jour.');
      } else {
        setNotice('Offre annulée.');
      }
      await refreshTrades();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRecycle = async (mode: 'booster' | 'common', targetCardId?: string) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await callServerless<{
        ok: boolean;
        boosters: BoosterState;
        collection: Record<string, number>;
        uniqueOwned: number;
        totalCopies: number;
        grantedCardId?: string;
      }>('recycleDuplicates', { mode, targetCardId });

      onCollectionUpdated({
        collection: res.collection,
        uniqueOwned: res.uniqueOwned,
        totalCopies: res.totalCopies,
        boosters: res.boosters,
      });
      setNotice(
        mode === 'booster'
          ? '♻️ 15 doublons recyclés → +1 Booster ajouté dans ta Chambre !'
          : `♻️ 10 doublons recyclés → ${cardsById[targetCardId || '']?.name || 'Commune'} ajoutée !`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const pendingTrades = trades.filter((t) => t.status === 'pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="subtabs three">
        <button
          type="button"
          className={`subtab-btn ${subTab === 'trades' ? 'active' : ''}`}
          onClick={() => setSubTab('trades')}
        >
          🤝 Échanges
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === 'recycle' ? 'active' : ''}`}
          onClick={() => setSubTab('recycle')}
        >
          ♻️ Recyclage
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setSubTab('leaderboard')}
        >
          🏆 Top PvP
        </button>
      </div>

      {error && (
        <div className="panel" style={{ borderColor: 'var(--joe-red)', background: '#fff5f5' }}>
          <strong style={{ color: 'var(--joe-red)' }}>Oups :</strong> {error}
        </div>
      )}
      {notice && (
        <div className="panel" style={{ borderColor: 'var(--joe-green)', background: '#f2f9f4' }}>
          {notice}
        </div>
      )}

      {/* 1. ÉCHANGES 1v1 */}
      {subTab === 'trades' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Offres en cours ({pendingTrades.length})</h3>
              <span className="panel-meta">
                {dailyTrades.count} / {dailyTrades.limit} aujourd’hui
              </span>
            </div>

            {pendingTrades.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Aucune offre en attente pour le moment.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pendingTrades.map((tr) => {
                  const isIncoming = tr.toUserId === myTelegramId;
                  const offered = cardsById[tr.offeredCardId];
                  const requested = cardsById[tr.requestedCardId];
                  return (
                    <div key={tr.id} className="trade-card">
                      <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                        {isIncoming ? `📥 De ${tr.fromName}` : `📤 Vers ${tr.toName}`}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        Donne <strong>{offered?.name || tr.offeredCardId}</strong> ⇄ Contre{' '}
                        <strong>{requested?.name || tr.requestedCardId}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                        {isIncoming && (
                          <button
                            type="button"
                            className="quest-claim-btn"
                            disabled={busy}
                            onClick={() => void handleTradeAction(tr.id, 'accept')}
                          >
                            ✅ Accepter
                          </button>
                        )}
                        <button
                          type="button"
                          className="chip"
                          disabled={busy}
                          onClick={() => void handleTradeAction(tr.id, 'cancel')}
                        >
                          {isIncoming ? 'Refuser' : 'Annuler'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Proposer un échange (1 contre 1 · même rareté)
            </h3>
            {friends.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Invite un pote de la fanfare sur <strong>@joedissey_bot</strong> pour pouvoir
                échanger vos cartes !
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="form-field">
                  <span>Ami</span>
                  <select
                    value={selectedFriendId}
                    onChange={(e) => setSelectedFriendId(Number(e.target.value))}
                  >
                    {friends.map((f) => (
                      <option key={f.telegramId} value={f.telegramId}>
                        {f.displayName} {f.username ? `(@${f.username})` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span>Carte que tu donnes (hors 👑 Exclusives)</span>
                  <select
                    value={offeredCardId}
                    onChange={(e) => {
                      setOfferedCardId(e.target.value);
                      setRequestedCardId('');
                    }}
                  >
                    <option value="">-- Choisis une carte possédée --</option>
                    {tradeableOwned.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (×{collection[c.id]} · {c.rarity})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span>Carte demandée (même rareté)</span>
                  <select
                    value={requestedCardId}
                    disabled={!offeredCardId}
                    onChange={(e) => setRequestedCardId(e.target.value)}
                  >
                    <option value="">-- Choisis la carte souhaitée --</option>
                    {matchingRequestCards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {(collection[c.id] || 0) === 0 ? '(Manquante)' : `(×${collection[c.id]})`}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy || !selectedFriendId || !offeredCardId || !requestedCardId}
                  onClick={() => void handleCreateTrade()}
                >
                  🤝 Envoyer la proposition
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* 2. RECYCLAGE OPTION C */}
      {subTab === 'recycle' && (
        <>
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">♻️ Tes doublons disponibles</h3>
              <span className="panel-meta">{duplicatesCount} doublon(s)</span>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Ton 1er exemplaire de chaque carte est toujours conservé en sécurité.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || duplicatesCount < 15}
              onClick={() => void handleRecycle('booster')}
            >
              {duplicatesCount >= 15
                ? '🎺 15 doublons → +1 Booster aléatoire'
                : `15 doublons requis (${duplicatesCount}/15)`}
            </button>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">● Finir tes Communes manquantes</h3>
              <span className="panel-meta">10 doublons / carte</span>
            </div>
            {missingCommons.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--joe-green)', fontWeight: 700 }}>
                Bravo ! Tu possèdes déjà toutes les Communes du Set !
              </p>
            ) : (
              <div className="cards-grid">
                {missingCommons.map((c) => (
                  <div key={c.id} className="recycle-card-item">
                    <img src={getCardImageUrl(c.thumbPath)} alt={c.name} />
                    <div className="recycle-card-name">{c.name}</div>
                    <button
                      type="button"
                      className="quest-claim-btn"
                      style={{ width: '100%' }}
                      disabled={busy || duplicatesCount < 10}
                      onClick={() => void handleRecycle('common', c.id)}
                    >
                      10 doublons
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* 3. CLASSEMENT PVP MENSUEL */}
      {subTab === 'leaderboard' && (
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">🏆 Classement Mensuel PvP</h3>
            <span className="panel-meta">Fair-play · 5 matchs/j</span>
          </div>
          {leaderboard.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Chargement du classement…
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {leaderboard.map((entry) => (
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
                  <strong>{entry.pvpSeasonPoints} pts</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
