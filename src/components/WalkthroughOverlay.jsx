import React from 'react';
import { WALKTHROUGH_SCENES } from '../data/residenceData';

function computeSceneOpacity(progress, index, total) {
  const scene = WALKTHROUGH_SCENES[index];
  const [start, end] = scene.range;
  const span = Math.max(0.0001, end - start);
  const t = (progress - start) / span;

  if (index === 0) {
    if (progress < 0) return 1;
    if (t <= 0.45) return 1;
    if (t >= 0.72) return 0;
    return 1 - (t - 0.45) / 0.27;
  }

  if (index === total - 1) {
    if (t < -0.14) return 0;
    if (t < 0.08) return (t + 0.14) / 0.22;
    return 1;
  }

  if (t < -0.16 || t > 0.78) return 0;
  if (t < 0.08) return (t + 0.16) / 0.24;
  if (t > 0.56) return 1 - (t - 0.56) / 0.22;
  return 1;
}

function getAlignmentClass(align) {
  switch (align) {
    case 'left':
      return 'chapter-block--left';
    case 'left-low':
      return 'chapter-block--left-low';
    case 'right':
      return 'chapter-block--right';
    case 'right-low':
      return 'chapter-block--right-low';
    default:
      return 'chapter-block--center';
  }
}

export default function WalkthroughOverlay({ progress, onEnterWalkthrough }) {
  const total = WALKTHROUGH_SCENES.length;

  return (
    <div className="chapter-overlay" aria-live="polite">
      {WALKTHROUGH_SCENES.map((scene, index) => {
        const opacity = computeSceneOpacity(progress, index, total);
        if (opacity <= 0.01) return null;

        const [start, end] = scene.range;
        const t = (progress - start) / Math.max(0.0001, end - start);
        const driftY = (0.28 - Math.max(-0.2, Math.min(0.8, t))) * 20;
        const blurAmount = (1 - opacity) * 5;
        const isCenter = scene.align === 'center';

        const transformValue = isCenter
          ? `translate3d(-50%, calc(-50% + ${driftY.toFixed(1)}px), 0)`
          : `translate3d(0, calc(-50% + ${driftY.toFixed(1)}px), 0)`;

        return (
          <div
            key={scene.id}
            className={`chapter-block ${getAlignmentClass(scene.align)}`}
            style={{
              opacity,
              transform: transformValue,
              filter: blurAmount > 0.2 ? `blur(${blurAmount.toFixed(1)}px)` : 'none',
            }}
          >
            <div className="chapter-eyebrow">{scene.eyebrow}</div>
            <h1 className={index === 0 ? 'chapter-title chapter-title--hero' : 'chapter-title'}>
              {scene.titleLines.map((line, i) => (
                <React.Fragment key={line}>
                  {line}
                  {i < scene.titleLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h1>
            <p className="chapter-subtitle">
              {scene.subtitle.split('\n').map((line, i, arr) => (
                <React.Fragment key={line}>
                  {line}
                  {i < arr.length - 1 && <br />}
                </React.Fragment>
              ))}
            </p>
            {scene.scrollCue && (
              <button
                type="button"
                className="chapter-scroll-cue"
                style={{ pointerEvents: 'auto' }}
                onClick={onEnterWalkthrough}
              >
                {scene.scrollCue}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
