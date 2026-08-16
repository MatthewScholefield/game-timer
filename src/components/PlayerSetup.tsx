'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Plus, Minus, Play, Clock, ChevronDown, ChevronUp, RotateCcw, Undo2 } from 'lucide-react';
import { Player } from '@/types/game';

type Theme = 'system' | 'light' | 'dark';

interface PlayerSetupProps {
  onStartGame: (players: Player[], timePerTurn: number) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  initialPlayers?: Player[];
  initialTime?: number;
  onResetAll?: () => void;
  onChangeHasChanges?: (hasChanges: boolean) => void;
}

export default function PlayerSetup({
  onStartGame,
  theme,
  onThemeChange,
  initialPlayers,
  initialTime,
  onResetAll,
  onChangeHasChanges
}: PlayerSetupProps) {
  // Initialize with previous game data or defaults
  const [players, setPlayers] = useState<Player[]>(() => {
    if (initialPlayers && initialPlayers.length >= 1) {
      return initialPlayers;
    }
    return [];
  });

  const [useCustomTimes, setUseCustomTimes] = useState(() => {
    // Check if any player has custom time
    return initialPlayers?.some(p => p.timePerTurn !== undefined) ?? false;
  });

  // For the slider, track time in 15-second increments
  const [timeSliderMax, setTimeSliderMax] = useState(120); // Initial max: 30 minutes (120 * 15s)
  const [timeInIncrements, setTimeInIncrements] = useState(() => {
    if (initialTime) {
      return Math.floor(initialTime / 15);
    }
    return 4; // 1 minute = 4 increments of 15s
  });

  // Derived time values from slider
  const totalSeconds = timeInIncrements * 15;
  const defaultTimeMinutes = Math.floor(totalSeconds / 60);
  const defaultTimeSeconds = totalSeconds % 60;

  // Notify parent when state changes from default
  useEffect(() => {
    if (!onChangeHasChanges) return;
    const hasChanges = players.length > 0 || timeInIncrements !== 4;
    onChangeHasChanges(hasChanges);
  }, [players, timeInIncrements, onChangeHasChanges]);

  // Long press tracking
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const focusPlayerIdRef = useRef<string | null>(null);
  const playerRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  const addPlayer = () => {
    if (players.length >= 8) return;
    const newPlayer: Player = {
      id: Date.now().toString(),
      name: '',
    };
    setPlayers([...players, newPlayer]);
    focusPlayerIdRef.current = newPlayer.id;
    requestAnimationFrame(() => {
      const input = playerRefs.current.get(newPlayer.id);
      if (input) input.focus();
    });
  };

  const removePlayer = (id: string) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  const updatePlayerName = (id: string, name: string) => {
    setPlayers(players.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const updatePlayerTime = (id: string, time: number) => {
    setPlayers(players.map((p) => (p.id === id ? { ...p, timePerTurn: time } : p)));
  };

  const adjustPlayerTime = (id: string, delta: number) => {
    const player = players.find((p) => p.id === id);
    if (!player) return;

    // If currently infinite and pressing minus, go back to default
    if (player.timePerTurn === Infinity && delta < 0) {
      updatePlayerTime(id, defaultTimeMinutes * 60 + defaultTimeSeconds);
      return;
    }

    // If pressing plus on infinite, do nothing
    if (player.timePerTurn === Infinity && delta > 0) {
      return;
    }

    const currentTime = player.timePerTurn ?? defaultTimeMinutes * 60 + defaultTimeSeconds;

    // Can't adjust from infinite with delta
    if (currentTime === Infinity) return;

    const defaultTotalTime = defaultTimeMinutes * 60 + defaultTimeSeconds;
    const newTime = Math.max(10, Math.min(1800, currentTime + delta));

    // If new time equals default, remove the custom time
    if (newTime === defaultTotalTime) {
      setPlayers(players.map((p) => (p.id === id ? { ...p, timePerTurn: undefined } : p)));
    } else {
      updatePlayerTime(id, newTime);
    }
  };

  const extendMaxTime = () => {
    setTimeSliderMax(timeSliderMax * 2);
  };

  const resetMaxTime = () => {
    setTimeSliderMax(120);
    setTimeInIncrements(Math.min(timeInIncrements, 120));
  };

  const setPlayerInfinite = (id: string) => {
    updatePlayerTime(id, Infinity);
  };

  // Long press handlers
  const startLongPress = (id: string) => {
    const timer = setTimeout(() => {
      setPlayerInfinite(id);
    }, 2000); // 2 seconds
    setLongPressTimer(timer);
  };

  const cancelLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  const clearPlayerTime = (id: string) => {
    setPlayers(players.map((p) => (p.id === id ? { ...p, timePerTurn: undefined } : p)));
  };

  const handleStartGame = () => {
    const validPlayers = players.filter((p) => p.name.trim() !== '');
    if (validPlayers.length >= 1) {
      const defaultTime = defaultTimeMinutes * 60 + defaultTimeSeconds;
      onStartGame(validPlayers, defaultTime);
    }
  };

  const formatTime = (seconds: number) => {
    if (seconds === Infinity) return '∞';
    if (!isFinite(seconds)) return '∞';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const allPlayersValid = players.filter((p) => p.name.trim() !== '').length >= 1;
  const defaultTotalTime = defaultTimeMinutes * 60 + defaultTimeSeconds;

  // Check if all players have valid times (Infinity is valid)
  const allPlayersHaveValidTime = players.every((p) => {
    const time = p.timePerTurn ?? defaultTotalTime;
    return time === Infinity || time >= 10;
  });

  return (
    <div className="min-h-screen flex items-center justify-center md:bg-gradient-to-br md:from-slate-50 md:to-slate-100 md:dark:from-slate-950 md:dark:to-slate-900 md:p-4 md:py-8">
      <div className="w-full max-w-3xl">
        <Card className="max-md:border-0 max-md:shadow-none max-md:rounded-none shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-4xl font-bold">Game Turn Timer</CardTitle>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Label htmlFor="theme-select" className="text-sm text-muted-foreground">Theme</Label>
            <select
              id="theme-select"
              value={theme}
              onChange={(event) => onThemeChange(event.target.value as Theme)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <CardDescription className="text-lg">
            {initialPlayers ? 'Modify settings and start a new game' : 'Set up players and customize time per turn'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Players Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-semibold">Players ({players.length}/8)</Label>
              <Button
                onClick={addPlayer}
                disabled={players.length >= 8}
                size="sm"
                variant="outline"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Player
              </Button>
            </div>

            <div className="space-y-3">
              {players.map((player, index) => {
                const playerTime = player.timePerTurn ?? defaultTotalTime;
                const isCustom = player.timePerTurn !== undefined;
                const isInfinite = playerTime === Infinity;
                const timeDiff = isInfinite ? Infinity : playerTime - defaultTotalTime;
                const isMoreTime = timeDiff > 0 && timeDiff !== Infinity;

                return (
                  <div key={player.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-semibold shrink-0">
                        {index + 1}
                      </div>
                      <Input
                        ref={(ref) => {
                          if (ref) playerRefs.current.set(player.id, ref);
                        }}
                        value={player.name}
                        onChange={(e) => updatePlayerName(player.id, e.target.value)}
                        placeholder="Enter player name"
                        className="flex-1"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            // Add a new player below the current one
                            if (players.length < 8) {
                              const newPlayer: Player = {
                                id: Date.now().toString(),
                                name: '',
                              };
                              const newPlayers = [...players];
                              newPlayers.splice(index + 1, 0, newPlayer);
                              setPlayers(newPlayers);
                              focusPlayerIdRef.current = newPlayer.id;
    requestAnimationFrame(() => {
      const input = playerRefs.current.get(newPlayer.id);
      if (input) input.focus();
    });
                            }
                          } else if (e.key === 'Backspace' && player.name === '') {
                            e.preventDefault();
                            // Remove this player if it's empty
                            const newPlayers = players.filter((p) => p.id !== player.id);
                            setPlayers(newPlayers);
                            // Focus the previous player's input
                            const prevIndex = Math.max(0, index - 1);
                            const prevPlayer = newPlayers[prevIndex];
                            if (prevPlayer) {
                              focusPlayerIdRef.current = prevPlayer.id;
                              requestAnimationFrame(() => {
                                const input = playerRefs.current.get(prevPlayer.id);
                                if (input) input.focus();
                              });
                            }
                          }
                        }}
                      />
                      <Button
                        onClick={() => removePlayer(player.id)}
                        size="icon"
                        variant="ghost"
                        className="shrink-0"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Individual Player Time Controls */}
                    {useCustomTimes && (
                      <div className="ml-10 flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                        <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className={`text-2xl font-mono font-bold tabular-nums ${isInfinite ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                          {formatTime(playerTime)}
                        </span>

                        {/* Handicap Badge */}
                        {isCustom && !isInfinite && (
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              isMoreTime
                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                : 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
                            }`}
                          >
                            {timeDiff > 0 ? `+${timeDiff}s` : `${timeDiff}s`}
                          </span>
                        )}

                        {isInfinite && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            ∞ Infinite
                          </span>
                        )}

                        <div className="flex items-center gap-1 ml-auto">
                          {isCustom && (
                            <Button
                              onClick={() => clearPlayerTime(player.id)}
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs"
                            >
                              Reset
                            </Button>
                          )}
                          <Button
                            onClick={() => adjustPlayerTime(player.id, -10)}
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0"
                            disabled={!isInfinite && playerTime <= 10}
                          >
                            <ChevronDown className="w-3 h-3" />
                          </Button>
                          <Button
                            onMouseDown={() => startLongPress(player.id)}
                            onMouseUp={cancelLongPress}
                            onMouseLeave={cancelLongPress}
                            onTouchStart={() => startLongPress(player.id)}
                            onTouchEnd={cancelLongPress}
                            onClick={() => adjustPlayerTime(player.id, 10)}
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0"
                            disabled={isInfinite}
                          >
                            <ChevronUp className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Times Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <div className="space-y-1">
              <Label htmlFor="custom-times" className="text-base font-semibold">Individual Player Times</Label>
              <p className="text-sm text-muted-foreground">
                Give different time limits to each player
              </p>
            </div>
            <Switch
              id="custom-times"
              checked={useCustomTimes}
              onCheckedChange={(checked) => {
                setUseCustomTimes(checked);
                // Clear all custom times when disabling
                if (!checked) {
                  setPlayers(players.map((p) => ({ ...p, timePerTurn: undefined })));
                }
              }}
            />
          </div>

          {/* Default Time Settings */}
          <div className="space-y-4 p-6 bg-slate-50 dark:bg-slate-900 rounded-lg transition-all">
            <Label className="text-lg font-semibold">
              {useCustomTimes ? 'Default Time per Turn' : 'Time per Turn'}
            </Label>

            <div className="text-center">
              <div className="text-5xl font-mono font-bold tabular-nums">
                {formatTime(defaultTotalTime)}
              </div>
              {useCustomTimes && (
                <p className="text-sm text-muted-foreground mt-2">
                  Used for players without custom times
                </p>
              )}
            </div>

            {/* Single slider with 15-second increments */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>15s</span>
                <span>{formatTime(timeSliderMax * 15)}</span>
              </div>
              <Slider
                min={1}
                max={timeSliderMax}
                step={1}
                value={[timeInIncrements]}
                onValueChange={(value) => setTimeInIncrements(value[0])}
                className="cursor-pointer"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  15-second increments
                </span>
                {timeSliderMax > 120 && (
                  <Button
                    onClick={resetMaxTime}
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs text-muted-foreground"
                  >
                    <Undo2 className="w-3 h-3 mr-1" />
                    Reset max
                  </Button>
                )}
              </div>

              {/* Show extend button when at max */}
              {timeInIncrements >= timeSliderMax && timeSliderMax < 480 && (
                <Button
                  onClick={extendMaxTime}
                  variant="outline"
                  size="sm"
                  className="w-full text-sm"
                >
                  Extend maximum to {formatTime(timeSliderMax * 2 * 15)}
                </Button>
              )}

              {timeSliderMax >= 480 && (
                <p className="text-xs text-center text-muted-foreground">
                  Maximum time reached (2 hours)
                </p>
              )}
            </div>
          </div>

          {/* Start Button */}
          <Button
            onClick={handleStartGame}
            disabled={!allPlayersValid || !allPlayersHaveValidTime}
            size="lg"
            className="w-full text-lg h-14"
          >
            <Play className="w-5 h-5 mr-2" />
            Start Game
          </Button>

          {!allPlayersValid && (
            <p className="text-sm text-center text-muted-foreground">
              Please add at least 1 player with a name
            </p>
          )}
          {!allPlayersHaveValidTime && allPlayersValid && (
            <p className="text-sm text-center text-muted-foreground">
              Each player must have at least 10 seconds per turn
            </p>
          )}

          {/* Reset All - subtle footer action */}
          {onResetAll && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                onClick={onResetAll}
                variant="ghost"
                size="sm"
                className="w-full gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset All
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      {/* Spacer to maintain consistent height when Reset All button is hidden */}
      {!onResetAll && <div className="h-[80px]" />}
      </div>
    </div>
  );
}
