/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSound } from "../utils/audio";
import { 
  X, 
  CheckCircle, 
  AlertCircle,
  RotateCw,
  Lock,
  Cpu,
  ShieldCheck,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Activity,
  ArrowLeft
} from "lucide-react";
import { CaptchaItem } from "../types";

interface ActiveCaptchaModalProps {
  captcha: CaptchaItem;
  onClose: () => void;
  onComplete: (pointsEarned: number) => void; // credits $1.00 (1000 pts) per solve
  soundMuted: boolean;
}

type ChallengeType = "text" | "slider" | "math";

export function ActiveCaptchaModal({ captcha, onClose, onComplete, soundMuted }: ActiveCaptchaModalProps) {
  // Session tracking
  const [completedCount, setCompletedCount] = useState(0);
  const [sessionEarnings, setSessionEarnings] = useState(0);

  // Challenge state
  const [challengeType, setChallengeType] = useState<ChallengeType>("text");
  const [status, setStatus] = useState<"idle" | "success" | "error" | "verifying">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Alphanumeric Text Challenge
  const [textCode, setTextCode] = useState("");
  const [userInputText, setUserInputText] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Slider Cutout Challenge
  const [sliderValue, setSliderValue] = useState(0); // 0 to 100
  const [targetSliderPos, setTargetSliderPos] = useState(65); // target position percentage
  const [sliderOffset, setSliderOffset] = useState(0);

  // Math Challenge
  const [mathQuestion, setMathQuestion] = useState("");
  const [mathAnswer, setMathAnswer] = useState(0);
  const [userInputMath, setUserInputMath] = useState("");

  // Loading indicator for realism
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initialize first challenge
  useEffect(() => {
    generateNewChallenge();
  }, []);

  // Whenever textCode changes and challenge type is text, redraw canvas
  useEffect(() => {
    if (challengeType === "text" && textCode) {
      drawTextCaptcha();
    }
  }, [textCode, challengeType, isRefreshing]);

  // Generate characters excluding common ambiguous ones
  const generateRandomText = (length = 6) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let res = "";
    for (let i = 0; i < length; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return res;
  };

  const drawTextCaptcha = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Canvas background styling
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Fill background with a techy dark gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#09090b");
    grad.addColorStop(0.5, "#18181b");
    grad.addColorStop(1, "#09090b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background distortion grid
    ctx.strokeStyle = "rgba(63, 63, 70, 0.2)";
    ctx.lineWidth = 1;
    const gridSize = 15;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw random chaotic waves of lines (noise lines)
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.strokeStyle = i % 2 === 0 ? "rgba(16, 185, 129, 0.25)" : "rgba(59, 130, 246, 0.25)";
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.bezierCurveTo(
        Math.random() * canvas.width, Math.random() * canvas.height,
        Math.random() * canvas.width, Math.random() * canvas.height,
        Math.random() * canvas.width, Math.random() * canvas.height
      );
      ctx.stroke();
    }

    // Draw custom random noise rings
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.15)";
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        Math.random() * 8 + 2,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    // Draw distorted character labels
    ctx.textBaseline = "middle";
    const letterSpacing = canvas.width / (textCode.length + 1.2);
    
    for (let i = 0; i < textCode.length; i++) {
      const char = textCode[i];
      const fontSize = Math.floor(Math.random() * 8) + 26; // dynamic sizes
      ctx.font = `black ${fontSize}px "JetBrains Mono", Courier, monospace`;
      
      const charX = letterSpacing * (i + 0.6) + (Math.random() * 8 - 4);
      const charY = canvas.height / 2 + (Math.random() * 12 - 6);
      
      // Distort rotative angles
      const angle = (Math.random() * 40 - 20) * Math.PI / 180;
      
      ctx.save();
      ctx.translate(charX, charY);
      ctx.rotate(angle);
      
      // Dynamic color palette per letter
      const colors = ["#34d399", "#60a5fa", "#fbbf24", "#a78bfa", "#22d3ee", "#f43f5e"];
      ctx.fillStyle = colors[i % colors.length];
      
      // Add custom drop shadow for premium depth
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  };

  const generateNewChallenge = () => {
    setIsRefreshing(true);
    setStatus("idle");
    setErrorMessage("");
    setSuccessMessage("");
    setUserInputText("");
    setUserInputMath("");
    setSliderValue(0);

    // Pick random next category challenge
    const types: ChallengeType[] = ["text", "slider", "math"];
    const chosen = types[Math.floor(Math.random() * types.length)];
    setChallengeType(chosen);

    if (chosen === "text") {
      setTextCode(generateRandomText());
    } else if (chosen === "slider") {
      // Pick a random cutout value between 20% and 80%
      const targetPercent = Math.floor(Math.random() * 55) + 20;
      setTargetSliderPos(targetPercent);
      setSliderOffset(Math.floor(Math.random() * 8) - 4); // tiny target offset variation
    } else if (chosen === "math") {
      const num1 = Math.floor(Math.random() * 40) + 10;
      const num2 = Math.floor(Math.random() * 40) + 5;
      const ops = ["+", "-", "*"];
      const op = ops[Math.floor(Math.random() * ops.length)];
      
      let questionText = "";
      let ans = 0;
      if (op === "+") {
        questionText = `${num1} + ${num2}`;
        ans = num1 + num2;
      } else if (op === "-") {
        questionText = `${Math.max(num1, num2)} - ${Math.min(num1, num2)}`;
        ans = Math.max(num1, num2) - Math.min(num1, num2);
      } else {
        const factor1 = Math.floor(Math.random() * 11) + 2;
        const factor2 = Math.floor(Math.random() * 11) + 2;
        questionText = `${factor1} × ${factor2}`;
        ans = factor1 * factor2;
      }
      setMathQuestion(questionText);
      setMathAnswer(ans);
    }

    setTimeout(() => {
      setIsRefreshing(false);
      try {
        playSound("pop");
      } catch (e) {}
    }, 450);
  };

  const verifyChallenge = () => {
    setStatus("verifying");
    setErrorMessage("");

    setTimeout(() => {
      let isCorrect = false;

      if (challengeType === "text") {
        isCorrect = userInputText.trim().toLowerCase() === textCode.toLowerCase();
        if (!isCorrect) {
          setErrorMessage("Verification code incorrect. Please try again or refresh.");
        }
      } else if (challengeType === "slider") {
        // Allow a margin of error of +/- 3 percentage points
        const diff = Math.abs(sliderValue - targetSliderPos);
        isCorrect = diff <= 4;
        if (!isCorrect) {
          setErrorMessage("Puzzle target misaligned. Align the slider accurately.");
        }
      } else if (challengeType === "math") {
        const pVal = parseInt(userInputMath.trim(), 10);
        isCorrect = pVal === mathAnswer;
        if (!isCorrect) {
          setErrorMessage("Calculated answer is mathematically incorrect.");
        }
      }

      if (isCorrect) {
        setStatus("success");
        setSuccessMessage("Identity verified as Human! +$1.00 USD earned.");
        setCompletedCount((prev) => prev + 1);
        setSessionEarnings((prev) => prev + 1.00);
        
        try {
          playSound("success");
        } catch (e) {}

        // Credit real-time points. 1000 points = $1.00 USD
        onComplete(1000); 
      } else {
        setStatus("error");
        try {
          playSound("fail");
        } catch (e) {}
      }
    }, 850);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto"
        id="active-captcha-modal-frame"
      >
        {/* Decorative ambient top glow */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent blur-sm" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-zinc-900 bg-zinc-900/40">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-300 hover:text-white px-3 py-1.5 border border-zinc-805 rounded font-bold font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
              id="captcha-nav-back-btn"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>BACK</span>
            </button>
            <div className="h-4 w-[1px] bg-zinc-850 select-none" />
            <div className="bg-zinc-900 p-2 border border-zinc-800 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest text-white uppercase font-mono">
                LOOT CAPTCHA MATRIX
              </h1>
              <p className="text-[10px] text-zinc-500 font-bold font-mono uppercase tracking-wider">
                UNLIMITED COGNITIVE CHALLENGES
              </p>
            </div>
          </div>

          <button 
            onClick={() => {
              try { playSound("click"); } catch(e){}
              onClose();
            }} 
            className="text-zinc-500 hover:text-white p-1 rounded hover:bg-zinc-900 cursor-pointer transition-colors"
            id="captcha-header-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Session Stats Banner */}
        <div className="px-6 py-3 bg-zinc-900/60 border-b border-zinc-900 flex justify-between items-center text-xs font-mono">
          <div className="flex items-center gap-2 text-zinc-400">
            <Activity className="w-4 h-4 text-zinc-500 animate-pulse" />
            <span>SOLVED THIS SESSION:</span>
            <span className="text-white font-extrabold">{completedCount}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-900 px-2.5 py-1 rounded">
            <span className="text-zinc-500 font-bold text-[10px]">SESSION SUM:</span>
            <span className="text-emerald-400 font-extrabold font-mono">+${sessionEarnings.toFixed(2)} USD</span>
          </div>
        </div>

        {/* Modal Body / Active Challenge Section */}
        <div className="p-6 flex-1 flex flex-col justify-start">
          
          {/* Main instruction card */}
          <div className="mb-5 bg-zinc-900/35 border border-zinc-850 p-4 rounded-xl flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-xs font-semibold text-white font-mono uppercase">Loot verification dispatch</h2>
              <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                Confirm your biological human status below to bypass bot filters. Upon each verification, <span className="text-emerald-400 font-bold">$1.00 USD</span> is instantly credited to your available cashout wallet.
              </p>
            </div>
          </div>

          {/* Interactive Challenge Canvas Frame */}
          <div className="relative min-h-[170px] bg-zinc-900/50 border border-zinc-900 rounded-xl overflow-hidden flex flex-col justify-center items-center p-3">
            
            <AnimatePresence mode="wait">
              {isRefreshing ? (
                <motion.div 
                  key="loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-2 font-mono text-xs text-zinc-500"
                >
                  <RotateCw className="w-7 h-7 text-emerald-400 animate-spin" />
                  <span>Configuring custom matrix nodes...</span>
                </motion.div>
              ) : (
                <motion.div
                  key={challengeType}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="w-full flex flex-col items-center"
                >
                  
                  {/* TEXT CHALLENGE */}
                  {challengeType === "text" && (
                    <div className="flex flex-col items-center w-full">
                      <div className="relative border border-zinc-800 rounded-lg overflow-hidden shadow-inner mb-4">
                        <canvas 
                          ref={canvasRef} 
                          width={320} 
                          height={100} 
                          className="block"
                        />
                        <button
                          type="button"
                          onClick={generateNewChallenge}
                          className="absolute right-2 bottom-2 p-1.5 bg-black/60 rounded-full hover:bg-black/90 cursor-pointer border border-zinc-800 text-zinc-400 hover:text-white transition-all scale-90"
                          title="Generate new distorted text code"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-full max-w-sm">
                        <label className="block text-[9px] text-zinc-500 font-black tracking-widest uppercase mb-1.5 font-mono">
                          INPUT CAPTCHA CHARACTERS (CASE-INSENSITIVE)
                        </label>
                        <input
                          type="text"
                          autoFocus
                          value={userInputText}
                          onChange={(e) => {
                            setUserInputText(e.target.value);
                            if (status === "error") setStatus("idle");
                          }}
                          placeholder="e.g. jB4K8x"
                          disabled={status === "verifying" || status === "success"}
                          className="w-full bg-zinc-950 border border-zinc-800 px-4 py-3 rounded-lg text-white font-mono text-center text-lg tracking-[0.4em] uppercase placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-zinc-500 disabled:opacity-50"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && userInputText.trim() && status === "idle") {
                              verifyChallenge();
                            }
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* SLIDER PUZZLE CHALLENGE */}
                  {challengeType === "slider" && (
                    <div className="w-full max-w-sm flex flex-col items-center py-2">
                      <div className="text-zinc-500 text-[10px] font-mono mb-2 uppercase font-bold tracking-widest flex items-center gap-1">
                        Slide piece to align perfectly within match zone
                      </div>
                      
                      {/* Interactive block visualizer */}
                      <div className="relative w-full h-24 bg-zinc-950 border border-zinc-850 rounded-lg overflow-hidden mb-5">
                        
                        {/* Distortion Noise background */}
                        <div className="absolute inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
                        
                        {/* The Match Zone target marker */}
                        <div 
                          className="absolute top-0 bottom-0 border-l border-r border-dashed border-emerald-500 bg-emerald-500/10 flex items-center justify-center"
                          style={{ 
                            left: `${targetSliderPos}%`, 
                            width: "28px",
                            transform: "translateX(-14px)"
                          }}
                        >
                          <div className="w-1.5 h-full bg-emerald-400 opacity-40" />
                        </div>

                        {/* Interactive piece being offset by sliderValue */}
                        <div 
                          className="absolute top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 border border-blue-400 rounded-lg shadow-lg flex items-center justify-center transition-all cursor-ew-resize"
                          style={{ 
                            left: `${sliderValue}%`,
                            transform: "translate(-20px, -50%)"
                          }}
                        >
                          <Cpu className="w-5 h-5 text-white animate-pulse" />
                        </div>

                        <button
                          type="button"
                          onClick={generateNewChallenge}
                          className="absolute right-2 bottom-2 p-1.5 bg-black/60 rounded-full hover:bg-black/90 cursor-pointer border border-zinc-800 text-zinc-400 hover:text-white transition-all scale-90"
                          title="Generate new puzzle targets"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Actual Input Range Slider */}
                      <div className="w-full flex items-center gap-3">
                        <span className="text-[10px] text-zinc-600 font-mono font-bold font-mono">0%</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={sliderValue}
                          onChange={(e) => {
                            setSliderValue(Number(e.target.value));
                            if (status === "error") setStatus("idle");
                          }}
                          disabled={status === "verifying" || status === "success"}
                          className="flex-1 accent-emerald-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                        />
                        <span className="text-[10px] text-zinc-400 font-mono font-bold font-mono">{sliderValue}%</span>
                      </div>
                    </div>
                  )}

                  {/* MATHEMATICAL CRITICAL CHALLENGE */}
                  {challengeType === "math" && (
                    <div className="w-full max-w-sm flex flex-col items-center py-2">
                      <div className="text-zinc-500 text-[10px] font-mono mb-2.5 uppercase font-bold tracking-widest">
                        Quick Cryptographic Calculation Formula
                      </div>
                      
                      <div className="flex items-center justify-center gap-4 bg-zinc-950 border border-zinc-850 px-6 py-4 rounded-xl mb-4 font-mono">
                        <span className="text-2xl font-black text-rose-400 font-mono tracking-tighter">{mathQuestion}</span>
                        <span className="text-xl font-bold text-zinc-500">=</span>
                        <span className="text-xl font-black text-zinc-400">?</span>
                      </div>

                      <div className="w-full">
                        <label className="block text-[9px] text-zinc-500 font-black tracking-widest uppercase mb-1.5 font-mono text-center">
                          Input mathematically verified output
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            autoFocus
                            value={userInputMath}
                            onChange={(e) => {
                              setUserInputMath(e.target.value);
                              if (status === "error") setStatus("idle");
                            }}
                            placeholder="Enter result..."
                            disabled={status === "verifying" || status === "success"}
                            className="w-full bg-zinc-950 border border-zinc-800 px-4 py-3 rounded-lg text-white font-mono text-center text-lg placeholder:font-sans focus:outline-none focus:border-zinc-500"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && userInputMath.trim() && status === "idle") {
                                verifyChallenge();
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={generateNewChallenge}
                            className="absolute right-2.5 top-2.5 p-1.5 bg-neutral-900 rounded-md hover:bg-zinc-800 cursor-pointer border border-zinc-800 text-zinc-400 hover:text-white transition-all scale-95"
                            title="Generate new formula challenge"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Validation Feedback Dialogs */}
          <div className="mt-4 min-h-[44px]">
            <AnimatePresence mode="wait">
              {status === "verifying" && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-blue-400 text-xs font-mono bg-blue-950/20 border border-blue-900/60 p-2.5 rounded-lg"
                >
                  <RotateCw className="w-4 h-4 animate-spin text-blue-400 shrink-0" />
                  <span>Encrypting biometric nodes and validating token key...</span>
                </motion.div>
              )}

              {status === "error" && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-rose-400 text-xs font-mono bg-rose-950/35 border border-rose-900 px-3 py-2.5 rounded-lg"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}

              {status === "success" && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-emerald-400 text-xs font-mono bg-emerald-950/30 border border-emerald-900 px-3 py-2.5 rounded-lg"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{successMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4.5 border-t border-zinc-900 bg-zinc-900/40 flex items-center justify-between">
          <button
            onClick={() => {
              try { playSound("click"); } catch(e){}
              onClose();
            }}
            className="px-4 py-2 text-xs font-bold font-mono text-zinc-400 hover:text-white hover:bg-zinc-900 rounded cursor-pointer transition-colors"
          >
            Leave Terminal
          </button>

          <div className="flex gap-2">
            {status === "success" ? (
              <button
                onClick={generateNewChallenge}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-xs font-mono tracking-widest flex items-center gap-2 cursor-pointer shadow-[0_2px_12px_rgba(16,185,129,0.3)]"
              >
                Next Captcha (Unlimited)
                <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            ) : (
              <button
                onClick={verifyChallenge}
                disabled={
                  status === "verifying" || 
                  isRefreshing ||
                  (challengeType === "text" && !userInputText.trim()) ||
                  (challengeType === "math" && !userInputMath.trim())
                }
                className="px-5 py-2.5 bg-zinc-200 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-650 disabled:cursor-not-allowed text-black font-black uppercase text-xs font-mono tracking-widest transition-colors cursor-pointer"
              >
                Validate Identity
              </button>
            )}
          </div>
        </div>

      </motion.div>
    </div>
  );
}
