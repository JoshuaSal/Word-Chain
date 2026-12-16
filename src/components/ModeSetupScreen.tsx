import type { GameMode } from '../types/game';

interface ModeSetupScreenProps {
  mode: GameMode;
  hintsEnabled: boolean;
  onToggleHints: (enabled: boolean) => void;
  onStart: () => void;
  onBack: () => void;
}

export function ModeSetupScreen({
  mode,
  hintsEnabled,
  onToggleHints,
  onStart,
  onBack,
}: ModeSetupScreenProps) {
  return (
    <section className="screen-card setup-screen">
      <div className="setup-top-bar">
        <button type="button" className="back-button" onClick={onBack}>
          ← Back
        </button>
        <span className="selected-mode-pill">{mode.toUpperCase()}</span>
      </div>

      <div className="hints-control">
        <label htmlFor="hints-toggle" className="hints-label">
          Hints
        </label>
        <p className="hints-subtext">
          Show the first letter of the next word in the chain
        </p>

        <button
          id="hints-toggle"
          type="button"
          role="switch"
          aria-checked={hintsEnabled}
          className={`toggle-switch ${hintsEnabled ? 'is-on' : ''}`}
          onClick={() => onToggleHints(!hintsEnabled)}
        >
          <span className="toggle-thumb" />
        </button>
      </div>

      <button type="button" className="start-button" onClick={onStart}>
        Start
      </button>
    </section>
  );
}