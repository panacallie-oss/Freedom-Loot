/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { GameItem } from "../types";
import { playSound } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { Play, RotateCcw, Clock, Award, Star, AlertCircle, Zap, Crosshair, ArrowLeft } from "lucide-react";

interface ActiveGameModalProps {
  game: GameItem;
  onClose: () => void;
  onComplete: (points: number) => void;
  multiplier?: number;
}

export function ActiveGameModal({ game, onClose, onComplete, multiplier = 1 }: ActiveGameModalProps) {
  const [gameState, setGameState] = useState<"intro" | "countdown" | "playing" | "gameover" | "success">("intro");
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(game.playTimeSeconds);
  const [pointsEarned, setPointsEarned] = useState(0);

  // Bubble pop state
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number; color: string; size: number }>>([]);
  const [bubblesPopped, setBubblesPopped] = useState(0);
  const nextBubbleId = useRef(0);

  // Memory Matrix state
  const [gridSize] = useState(9); // 3x3 grid
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [matrixRound, setMatrixRound] = useState(1);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [acceptInput, setAcceptInput] = useState(false);
  const [livesLeft, setLivesLeft] = useState(3);

  // Timer reference
  const gameIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stop sound triggers/effects safely
  useEffect(() => {
    return () => {
      if (gameIntervalRef.current) {
        clearInterval(gameIntervalRef.current);
      }
    };
  }, []);

  // Starting game - Countdown setup
  const handleStartGame = () => {
    playSound("click");
    setGameState("countdown");
    setCountdown(3);

    const checkInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(checkInterval);
          startGameLoop();
          return 0;
        }
        playSound("click");
        return prev - 1;
      });
    }, 850);
  };

  const startGameLoop = () => {
    playSound("powerup");
    setGameState("playing");
    setTimeLeft(game.playTimeSeconds);
    setPointsEarned(0);

    if (game.type === "bubble") {
      setBubblesPopped(0);
      setBubbles([]);
      nextBubbleId.current = 0;
      // Spawn initial bubbles
      for (let i = 0; i < 5; i++) {
        spawnBubble();
      }
    } else {
      // Memory Matrix init
      setSequence([]);
      setPlayerSequence([]);
      setMatrixRound(1);
      setLivesLeft(3);
      generateAndPlaySequence(1);
    }

    // Start timer interval
    if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    gameIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
          handleGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Timer expires or gameplay ends
  const handleGameOver = () => {
    if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    
    // Calculate final points based on score
    let calculatedPoints = 0;
    if (game.type === "bubble") {
      // Base reward calibrated with dynamic multiplier percentage based on performance
      const completionRatio = Math.min(bubblesPopped / (game.clicksRequired || 15), 1);
      calculatedPoints = Math.round(game.baseReward * completionRatio);
      
      // Speed multiplier event
      if (bubblesPopped >= (game.clicksRequired || 15)) {
        calculatedPoints += 150; // Performance turbo bonus
      }
    } else {
      // Memory Matrix
      // 100 points per completed round up to baseReward max
      calculatedPoints = Math.min((matrixRound - 1) * 150 + (livesLeft * 50), game.baseReward);
    }

    if (calculatedPoints > 0) {
      playSound("cheer");
      const boostedPoints = Math.round(calculatedPoints * multiplier);
      setPointsEarned(boostedPoints);
      setGameState("success");
    } else {
      playSound("fail");
      setGameState("gameover");
    }
  };

  // --- NEON BUBBLE POP LOGIC ---
  const spawnBubble = () => {
    const margin = 10;
    const size = Math.floor(Math.random() * 25) + 38; // size in px
    const x = Math.floor(Math.random() * (100 - 2 * margin)) + margin; // percent
    const y = Math.floor(Math.random() * (100 - 2 * margin)) + margin; // percent
    const colors = ["#10b981", "#ef4444", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const id = nextBubbleId.current++;
    setBubbles((prev) => [...prev, { id, x, y, color: randomColor, size }]);
  };

  const handleBubbleClick = (id: number) => {
    playSound("pop");
    setBubblesPopped((prev) => {
      const incremented = prev + 1;
      const clicksNeeded = game.clicksRequired || 15;
      if (incremented >= clicksNeeded) {
        setTimeout(() => handleGameOver(), 300);
      }
      return incremented;
    });

    // Remove the popped bubble & spawn a new one
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setTimeout(() => {
      spawnBubble();
    }, 100);
  };

  // --- MEMORY MATRIX LOGIC ---
  const generateAndPlaySequence = (roundNum: number) => {
    setAcceptInput(false);
    setPlayerSequence([]);
    
    // Generate new sequence adding roundNum items
    const newLength = 2 + roundNum; // starts with 3
    const newSeq: number[] = [];
    for (let i = 0; i < newLength; i++) {
      newSeq.push(Math.floor(Math.random() * gridSize));
    }
    setSequence(newSeq);

    // Play sequence visually to player
    let idx = 0;
    const playNext = () => {
      if (idx < newSeq.length) {
        setActiveCell(newSeq[idx]);
        playSound("click");
        
        setTimeout(() => {
          setActiveCell(null);
          idx++;
          setTimeout(playNext, 250); // gap between flashes
        }, 550); // flash duration
      } else {
        setAcceptInput(true);
      }
    };

    setTimeout(() => {
      playNext();
    }, 600);
  };

  const handleCellClick = (cellIndex: number) => {
    if (!acceptInput) return;
    playSound("click");

    const newPlayerSeq = [...playerSequence, cellIndex];
    setPlayerSequence(newPlayerSeq);

    const currentVerifyIndex = newPlayerSeq.length - 1;
    
    // Check match correctness immediately
    if (newPlayerSeq[currentVerifyIndex] !== sequence[currentVerifyIndex]) {
      // Error made!
      playSound("fail");
      setLivesLeft((prev) => {
        const nextLives = prev - 1;
        if (nextLives <= 0) {
          setTimeout(() => handleGameOver(), 450);
        } else {
          // Restart current round with minor delay to avoid confusion
          setAcceptInput(false);
          setTimeout(() => {
            generateAndPlaySequence(matrixRound);
          }, 800);
        }
        return nextLives;
      });
      return;
    }

    // Correct hit! Check if complete
    if (newPlayerSeq.length === sequence.length) {
      playSound("powerup");
      // Advance to next round
      setMatrixRound((prev) => {
        const nextRound = prev + 1;
        // Max rounds capped for normal speed
        if (nextRound > 6) {
          setTimeout(() => handleGameOver(), 500);
        } else {
          setAcceptInput(false);
          setTimeout(() => {
            generateAndPlaySequence(nextRound);
          }, 1000);
        }
        return nextRound;
      });
    }
  };

  const clicksNeeded = game.clicksRequired || 15;
  const progressRatio = game.type === "bubble" ? Math.min(bubblesPopped / clicksNeeded, 1) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-xl overflow-hidden bg-zinc-950 rounded-3xl border-4 border-white shadow-[0_0_40px_rgba(16,185,129,0.15)] flex flex-col my-auto"
        id="game-modal-container"
      >
        {/* Game Title & Header Bar */}
        <div className="bg-zinc-900 px-6 py-4 border-b-2 border-zinc-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-300 hover:text-white px-3 py-1.5 rounded font-mono font-bold text-xs transition-colors border border-zinc-850 hover:border-zinc-700 cursor-pointer"
              id="game-nav-back-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>BACK</span>
            </button>
            <div className="h-4 w-[1px] bg-zinc-800 select-none" />
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="font-extrabold text-xs tracking-[0.15em] uppercase text-zinc-300 font-mono">
                FREEDOM MINI-GAME
              </span>
            </div>
          </div>
          <div className="bg-emerald-500 text-black font-black px-3 py-1 text-xs uppercase tracking-widest font-mono">
            MAX POTENTIAL: +{(game.baseReward / 1000).toFixed(2)} USD
          </div>
        </div>

        {/* Dynamic Game Screens */}
        <div className="p-6 flex-1 flex flex-col min-h-[440px] justify-between relative bg-black">
          
          {/* 1. INTRO SCREEN */}
          {gameState === "intro" && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-4 animate-pulse">
                {game.type === "bubble" ? <Crosshair className="w-8 h-8" /> : <Star className="w-8 h-8" />}
              </div>

              <h2 className="text-3xl font-black uppercase tracking-tight text-white mb-2 leading-tight">
                {game.title}
              </h2>
              <p className="text-zinc-400 text-sm max-w-md mb-6 leading-relaxed">
                {game.description}
              </p>

              <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8 text-left text-xs font-mono">
                <div className="bg-zinc-900/80 p-3 border border-zinc-800 rounded-lg">
                  <span className="text-zinc-500 block mb-0.5">EST. TIME</span>
                  <span className="text-zinc-200 font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    {game.playTimeSeconds} Seconds
                  </span>
                </div>
                <div className="bg-zinc-900/80 p-3 border border-zinc-800 rounded-lg">
                  <span className="text-zinc-500 block mb-0.5">DIFFICULTY</span>
                  <span className={`font-bold uppercase ${
                    game.difficulty === "Easy" ? "text-emerald-400" : game.difficulty === "Medium" ? "text-amber-400" : "text-rose-400"
                  }`}>{game.difficulty}</span>
                </div>
              </div>

              <div className="flex space-x-3 w-full max-w-sm">
                <button
                  id="game-cancel-btn"
                  onClick={onClose}
                  className="flex-1 py-3 text-sm text-zinc-400 hover:text-white font-semibold font-mono border-2 border-zinc-800 hover:border-zinc-700 bg-transparent transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="game-play-btn"
                  onClick={handleStartGame}
                  className="flex-2 py-3 bg-emerald-500 text-black hover:bg-emerald-400 text-sm font-black uppercase tracking-widest transition-all cursor-pointer shadow-[0_4px_14px_rgba(16,185,129,0.3)] active:scale-97"
                >
                  Start Mission
                </button>
              </div>
            </div>
          )}

          {/* 2. COUNTDOWN SCREEN */}
          {gameState === "countdown" && (
            <div className="flex-1 flex flex-col items-center justify-center bg-black">
              <motion.div
                key={countdown}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1.3 }}
                exit={{ opacity: 0, scale: 2 }}
                transition={{ duration: 0.4 }}
                className="text-8xl font-black text-emerald-500 font-mono tracking-tighter"
              >
                {countdown > 0 ? countdown : "GO!"}
              </motion.div>
              <span className="text-zinc-500 text-xs font-mono uppercase tracking-[0.3em] mt-8">Prepare your fingers</span>
            </div>
          )}

          {/* 3. ACTIVE GAMEPLAY */}
          {gameState === "playing" && (
            <div className="flex-1 flex flex-col justify-between h-full">
              {/* Gameplay Header */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900 text-xs font-mono">
                <div className="flex items-center space-x-4">
                  <span className="text-zinc-500">MISSION IN PROGRESS</span>
                  <div className="flex items-center gap-1 font-bold text-zinc-200">
                    <Clock className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                    <span className="text-sm font-bold text-rose-400">{timeLeft}s</span>
                  </div>
                </div>

                <div>
                  {game.type === "bubble" ? (
                    <span className="text-zinc-300 font-bold">
                      POPS: <span className="text-emerald-400 font-extrabold">{bubblesPopped}</span> / {clicksNeeded}
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">ROUND: <span className="text-emerald-400 font-extrabold">{matrixRound}</span></span>
                      <span className="text-zinc-500">|</span>
                      <span className="text-zinc-400">LIVES: <span className="text-rose-400 font-extrabold">{"❤️".repeat(livesLeft)}</span></span>
                    </div>
                  )}
                </div>
              </div>

              {/* GAME STAGE CONTAINER */}
              <div className="flex-1 relative bg-zinc-950/60 p-4 border border-zinc-900 rounded-2xl overflow-hidden my-4 min-h-[280px]">
                {game.type === "bubble" ? (
                  // BUBBLE STAGE
                  <div className="absolute inset-0 select-none">
                    <AnimatePresence>
                      {bubbles.map((bubble) => (
                        <motion.button
                          key={bubble.id}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 1.3, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          style={{
                            position: "absolute",
                            left: `${bubble.x}%`,
                            top: `${bubble.y}%`,
                            width: `${bubble.size}px`,
                            height: `${bubble.size}px`,
                            backgroundColor: bubble.color,
                            transform: "translate(-50%, -50%)"
                          }}
                          className="rounded-full shadow-[0_0_15px_rgba(255,255,255,0.25)] border-2 border-white/60 active:scale-90 transition-all focus:outline-none flex items-center justify-center cursor-pointer"
                          onClick={() => handleBubbleClick(bubble.id)}
                        >
                          <span className="text-[9px] text-white opacity-40 font-bold font-mono">POP</span>
                        </motion.button>
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  // MEMORY MATRIX STAGE
                  <div className="flex items-center justify-center h-full">
                    <div className="flex flex-col items-center">
                      {!acceptInput && (
                        <div className="text-[10px] text-emerald-400 font-mono tracking-[0.2em] mb-3 uppercase animate-pulse">
                          🔥 MEMORIZE THE PATTERN...
                        </div>
                      )}
                      {acceptInput && (
                        <div className="text-[10px] text-zinc-300 font-mono tracking-[0.2em] mb-3 uppercase font-extrabold flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-zinc-400" /> REPLICATE THE GRID!
                        </div>
                      )}
                      <div className="grid grid-cols-3 gap-2.5 max-w-[260px] w-full">
                        {Array.from({ length: gridSize }).map((_, index) => {
                          const isFlashing = activeCell === index;
                          const hasBeenSelected = playerSequence.includes(index) && acceptInput;
                          let cellBg = "bg-zinc-900 hover:bg-zinc-800 border-zinc-800";
                          if (isFlashing) {
                            cellBg = "bg-emerald-500 border-white scale-98 shadow-[0_0_20px_#10b981]";
                          } else if (hasBeenSelected) {
                            cellBg = "bg-emerald-950/70 border-emerald-500/80 text-emerald-300 scale-95";
                          }

                          return (
                            <button
                              key={index}
                              disabled={!acceptInput}
                              onClick={() => handleCellClick(index)}
                              className={`aspect-square rounded-xl border-2 transition-all p-2 flex items-center justify-center focus:outline-none ${cellBg} ${
                                acceptInput ? "cursor-pointer hover:border-zinc-500 active:scale-95" : "cursor-default"
                              }`}
                            >
                              <span className="text-[10px] font-mono text-zinc-600 block">{index + 1}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress visual tracker */}
              <div className="w-full">
                {game.type === "bubble" ? (
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mb-1">
                    <span>PROGRESS BAR</span>
                    <span className="font-extrabold text-emerald-400">{Math.round(progressRatio * 100)}%</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mb-1">
                    <span>COGNITIVE MATCH SCORE</span>
                    <span className="font-extrabold text-emerald-400">Round {matrixRound} Completion</span>
                  </div>
                )}
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                  <motion.div
                    className="h-full bg-emerald-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ 
                      width: game.type === "bubble" 
                        ? `${progressRatio * 100}%` 
                        : `${((matrixRound - 1) / 6) * 100}%` 
                    }}
                    transition={{ duration: 0.15 }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. SEVERE FAILED SCREEN */}
          {gameState === "gameover" && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20 mb-4 animate-shake">
                <AlertCircle className="w-8 h-8" />
              </div>

              <h2 className="text-3xl font-black uppercase tracking-tight text-white mb-2 font-mono">
                MISSION FAILED
              </h2>
              <p className="text-zinc-500 text-sm max-w-sm mb-6 font-mono">
                You didn't perform the minimum parameters to earn microcredits on this game. Practice makes perfect payouts!
              </p>

              <div className="flex space-x-3 w-full max-w-xs">
                <button
                  id="game-over-cancel-btn"
                  onClick={onClose}
                  className="flex-1 py-3 text-sm text-zinc-400 hover:text-white font-semibold font-mono border-2 border-zinc-800 hover:border-zinc-700 bg-transparent transition-all cursor-pointer"
                >
                  Quit Hub
                </button>
                <button
                  id="game-over-retry-btn"
                  onClick={handleStartGame}
                  className="flex-1 py-3 bg-white text-black hover:bg-neutral-200 text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
                >
                  Retry Game
                </button>
              </div>
            </div>
          )}

          {/* 5. SUCCESS & payout COLLECT SCREEN */}
          {gameState === "success" && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping opacity-25"></div>
                <div className="w-16 h-16 rounded-full bg-emerald-500 text-black flex items-center justify-center border-2 border-white scale-110">
                  <Award className="w-9 h-9 stroke-[2.5]" />
                </div>
              </div>

              <h2 className="text-4xl font-black uppercase tracking-tight text-white mb-2 leading-none font-mono">
                OPPORTUNITY COMPLETED!
              </h2>
              <p className="text-zinc-400 text-sm max-w-sm mb-6 font-mono">
                Interactive challenge secure. Dynamic pay ledger transaction generated.
              </p>

              <div className="bg-zinc-900 border-2 border-emerald-500/35 rounded-2xl py-4 px-8 mb-8 flex flex-col items-center shadow-[0_0_20px_rgba(16,185,129,0.15)]">
                <span className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold font-mono">Dynamic Pay Credit</span>
                <span className="text-5xl font-black text-emerald-400 font-mono tracking-tighter my-1">
                  +{(pointsEarned / 1000).toFixed(2)} USD
                </span>
                <span className="text-zinc-400 text-xs font-semibold font-mono">(BALANCE ACCREDITED)</span>
              </div>

              <button
                id="game-collect-done-btn"
                onClick={() => {
                  onComplete(pointsEarned);
                }}
                className="w-full max-w-sm py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg font-black uppercase tracking-widest active:scale-97 transition-all cursor-pointer shadow-lg"
              >
                Collect Dollars & Return
              </button>
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
