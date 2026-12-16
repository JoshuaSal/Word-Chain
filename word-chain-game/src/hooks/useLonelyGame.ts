//src/hooks/useLonelyGame.ts
import { useState } from 'react';
import { generateWordChain } from '../game/chainGenerator';
import { processPlayerAnswer } from '../game/answerProcessor';
import type { ChainNode, SubmittedGuess } from '../types/game';

function buildChainNodes(words: string[]): ChainNode[] {
  return words.map((word, index) => ({
    index,
    word,
    solved: index === 0,
    revealed: index === 0,
  }));
}

interface UseLonelyGameOptions {
  hintsEnabled: boolean;
  onGameEnd: () => void;
  onQuitToHome: () => void;
}

export function useLonelyGame({
  hintsEnabled,
  onGameEnd,
  onQuitToHome,
}: UseLonelyGameOptions) {
  const [nodes, setNodes] = useState<ChainNode[]>([]);
  const [guesses, setGuesses] = useState<SubmittedGuess[]>([]);
  const [wrongGuessesOnWord, setWrongGuessesOnWord] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);

  const activeIndex = nodes.findIndex((n) => !n.solved && !n.revealed);
  const remainingCount = nodes.filter((n) => !n.solved && !n.revealed).length;
  const guessCount = guesses.length;
  const revealedLetterCount =
    (hintsEnabled ? 1 : 0) + Math.floor(wrongGuessesOnWord / 5);

  const startNewChain = () => {
    const generatedWords = generateWordChain(6);
    setNodes(buildChainNodes(generatedWords));
    setGuesses([]);
    setWrongGuessesOnWord(0);
    setLastFeedback(null);
    setShowWinModal(false);
  };

  const surrender = () => {
    setShowWinModal(false);
    setLastFeedback(
      'Surrendered — full chain revealed. Click Quit to return home.'
    );
    onGameEnd();
  };

  const quit = () => {
    setNodes([]);
    setGuesses([]);
    setWrongGuessesOnWord(0);
    setLastFeedback(null);
    setShowWinModal(false);
    onQuitToHome();
  };

  const submitGuess = (rawGuess: string) => {
    const currentTarget =
      activeIndex >= 0 ? nodes[activeIndex]?.word ?? null : null;
    const evaluation = processPlayerAnswer({
      rawGuess,
      targetWord: currentTarget,
    });

    const nextNumber = guesses.length + 1;
    const entry: SubmittedGuess = {
      id: `guess-${nextNumber}`,
      raw: rawGuess,
      normalized: evaluation.normalizedGuess,
      submittedAt: nextNumber,
    };

    setGuesses((prev) => [...prev, entry]);

    if (evaluation.outcome === 'correct' && activeIndex >= 0) {
      setWrongGuessesOnWord(0);
      setLastFeedback(evaluation.message);

      const updatedNodes = nodes.map((node, idx) =>
        idx === activeIndex ? { ...node, solved: true, revealed: true } : node
      );
      setNodes(updatedNodes);

      const allSolved = updatedNodes.every(
        (node) => node.solved || node.revealed
      );
      if (allSolved) {
        setLastFeedback(
          'Chain complete! Click Quit in the header to return home.'
        );
        setShowWinModal(true);
        onGameEnd();
      }
    } else {
      const nextWrongCount = wrongGuessesOnWord + 1;
      setWrongGuessesOnWord(nextWrongCount);

      if (nextWrongCount % 5 === 0) {
        setLastFeedback(`${evaluation.message} — Bonus letter revealed!`);
      } else {
        setLastFeedback(evaluation.message);
      }
    }
  };

  return {
    nodes,
    guesses,
    lastFeedback,
    showWinModal,
    setShowWinModal,
    activeIndex: activeIndex === -1 ? nodes.length : activeIndex,
    remainingCount,
    guessCount,
    revealedLetterCount,
    startNewChain,
    surrender,
    quit,
    submitGuess,
  };
}