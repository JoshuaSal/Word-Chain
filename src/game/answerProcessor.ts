import type { GuessEvaluation } from '../types/game';
import { isValidRealWord } from './wordVerifier';

export interface ProcessAnswerInput {
  rawGuess: string;
  targetWord: string | null;
  extraValidWords?: ReadonlySet<string>;
}

/**
 * Processes a player's submitted answer:
 * 1. Checks if the input is a valid real word.
 * 2. Checks if it matches the target word on the chain.
 */
export function processPlayerAnswer({
  rawGuess,
  targetWord,
  extraValidWords,
}: ProcessAnswerInput): GuessEvaluation {
  const normalizedGuess = rawGuess.trim().toLowerCase();
  const normalizedTarget = targetWord ? targetWord.trim().toLowerCase() : null;

  if (!normalizedTarget) {
    return {
      outcome: 'wrong_word',
      normalizedGuess,
      expectedWord: null,
      message: 'No active word to guess right now.',
    };
  }

  if (!isValidRealWord(normalizedGuess, extraValidWords)) {
    return {
      outcome: 'not_a_word',
      normalizedGuess,
      expectedWord: normalizedTarget,
      message: `"${normalizedGuess}" is not a valid word. (Counts as a guess)`,
    };
  }

  if (normalizedGuess === normalizedTarget) {
    return {
      outcome: 'correct',
      normalizedGuess,
      expectedWord: normalizedTarget,
      message: `Correct! "${normalizedGuess}" links into the chain.`,
    };
  }

  return {
    outcome: 'wrong_word',
    normalizedGuess,
    expectedWord: normalizedTarget,
    message: `"${normalizedGuess}" is a real word, but not the right word for this spot. (Counts as a guess)`,
  };
}