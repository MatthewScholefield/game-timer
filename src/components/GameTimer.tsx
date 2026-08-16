'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Pause, Play, SkipForward, X } from 'lucide-react';
import { Player } from '@/types/game';

type Theme = 'system' | 'light' | 'dark';

interface GameTimerProps {
  players: Player[];
  timePerTurn: number;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onEndGame: () => void;
}

interface TimerState {
  currentIndex: number;
  remainingTime: number;
  isPaused: boolean;
  warningLevel: 'normal' | 'warning' | 'critical' | 'expired';
}

export default function GameTimer({ players, timePerTurn, theme, onThemeChange, onEndGame }: GameTimerProps) {
  // Get the time for the current player (custom or default)
  const getCurrentPlayerTime = useCallback((index: number): number => {
    return players[index]?.timePerTurn ?? timePerTurn;
  }, [players, timePerTurn]);

  const [timerState, setTimerState] = useState<TimerState>({
    currentIndex: 0,
    remainingTime: getCurrentPlayerTime(0),
    isPaused: false,
    warningLevel: 'normal',
  });

  const [isTimeUp, setIsTimeUp] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Warning sound effect (using Web Audio API)
  const playBeep = useCallback((frequency: number = 800, duration: number = 200) => {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (error) {
      // Audio not supported or blocked
      console.log('Audio not available');
    }
  }, []);

  // Determine warning level based on remaining time
  const getWarningLevel = useCallback((time: number): TimerState['warningLevel'] => {
    if (time <= 0) return 'expired';
    if (time <= 5) return 'critical';
    if (time <= 10) return 'warning';
    return 'normal';
  }, []);

  const togglePause = useCallback(() => {
    if (isTimeUp) return;
    setTimerState((prev) => ({ ...prev, isPaused: !prev.isPaused }));
  }, [isTimeUp]);

  const nextPlayer = useCallback(() => {
    setTimerState((prev) => {
      const nextIndex = (prev.currentIndex + 1) % players.length;
      const nextPlayerTime = getCurrentPlayerTime(nextIndex);
      setIsTimeUp(false);
      playBeep(800, 100);
      return {
        currentIndex: nextIndex,
        remainingTime: nextPlayerTime,
        isPaused: false,
        warningLevel: 'normal' as const,
      };
    });
  }, [players.length, getCurrentPlayerTime, playBeep]);

  // Timer effect
  useEffect(() => {
    // Don't run countdown for infinite time
    if (timerState.remainingTime === Infinity || timerState.isPaused || isTimeUp) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimerState((prev) => {
        const newTime = prev.remainingTime - 1;
        const newWarningLevel = getWarningLevel(newTime);

        // Play warning beeps
        if (newTime === 10 || newTime === 5) {
          playBeep(600, 150);
        } else if (newTime === 0) {
          playBeep(400, 300);
        }

        if (newTime <= 0) {
          setIsTimeUp(true);
          return { ...prev, remainingTime: 0, warningLevel: 'expired' };
        }

        return { ...prev, remainingTime: newTime, warningLevel: newWarningLevel };
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isPaused, isTimeUp, getWarningLevel, playBeep]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        nextPlayer();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onEndGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [togglePause, nextPlayer, onEndGame]);

  const currentPlayer = players[timerState.currentIndex];
  const currentPlayerTime = getCurrentPlayerTime(timerState.currentIndex);
  const hasCustomTime = currentPlayer.timePerTurn !== undefined;
  const isInfinite = timerState.remainingTime === Infinity;

  const getTimerColor = () => {
    if (isInfinite) return 'text-blue-600 dark:text-blue-400';
    if (isTimeUp) return 'text-red-600 animate-pulse';
    if (timerState.warningLevel === 'critical') return 'text-red-600';
    if (timerState.warningLevel === 'warning') return 'text-orange-600';
    return 'text-slate-900 dark:text-slate-100';
  };

  const getBgColor = () => {
    if (isTimeUp) return 'bg-red-50 dark:bg-red-950';
    if (timerState.warningLevel === 'critical') return 'bg-red-50 dark:bg-red-950/50';
    if (timerState.warningLevel === 'warning') return 'bg-orange-50 dark:bg-orange-950/50';
    return '';
  };

  const formatTime = (seconds: number) => {
    if (seconds === Infinity) return '∞';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progressPercent = isInfinite ? 100 : (timerState.remainingTime / currentPlayerTime) * 100;

  return (
    <div
      className={`min-h-screen flex items-center justify-center md:bg-gradient-to-br md:from-slate-50 md:to-slate-100 md:dark:from-slate-950 md:dark:to-slate-900 md:p-4 transition-colors duration-300 ${getBgColor()}`}
    >
      <Card className="w-full max-w-2xl max-md:border-0 max-md:shadow-none max-md:rounded-none shadow-xl relative">
        {/* End Game Button - top right corner */}
         <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
           <label htmlFor="game-theme-select" className="sr-only">Theme</label>
           <select
             id="game-theme-select"
             value={theme}
             onChange={(event) => onThemeChange(event.target.value as Theme)}
             className="h-9 rounded-md border border-input bg-background px-2 text-xs text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
           >
             <option value="system">System</option>
             <option value="light">Light</option>
             <option value="dark">Dark</option>
           </select>
         </div>

         <Button
           onClick={onEndGame}
          size="icon"
          variant="ghost"
          className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-destructive"
          title="End Game (Esc)"
        >
          <X className="w-5 h-5" />
        </Button>

        <CardContent className="p-8 space-y-8">
          {/* Player Info */}
          <div className="text-center space-y-2 relative">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
              {timerState.currentIndex + 1}
            </div>
            <h2 className="text-3xl font-bold">{currentPlayer.name}</h2>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <span>Player {timerState.currentIndex + 1} of {players.length}</span>
              {hasCustomTime && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-primary">
                    {formatTime(currentPlayerTime)}
                  </span>
                </>
              )}
            </div>
            {/* Paused badge - overlays in empty space when paused */}
            {timerState.isPaused && !isTimeUp && !isInfinite && (
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 text-lg font-semibold text-orange-600 dark:text-orange-400 animate-in fade-in duration-300">
                Paused
              </div>
            )}
          </div>

          {/* Timer Display */}
          <div className="text-center space-y-4">
            <div
              className={`text-8xl md:text-9xl font-mono font-bold tabular-nums transition-all duration-200 ${getTimerColor()} ${timerState.isPaused ? 'opacity-40' : ''}`}
            >
              {formatTime(timerState.remainingTime)}
            </div>

            {/* Progress Bar - hide for infinite */}
            {!isInfinite && (
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    isTimeUp
                      ? 'bg-red-600'
                      : timerState.warningLevel === 'critical'
                      ? 'bg-red-600'
                      : timerState.warningLevel === 'warning'
                      ? 'bg-orange-600'
                      : 'bg-primary'
                  } ${timerState.isPaused ? 'opacity-40' : ''}`}
                  style={{ width: `${Math.max(0, progressPercent)}%` }}
                />
              </div>
            )}

            {/* Status Messages */}
            {isInfinite && (
              <div className="text-xl font-semibold text-blue-600 dark:text-blue-400">
                ∞ No Time Limit
              </div>
            )}
            {isTimeUp && (
              <div className="text-xl font-semibold text-red-600 animate-pulse">
                Time&apos;s Up! ⏰
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={togglePause}
              disabled={isTimeUp || isInfinite}
              size="lg"
              variant="outline"
              className="h-16 text-lg"
            >
              {timerState.isPaused ? (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="w-5 h-5 mr-2" />
                  Pause
                </>
              )}
            </Button>

            <Button
              onClick={nextPlayer}
              size="lg"
              className={`h-16 text-lg ${isTimeUp ? 'animate-pulse' : ''}`}
            >
              <SkipForward className="w-5 h-5 mr-2" />
              Next Player
            </Button>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="text-center text-sm text-muted-foreground space-y-1">
            <p>Keyboard shortcuts:</p>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              <span>
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">Space</kbd> Pause/Resume
              </span>
              <span>
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">Enter</kbd> Next Player
              </span>
              <span>
                <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">Esc</kbd> End Game
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
