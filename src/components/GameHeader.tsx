interface GameHeaderProps {
  remainingCount: number;
  guessCount: number;
  isEnded: boolean;
  onSurrender: () => void;
  onQuitToHome: () => void;
}

export function GameHeader({
  guessCount,
  isEnded,
  onSurrender,
  onQuitToHome,
}: GameHeaderProps) {
  return (
    <header className="game-header">
      <div className="header-title-row">
        <h2>Lonely Mode</h2>
        {!isEnded ? (
          <button
            type="button"
            className="header-action-button"
            onClick={onSurrender}
          >
            Surrender
          </button>
        ) : (
          <button
            type="button"
            className="header-action-button is-quit"
            onClick={onQuitToHome}
          >
            Quit
          </button>
        )}
      </div>

      <div className="game-stats">
        <span>Guesses: {guessCount}</span>
      </div>
    </header>
  );
}