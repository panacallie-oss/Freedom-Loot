/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSound } from "../utils/audio";
import { 
  X, 
  CheckCircle, 
  AlertCircle,
  RotateCw,
  Key,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Cpu,
  Copy,
  Check,
  Terminal,
  Activity,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import { VerificationCodeItem } from "../types";

interface ActiveVerificationModalProps {
  verification: VerificationCodeItem;
  onClose: () => void;
  onComplete: (pointsEarned: number) => void; // credits $1.00 (1000 pts) per solve
  soundMuted: boolean;
}

type ChallengeMode = "serial" | "mask" | "binary";

export function ActiveVerificationModal({ verification, onClose, onComplete, soundMuted }: ActiveVerificationModalProps) {
  // Session logs
  const [completedCount, setCompletedCount] = useState(0);
  const [sessionEarnings, setSessionEarnings] = useState(0);

  // General state
  const [mode, setMode] = useState<ChallengeMode>("serial");
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Challenge specifics
  const [generatedCode, setGeneratedCode] = useState("");
  const [userInput, setUserInput] = useState("");
  const [hint, setHint] = useState("");
  const [expectedAnswer, setExpectedAnswer] = useState("");

  useEffect(() => {
    generateNewCode();
  }, []);

  const generateNewCode = () => {
    setIsRefreshing(true);
    setStatus("idle");
    setErrorMessage("");
    setSuccessMessage("");
    setUserInput("");
    setCopied(false);

    // Pick random challenge mode
    const modes: ChallengeMode[] = ["serial", "mask", "binary"];
    const chosenMode = modes[Math.floor(Math.random() * modes.length)];
    setMode(chosenMode);

    if (chosenMode === "serial") {
      // e.g. VERIFY-A9B2-C834-D1
      const parts = [
        "SECURE",
        Math.random().toString(36).substring(2, 6).toUpperCase(),
        Math.random().toString(36).substring(2, 6).toUpperCase(),
        Math.random().toString(36).substring(2, 4).toUpperCase()
      ];
      const fullCode = parts.join("-");
      setGeneratedCode(fullCode);
      setExpectedAnswer(fullCode);
      setHint("Enter the exact alpha-numeric token displayed above.");
    } else if (chosenMode === "mask") {
      // e.g. KEY-8849-? with hint of what ? is
      const baseNum = Math.floor(Math.random() * 90) + 10; // 10 to 99
      const lastDigit = Math.floor(Math.random() * 9); // 0 to 8
      const sumHint = lastDigit + 1;
      setGeneratedCode(`HASH-${baseNum}00-[?]`);
      setExpectedAnswer(`HASH-${baseNum}00-${lastDigit}`);
      setHint(`Replace [?] with the single-digit value of: ${sumHint} - 1`);
    } else if (chosenMode === "binary") {
      // Convert a small number to binary
      const num = Math.floor(Math.random() * 12) + 4; // 4 to 15 (e.g. 8 is 1000)
      const binaryString = num.toString(2).padStart(4, "0");
      setGeneratedCode(`NODE-GATEWAY-${num}`);
      setExpectedAnswer(binaryString);
      setHint(`Enter the 4-bit binary representation of decimal number ${num} (e.g. 8 = 1000)`);
    }

    setTimeout(() => {
      setIsRefreshing(false);
      try {
        playSound("pop");
      } catch (e) {}
    }, 400);
  };

  const verifyCode = () => {
    setStatus("verifying");
    setErrorMessage("");

    setTimeout(() => {
      const cleanUser = userInput.trim().toUpperCase();
      const cleanExpected = expectedAnswer.trim().toUpperCase();
      const isCorrect = cleanUser === cleanExpected;

      if (isCorrect) {
        setStatus("success");
        setSuccessMessage("Security hand-shake confirmed! +$1.00 USD earned.");
        setCompletedCount((prev) => prev + 1);
        setSessionEarnings((prev) => prev + 1.00);
        
        try {
          playSound("success");
        } catch (e) {}

        // Add 1000 points = $1.00 USD to user's wallet
        onComplete(1000);
      } else {
        setStatus("error");
        setErrorMessage("Verification hash failed structural handshake sequence. Try again.");
        try {
          playSound("fail");
        } catch (e) {}
      }
    }, 800);
  };

  const handleCopy = () => {
    if (!generatedCode) return;
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    try {
      playSound("click");
    } catch(e){}
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-lg bg-zinc-950 border border-zinc-850 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto"
        id="active-verification-modal-frame"
      >
        {/* Dynamic laser-blue line decoration at top */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent blur-sm" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-zinc-900 bg-zinc-900/40">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-300 hover:text-white px-3 py-1.5 border border-zinc-805 rounded font-bold font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
              id="verification-nav-back-btn"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>BACK</span>
            </button>
            <div className="h-4 w-[1px] bg-zinc-850 select-none" />
            <div className="bg-zinc-900 p-2 border border-zinc-800 rounded-lg">
              <Key className="w-5 h-5 text-blue-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest text-white uppercase font-mono">
                SECURITY COMPLIANCE TERMINAL
              </h1>
              <p className="text-[10px] text-zinc-500 font-bold font-mono uppercase tracking-wider">
                UNLIMITED COGNITIVE KEY GENERATOR
              </p>
            </div>
          </div>

          <button 
            onClick={() => {
              try { playSound("click"); } catch(e){}
              onClose();
            }} 
            className="text-zinc-500 hover:text-white p-1 rounded hover:bg-zinc-900 cursor-pointer transition-colors"
            id="verification-header-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Real-time Session Accumulation Stats */}
        <div className="px-6 py-3 bg-zinc-905 border-b border-zinc-900 flex justify-between items-center text-xs font-mono">
          <div className="flex items-center gap-2 text-zinc-400">
            <Activity className="w-4 h-4 text-zinc-500" />
            <span>SOLVED THIS SESSION:</span>
            <span className="text-white font-extrabold">{completedCount}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-blue-950/40 border border-blue-900/60 px-2.5 py-1 rounded">
            <span className="text-zinc-500 font-bold text-[10px]">TOTAL VALUE:</span>
            <span className="text-emerald-400 font-extrabold font-mono">+${sessionEarnings.toFixed(2)} USD</span>
          </div>
        </div>

        {/* Modal Logic Body */}
        <div className="p-6 flex-1 flex flex-col justify-start">
          
          {/* Informational Guidance box */}
          <div className="mb-5 bg-zinc-900/35 border border-zinc-850 p-4 rounded-xl flex items-start gap-3">
            <Terminal className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-xs font-semibold text-white font-mono uppercase">Decipher system codes & earn</h2>
              <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                Confirm node handshakes below to unlock continuous developer incentives. Complete the task to generate and secure an instant, guaranteed <span className="text-emerald-400 font-bold">$1.00 USD</span> balance credit.
              </p>
            </div>
          </div>

          {/* Interactive Cryptographic display panel */}
          <div className="relative min-h-[170px] bg-zinc-900/50 border border-zinc-900 rounded-xl overflow-hidden flex flex-col justify-center items-center p-4">
            
            <AnimatePresence mode="wait">
              {isRefreshing ? (
                <motion.div 
                  key="code-loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-2 font-mono text-xs text-zinc-500"
                >
                  <RotateCw className="w-7 h-7 text-blue-400 animate-spin" />
                  <span>Requesting security compliance handshake hash...</span>
                </motion.div>
              ) : (
                <motion.div
                  key={mode + generatedCode}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="w-full flex flex-col items-center"
                >
                  
                  {/* Security Hash Box */}
                  <div className="relative w-full max-w-sm bg-neutral-950 border border-zinc-800 rounded-lg py-5 px-6 flex flex-col items-center justify-center font-mono shadow-inner mb-4">
                    <span className="text-[10px] text-zinc-500 absolute top-2 left-3 tracking-widest font-black uppercase">
                      GENERATED TOKEN
                    </span>

                    {mode === "serial" && (
                      <button 
                        onClick={handleCopy}
                        className="absolute top-2 right-2 p-1.5 bg-zinc-900 rounded border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-[9px] font-bold"
                        title="Copy security token to clipboard"
                      >
                        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copied ? "COPIED" : "COPY TOKEN"}</span>
                      </button>
                    )}

                    <div className="text-xl md:text-2xl font-black text-rose-400 tracking-wider text-center mt-3 select-all">
                      {generatedCode}
                    </div>

                    <div className="text-[9px] text-zinc-500 mt-2 tracking-widest text-center max-w-[280px]">
                      {hint}
                    </div>
                  </div>

                  {/* Input form */}
                  <div className="w-full max-w-sm">
                    <label className="block text-[9px] text-zinc-500 font-black tracking-widest uppercase mb-1.5 font-mono text-center">
                      INPUT COMPUTED HANDSHAKE CODE
                    </label>
                    <input
                      type="text"
                      autoFocus
                      value={userInput}
                      onChange={(e) => {
                        setUserInput(e.target.value);
                        if (status === "error") setStatus("idle");
                      }}
                      placeholder={mode === "serial" ? "Paste serial or type manually..." : "Enter verification key..."}
                      disabled={status === "verifying" || status === "success"}
                      className="w-full bg-zinc-950 border border-zinc-800 px-4 py-3 rounded-lg text-white font-mono text-center text-lg placeholder:font-sans focus:outline-none focus:border-zinc-500 disabled:opacity-50"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && userInput.trim() && status === "idle") {
                          verifyCode();
                        }
                      }}
                    />
                  </div>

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
                  <span>Broadcasting node verification hashes to ledger authorities...</span>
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

        {/* Modal Controls Footer */}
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
                onClick={generateNewCode}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-xs font-mono tracking-widest flex items-center gap-2 cursor-pointer shadow-[0_2px_12px_rgba(16,185,129,0.3)]"
              >
                Next Code (Unlimited)
                <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            ) : (
              <button
                onClick={verifyCode}
                disabled={
                  status === "verifying" || 
                  isRefreshing ||
                  !userInput.trim()
                }
                className="px-5 py-2.5 bg-zinc-200 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-650 disabled:cursor-not-allowed text-black font-black uppercase text-xs font-mono tracking-widest transition-colors cursor-pointer"
              >
                Submit Code
              </button>
            )}
          </div>
        </div>

      </motion.div>
    </div>
  );
}
