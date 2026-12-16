//src/game/gameEngine.test.ts
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLonelyGame } from '../hooks/useLonelyGame';

vi.mock('../game/chainGenerator', () => ({
  generateWordChain: () => ['school', 'house', 'boat'],
}));

vi.mock('../game/answerProcessor', () => ({
  processPlayerAnswer: ({
    rawGuess,
    targetWord,
  }: {
    rawGuess: string;
    targetWord: string | null;
  }) => {
    const normalized = rawGuess.trim().toLowerCase();
    if (!normalized || !/^[a-z]+$/.test(normalized)) {
      return {
        outcome: 'not_a_word',
        normalizedGuess: normalized,
        message: 'Enter a valid word.',
      };
    }
    if (targetWord && normalized === targetWord) {
      return {
        outcome: 'correct',
        normalizedGuess: normalized,
        message: 'Correct!',
      };
    }
    return {
      outcome: 'wrong_word',
      normalizedGuess: normalized,
      message: 'Not the link.',
    };
  },
}));

describe('useLonelyGame', () => {
  it('reveals a bonus letter after 5 mixed wrong_word and not_a_word guesses', () => {
    const onGameEnd = vi.fn();
    const onQuitToHome = vi.fn();

    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: true, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    expect(result.current.revealedLetterCount).toBe(1);

    // Submit 5 non-correct guesses (whether wrong_word or not_a_word) on the active word
    for (let i = 0; i < 5; i++) {
      act(() => {
        result.current.submitGuess(i % 2 === 0 ? 'train' : '123');
      });
    }

    expect(result.current.guessCount).toBe(5);
    expect(result.current.revealedLetterCount).toBe(2); // 1 base hint + 1 bonus letter
  });
});