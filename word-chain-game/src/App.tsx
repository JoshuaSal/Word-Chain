import { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ModeSetupScreen } from './components/ModeSetupScreen';
import { GameHeader } from './components/GameHeader';
import { ChainBoard } from './components/ChainBoard';
import { GuessActionBar } from './components/GuessActionBar';
import { GuessHistoryList } from './components/GuessHistoryList';
import { WinModal } from './components/WinModal';
import { generateWordChain } from './game/chainGenerator';
import { processPlayerAnswer } from './game/answerProcessor';
import { useKeyboardOpen } from './hooks/useKeyboardOpen';

import type {
  ChainNode,
  GameMode,
  ScreenState,
  SubmittedGuess,
} from './types/game';

function buildChainNodes(words: string[]): ChainNode[] {
  return words.map((word, index) => ({
    index,
    word,
    solved: index === 0,
    revealed: index === 0,
  }));
}

export function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode>('lonely');
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [nodes, setNodes] = useState<ChainNode[]>([]);
  const [guesses, setGuesses] = useState<SubmittedGuess[]>([]);
  const [wrongGuessesOnWord, setWrongGuessesOnWord] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);

  const isKeyboardOpen = useKeyboardOpen();

  const startNewChain = () => {
    const generatedWords = generateWordChain(6);
    setNodes(buildChainNodes(generatedWords));
    setGuesses([]);
    setWrongGuessesOnWord(0);
    setLastFeedback(null);
    setShowWinModal(false);
    setScreen('guessing');
  };

  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    setScreen('mode-setup');
  };

  const handleSurrender = () => {
    setShowWinModal(false);
    setScreen('ended');
    setLastFeedback(
      'Surrendered — full chain revealed. Click Quit to return home.'
    );
  };

  const handleQuitToHome = () => {
    setNodes([]);
    setGuesses([]);
    setWrongGuessesOnWord(0);
    setLastFeedback(null);
    setShowWinModal(false);
    setScreen('home');
  };

  const handleGuessSubmit = (rawGuess: string) => {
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
        setScreen('ended');
        setLastFeedback(
          'Chain complete! Click Quit in the header to return home.'
        );
        setShowWinModal(true);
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

  const activeIndex = nodes.findIndex((n) => !n.solved && !n.revealed);
  const remainingCount = nodes.filter((n) => !n.solved && !n.revealed).length;
  const guessCount = guesses.length;
  const isEnded = screen === 'ended';

  const revealedLetterCount =
    (hintsEnabled ? 1 : 0) + Math.floor(wrongGuessesOnWord / 5);

  return (
    <main className={`app-shell ${isKeyboardOpen ? 'is-keyboard-open' : ''}`}>
      {screen === 'home' && <HomeScreen onSelectMode={handleSelectMode} />}

      {screen === 'mode-setup' && (
        <ModeSetupScreen
          mode={selectedMode}
          hintsEnabled={hintsEnabled}
          onToggleHints={setHintsEnabled}
          onStart={startNewChain}
          onBack={() => setScreen('home')}
        />
      )}

      {(screen === 'guessing' || screen === 'ended') && (
        <section className="screen-card game-screen">
          <GameHeader
            remainingCount={remainingCount}
            guessCount={guessCount}
            isEnded={isEnded}
            onSurrender={handleSurrender}
            onQuitToHome={handleQuitToHome}
          />

          <ChainBoard
            nodes={nodes}
            activeIndex={activeIndex === -1 ? nodes.length : activeIndex}
            revealedLetterCount={revealedLetterCount}
            revealAll={isEnded}
          />

          {lastFeedback && <p className="feedback-banner">{lastFeedback}</p>}

          <GuessActionBar
            disabled={isEnded}
            onSubmitGuess={handleGuessSubmit}
          />

          <GuessHistoryList guesses={guesses} />

          <WinModal
            isOpen={showWinModal}
            chainWords={nodes.map((node) => node.word)}
            guessCount={guessCount}
            onContinue={() => setShowWinModal(false)}
          />
        </section>
      )}
    </main>
  );
}

export default App;