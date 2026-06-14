/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { playSound } from "../utils/audio";
import { 
  Play, 
  Pause, 
  VolumeX, 
  Volume2, 
  Tv, 
  Video, 
  CheckCircle, 
  X, 
  Sparkles,
  TrendingUp,
  AlertCircle,
  ArrowLeft
} from "lucide-react";
import { VideoItem } from "../types";

interface ActiveVideoModalProps {
  video: VideoItem;
  onClose: () => void;
  onComplete: (points: number) => void;
  soundMuted: boolean;
}

export function ActiveVideoModal({ video, onClose, onComplete, soundMuted }: ActiveVideoModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(video.durationSeconds);
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  
  // Decorative state to make the player feel fully live and premium
  const [simulationSub, setSimulationSub] = useState("Initializing stream coordinates. Please stand by...");
  const [soundOn, setSoundOn] = useState(!soundMuted);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);

  // Subtitle timeline for high immersion and narrative design
  const subtitles = [
    { time: 15, text: "✨ Welcome to Freedom Loot Media Hub. This broadcast is sponsor-supported." },
    { time: 13, text: "🔋 Accelerate your cashout velocity with high-yield promotional trailers." },
    { time: 11, text: "💎 Guaranteed $1.00 USD instant credit will be unlocked." },
    { time: 8, text: "🚀 Ensure you keep this active tab open to track focus validation." },
    { time: 5, text: "🔥 Real-time micro-payout dispatched instantly upon secure stream finalization." },
    { time: 2, text: "🎉 Focus validated! Prepare to secure your $1.00 USD loot reward." },
    { time: 0, text: "✅ Stream complete. Click the button to claim your reward points!" }
  ];

  // Canvas-based retro neon visualizer to make the video feel fully simulated and interactive
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = canvas.offsetHeight || 220);

    let bars: { x: number; targetHeight: number; currentHeight: number; speed: number }[] = [];
    const barCount = 35;
    const spacing = 4;
    const barWidth = (width - spacing * (barCount - 1)) / barCount;

    for (let i = 0; i < barCount; i++) {
      bars.push({
        x: i * (barWidth + spacing),
        targetHeight: 5,
        currentHeight: 5,
        speed: 0.1 + Math.random() * 0.15
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background grid
      ctx.strokeStyle = "rgba(16, 185, 129, 0.03)";
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 20) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      // Draw particle nodes
      bars.forEach((bar, idx) => {
        if (isPlaying) {
          // Dynamic heights simulating audio/video spectrum
          if (Math.random() < 0.2) {
            bar.targetHeight = 10 + Math.random() * (height - 60);
          }
        } else {
          bar.targetHeight = 5;
        }

        // Smooth interpolation
        bar.currentHeight += (bar.targetHeight - bar.currentHeight) * bar.speed;

        // Gradient styling
        const grad = ctx.createLinearGradient(0, height, 0, height - bar.currentHeight);
        grad.addColorStop(0, "#10b981"); // emerald
        grad.addColorStop(0.5, "#34d399"); 
        grad.addColorStop(1, "#f59e0b"); // amber highlight

        ctx.fillStyle = grad;
        ctx.fillRect(bar.x, height - bar.currentHeight, barWidth, bar.currentHeight);

        // Ambient neon highlight on top of bars
        if (isPlaying) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#10b981";
          ctx.fillStyle = "#fff";
          ctx.fillRect(bar.x, height - bar.currentHeight - 2, barWidth, 2);
          ctx.shadowBlur = 0; // reset
        }
      });

      // Digital Scanline HUD lines
      ctx.fillStyle = "rgba(16, 185, 129, 0.05)";
      for (let y = 0; y < height; y += 4) {
        ctx.fillRect(0, y, width, 1);
      }

      // Scanning line overlay
      if (isPlaying) {
        const scanY = (Date.now() % 4000) / 4000 * height;
        ctx.fillStyle = "rgba(245, 158, 11, 0.15)";
        ctx.fillRect(0, scanY, width, 2);
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying]);

  // Handle countdown mechanics
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          const next = Math.max(0, prev - 1);
          // Calculate percentage complete
          const percentage = ((video.durationSeconds - next) / video.durationSeconds) * 100;
          setProgress(Math.round(percentage));

          // Set active subtitles based on timestamp
          const activeSub = subtitles.find(sub => next <= sub.time);
          if (activeSub) {
            setSimulationSub(activeSub.text);
          }

          // Trigger tick sound if sound is on
          if (soundOn && next > 0) {
            try {
              playSound("pop");
            } catch (e) {}
          }

          if (next === 0) {
            setIsFinished(true);
            setIsPlaying(false);
            if (soundOn) {
              playSound("success");
            }
          }

          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft, soundOn, video.durationSeconds]);

  // Handle Playback toggle
  const togglePlay = () => {
    playSound("click");
    setIsPlaying(!isPlaying);
  };

  const handleClaim = () => {
    if (!isFinished) return;
    playSound("cheer");
    onComplete(video.points);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-start sm:items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-zinc-950 border-4 border-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative my-auto"
      >
        {/* Top Header Rail */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-900 bg-zinc-950 w-full">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white px-3 py-1.5 border border-zinc-800 rounded font-bold font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              id="video-nav-back-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>BACK</span>
            </button>
            <div className="h-4 w-[1px] bg-zinc-850 select-none" />
            <div className="flex items-center space-x-2">
              <Video className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase font-mono">
                COMPANION SPONSOR STREAM
              </span>
            </div>
          </div>

          {!isFinished && (
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
              id="video-header-close-btn"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Video Content Grid */}
        <div className="p-6 space-y-5">
          {/* Main Title Banner */}
          <div>
            <div className="flex items-center justify-between font-mono mb-1">
              <span className="text-[9px] text-amber-450 font-extrabold uppercase tracking-widest">
                STREAMING REWARD SPONSORSHIP
              </span>
              <span className="text-emerald-400 text-xs font-black">
                Earn +$1.00 USD Guarantee
              </span>
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight font-mono">
              {video.title}
            </h3>
            <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
              {video.description}
            </p>
          </div>

          {/* Immersive Mock Screen Terminal */}
          <div className="relative border-4 border-zinc-900 bg-black rounded-2xl overflow-hidden h-64 flex flex-col justify-between p-4 shadow-inner group">
            {/* Aspect grid watermark */}
            <div className="absolute inset-0 bg-radial-gradient from-emerald-500/5 to-transparent pointer-events-none"></div>

            {/* Top HUD elements */}
            <div className="flex justify-between items-start z-10 font-mono text-[9px] text-zinc-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <span className="text-zinc-300 font-bold uppercase tracking-wider">LIVE RECPT FEED</span>
              </div>
              <div className="text-right">
                <div>FPS: 60.0 • PRO-RES ENCODED</div>
                <div className="text-emerald-400 font-bold">REWARD STACK: $1.00 USD</div>
              </div>
            </div>

            {/* Core Sound & Visualization Area */}
            <div className="absolute inset-0 top-8 bottom-12 flex items-center justify-center">
              <canvas ref={canvasRef} className="w-full h-full opacity-80" />
              
              {/* Overlaid Play/Pause graphics inside video window */}
              {!isPlaying && !isFinished && (
                <button
                  onClick={togglePlay}
                  className="bg-emerald-500 hover:bg-emerald-400 hover:scale-105 transition-all w-16 h-16 rounded-full flex items-center justify-center text-black z-20 shadow-[0_4px_20px_rgba(16,185,129,0.5)] cursor-pointer"
                >
                  <Play className="w-8 h-8 fill-black translate-x-0.5" />
                </button>
              )}

              {isFinished && (
                <div className="bg-emerald-950/80 border-2 border-emerald-500 p-4 rounded-xl flex flex-col items-center z-20 font-mono text-center max-w-xs shadow-2xl">
                  <CheckCircle className="w-8 h-8 text-emerald-400 mb-1.5 animate-bounce" />
                  <span className="text-xs font-black text-white uppercase tracking-tight">FOCUS RATING LOGGED</span>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-tight">
                    Loot packet dispatch cleared. Click the confirmation button below to cache points.
                  </p>
                </div>
              )}
            </div>

            {/* Narrative Subtitle Bar */}
            <div className="bg-zinc-950/90 border border-zinc-900 px-3 py-1.5 rounded-lg z-10 text-center font-mono">
              <span className="text-[10px] tracking-tight leading-relaxed text-zinc-300">
                {simulationSub}
              </span>
            </div>
          </div>

          {/* Active progress controls */}
          <div className="space-y-2.5 font-mono">
            <div className="flex items-center justify-between text-[10px] text-zinc-400">
              <button
                onClick={togglePlay}
                disabled={isFinished}
                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-500" />
                    <span>Pause Stream</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Resume Stream</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-3">
                {/* Audio speaker trigger */}
                <button
                  onClick={() => {
                    playSound("click");
                    setSoundOn(!soundOn);
                  }}
                  className="text-zinc-500 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  {soundOn ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Audio Active</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Muted</span>
                    </>
                  )}
                </button>

                <span>•</span>
                <span className="font-extrabold text-white">
                  {timeLeft} Seconds Remaining
                </span>
              </div>
            </div>

            {/* Heavy Progress Tracker */}
            <div className="h-4 bg-zinc-900 rounded-full overflow-hidden border-2 border-zinc-800 relative flex items-center">
              <motion.div
                className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 h-full rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
              <span className="absolute inset-0 text-[10px] font-black text-center flex items-center justify-center mix-blend-difference text-white">
                {progress}% VERIFIED
              </span>
            </div>
          </div>

          {/* Cheat Warning */}
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-950/20 border border-amber-900/40 rounded-xl font-mono text-[9px] text-amber-500">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            <span>FOCUS MANDATE: Fast-forwarding is inactive. The timer pauses automatically if you close or background the tab.</span>
          </div>
        </div>

        {/* Claim Footer actions */}
        <div className="bg-zinc-900/40 border-t border-zinc-900 p-5 mt-2 flex items-center justify-between gap-4 font-mono">
          <div className="text-left">
            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              INSTANT CREDIT VALUE
            </div>
            <div className="text-2xl font-black text-emerald-400 flex items-center gap-1">
              +${(video.points / 1000).toFixed(2)} USD
            </div>
          </div>

          {isFinished ? (
            <button
              id="claim-video-reward-btn"
              onClick={handleClaim}
              className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-xs tracking-widest hover:shadow-[0_4px_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              🚀 Claim $1.00 Reward
            </button>
          ) : (
            <button
              disabled
              className="px-6 py-3.5 bg-zinc-800 text-zinc-500 font-bold uppercase text-xs tracking-widest cursor-not-allowed border border-zinc-700"
            >
              Watch Video to Unlock
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
