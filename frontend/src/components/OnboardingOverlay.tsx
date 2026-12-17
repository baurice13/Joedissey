import React from 'react';
import {
  CHIGRE_POSE_SRC,
  ONBOARDING_STEPS,
  getChigreSide,
  type OnboardingStep,
} from '../data/onboarding-steps';

interface OnboardingOverlayProps {
  stepIndex: number;
  welcomeClaimed: boolean;
  busy: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
  onClaimWelcome: () => void;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  stepIndex,
  welcomeClaimed,
  busy,
  onPrev,
  onNext,
  onSkip,
  onClaimWelcome,
}) => {
  const step: OnboardingStep | undefined = ONBOARDING_STEPS[stepIndex];
  if (!step) return null;

  const totalSteps = ONBOARDING_STEPS.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const isTop = step.position === 'top';
  const side = getChigreSide(step.pose);
  const showWelcomeCta = Boolean(step.triggerWelcomePack && !welcomeClaimed);
  const displayText =
    showWelcomeCta && step.textIfWelcomeAvailable ? step.textIfWelcomeAvailable : step.text;

  const dialogueBox = (
    <div
      className="modal-box vn-dialogue-box"
      onClick={() => {
        if (!busy && !showWelcomeCta) onNext();
      }}
    >
      {/* Étiquette du personnage (sans emoji) + progression */}
      <div className="vn-header">
        <span className="vn-speaker-tag">Le Chigre</span>
        <span className="vn-step-counter">
          {stepIndex + 1} / {totalSteps}
        </span>
      </div>

      {/* Réplique unique, courte et lisible */}
      <p className="vn-text">{displayText}</p>

      {/* Actions compactes */}
      <div className="vn-actions" onClick={(e) => e.stopPropagation()}>
        {!isFirst && (
          <button
            type="button"
            className="vn-back-btn"
            aria-label="Réplique précédente"
            disabled={busy}
            onClick={onPrev}
          >
            <img src="/ui/btn-tuto-back.webp" alt="Retour" draggable={false} />
          </button>
        )}

        {showWelcomeCta ? (
          <button
            type="button"
            className="btn btn-primary vn-next-btn"
            disabled={busy}
            onClick={onClaimWelcome}
          >
            {busy ? 'Ouverture…' : '🎁 Ouvrir mon Pack de Bienvenue (10 cartes)'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary vn-next-btn"
            disabled={busy}
            onClick={onNext}
          >
            {step.nextLabel || (isLast ? 'C’est parti !' : 'Suivant ▸')}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`vn-overlay ${isTop ? 'pos-top' : 'pos-bottom'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Tutoriel Le Chigre"
    >
      {/* Préchargement discret des 3 poses du Chigre pour 0 clignotement */}
      <div style={{ display: 'none' }} aria-hidden="true">
        {Object.values(CHIGRE_POSE_SRC).map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>

      {isTop ? (
        <>
          {/* Texte en haut */}
          <div className="vn-dock vn-dock-top">{dialogueBox}</div>

          {/* Le Chigre en bas (sur son côté) + Passer dans le coin opposé */}
          <div className={`vn-bottom-stage ${side}`}>
            <div
              key={`${step.id}-${step.pose}`}
              className={`vn-mascot vn-mascot-floor ${side} cutout`}
              aria-hidden="true"
            >
              <img src={CHIGRE_POSE_SRC[step.pose]} alt="Le Chigre" draggable={false} />
            </div>
            <button type="button" className="vn-skip-btn" disabled={busy} onClick={onSkip}>
              Passer ✕
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Passer en haut à droite */}
          <div className="vn-skip-bar">
            <button type="button" className="vn-skip-btn" disabled={busy} onClick={onSkip}>
              Passer ✕
            </button>
          </div>

          {/* Le Chigre juste derrière la boîte de dialogue en bas */}
          <div className="vn-dock">
            <div
              key={`${step.id}-${step.pose}`}
              className={`vn-mascot ${side} cutout`}
              aria-hidden="true"
            >
              <img src={CHIGRE_POSE_SRC[step.pose]} alt="Le Chigre" draggable={false} />
            </div>
            {dialogueBox}
          </div>
        </>
      )}
    </div>
  );
};
