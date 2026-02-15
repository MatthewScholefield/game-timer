export interface Player {
  id: string;
  name: string;
  timePerTurn?: number; // Optional: if set, this player gets custom time. Use Infinity for unlimited time
}

export interface GameState {
  players: Player[];
  timePerTurn: number; // in seconds - default time for players without custom time
  currentPlayerIndex: number;
  remainingTime: number;
  isPaused: boolean;
  gameStatus: 'setup' | 'playing' | 'paused';
}

export interface PlayerStats {
  playerId: string;
  totalTimeUsed: number;
  turnsTaken: number;
}
