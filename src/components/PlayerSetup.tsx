'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Plus, Minus, Play, Clock, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { Player } from '@/types/game';

interface PlayerSetupProps {
  onStartGame: (players: Player[], timePerTurn: number) => void;
  initialPlayers?: Player[];
  initialTime?: number;
  onResetAll?: () => void;
}

export default function PlayerSetup({
  onStartGame,
  initialPlayers,
  initialTime,
  onResetAll
}: PlayerSetupProps) {
  // Initialize with previous game data or defaults
  const [players, setPlayers] = useState<Player[]>(() => {
    if (initialPlayers && initialPlayers.length >= 1) {
      return initialPlayers;
    }
    return [
      { id: '1', name: '' },
    ];
  });

  const [useCustomTimes, setUseCustomTimes] = useState(() => {
    // Check if any player has custom time
    return initialPlayers?.some(p => p.timePerTurn !== undefined) ?? false;
  });

  const [defaultTimeMinutes, setDefaultTimeMinutes] = useState(() => {
    if (initialTime) {
      return Math.floor(initialTime / 60);
    }
    return 1;
  });

  const [defaultTimeSeconds, setDefaultTimeSeconds] = useState(() => {
    if (initialTime) {
      return initialTime % 60;
    }
    return 0;
  });

  // Long press tracking
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [focusPlayerId, setFocusPlayerId] = useState<string | null>(null);
  const playerRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  // Focus on the newly added player
  useEffect(() => {
    if (focusPlayerId) {
      const input = playerRefs.current.get(focusPlayerId);
      if (input) {
        input.focus();
        setFocusPlayerId(null);
      }
    }
  }, [focusPlayerId, players.length]);

  const addPlayer = () => {
    if (players.length >= 8) return;
    const newPlayer: Player = {
      id: Date.now().toString(),
      name: '',
      timePerTurn: useCustomTimes ? defaultTimeMinutes * 60 + defaultTimeSeconds : undefined,
    };
    setPlayers([...players, newPlayer]);
    setFocusPlayerId(newPlayer.id);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 1) return;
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

    const newTime = Math.max(10, Math.min(1800, currentTime + delta));
    updatePlayerTime(id, newTime);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 py-8">
      <Card className="w-full max-w-3xl shadow-xl">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex-1" />
            <CardTitle className="text-4xl font-bold flex-1 text-center">Game Turn Timer</CardTitle>
            <div className="flex-1 flex justify-end">
              {onResetAll && (
                <Button
                  onClick={onResetAll}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All
                </Button>
              )}
            </div>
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
                const isLessTime = timeDiff < 0;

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
                            e.currentTarget.blur();
                          }
                        }}
                      />
                      <Button
                        onClick={() => removePlayer(player.id)}
                        disabled={players.length <= 1}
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
                                : isLessTime
                                ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {timeDiff > 0 ? `+${timeDiff}s` : timeDiff < 0 ? `${timeDiff}s` : 'default'}
                          </span>
                        )}

                        {isInfinite && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            ∞ Infinite
                          </span>
                        )}

                        <div className="flex items-center gap-1 ml-auto">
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
              <Label className="text-base font-semibold">Custom Times Per Player</Label>
              <p className="text-sm text-muted-foreground">
                Enable to give different time limits to each player (handicap mode)
              </p>
            </div>
            <Button
              onClick={() => setUseCustomTimes(!useCustomTimes)}
              variant={useCustomTimes ? 'default' : 'outline'}
              size="lg"
            >
              {useCustomTimes ? 'Enabled' : 'Enable'}
            </Button>
          </div>

          {/* Default Time Settings */}
          <div
            className={`space-y-4 p-6 bg-slate-50 dark:bg-slate-900 rounded-lg transition-all ${
              useCustomTimes ? 'opacity-60' : ''
            }`}
          >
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

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="minutes">Minutes</Label>
                  <span className="text-2xl font-semibold tabular-nums">{defaultTimeMinutes}</span>
                </div>
                <Slider
                  id="minutes"
                  min={0}
                  max={30}
                  step={1}
                  value={[defaultTimeMinutes]}
                  onValueChange={(value) => setDefaultTimeMinutes(value[0])}
                  className="cursor-pointer"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="seconds">Seconds</Label>
                  <span className="text-2xl font-semibold tabular-nums">{defaultTimeSeconds}</span>
                </div>
                <Slider
                  id="seconds"
                  min={0}
                  max={59}
                  step={5}
                  value={[defaultTimeSeconds]}
                  onValueChange={(value) => setDefaultTimeSeconds(value[0])}
                  className="cursor-pointer"
                />
              </div>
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
        </CardContent>
      </Card>
    </div>
  );
}
