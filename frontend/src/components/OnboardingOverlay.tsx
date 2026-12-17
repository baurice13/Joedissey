import React, { useState } from 'react';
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
  // Mémorise les poses custom (/ui/mascot-*.webp) pas encore dessinées pour basculer proprement sur le fallback
  const [missingCustomPoses, setMissingCustomPoses] = useState<Record<string, boolean>>({});

  const step: OnboardingStep | undefined = ONBOARDING_STEPS[stepIndex];
  if (!step) return null;

  const speaker = ONBOARDING_SPEAKERS[step.speaker];
  const totalSteps = ONBOARDING_STEPS.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const showWelcomeCta = Boolean(step.triggerWelcomePack && !welcomeClaimed);

  const useFallback = Boolean(missingCustomPoses[step.pose]);
  const portraitSrc = useFallback
    ? getCardImageUrl(speaker.fallbackTokenPath)
    : `/ui/mascot-${step.pose}.webp`;

  return (
    <div className="vn-overlay" role="dialog" aria-modal="true" aria-label={step.locationLabel}>
      {/* Barre discrète tout en haut pour passer à tout moment sans bloquer le décor */}
      <div className="vn-topbar">
        <span className="vn-loc-pill">{step.locationLabel}</span>
        <button type="button" className="vn-skip-btn" disabled={busy} onClick={onSkip}>
          Passer ✕
        </button>
      </div>

      {/* Bloc bas : mascotte détourée en grand derrière la boîte de dialogue compacte */}
      <div className="vn-dock">
        <div
          key={`${step.id}-${step.pose}`}
          className={`vn-mascot ${speaker.side} ${useFallback ? 'fallback' : 'cutout'}`}
          aria-hidden="true"
        >
          <img
            src={portraitSrc}
            alt={speaker.name}
            draggable={false}
            onError={() => {
              if (!useFallback) {
                setMissingCustomPoses((prev) => ({ ...prev, [step.pose]: true }));
              }
            }}
          />
        </div>

        <div
          className="modal-box vn-dialogue-box"
          onClick={() => {
            if (!busy && !showWelcomeCta) onNext();
          }}
        >
          {/* Étiquette du personnage qui parle + progression */}
          <div className="vn-header">
            <span className="vn-speaker-tag" style={{ borderColor: speaker.accent, color: speaker.accent }}>
              {speaker.emoji} {speaker.name}
            </span>
            <span className="vn-step-counter">
              {stepIndex + 1} / {totalSteps}
            </span>
          </div>

          {/* Réplique unique, courte et lisible */}
          <p className="vn-text">{step.text}</p>

          {/* Actions compactes */}
          <div className="vn-actions" onClick={(e) => e.stopPropagation()}>
            {!isFirst && (
              <button
                type="button"
                className="btn btn-dark vn-back-btn"
                disabled={busy}
                onClick={onPrev}
              >
                ←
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
                {step.nextLabel || (isLast ? '🎺 C’est parti !' : 'Suivant ▸')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
