import { useState, type FormEvent } from 'react';

interface GuessActionBarProps {
  disabled?: boolean;
  onSubmitGuess: (rawGuess: string) => void;
}

export function GuessActionBar({
  disabled = false,
  onSubmitGuess,
}: GuessActionBarProps) {
  const [draft, setDraft] = useState('');

  const handleClear = () => {
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;

    const trimmed = draft.trim();
    if (!trimmed) return;

    onSubmitGuess(trimmed);
    setDraft('');
  };

  return (
    <form className="action-bar" onSubmit={handleSubmit}>
      <button
        type="button"
        className="clear-button"
        disabled={disabled || draft.length === 0}
        onClick={handleClear}
      >
        Clear
      </button>

      <input
        type="text"
        className="guess-input"
        value={draft}
        disabled={disabled}
        placeholder="Enter word..."
        aria-label="Type your word guess"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => setDraft(e.target.value)}
      />

      <button
        type="submit"
        className="submit-arrow-button"
        disabled={disabled || draft.trim().length === 0}
        aria-label="Submit guess"
      >
        →
      </button>
    </form>
  );
}