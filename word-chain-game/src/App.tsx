import { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ModeSetupScreen } from './components/ModeSetupScreen';
import { GameHeader } from './components/GameHeader';
import { ChainBoard } from './components/ChainBoard';
import { GuessActionBar } from './components/GuessActionBar';
import { GuessHistoryList } from './components/GuessHistoryList';
import { WinModal } from './components/WinModal';
import { useKeyboardOpen } from './hooks/useKeyboardOpen';
import { useLonelyGame } from './hooks/useLonelyGame';

import type { GameMode, ScreenState } from './types/game';

export function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode>('lonely');
  const [hintsEnabled, setHintsEnabled] = useState(true);

  const isKeyboardOpen = useKeyboardOpen();

  const {
    nodes,
    guesses,
    lastFeedback,
    showWinModal,
    setShowWinModal,
    activeIndex,
    remainingCount,
    guessCount,
    revealedLetterCount,
    startNewChain,
    surrender,
    quit,
    submitGuess,
  } = useLonelyGame({
    hintsEnabled,
    onGameEnd: () => setScreen('ended'),
    onQuitToHome: () => setScreen('home'),
  });

  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    setScreen('mode-setup');
  };

  const handleStartGame = () => {
    startNewChain();
    setScreen('guessing');
  };

  const isEnded = screen === 'ended';

  return (
    <main className={`app-shell ${isKeyboardOpen ? 'is-keyboard-open' : ''}`}>
      {screen === 'home' && <HomeScreen onSelectMode={handleSelectMode} />}

      {screen === 'mode-setup' && (
        <ModeSetupScreen
          mode={selectedMode}
          hintsEnabled={hintsEnabled}
          onToggleHints={setHintsEnabled}
          onStart={handleStartGame}
          onBack={() => setScreen('home')}
        />
      )}

      {(screen === 'guessing' || screen === 'ended') && (
        <section className="screen-card game-screen">
          <GameHeader
            remainingCount={remainingCount}
            guessCount={guessCount}
            isEnded={isEnded}
            onSurrender={surrender}
            onQuitToHome={quit}
          />

          <ChainBoard
            nodes={nodes}
            activeIndex={activeIndex}
            revealedLetterCount={revealedLetterCount}
            revealAll={isEnded}
          />

          {lastFeedback && <p className="feedback-banner">{lastFeedback}</p>}

          <GuessActionBar
            disabled={isEnded}
            onSubmitGuess={submitGuess}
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