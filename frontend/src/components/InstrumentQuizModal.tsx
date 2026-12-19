import React, { useState } from 'react';
import type { CardData, StoryInstrumentId } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface InstrumentMeta {
  id: StoryInstrumentId;
  name: string;
  emoji: string;
  cardId: string;
  accentColor: string;
}

export const STORY_INSTRUMENTS: Record<StoryInstrumentId, InstrumentMeta> = {
  tenor: {
    id: 'tenor',
    name: 'Le Saxophone Ténor',
    emoji: '🎷',
    cardId: 'BAJ-011',
    accentColor: '#ff922b',
  },
  alto: {
    id: 'alto',
    name: 'Le Saxophone Alto',
    emoji: '🎷',
    cardId: 'BAJ-011',
    accentColor: '#ffa94d',
  },
  baryton: {
    id: 'baryton',
    name: 'Le Saxophone Baryton',
    emoji: '🎷',
    cardId: 'BAJ-011',
    accentColor: '#cc5de8',
  },
  trompette: {
    id: 'trompette',
    name: 'La Trompette',
    emoji: '🎺',
    cardId: 'BAJ-010',
    accentColor: '#ffd43b',
  },
  euphonium: {
    id: 'euphonium',
    name: "L'Euphonium",
    emoji: '📯',
    cardId: 'BAJ-015',
    accentColor: '#4dabf7',
  },
  soubasophone: {
    id: 'soubasophone',
    name: 'Le Soubasophone',
    emoji: '📯',
    cardId: 'BAJ-009',
    accentColor: '#51cf66',
  },
  trombone: {
    id: 'trombone',
    name: 'Le Trombone',
    emoji: '🎵',
    cardId: 'BAJ-013',
    accentColor: '#748ffc',
  },
  percussions: {
    id: 'percussions',
    name: 'Les Percussions',
    emoji: '🥁',
    cardId: 'BAJ-008',
    accentColor: '#ff6b6b',
  },
};

const INSTRUMENT_LIST: StoryInstrumentId[] = [
  'tenor',
  'alto',
  'baryton',
  'trompette',
  'euphonium',
  'soubasophone',
  'trombone',
  'percussions',
];

const QUIZ_QUESTIONS: Array<{
  prompt: string;
  options: Array<{ label: string; points: [StoryInstrumentId, StoryInstrumentId] }>;
}> = [
  {
    prompt: 'Ton cocktail préféré ;)',
    options: [
      { label: 'Le whisky CACA', points: ['trompette', 'tenor'] },
      { label: 'Un bon rhum arrangé', points: ['percussions', 'alto'] },
      { label: 'Le Tek PAF', points: ['trombone', 'soubasophone'] },
      { label: 'Une bonne vieille 8.6', points: ['baryton', 'euphonium'] },
    ],
  },
  {
    prompt: 'Ton bruit préféré ?',
    options: [
      { label: 'Une craie bien stridente sur un tableau', points: ['trompette', 'alto'] },
      { label: 'Eheh un pet eheh prout', points: ['soubasophone', 'euphonium'] },
      { label: 'Un 440 Hz des familles', points: ['trombone', 'tenor'] },
      { label: 'Des coups sourds sur une poubelle', points: ['percussions', 'baryton'] },
    ],
  },
  {
    prompt: 'Ton endroit rêvé pour un mariage',
    options: [
      { label: 'Gare du Nord', points: ['baryton', 'tenor'] },
      { label: 'Barbès - Rochechouart', points: ['trombone', 'soubasophone'] },
      { label: 'Châtelet - Les Halles', points: ['percussions', 'trompette'] },
      { label: 'Montparnasse - Bienvenüe', points: ['alto', 'euphonium'] },
    ],
  },
  {
    prompt: "Ton repas d'étudiant classique",
    options: [
      { label: 'Des pâtes au pesto (boring)', points: ['euphonium', 'alto'] },
      { label: 'Monster, Doliprane, 8.6', points: ['baryton', 'percussions'] },
      { label: 'Travail, Famille, Patrie', points: ['tenor', 'soubasophone'] },
      { label: 'Le mode mixolydien bémol 9 bémol 13', points: ['trombone', 'trompette'] },
    ],
  },
  {
    prompt: 'Ton animal totem',
    options: [
      { label: 'Le ratel', points: ['trompette', 'baryton'] },
      { label: "L'âne", points: ['tenor', 'soubasophone'] },
      { label: "L'humain", points: ['percussions', 'trombone'] },
      { label: 'Le dragon', points: ['alto', 'euphonium'] },
    ],
  },
  {
    prompt: 'Ton objet du quotidien préféré',
    options: [
      { label: "Les fusils d'assaut", points: ['percussions', 'baryton'] },
      { label: 'La table de gynécologie', points: ['tenor', 'soubasophone'] },
      { label: "L'uranium enrichi", points: ['euphonium', 'alto'] },
      { label: 'Un violon Stradivarius', points: ['trombone', 'trompette'] },
    ],
  },
];

function createEmptyScores(): Record<StoryInstrumentId, number> {
  return {
    tenor: 0,
    alto: 0,
    baryton: 0,
    trompette: 0,
    euphonium: 0,
    soubasophone: 0,
    trombone: 0,
    percussions: 0,
  };
}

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
  const [scores, setScores] = useState<Record<StoryInstrumentId, number>>(createEmptyScores);
  const [resultInstrument, setResultInstrument] = useState<StoryInstrumentId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pickWinner = (nextScores: Record<StoryInstrumentId, number>): StoryInstrumentId => {
    const entries = Object.entries(nextScores) as [StoryInstrumentId, number][];
    const maxVal = Math.max(...entries.map(([, v]) => v));
    const tied = entries.filter(([, v]) => v === maxVal).map(([k]) => k);
    return tied[Math.floor(Math.random() * tied.length)] || 'trompette';
  };

  const handleAnswer = (points: [StoryInstrumentId, StoryInstrumentId]) => {
    const nextScores = { ...scores };
    nextScores[points[0]] = (nextScores[points[0]] || 0) + 1;
    nextScores[points[1]] = (nextScores[points[1]] || 0) + 1;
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
          <h3 className="panel-title">🎷 Quel instrument es-tu ?</h3>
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
                  key={`${step}-${opt.label}`}
                  type="button"
                  className="pcs-quiz-option"
                  disabled={busy}
                  onClick={() => handleAnswer(opt.points)}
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
              🎲 Tirer au hasard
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
                {busy ? 'Récupération…' : `Récupérer ma carte ▸`}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};
