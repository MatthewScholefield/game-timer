# Game Turn Timer App

A beautiful, fully-functional turn timer application for board games, card games, and any multiplayer game that requires tracking individual player turn times.

## 🎯 Features Implemented

### ✅ Player Setup Screen
- Add/remove players (2-8 players supported)
- Custom player names with input validation
- **Per-Player Time Customization**: Enable handicap mode to give different time limits to each player
  - Toggle custom times on/off
  - Individual time controls for each player (+/- 10 seconds)
  - Visual handicap badges showing time differences
  - Quick reset to default time for any player
- Intuitive time slider for minutes (0-30) and seconds (0-59)
- Real-time time preview (MM:SS format)
- Minimum 10 seconds per turn validation
- Clean, modern card-based UI

### ✅ Active Timer Screen
- Large, prominent countdown timer display
- Visual progress bar showing time remaining
- Current player name and number indicator
- Turn counter (Player X of Y)
- **Custom time indicator**: Shows player's allocated time if different from default
- Pause/Resume functionality
- Next Player button to advance turns (automatically uses each player's custom time)
- End Game button to return to setup

### ✅ Visual & Audio Feedback
- **Warning State**: Orange color at 10 seconds remaining
- **Critical State**: Red color at 5 seconds remaining
- **Time's Up**: Flashing red background and pulsing timer
- **Sound Alerts**: Beep notifications at 10s, 5s, and 0s using Web Audio API
- Smooth transitions between players

### ✅ Keyboard Shortcuts
- **Space**: Pause/Resume timer
- **Enter**: Next Player
- **Escape**: End Game

### ✅ Responsive Design
- Mobile-friendly layout
- Works perfectly on tablets and desktops
- Touch-optimized controls

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **State Management**: React hooks (useState, useEffect, useRef)

## 📁 Project Structure

```
game-timer/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with metadata
│   │   ├── page.tsx             # Main app with screen routing
│   │   └── globals.css          # Global styles and Tailwind
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── PlayerSetup.tsx      # Player setup screen
│   │   └── GameTimer.tsx        # Active game timer screen
│   ├── types/
│   │   └── game.ts              # TypeScript type definitions
│   └── lib/
│       └── utils.ts             # Utility functions
├── PRD.md                       # Product Requirements Document
└── package.json
```

## 🎮 How to Use

1. **Setup Phase**:
   - Add player names (or use defaults)
   - Set the default time per turn using sliders
   - **Optional**: Enable "Custom Times Per Player" to set individual time limits:
     - Use +/- buttons to adjust each player's time in 10-second increments
     - Green badge indicates extra time (handicap advantage)
     - Orange badge indicates less time (handicap challenge)
     - Click "Reset" to return a player to the default time
   - Click "Start Game"

2. **Playing**:
   - Timer auto-starts for the current player with their assigned time
   - If a player has custom time, it shows next to their name
   - Watch for color changes as time runs low
   - Click "Next Player" (or press Enter) to advance
   - Use Pause/Resume as needed
   - Click "End Game" when done

3. **Keyboard Shortcuts** (for power users):
   - Space to pause/resume
   - Enter to skip to next player
   - Escape to end the game

## 🌐 Access the App

The development server is currently running at:

**Local**: http://localhost:3000
**Network**: http://192.0.0.2:3000

## 🛠️ Available Scripts

```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run start  # Start production server
npm run lint   # Run ESLint
```

## 🎨 Design Highlights

- **Clean UI**: Modern, minimalist design with card-based layouts
- **Visual Hierarchy**: Large timer, clear player indicators, intuitive controls
- **Color-Coded States**: Green (normal) → Orange (warning) → Red (critical)
- **Smooth Animations**: Progress bar, color transitions, pulsing alerts
- **Accessibility**: Keyboard navigation, screen reader support, proper contrast

## 📝 Notes

- Timer uses Web Audio API for sound notifications (no external dependencies)
- State is managed client-side only (no backend required)
- Responsive breakpoints optimized for mobile, tablet, and desktop
- All shadcn/ui components are fully customizable via Tailwind classes

## 🎯 Future Enhancement Ideas

From the PRD, Phase 2 features could include:
- Custom time per player
- Turn history and statistics
- Chess clock mode
- Cumulative time tracking
- Sound customization options
- Theme selection (light/dark)
- Game presets for quick setup

---

**Built with ❤️ using Next.js, TypeScript, and shadcn/ui**
