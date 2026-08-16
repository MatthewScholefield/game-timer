'use client';

import { useEffect, useState } from 'react';
import PlayerSetup from '@/components/PlayerSetup';
import GameTimer from '@/components/GameTimer';
import { Player } from '@/types/game';

type GameScreen = 'setup' | 'playing';
type Theme = 'system' | 'light' | 'dark';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('setup');
  const [gameConfig, setGameConfig] = useState<{
    players: Player[];
    timePerTurn: number;
  } | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [hasChanges, setHasChanges] = useState(false);
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('game-timer-theme') as Theme | null;
    if (savedTheme === 'system' || savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      root.classList.toggle('dark', theme === 'dark' || (theme === 'system' && mediaQuery.matches));
      root.style.colorScheme = theme === 'system' ? 'light dark' : theme;
    };

    applyTheme();
    if (theme !== 'system') return;

    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  const handleThemeChange = (nextTheme: Theme) => {
    setTheme(nextTheme);
    window.localStorage.setItem('game-timer-theme', nextTheme);
  };

  const handleStartGame = (players: Player[], timePerTurn: number) => {
    setGameConfig({ players, timePerTurn });
    setCurrentScreen('playing');
  };

  const handleEndGame = () => {
    // Keep the game config and just return to setup screen
    setCurrentScreen('setup');
  };

  const handleResetAll = () => {
    // Clear all data and return to default state
    setGameConfig(null);
    setCurrentScreen('setup');
    setHasChanges(false);
    // Force PlayerSetup to remount with fresh state
    setResetKey(prev => prev + 1);
  };

  if (currentScreen === 'setup') {
    return (
         <PlayerSetup
           key={resetKey}
           theme={theme}
           onThemeChange={handleThemeChange}
           onStartGame={handleStartGame}
        initialPlayers={gameConfig?.players}
        initialTime={gameConfig?.timePerTurn}
        onResetAll={hasChanges ? handleResetAll : undefined}
        onChangeHasChanges={setHasChanges}
      />
    );
  }

  if (currentScreen === 'playing' && gameConfig) {
    return (
       <GameTimer
         players={gameConfig.players}
         timePerTurn={gameConfig.timePerTurn}
         theme={theme}
         onThemeChange={handleThemeChange}
         onEndGame={handleEndGame}
      />
    );
  }

  return null;
}
