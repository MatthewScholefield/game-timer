# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
npm run dev    # Start development server (Next.js 15)
npm run build  # Build for production
npm run start  # Start production server
npm run lint   # Run ESLint
```

**Note**: When developing, the dev server runs on http://localhost:3000. If the server was stopped, restart with `npm run dev` from the project root.

## Architecture Overview

This is a **client-side only** turn timer application built with Next.js 15 App Router. The app manages game state entirely in the browser with no backend.

### Core Application Flow

The app has two main screens managed by `src/app/page.tsx`:
1. **Setup Screen** (`PlayerSetup.tsx`) - Configure players and times
2. **Game Screen** (`GameTimer.tsx`) - Active countdown timer

**State Persistence**: When "End Game" is clicked, the game config (players, times) is preserved and passed back to the setup screen. This allows players to modify settings and start a new game without re-entering data. The "Reset All" button clears everything.

### Key Type Definitions (`src/types/game.ts`)

```typescript
interface Player {
  id: string;
  name: string;
  timePerTurn?: number; // undefined = use default time, Infinity = unlimited time
}

interface GameState {
  players: Player[];
  timePerTurn: number; // default time in seconds
  currentPlayerIndex: number;
  remainingTime: number;
  isPaused: boolean;
  gameStatus: 'setup' | 'playing' | 'paused';
}
```

**Important**: `timePerTurn` can be set to `Infinity` for unlimited time. Always check for this before doing time calculations or countdown logic.

### Component Architecture

**PlayerSetup (`src/components/PlayerSetup.tsx`)**
- Manages player list with add/remove (2-8 players)
- Supports **custom times per player** (handicap mode)
- **Long-press feature**: Hold the plus button (↑) for 2 seconds to set a player's time to `Infinity`
- Minus button from `Infinity` resets to default time
- Initializes with `initialPlayers` and `initialTime` props if coming from a completed game
- Validates minimum 10 seconds per turn (unless `Infinity`)

**GameTimer (`src/components/GameTimer.tsx`)**
- Displays countdown for current player
- Uses `getCurrentPlayerTime()` to get player's custom time or default
- **Stops countdown** when `remainingTime === Infinity`
- Shows blue ∞ symbol for infinite time, hides progress bar
- Plays warning beeps at 10s, 5s, and 0s using Web Audio API
- Keyboard shortcuts: Space (pause), Enter (next player), Escape (end game)

### Time Display Logic

**formatTime() function** (exists in both components):
```typescript
const formatTime = (seconds: number) => {
  if (seconds === Infinity) return '∞';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};
```

Always handle `Infinity` before doing arithmetic operations.

### Visual State System

Timer warning levels drive UI colors:
- `normal`: Default slate colors
- `warning` (≤10s): Orange
- `critical` (≤5s): Red
- `expired` (0s): Red with flashing animation

For infinite time, uses blue (`text-blue-600 dark:text-blue-400`).

### shadcn/ui Integration

UI components are in `src/components/ui/`. The app uses:
- `Button` - All action buttons
- `Card`, `CardContent`, `CardHeader`, `CardTitle`, `CardDescription` - Main layout
- `Input` - Player name inputs
- `Label` - Form labels
- `Slider` - Time adjustment sliders
- `Progress` - Progress bar (not used for infinite time)

Components follow Tailwind CSS v4 patterns. Modify styles directly with Tailwind classes.

### Audio Implementation

Uses **Web Audio API** directly (no external libraries):
- `playBeep()` function creates oscillator nodes
- Frequencies: 600Hz for warnings, 800Hz for next player, 400Hz for time's up
- Wrapped in try/catch for environments where audio is blocked
