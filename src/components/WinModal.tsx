interface WinModalProps {
  isOpen: boolean;
  chainWords: string[];
  guessCount: number;
  onContinue: () => void;
}

export function WinModal({
  isOpen,
  chainWords,
  guessCount,
  onContinue,
}: WinModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-modal-title"
    >
      <div className="modal-card">
        <h2 id="win-modal-title">Chain Complete!</h2>
        <p className="modal-subtitle">
          Nice work — you solved all {chainWords.length} links in{' '}
          <strong>{guessCount}</strong>{' '}
          {guessCount === 1 ? 'guess' : 'guesses'}.
        </p>

        <p className="modal-chain">{chainWords.join(' → ')}</p>

        <button
          type="button"
          className="modal-continue-button"
          onClick={onContinue}
        >
          Continue
        </button>
      </div>
    </div>
  );
}