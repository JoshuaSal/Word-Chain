import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLonelyGame } from './useLonelyGame';

vi.mock('../game/chainGenerator', () => ({
  generateWordChain: vi.fn(() => ['school', 'house', 'boat']),
}));

vi.mock('../game/answerProcessor', () => ({
  processPlayerAnswer: vi.fn(
    ({
      rawGuess,
      targetWord,
    }: {
      rawGuess: string;
      targetWord: string | null;
    }) => {
      const normalized = rawGuess.trim().toLowerCase();

      if (!normalized || !/^[a-z]+$/.test(normalized)) {
        return {
          outcome: 'not_a_word' as const,
          normalizedGuess: normalized,
          message: 'Please enter a valid word.',
        };
      }

      if (targetWord && normalized === targetWord) {
        return {
          outcome: 'correct' as const,
          normalizedGuess: normalized,
          message: 'Correct!',
        };
      }

      return {
        outcome: 'wrong_word' as const,
        normalizedGuess: normalized,
        message: 'Not the next word in the chain.',
      };
    }
  ),
}));

describe('useLonelyGame', () => {
  const onGameEnd = vi.fn();
  const onQuitToHome = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts a new chain with the first node solved and hints enabled at 1 letter', () => {
    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: true, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    expect(result.current.nodes).toHaveLength(3);
    expect(result.current.nodes[0]).toMatchObject({
      index: 0,
      word: 'school',
      solved: true,
      revealed: true,
    });
    expect(result.current.activeIndex).toBe(1);
    expect(result.current.remainingCount).toBe(2);
    expect(result.current.guessCount).toBe(0);
    expect(result.current.revealedLetterCount).toBe(1);
    expect(result.current.showWinModal).toBe(false);
    expect(result.current.lastFeedback).toBeNull();
  });

  it('starts at 0 revealed letters when hints are disabled and reveals 1 after 5 wrong guesses', () => {
    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: false, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    expect(result.current.revealedLetterCount).toBe(0);

    for (let i = 0; i < 4; i++) {
      act(() => {
        result.current.submitGuess('train');
      });
    }
    expect(result.current.revealedLetterCount).toBe(0);

    act(() => {
      result.current.submitGuess('train');
    });
    expect(result.current.guessCount).toBe(5);
    expect(result.current.revealedLetterCount).toBe(1);
    expect(result.current.lastFeedback).toContain('Bonus letter revealed!');
  });

  it('reveals a bonus letter every 5 non-correct guesses and resets per-word count on solve', () => {
    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: true, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    expect(result.current.revealedLetterCount).toBe(1);

    // 5 mixed wrong_word and not_a_word guesses on "house"
    for (let i = 0; i < 5; i++) {
      act(() => {
        result.current.submitGuess(i % 2 === 0 ? 'train' : '123');
      });
    }

    expect(result.current.guessCount).toBe(5);
    expect(result.current.revealedLetterCount).toBe(2);

    // Solving "house" advances to "boat" and resets wrong guesses for the new word
    act(() => {
      result.current.submitGuess('house');
    });

    expect(result.current.activeIndex).toBe(2);
    expect(result.current.remainingCount).toBe(1);
    expect(result.current.revealedLetterCount).toBe(1);
    expect(result.current.lastFeedback).toBe('Correct!');
  });

  it('completes the chain, opens the win modal, and calls onGameEnd on the final word', () => {
    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: true, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    act(() => {
      result.current.submitGuess('house');
    });

    expect(result.current.activeIndex).toBe(2);

    act(() => {
      result.current.submitGuess('boat');
    });

    expect(result.current.remainingCount).toBe(0);
    expect(result.current.activeIndex).toBe(3);
    expect(result.current.guessCount).toBe(2);
    expect(result.current.showWinModal).toBe(true);
    expect(onGameEnd).toHaveBeenCalledTimes(1);
  });

  it('handles surrender and resets state cleanly on quit', () => {
    const { result } = renderHook(() =>
      useLonelyGame({ hintsEnabled: true, onGameEnd, onQuitToHome })
    );

    act(() => {
      result.current.startNewChain();
    });

    act(() => {
      result.current.submitGuess('train');
    });

    act(() => {
      result.current.surrender();
    });

    expect(result.current.showWinModal).toBe(false);
    expect(result.current.lastFeedback).toContain('Surrendered');
    expect(onGameEnd).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.quit();
    });

    expect(result.current.nodes).toEqual([]);
    expect(result.current.guesses).toEqual([]);
    expect(result.current.guessCount).toBe(0);
    expect(result.current.revealedLetterCount).toBe(1);
    expect(result.current.lastFeedback).toBeNull();
    expect(result.current.showWinModal).toBe(false);
    expect(onQuitToHome).toHaveBeenCalledTimes(1);
  });
});