import { useState } from 'react';
import type { GameMode } from '../types/game';

interface HomeScreenProps {
  onSelectMode: (mode: GameMode) => void;
}

interface ModeOption {
  id: GameMode;
  label: string;
  players: '1P' | '2P';
  available: boolean;
}

const MODE_OPTIONS: ModeOption[] = [
  { id: 'lonely', label: 'Lonely', players: '1P', available: true },
  { id: 'race', label: 'Race', players: '2P', available: false },
  { id: 'quick-play', label: 'Quick Play', players: '2P', available: false },
  { id: 'free-for-all', label: 'Free for All', players: '2P', available: false },
];

export function HomeScreen({ onSelectMode }: HomeScreenProps) {
  const [showTutorial, setShowTutorial] = useState(false);

  return (
    <section className="screen-card home-screen">
      <header className="title-block">
        <div className="chain-badge" aria-hidden="true">
          <span>W</span>
          <span className="chain-links">⛓</span>
          <span>C</span>
        </div>
        <h1>Word Chain</h1>
      </header>

      <div className="mode-grid" role="group" aria-label="Game modes">
        {MODE_OPTIONS.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className="mode-button"
            disabled={!mode.available}
            onClick={() => onSelectMode(mode.id)}
          >
            <span className="player-tag" aria-hidden="true">
              {mode.players === '1P' ? '👤' : '👥'}
            </span>
            <span className="mode-label">{mode.label}</span>
            {!mode.available && <span className="coming-soon">Sprint 2+</span>}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="tutorial-button"
        onClick={() => setShowTutorial((prev) => !prev)}
      >
        {showTutorial ? 'Close Tutorial' : 'Tutorial'}
      </button>

      {showTutorial && (
        <div className="tutorial-panel" role="region" aria-label="How to play">
          <h2>How to Play</h2>
          <p>
            Guess a chain of 6 connected words where every adjacent pair forms a
            real compound word (for example: <strong>sun</strong> →{' '}
            <strong>flower</strong> → <strong>pot</strong>).
          </p>
          <p>
            Every invalid word or wrong guess adds to your guess count. Solve
            the entire chain in as few guesses as possible!
          </p>
        </div>
      )}
    </section>
  );
}