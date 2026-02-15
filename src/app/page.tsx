'use client';

import { useState } from 'react';
import PlayerSetup from '@/components/PlayerSetup';
import GameTimer from '@/components/GameTimer';
import { Player } from '@/types/game';

type GameScreen = 'setup' | 'playing';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('setup');
  const [gameConfig, setGameConfig] = useState<{
    players: Player[];
    timePerTurn: number;
  } | null>(null);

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
  };

  if (currentScreen === 'setup') {
    return (
      <PlayerSetup
        onStartGame={handleStartGame}
        initialPlayers={gameConfig?.players}
        initialTime={gameConfig?.timePerTurn}
        onResetAll={handleResetAll}
      />
    );
  }

  if (currentScreen === 'playing' && gameConfig) {
    return (
      <GameTimer
        players={gameConfig.players}
        timePerTurn={gameConfig.timePerTurn}
        onEndGame={handleEndGame}
      />
    );
  }

  return null;
}
