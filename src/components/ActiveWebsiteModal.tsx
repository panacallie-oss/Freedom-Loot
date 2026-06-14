/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSound } from "../utils/audio";
import { 
  X, 
  CheckCircle, 
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Lock,
  Globe,
  Loader2,
  ExternalLink,
  Cpu,
  Leaf,
  Database,
  ShieldCheck,
  TrendingUp,
  MousePointerClick
} from "lucide-react";
import { WebsiteItem } from "../types";

interface ActiveWebsiteModalProps {
  website: WebsiteItem;
  onClose: () => void;
  onComplete: (points: number) => void;
  soundMuted: boolean;
}

export function ActiveWebsiteModal({ website, onClose, onComplete, soundMuted }: ActiveWebsiteModalProps) {
  const [timeLeft, setTimeLeft] = useState(website.durationSeconds);
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isBrowserLoading, setIsBrowserLoading] = useState(true);
  const [clicksCounter, setClicksCounter] = useState(0);
  const [browserHistory, setBrowserHistory] = useState<string[]>([website.url]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Auto-fades-in the loading screen first for realism
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBrowserLoading(false);
      try {
        playSound("powerup");
      } catch (e) {}
    }, 1200);
    return () => clearTimeout(timer);
  }, [website.id]);

  // Main ticker countdown
  useEffect(() => {
    if (isBrowserLoading) return;

    let timer: NodeJS.Timeout;
    if (timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          const next = Math.max(0, prev - 1);
          const percentage = ((website.durationSeconds - next) / website.durationSeconds) * 100;
          setProgress(Math.round(percentage));

          if (!soundMuted && next > 0) {
            try {
              playSound("pop");
            } catch (e) {}
          }

          if (next === 0) {
            setIsFinished(true);
            try {
              playSound("success");
            } catch (e) {}
          }

          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isBrowserLoading, timeLeft, soundMuted, website.durationSeconds]);

  const handleClaim = () => {
    if (!isFinished) return;
    try {
      playSound("cheer");
    } catch (e) {}
    onComplete(website.points);
  };

  const handleInteraction = (itemActionName: string) => {
    if (isFinished) return;
    setClicksCounter((prev) => prev + 1);
    try {
      playSound("click");
    } catch (e) {}
  };

  // Render different rich mockup tabs matching sponsor identity
  const renderSimulatedWebpage = () => {
    switch (website.id) {
      case "web_techpulse":
        return (
          <div className="space-y-6 text-zinc-300">
            {/* Tech Hero block */}
            <div className="p-5 bg-gradient-to-r from-blue-950/30 to-zinc-900 border border-blue-900/30 rounded-2xl">
              <div className="flex items-center gap-2 mb-2 font-mono">
                <Cpu className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider">EXCLUSIVE INTERVIEW</span>
                <span className="text-zinc-600 font-bold">•</span>
                <span className="text-[9px] text-zinc-500">2 min read</span>
              </div>
              <h4 className="text-lg font-extrabold text-white leading-tight">
                Neural Hyper-Chips Leap past standard Floating-Point Caps
              </h4>
              <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed">
                Silicon researchers successfully verified stable 9.8 GHz clocks in liquid-nitrogen cooled testbeds. The benchmark marks a new record for autonomous AI modeling workloads.
              </p>
              <button 
                onClick={() => handleInteraction("read_article_1")}
                className="mt-3 text-[10px] uppercase font-bold text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Read Full Breakthrough Study</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Simulated Grid of secondary items */}
            <div className="grid grid-cols-2 gap-3.5">
              {[
                { title: "Metaverse Frame-Rates Doubled", desc: "Adaptive shaders minimize edge-aliasing pixels by 75%.", category: "Virtual Reality" },
                { title: "Edge Relays Clear Latency Bottleneck", desc: "New optical routing hops skip traditional DNS resolved stacks.", category: "Network Latencing" }
              ].map((article, idx) => (
                <div 
                  key={idx} 
                  onClick={() => handleInteraction(`read_article_grid_${idx}`)}
                  className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all cursor-pointer group"
                >
                  <span className="text-[8px] font-mono text-zinc-500 uppercase font-black block mb-1">
                    {article.category}
                  </span>
                  <h5 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {article.title}
                  </h5>
                  <p className="text-[10px] text-zinc-400 mt-1 lines-clamp-2 leading-snug">
                    {article.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Metrics ticker */}
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex items-center justify-between font-mono text-[9px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>INDEX_STREAMS: ON-LINE</span>
              </span>
              <span>VERIFICATION DEPTH: 100%</span>
              <span className="text-zinc-500">ENGAGEMENT CLICKS: {clicksCounter}</span>
            </div>
          </div>
        );

      case "web_ecogreen":
        return (
          <div className="space-y-6 text-zinc-300">
            {/* Green Header Banner */}
            <div className="flex items-center justify-between p-4 bg-emerald-950/20 border-l-4 border-emerald-500 rounded-r-2xl">
              <div>
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest block mb-0.5">
                  ECO-SOCIETY CARBON AUDIT
                </span>
                <h4 className="text-md font-bold text-white uppercase tracking-tight">
                  Your Digital Footprint Index
                </h4>
              </div>
              <Leaf className="w-8 h-8 text-emerald-400 animate-pulse" />
            </div>

            {/* Carbon Counter Interactive Simulation */}
            <div className="bg-zinc-90 w-full p-5 rounded-2xl border border-zinc-800 space-y-4">
              <div className="text-center">
                <span className="text-[10px] font-mono uppercase text-zinc-500">SAVED AMBIENT EMISSIONS</span>
                <div className="text-4xl font-extrabold text-emerald-400 font-mono mt-0.5">
                  {(2.42 + (clicksCounter * 0.15)).toFixed(2)} <span className="text-sm font-semibold">G_CO₂</span>
                </div>
                <p className="text-[10px] text-zinc-400 font-mono mt-1">
                  Click green habits below to simulate offsetting digital carbon output!
                </p>
              </div>

              {/* Eco tips trigger */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: "Dark Mode Always On", savings: "0.15g / hr", desc: "Saves OLED backplane strain" },
                  { label: "Limit High-Def Streams", savings: "0.45g / hr", desc: "Restricts server transcode heavy loads" },
                  { label: "Suspend Stale Tabs", savings: "0.22g / hr", desc: "Bypasses duplicate RAM refresh polls" },
                  { label: "Opt-out tracking cookies", savings: "0.10g / hr", desc: "Blocks extra database server hits" }
                ].map((tip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleInteraction(`eco_tip_${idx}`)}
                    className="p-3 bg-zinc-900 border border-zinc-800 hover:border-emerald-500 text-left rounded-xl transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {tip.label}
                      </span>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950 px-1 py-0.5 rounded">
                        +{tip.savings}
                      </span>
                    </div>
                    <span className="text-[9px] text-zinc-500 block mt-1 leading-snug">{tip.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case "web_gigacloud":
        return (
          <div className="space-y-5 text-zinc-300 font-mono">
            {/* Visualizer header */}
            <div className="flex items-center justify-between p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-tight">CLUSTER_ZONE: DE_FRANKFURT_B</h4>
                  <p className="text-[8px] text-zinc-500">API CHANNELS • STANDALONE INGRESS</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[9px] text-emerald-400 font-bold">ACTIVE</span>
              </div>
            </div>

            {/* Cloud hardware metrics */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { name: "CPU COMPUTE LOAD", value: `${Math.min(99, 42 + clicksCounter * 4)}%`, rating: "HEURISTIC EXCEL" },
                { name: "SINK NETWORK THROTT", value: "0.12 ms/G", rating: "IDEAL BANDWIDTH" },
                { name: "SYSTEM RAM RESERVES", value: "14.2 GB", rating: "88% POOL ALLOC" }
              ].map((metric, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleInteraction(`cloud_metric_${idx}`)}
                  className="p-3 bg-zinc-950 border border-zinc-900 hover:border-indigo-500 text-left rounded-xl transition-all cursor-pointer text-[10px]"
                >
                  <span className="text-[8px] text-zinc-500 block uppercase font-bold">{metric.name}</span>
                  <div className="text-base font-black text-indigo-400 mt-1 mb-0.5">{metric.value}</div>
                  <span className="text-[7px] text-zinc-400 uppercase tracking-widest">{metric.rating}</span>
                </div>
              ))}
            </div>

            {/* Cloud active server lists */}
            <div className="space-y-2 bg-zinc-900/30 border border-zinc-800 rounded-xl p-4">
              <div className="text-[9px] text-zinc-400 uppercase font-black pb-2 border-b border-zinc-800 flex justify-between">
                <span>Active Endpoint Gateway Nodes</span>
                <span className="text-zinc-500">Click node to inspect latency</span>
              </div>
              <div className="space-y-1.5 text-[10px] pt-2">
                {[
                  { node: "NODE_AMSTERDAM_GW", latency: "14ms", status: "ONLINE", load: "34%" },
                  { node: "NODE_SINGAPORE_GW", latency: "182ms", status: "ONLINE", load: "78%" },
                  { node: "NODE_SAN_JOSE_GW", latency: "42ms", status: "ONLINE", load: "12%" }
                ].map((srv, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleInteraction(`server_gateway_${idx}`)}
                    className="flex justify-between items-center py-1 border-b border-zinc-900/50 hover:bg-zinc-950/40 p-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-zinc-300">{srv.node}</span>
                    <div className="flex gap-4">
                      <span>LOAD: <b className="text-zinc-200">{srv.load}</b></span>
                      <span>LATENCY: <b className="text-indigo-400">{srv.latency}</b></span>
                      <span className="text-emerald-400 font-bold">{srv.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "web_cryptosafe":
        return (
          <div className="space-y-6 text-zinc-300">
            {/* Crypto Shield Graphic header */}
            <div className="p-5 bg-gradient-to-br from-amber-950/20 to-zinc-950 border border-amber-900/30 rounded-2xl flex gap-4">
              <ShieldCheck className="w-12 h-12 text-amber-500 shrink-0 animate-pulse mt-1" />
              <div>
                <span className="text-[8px] font-mono text-amber-400 font-black tracking-widest uppercase block mb-1">
                  SECURE VAULT ACQUISITION MANUAL
                </span>
                <h4 className="text-base font-black text-white uppercase tracking-tight">
                  How trustless Cold Keys block remote intercept agents
                </h4>
                <p className="text-[11px] text-zinc-400 mt-1 lines-clamp-3 leading-relaxed">
                  Cryptographic offline wallets (hardware ledgers) operate sandboxed environments completely decoupled from physical internet relays. Seed words remain memory-isolated inside physical secure enclaves.
                </p>
              </div>
            </div>

            {/* Quick interactive secure key setup builder */}
            <div className="space-y-3 p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl font-mono text-[10px]">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">
                Offline Security Setup checklist (Click to Complete)
              </span>
              {[
                { label: "1. Generate 24 random seed words entirely off-grid", checked: clicksCounter >= 1 },
                { label: "2. Hammer seed phrases into physical metal plate slots", checked: clicksCounter >= 2 },
                { label: "3. Establish localized 8-digit numeric password pin on microchip", checked: clicksCounter >= 3 },
                { label: "4. Store back-up vault copies across multiple coordinates", checked: clicksCounter >= 4 }
              ].map((step, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleInteraction(`crypto_step_${idx}`)}
                  className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    step.checked 
                      ? "bg-amber-950/15 border-amber-500/50 text-white shadow-inner" 
                      : "bg-zinc-950/40 border-zinc-900 text-zinc-400 hover:border-zinc-800"
                  }`}
                >
                  <span>{step.label}</span>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                    step.checked ? "bg-amber-500 text-black font-extrabold" : "bg-zinc-800 text-zinc-500"
                  }`}>
                    {step.checked ? "RESOLVED" : "INCOMPLETE"}
                  </span>
                </div>
              ))}
            </div>

            {/* Informational Warning footer */}
            <div className="p-3.5 bg-rose-950/20 border border-rose-900/30 rounded-xl flex gap-2 font-mono text-[9px] text-rose-300">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span><b>CRITICAL SECURITY HAZARD:</b> Never capture digital screenshots of backup phrases. Cloud sync services often run surveillance scraping tools and index text vectors. Keep physical copies paper-ink verified only.</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <Globe className="w-12 h-12 text-zinc-600 mx-auto animate-bounce mb-3" />
            <h4 className="text-sm font-bold text-white uppercase">Loading Sponsor Stream...</h4>
            <p className="text-[11px] text-zinc-500 mt-1">Authenticating routing nodes on secure gateway ports...</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-start sm:items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-zinc-950 border-4 border-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl relative flex flex-col my-auto"
      >
        {/* Core Browser Window Header Layout Wrapper */}
        <div className="bg-zinc-900 border-b-2 border-zinc-850 p-4 shrink-0 flex flex-col gap-3">
          {/* Top Title/Mac controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  try { playSound("click"); } catch(e){}
                  onClose();
                }}
                className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-300 hover:text-white px-2.5 py-1 border border-zinc-800 rounded font-bold font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                id="website-nav-back-btn"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BACK</span>
              </button>
              <div className="h-4 w-[1px] bg-zinc-800 select-none" />
              {/* Fake Chrome window dots */}
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-[9px] text-zinc-500 font-mono font-bold tracking-widest uppercase">
                CO-SPONSOR VERIFIED INSTANT PORT
              </span>
            </div>

            {/* Exit trigger if not verified yet, or verified */}
            {!isFinished ? (
              <button
                onClick={() => {
                  try {
                    playSound("click");
                  } catch (e) {}
                  onClose();
                }}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <span className="bg-emerald-500 text-black text-[9px] font-black px-2 py-0.5 rounded font-mono tracking-widest uppercase animate-pulse">
                PASSED FOCUS TEST
              </span>
            )}
          </div>

          {/* Browser Address controls with navigation bar */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-1 text-zinc-500 font-mono text-xs">
              <button 
                onClick={() => { try { playSound("click"); } catch(e){} }} 
                className="hover:text-zinc-200 p-1 rounded hover:bg-zinc-800 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => { try { playSound("click"); } catch(e){} }} 
                className="hover:text-zinc-200 p-1 rounded hover:bg-zinc-850 cursor-not-allowed opacity-40" 
                disabled
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => {
                  try { playSound("powerup"); } catch(e){}
                  setIsBrowserLoading(true);
                  setTimeout(() => setIsBrowserLoading(false), 900);
                }} 
                className="hover:text-zinc-200 p-1 rounded hover:bg-zinc-800 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Simulated Address bar */}
            <div className="flex-1 flex items-center bg-zinc-950 border border-zinc-800 px-3.5 py-1.5 rounded-xl text-xs font-mono text-zinc-400 select-all font-semibold">
              <Lock className="w-3.5 h-3.5 text-emerald-400 mr-2 shrink-0" />
              <span className="text-zinc-600 mr-0.5">https://</span>
              <span className="text-zinc-200 flex-1 truncate">{website.url.replace("https://", "")}</span>
              <span className="text-[10px] bg-emerald-950/80 text-emerald-400 font-bold px-1.5 rounded py-0.5 ml-2 font-mono text-[8px] uppercase tracking-wider">
                SSL VALIDATED
              </span>
            </div>
          </div>
        </div>

        {/* Browser viewport area */}
        <div className="bg-zinc-950 max-h-[420px] overflow-y-auto p-6 relative min-h-[300px]">
          <AnimatePresence mode="wait">
            {isBrowserLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center p-6 text-center"
              >
                <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-3.5" />
                <span className="text-xs text-zinc-400 uppercase tracking-widest font-mono font-bold">
                  Resolving secure server routing tunnels...
                </span>
                <p className="text-[10px] text-zinc-600 font-mono mt-1 max-w-sm">
                  Allocating connection proxy vectors with SSL root certification handshakes. Stand by.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="webpage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Simulated interactive page banner */}
                <div className="mb-4">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    SPONSOR BROADCAST SUITE
                  </span>
                  <h3 className="text-xl font-extrabold text-white uppercase tracking-tight">
                    {website.title}
                  </h3>
                  <p className="text-[11px] text-zinc-400 leading-relaxed max-w-xl">
                    {website.description}
                  </p>
                </div>

                {renderSimulatedWebpage()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Verification Ticker & Warning Panel */}
        <div className="bg-zinc-900 border-t border-zinc-850 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 font-mono">
          <div className="flex flex-col">
            <span className="text-[8px] text-zinc-500 font-black tracking-widest uppercase">
              VISIT VALIDATION STATUS:
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              {isFinished ? (
                <>
                  <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce" />
                  <span className="text-xs font-black text-white uppercase tracking-tight">
                    VISIT VERIFIED • GOLD STACK UNLOCKED
                  </span>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zinc-400 animate-pulse">
                    FOCUS CHECK: STAY ACTIVE FOR {timeLeft} SECONDS
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Heavy visual percentage loader */}
          <div className="w-full md:w-48 bg-zinc-950 border border-zinc-800 rounded-full h-5 relative overflow-hidden flex items-center">
            <motion.div
              className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-emerald-400 h-full rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4 }}
            />
            <span className="absolute inset-0 text-[9px] font-black leading-none text-center flex items-center justify-center mix-blend-difference text-white">
              {progress}% APPROVED
            </span>
          </div>
        </div>

        {/* Bottom Claim Action Bar footer */}
        <div className="bg-zinc-900 border-t border-zinc-850 px-6 py-5 shrink-0 flex items-center justify-between gap-6 font-mono">
          <div>
            <div className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">
              BONUS EARNING GUARANTEE:
            </div>
            <div className="text-xl font-black text-emerald-400">
              +${(website.points / 1000).toFixed(2)} USD
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isFinished ? (
              <button
                id="claim-website-visit-btn"
                onClick={handleClaim}
                className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-450 text-black font-black uppercase text-xs tracking-widest transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_4px_15px_rgba(16,185,129,0.3)]"
              >
                🚀 Claim 50¢ instant Reward
              </button>
            ) : (
              <button
                disabled
                className="px-6 py-3.5 bg-zinc-800 text-zinc-500 font-bold uppercase text-xs tracking-widest cursor-not-allowed border border-zinc-800 flex items-center gap-1.5"
              >
                <span>Engage and Scroll Page</span>
                <span className="text-[10px] text-zinc-600 bg-zinc-950 px-1 py-0.5 rounded">
                  {clicksCounter} Clicks
                </span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
