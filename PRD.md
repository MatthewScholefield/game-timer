# Game Turn Timer App - Product Requirements Document

## Overview
A streamlined turn timer application for board games, card games, and any multiplayer game that requires tracking individual player turn times.

## Target Users
- Board game enthusiasts
- Card game players
- Tournament organizers
- Casual game groups

## Core Features

### 1. Player Setup Screen
**Description**: Initial screen to configure players and timer settings

**Requirements**:
- Add multiple players (minimum 2, maximum 8)
- Input field for each player's name
- Remove player button (minimum 2 players must remain)
- Global time per turn setting (in minutes and seconds)
- Default time: 60 seconds
- Time range: 10 seconds to 30 minutes
- Start Game button to begin the timer

**UI Components**:
- Card-based layout
- Input fields with icons
- Add/Remove buttons with clear affordance
- Time selector with steppers
- Primary CTA button

### 2. Active Timer Screen
**Description**: Main game screen showing current turn and countdown

**Requirements**:
- Display current player's name prominently
- Large countdown timer (MM:SS format)
- Visual progress indicator (circular or bar)
- Current player highlight/identification
- "Next Player" button to advance turns
- "Pause/Resume" button to temporarily halt timer
- "End Game" button to return to setup

**UI Components**:
- Large, readable timer display
- Smooth countdown animation
- Player indicator (name + avatar/color)
- Control buttons (Next, Pause, End)
- Turn order indicator (e.g., "Player 3 of 5")

### 3. Timer Behavior
**Requirements**:
- Auto-start countdown for current player
- When time reaches 0:00:
  - Visual alert (red flashing, color change)
  - Optional sound notification
  - Timer stops at 0:00 (does not go negative)
  - "Next Player" button pulses to prompt action
- Manual "Next Player" advances to next player in rotation
- After last player, cycle back to first player
- Pause state preserves remaining time
- Resume continues from paused time

### 4. Visual & Audio Feedback
**Requirements**:
- Warning state at 10 seconds remaining (color change to orange)
- Critical state at 5 seconds remaining (color change to red)
- Time's up state: flashing red screen
- Optional beep sound at:
  - 10 seconds warning
  - 5 seconds warning
  - 0:00 (time's up)
- Smooth transitions between players

### 5. Additional Features
**Requirements**:
- Keyboard shortcuts:
  - Space: Pause/Resume
  - Enter/Return: Next Player
  - Escape: End Game
- Player turn history (optional): Show total time used per player
- Responsive design for mobile and desktop

## Technical Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: React hooks (useState, useEffect, useRef)
- **Icons**: Lucide React

## User Flow

### Primary Flow
1. User opens app → Player Setup Screen
2. User adds player names (or uses defaults: "Player 1", "Player 2")
3. User sets time per turn (or uses default: 60 seconds)
4. User clicks "Start Game"
5. Timer Screen appears with Player 1 active
6. Countdown begins automatically
7. Player takes turn
8. User clicks "Next Player" (or presses Enter)
9. Timer resets for Player 2, countdown begins
10. Repeat until game ends
11. User clicks "End Game" to return to setup

### Edge Cases
- **Browser refresh**: Show confirmation dialog if game in progress
- **Tab visibility**: Pause timer when tab loses focus (optional)
- **Time extension**: Add +10 seconds button (optional feature)

## Success Metrics
- Time to first game: < 30 seconds from page load
- Touch target size: Minimum 44x44px for mobile
- Timer accuracy: ±100ms
- Frame rate: 60fps for countdown animations

## Design Principles
1. **Minimal friction**: Get to game quickly with minimal setup
2. **Clear visibility**: Timer must be readable from 2-3 feet away
3. **Forgiving**: Easy to pause/resume, no accidental game-ending
4. **Responsive**: Works equally well on phone, tablet, desktop
5. **Accessible**: Keyboard navigation, screen reader support

## Future Enhancements (Phase 2)
- Custom time per player
- Turn history/statistics
- Different timer modes (chess clock, cumulative time)
- Sound customization
- Theme selection
- Game presets (quick setup for common games)
