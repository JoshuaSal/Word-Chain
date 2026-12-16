//src/components/ChainBoard.test.tsx

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChainBoard } from './ChainBoard';
import type { ChainNode } from '../types/game';

const sampleNodes: ChainNode[] = [
  { index: 0, word: 'school', solved: true, revealed: true },
  { index: 1, word: 'house', solved: false, revealed: false },
  { index: 2, word: 'boat', solved: false, revealed: false },
];

describe('ChainBoard', () => {
  it('masks unrevealed letters on the active target node with underscores', () => {
    render(
      <ChainBoard
        nodes={sampleNodes}
        activeIndex={1}
        revealedLetterCount={1}
        revealAll={false}
      />
    );

    expect(screen.getByText('school')).toBeTruthy();
    expect(screen.getByText('H _ _ _ _')).toBeTruthy();
  });

  it('reveals all words when revealAll is true', () => {
    render(
      <ChainBoard
        nodes={sampleNodes}
        activeIndex={1}
        revealedLetterCount={1}
        revealAll={true}
      />
    );

    expect(screen.getByText('house')).toBeTruthy();
    expect(screen.getByText('boat')).toBeTruthy();
  });
});