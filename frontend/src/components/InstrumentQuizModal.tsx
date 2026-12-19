import React, { useState } from 'react';
import type { CardData, StoryInstrumentId } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface InstrumentMeta {
  id: StoryInstrumentId;
  name: string;
  emoji: string;
  tagline: string;
  cardId: string;
  accentColor: string;
}

export const STORY_INSTRUMENTS: Record<StoryInstrumentId, InstrumentMeta> = {
  trompette: {
    id: 'trompette',
    name: 'Trompette',
    emoji: '🎺',
    tagline: 'Aigu, brillant et impossible à ignorer !',
    cardId: 'BAJ-010',
    accentColor: '#ffd43b',
  },
  saxo: {
    id: 'saxo',
    name: 'Saxophone',
    emoji: '🎷',
    tagline: 'Groove, solos stylés et bonne humeur !',
    cardId: 'BAJ-011',
    accentColor: '#ff922b',
  },
  trombone: {
    id: 'trombone',
    name: 'Trombone',
    emoji: '🎵',
    tagline: 'Glissandos puissants et ambiance de feu !',
    cardId: 'BAJ-013',
    accentColor: '#748ffc',
  },
  souba: {
    id: 'souba',
    name: 'Soubassophone',
    emoji: '📯',
    tagline: 'Basses lourdes qui font vibrer tout le campus !',
    cardId: 'BAJ-009',
    accentColor: '#51cf66',
  },
  percus: {
    id: 'percus',
    name: 'Percussions',
    emoji: '🥁',
    tagline: 'Le cœur du tempo et du vacarme !',
    cardId: 'BAJ-008',
    accentColor: '#ff6b6b',
  },
};

const INSTRUMENT_LIST: StoryInstrumentId[] = ['trompette', 'saxo', 'trombone', 'souba', 'percus'];

const QUIZ_QUESTIONS: Array<{
  prompt: string;
  options: Array<{ label: string; instrument: StoryInstrumentId }>;
}> = [
  {
    prompt: 'En fanfare, quel rôle tu te vois jouer ?',
    options: [
      { label: 'Mener la mélodie bien fort devant tout le monde', instrument: 'trompette' },
      { label: 'Placer des riffs ultra groovy au milieu', instrument: 'saxo' },
      { label: 'Faire vibrer les vitres avec les grosses basses', instrument: 'souba' },
      { label: 'Taper fort et donner le rythme à toute la bande', instrument: 'percus' },
    ],
  },
  {
    prompt: 'Ton niveau en solfège aujourd’hui ?',
    options: [
      { label: 'Je ne sais pas lire une note mais j’ai du souffle', instrument: 'trombone' },
      { label: 'Je connais do, ré, mi… ça suffit non ?', instrument: 'saxo' },
      { label: 'Pas besoin de notes si je tape en rythme !', instrument: 'percus' },
      { label: 'Je veux juste faire le plus de bruit possible', instrument: 'trompette' },
    ],
  },
  {
    prompt: 'Dernière question du Chigre : tu préfères porter quoi en tournée ?',
    options: [
      { label: 'Un truc énorme sur l’épaule pour imposer le respect', instrument: 'souba' },
      { label: 'Un instrument à coulisse qui envoie du lourd', instrument: 'trombone' },
      { label: 'Un truc léger pour danser en jouant', instrument: 'trompette' },
      { label: 'Une grosse caisse pour réveiller tout le quartier', instrument: 'percus' },
    ],
  },
];

interface InstrumentQuizModalProps {
  cardsById: Record<string, CardData>;
  busy: boolean;
  onConfirmInstrument: (instrument: StoryInstrumentId) => Promise<void>;
  onCancel: () => void;
}

export const InstrumentQuizModal: React.FC<InstrumentQuizModalProps> = ({
  cardsById,
  busy,
  onConfirmInstrument,
  onCancel,
}) => {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<StoryInstrumentId, number>>({
    trompette: 0,
    saxo: 0,
    trombone: 0,
    souba: 0,
    percus: 0,
  });
  const [resultInstrument, setResultInstrument] = useState<StoryInstrumentId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pickWinner = (nextScores: Record<StoryInstrumentId, number>): StoryInstrumentId => {
    const entries = Object.entries(nextScores) as [StoryInstrumentId, number][];
    const maxVal = Math.max(...entries.map(([, v]) => v));
    const tied = entries.filter(([, v]) => v === maxVal).map(([k]) => k);
    return tied[Math.floor(Math.random() * tied.length)] || 'trompette';
  };

  const handleAnswer = (inst: StoryInstrumentId) => {
    const nextScores = { ...scores, [inst]: scores[inst] + 1 };
    setScores(nextScores);
    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep(step + 1);
    } else {
      setResultInstrument(pickWinner(nextScores));
    }
  };

  const handleRandom = () => {
    setResultInstrument(INSTRUMENT_LIST[Math.floor(Math.random() * INSTRUMENT_LIST.length)]);
  };

  const handleAccept = async () => {
    if (!resultInstrument || busy) return;
    setError(null);
    try {
      await onConfirmInstrument(resultInstrument);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const currentQuestion = QUIZ_QUESTIONS[step];
  const meta = resultInstrument ? STORY_INSTRUMENTS[resultInstrument] : null;
  const rewardCard = meta ? cardsById[meta.cardId] : null;

  return (
    <div className="modal-backdrop" style={{ zIndex: 74 }} onClick={() => !busy && onCancel()}>
      <div className="modal-box pcs-quiz-box" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header" style={{ marginBottom: 4 }}>
          <h3 className="panel-title">🎺 Choisis ton Instrument</h3>
          <button
            type="button"
            className="close-icon-btn"
            aria-label="Fermer"
            disabled={busy}
            onClick={onCancel}
          />
        </div>

        {!resultInstrument ? (
          <>
            <div className="pcs-quiz-progress">
              Question {step + 1} / {QUIZ_QUESTIONS.length} · Quiz unique (+1 carte offerte !)
            </div>

            <div className="pcs-quiz-question">{currentQuestion.prompt}</div>

            <div className="pcs-quiz-options">
              {currentQuestion.options.map((opt) => (
                <button
                  key={`${step}-${opt.instrument}-${opt.label}`}
                  type="button"
                  className="pcs-quiz-option"
                  disabled={busy}
                  onClick={() => handleAnswer(opt.instrument)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="chip"
              style={{ alignSelf: 'center', marginTop: 4 }}
              disabled={busy}
              onClick={handleRandom}
            >
              🎲 Tirer un instrument au hasard
            </button>
          </>
        ) : (
          meta && (
            <div className="pcs-quiz-result">
              <div className="pcs-quiz-hat" aria-hidden="true">
                {meta.emoji}✨
              </div>
              <div className="pcs-quiz-verdict">Ton instrument dans La Band’à Joe :</div>
              <div
                className="pcs-quiz-faction-pill"
                style={{ backgroundColor: meta.accentColor }}
              >
                {meta.name}
              </div>
              <div className="pcs-quiz-tagline">{meta.tagline}</div>

              {rewardCard && (
                <div className="instrument-reward-card">
                  <img
                    src={getCardImageUrl(rewardCard.thumbPath)}
                    alt={rewardCard.name}
                    draggable={false}
                  />
                  <div className="instrument-reward-label">
                    🎁 Carte offerte : <strong>{rewardCard.name}</strong>
                  </div>
                </div>
              )}

              {error && (
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--joe-red)' }}>
                  {error}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void handleAccept()}
              >
                {busy ? 'Récupération…' : `Récupérer ma carte ${meta.name} ▸`}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};
