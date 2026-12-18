import React, { useState } from 'react';
import type { StoryFactionId } from '../../../shared/types';
import { STORY_FACTIONS } from '../data/story-characters';

interface QuizQuestion {
  prompt: string;
  options: Array<{ label: string; faction: StoryFactionId }>;
}

const PCS_QUESTIONS: QuizQuestion[] = [
  {
    prompt: 'Vendredi soir 22h sur le campus, où est-ce qu’on te trouve ?',
    options: [
      { label: 'Dans les couloirs de la résidence à mettre l’ambiance', faction: 'adr' },
      { label: 'En train d’organiser un gros événement au millimètre', faction: 'forum' },
      { label: 'Devant les enceintes, sono à fond', faction: 'musics' },
      { label: 'En train de préparer mes baskets pour courir demain matin', faction: 'raid' },
    ],
  },
  {
    prompt: 'Quel objet ne te quitte jamais pendant l’intégration ?',
    options: [
      { label: 'Une enceinte portable et un gobelet', faction: 'adr' },
      { label: 'Un planning carré et un beau costard', faction: 'forum' },
      { label: 'Un casque audio ou un instrument', faction: 'musics' },
      { label: 'Une gourde, une frontale et des chaussures de trail', faction: 'raid' },
    ],
  },
  {
    prompt: 'Le Choixpeau du PCS hésite… Qu’est-ce qui te motive le plus ?',
    options: [
      { label: 'La vie de campus et les soirées en résidence', faction: 'adr' },
      { label: 'Les projets ambitieux et les rencontres', faction: 'forum' },
      { label: 'Les concerts et la musique live', faction: 'musics' },
      { label: 'La boue, le sport et les défis extrêmes', faction: 'raid' },
    ],
  },
];

interface PcsQuizModalProps {
  busy: boolean;
  onConfirmFaction: (faction: StoryFactionId) => Promise<void>;
  onCancel: () => void;
}

export const PcsQuizModal: React.FC<PcsQuizModalProps> = ({
  busy,
  onConfirmFaction,
  onCancel,
}) => {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<StoryFactionId, number>>({
    adr: 0,
    forum: 0,
    musics: 0,
    raid: 0,
  });
  const [resultFaction, setResultFaction] = useState<StoryFactionId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pickWinner = (nextScores: Record<StoryFactionId, number>): StoryFactionId => {
    const entries = Object.entries(nextScores) as [StoryFactionId, number][];
    const maxVal = Math.max(...entries.map(([, v]) => v));
    const tied = entries.filter(([, v]) => v === maxVal).map(([k]) => k);
    return tied[Math.floor(Math.random() * tied.length)] || 'adr';
  };

  const handleAnswer = (faction: StoryFactionId) => {
    const nextScores = { ...scores, [faction]: scores[faction] + 1 };
    setScores(nextScores);
    if (step + 1 < PCS_QUESTIONS.length) {
      setStep(step + 1);
    } else {
      setResultFaction(pickWinner(nextScores));
    }
  };

  const handleRandom = () => {
    const list: StoryFactionId[] = ['adr', 'forum', 'musics', 'raid'];
    setResultFaction(list[Math.floor(Math.random() * list.length)]);
  };

  const handleAccept = async () => {
    if (!resultFaction || busy) return;
    setError(null);
    try {
      await onConfirmFaction(resultFaction);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const currentQuestion = PCS_QUESTIONS[step];
  const factionMeta = resultFaction ? STORY_FACTIONS[resultFaction] : null;

  return (
    <div className="modal-backdrop" style={{ zIndex: 74 }} onClick={() => !busy && onCancel()}>
      <div className="modal-box pcs-quiz-box" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header" style={{ marginBottom: 4 }}>
          <h3 className="panel-title">🎩 Le Choixpeau du PCS</h3>
          <button
            type="button"
            className="close-icon-btn"
            aria-label="Fermer"
            disabled={busy}
            onClick={onCancel}
          />
        </div>

        {!resultFaction ? (
          <>
            <div className="pcs-quiz-disclaimer">
              ℹ️ La représentation des assos et de la vie à CentraleSupélec est caricaturale et
              n’est là que pour créer un scénario drôle pour ce jeu.
            </div>

            {step === 0 && (
              <div className="pcs-quiz-intro">
                « Ok, on est là pour choisir ta famille de parrainage, réponds vite fait à ce petit
                sondage. »
              </div>
            )}

            <div className="pcs-quiz-progress">
              Question {step + 1} / {PCS_QUESTIONS.length}
            </div>

            <div className="pcs-quiz-question">{currentQuestion.prompt}</div>

            <div className="pcs-quiz-options">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.faction}
                  type="button"
                  className="pcs-quiz-option"
                  disabled={busy}
                  onClick={() => handleAnswer(opt.faction)}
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
              🎲 Laisser le Choixpeau tirer au hasard
            </button>
          </>
        ) : (
          factionMeta && (
            <div className="pcs-quiz-result">
              <div className="pcs-quiz-hat" aria-hidden="true">
                🎩✨
              </div>
              <div className="pcs-quiz-verdict">Le Choixpeau du PCS a parlé !</div>
              <div
                className="pcs-quiz-faction-pill"
                style={{ backgroundColor: factionMeta.accentColor }}
              >
                {factionMeta.name}
              </div>
              <div className="pcs-quiz-tagline">{factionMeta.tagline}</div>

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
                {busy ? 'Enregistrement…' : `Rejoindre ${factionMeta.name} ▸`}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};
