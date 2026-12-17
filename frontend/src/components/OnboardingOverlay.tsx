import React from 'react';
import {
  ONBOARDING_SPEAKERS,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from '../data/onboarding-steps';
import { getCardImageUrl } from '../api/serverless';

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
  const showWelcomeCta = Boolean(step.triggerWelcomePack && !welcomeClaimed);

  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-label={step.title}>
      <div className="modal-box onboarding-card">
        {/* En-tête : badge étape + bouton Passer */}
        <div className="onboarding-top">
          <span className="onboarding-badge">{step.badge}</span>
          <button
            type="button"
            className="onboarding-skip-btn"
            disabled={busy}
            onClick={onSkip}
          >
            Passer ✕
          </button>
        </div>

        <h2 className="onboarding-title">{step.title}</h2>

        {/* Dialogues du duo Babaj & Le Chigre */}
        <div className="onboarding-dialogues">
          {step.lines.map((line, idx) => {
            const sp = ONBOARDING_SPEAKERS[line.speaker];
            const isRight = line.speaker === 'chigre';
            return (
              <div
                key={`${step.id}-line-${idx}`}
                className={`onboarding-line ${isRight ? 'right' : 'left'}`}
              >
                <div
                  className="onboarding-avatar"
                  style={{ borderColor: sp.accent }}
                  title={sp.name}
                >
                  <img
                    src={getCardImageUrl(sp.tokenPath)}
                    alt={sp.name}
                    draggable={false}
                  />
                </div>
                <div className="onboarding-bubble">
                  <div className="onboarding-speaker" style={{ color: sp.accent }}>
                    {sp.emoji} {sp.name}
                  </div>
                  <p className="onboarding-text">{line.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Points clés ultra-lisibles */}
        {step.bullets.length > 0 && (
          <div className="onboarding-bullets">
            {step.bullets.map((b, idx) => (
              <div key={`${step.id}-b-${idx}`} className="onboarding-bullet-row">
                <span className="onboarding-bullet-icon" aria-hidden="true">
                  {b.icon}
                </span>
                <div className="onboarding-bullet-body">
                  <strong>{b.label} :</strong> {b.detail}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Indicateur de progression */}
        <div className="onboarding-dots" aria-label={`Étape ${stepIndex + 1} sur ${totalSteps}`}>
          {ONBOARDING_STEPS.map((s, idx) => (
            <span
              key={s.id}
              className={`onboarding-dot ${idx === stepIndex ? 'active' : idx < stepIndex ? 'done' : ''}`}
            />
          ))}
        </div>

        {/* Boutons d'action */}
        <div className="onboarding-actions">
          {!isFirst && (
            <button
              type="button"
              className="btn btn-dark onboarding-back-btn"
              disabled={busy}
              onClick={onPrev}
            >
              ←
            </button>
          )}

          {showWelcomeCta ? (
            <button
              type="button"
              className="btn btn-primary onboarding-next-btn"
              disabled={busy}
              onClick={onClaimWelcome}
            >
              {busy ? 'Ouverture…' : '🎁 Ouvrir le Pack de Bienvenue (10 cartes)'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary onboarding-next-btn"
              disabled={busy}
              onClick={onNext}
            >
              {step.nextLabel || (isLast ? '🎺 C’est parti !' : 'Suivant →')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
