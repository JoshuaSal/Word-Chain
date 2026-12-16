export type GameMode = 'lonely' | 'race' | 'quick-play' | 'free-for-all';
export type GuessOutcome = 'correct' | 'wrong_word' | 'not_a_word';

export type ScreenState =
  | 'home'
  | 'mode-setup'
  | 'guessing'
  | 'ended';

export interface ChainNode {
  index: number;
  word: string;
  solved: boolean;
  revealed: boolean;
}

export interface SubmittedGuess {
  id: string;
  raw: string;
  normalized: string;
  submittedAt: number;
}

export interface GuessEvaluation {
  outcome: GuessOutcome;
  normalizedGuess: string;
  expectedWord: string | null;
  message: string;
}