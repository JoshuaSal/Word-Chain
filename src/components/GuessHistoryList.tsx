import type { SubmittedGuess } from '../types/game';

interface GuessHistoryListProps {
  guesses: SubmittedGuess[];
}

export function GuessHistoryList({ guesses }: GuessHistoryListProps) {
  if (guesses.length === 0) {
    return (
      <section className="guess-history is-empty" aria-label="Submitted guesses">
        <span>No guesses submitted yet.</span>
      </section>
    );
  }

  return (
    <section className="guess-history" aria-label="Submitted guesses">
      <div className="guess-history-header">
        <span>Submitted Guesses</span>
        <span>{guesses.length}</span>
      </div>
      <ul className="guess-chip-list">
        {guesses.map((guess, idx) => (
          <li key={guess.id} className="guess-chip">
            <span className="guess-num">#{idx + 1}</span>
            <span>{guess.normalized}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}