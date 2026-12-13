import { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ModeSetupScreen } from './components/ModeSetupScreen';
import type { GameMode, ScreenState } from './types/game';

export function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode>('lonely');
  const [hintsEnabled, setHintsEnabled] = useState(true);

  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    setScreen('mode-setup');
  };

  const handleStart = () => {
    setScreen('generating');
  };

  return (
    <main>
      {screen === 'home' && <HomeScreen onSelectMode={handleSelectMode} />}

      {screen === 'mode-setup' && (
        <ModeSetupScreen
          mode={selectedMode}
          hintsEnabled={hintsEnabled}
          onToggleHints={setHintsEnabled}
          onStart={handleStart}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'generating' && (
        <section className="screen-card">
          <p>
            Generating <strong>{selectedMode}</strong> board (Hints:{' '}
            {hintsEnabled ? 'ON' : 'OFF'})...
          </p>
          <button
            type="button"
            className="back-button"
            onClick={() => setScreen('home')}
          >
            Back to Home
          </button>
        </section>
      )}
    </main>
  );
}

export default App;