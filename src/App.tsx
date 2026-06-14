/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserProfile, Survey, GameItem, RewardItem, Transaction, VideoItem, WebsiteItem, CaptchaItem, VerificationCodeItem } from "./types";
import { DEFAULT_SURVEYS, GAME_CATALOG, REWARDS_SHOP, RECENT_CASH_OUTS, VIDEO_CATALOG, WEBSITE_CATALOG, CAPTCHA_CATALOG, VERIFICATION_CODE_CATALOG } from "./data/mockData";
import { playSound, isMuted, setMuted } from "./utils/audio";
import { ActiveSurveyModal } from "./components/ActiveSurveyModal";
import { ActiveGameModal } from "./components/ActiveGameModal";
import { PayPalRedeemModal } from "./components/PayPalRedeemModal";
import { ActiveVideoModal } from "./components/ActiveVideoModal";
import { ActiveWebsiteModal } from "./components/ActiveWebsiteModal";
import { ActiveCaptchaModal } from "./components/ActiveCaptchaModal";
import { ActiveVerificationModal } from "./components/ActiveVerificationModal";
import { motion, AnimatePresence } from "motion/react";
import { 
  Gamepad2, 
  ClipboardCheck, 
  Search, 
  Filter, 
  Wallet, 
  Flame, 
  TrendingUp, 
  CalendarClock, 
  CheckCircle, 
  HelpCircle, 
  ChevronRight, 
  DollarSign, 
  ListOrdered, 
  User, 
  Clock, 
  AlertCircle,
  ExternalLink,
  Sparkles,
  Volume2,
  VolumeX,
  ShieldCheck,
  Sun,
  Moon
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from "recharts";

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-950 border-2 border-zinc-800 p-2.5 text-[11px] font-mono rounded-lg shadow-2xl">
        <p className="text-zinc-500 mb-1 font-bold">{label}</p>
        {payload.map((item, idx) => (
          <p key={idx} style={{ color: item.color }} className="font-extrabold flex justify-between gap-4 py-0.5">
            <span className="capitalize">{item.name}:</span>
            <span>${Number(item.value).toFixed(2)} USD</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function App() {
  const [soundMuted, setSoundMuted] = useState(() => isMuted());
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("quest_theme") as "dark" | "light") || "dark";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("quest_theme", theme);
  }, [theme]);

  const handleToggleTheme = () => {
    playSound("click");
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleToggleMute = () => {
    const newState = !soundMuted;
    setSoundMuted(newState);
    setMuted(newState);
    if (!newState) {
      playSound("click");
    }
  };

  // Sync state with localStorage to persist payouts, transaction logs & check-ins
  const [profile, setProfile] = useState<UserProfile>(() => {
    const cached = localStorage.getItem("quest_profile_v2");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    // Real starting balance set to zero for clean production operations
    return {
      name: "Allie Panac",
      points: 0,
      totalEarned: 0,
      totalWithdrawn: 0,
      streakDays: 0,
      lastCheckIn: null
    };
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const cached = localStorage.getItem("quest_transactions_v2");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return [];
  });

  const [surveys, setSurveys] = useState<Survey[]>(() => {
    const cached = localStorage.getItem("quest_surveys");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return DEFAULT_SURVEYS;
  });

  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const cached = localStorage.getItem("quest_videos");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return VIDEO_CATALOG;
  });

  const [websites, setWebsites] = useState<WebsiteItem[]>(() => {
    const cached = localStorage.getItem("quest_websites");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return WEBSITE_CATALOG;
  });

  // Active modal targets
  const [activeSurvey, setActiveSurvey] = useState<Survey | null>(null);
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activeWebsite, setActiveWebsite] = useState<WebsiteItem | null>(null);
  const [activeCaptcha, setActiveCaptcha] = useState<CaptchaItem | null>(null);
  const [activeVerification, setActiveVerification] = useState<VerificationCodeItem | null>(null);
  const [showPayPalModal, setShowPayPalModal] = useState(false);

  // Usage tracker state
  const [trackingConsent, setTrackingConsent] = useState(() => {
    return localStorage.getItem("quest_tracking_consent") === "true";
  });
  const [trackerActive, setTrackerActive] = useState(() => {
    return localStorage.getItem("quest_tracker_active") === "true";
  });
  const [trackingTime, setTrackingTime] = useState(0);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

  // Search & Filtering controls
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"highest" | "shortest" | "featured">("highest");

  // Notifications messages
  const [hudMessage, setHudMessage] = useState<string | null>(null);

  // Live payouts animation array
  const [tickerIndex, setTickerIndex] = useState(0);

  // Persist State Updates
  useEffect(() => {
    localStorage.setItem("quest_profile_v2", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("quest_transactions_v2", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("quest_surveys", JSON.stringify(surveys));
  }, [surveys]);

  useEffect(() => {
    localStorage.setItem("quest_videos", JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem("quest_websites", JSON.stringify(websites));
  }, [websites]);

  useEffect(() => {
    localStorage.setItem("quest_tracking_consent", String(trackingConsent));
  }, [trackingConsent]);

  useEffect(() => {
    localStorage.setItem("quest_tracker_active", String(trackerActive));
  }, [trackerActive]);

  // Passive Usage Engagement Tracking Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (trackingConsent && trackerActive) {
      timer = setInterval(() => {
        setTrackingTime((prev) => {
          const next = prev + 1;
          if (next >= 10) {
            // Reward user with 1000 points ($1.00 USD)
            setProfile(prevProfile => ({
              ...prevProfile,
              points: prevProfile.points + 1000,
              totalEarned: prevProfile.totalEarned + 1000
            }));
            
            const newTx: Transaction = {
              id: `tx_track_${Date.now()}`,
              type: "usage_tracker",
              title: "Continuous Engagement Node Verified",
              amount: 1000,
              timestamp: new Date().toISOString(),
              status: "Completed"
            };

            setTransactions(prevTxs => [newTx, ...prevTxs]);
            triggerHudNotification("📊 TRACKER BONUS: +$1.00 USD for active app usage auditing!");
            try {
              playSound("success");
            } catch (e) {}
            return 0; // reset
          }
          return next;
        });
      }, 1000);
    } else {
      setTrackingTime(0);
    }
    return () => clearInterval(timer);
  }, [trackingConsent, trackerActive]);

  // Rotate Live Payout ticker index periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % RECENT_CASH_OUTS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const triggerHudNotification = (msg: string) => {
    setHudMessage(msg);
    setTimeout(() => {
      setHudMessage(null);
    }, 4000);
  };

  // DAILY CHECK-IN REWARD (FREE POINTS!)
  const handleDailyCheckIn = () => {
    playSound("success");
    const todayStr = new Date().toISOString().split("T")[0];

    if (profile.lastCheckIn === todayStr) {
      playSound("fail");
      triggerHudNotification("⚠️ STREAK ALERT: Already checked in today! Check back tomorrow.");
      return;
    }

    const checkInReward = 250; // $0.25 bonus
    const nextStreak = profile.lastCheckIn ? profile.streakDays + 1 : 1;

    setProfile(prev => ({
      ...prev,
      points: prev.points + checkInReward,
      totalEarned: prev.totalEarned + checkInReward,
      streakDays: nextStreak,
      lastCheckIn: todayStr
    }));

    const newTx: Transaction = {
      id: `tx_streak_${Date.now()}`,
      type: "bonus",
      title: `Daily Streak Bonus (Day ${nextStreak})`,
      amount: checkInReward,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    triggerHudNotification(`🔥 STREAK BOOSTER: Day ${nextStreak} check-in success! +$0.25 USD added.`);
  };

  // SURVEY INITIATE & COMPLETE
  const handleStartSurvey = (survey: Survey) => {
    playSound("click");
    setActiveSurvey(survey);
  };

  const handleSurveyComplete = (pointsEarned: number) => {
    if (!activeSurvey) return;

    // Update survey status to avoid repeat spamming easily
    setSurveys(prev => {
      return prev.map(s => s.id === activeSurvey.id ? { ...s, completed: true } : s);
    });

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_srv_${Date.now()}`,
      type: "survey",
      title: `${activeSurvey.title} Opinion Survey`,
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    setActiveSurvey(null);
    triggerHudNotification(`💸 PAYOUT CREDITED: +$${(pointsEarned / 1000).toFixed(2)} USD for survey completion.`);
  };

  // PLAYABLE GAMES INITIATE & COMPLETE
  const handleStartGame = (game: GameItem) => {
    playSound("click");
    setActiveGame(game);
  };

  const handleGameComplete = (pointsEarned: number) => {
    if (!activeGame) return;

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_game_${Date.now()}`,
      type: "game",
      title: `${activeGame.title} Action Clear`,
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    setActiveGame(null);
    triggerHudNotification(`🎮 QUEST MASTERED: +$${(pointsEarned / 1000).toFixed(2)} USD earned!`);
  };

  // VIDEO INITIATE & COMPLETE
  const handleStartVideo = (vid: VideoItem) => {
    playSound("click");
    setActiveVideo(vid);
  };

  const handleVideoComplete = (pointsEarned: number) => {
    if (!activeVideo) return;

    setVideos(prev => {
      return prev.map(v => v.id === activeVideo.id ? { ...v, completed: true } : v);
    });

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_vid_${Date.now()}`,
      type: "video",
      title: `${activeVideo.title} Stream Verified`,
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    setActiveVideo(null);
    triggerHudNotification(`💸 PAYOUT CREDITED: +$${(pointsEarned / 1000).toFixed(2)} USD for video streaming.`);
  };

  // WEBSITE INITIATE & COMPLETE
  const handleStartWebsite = (web: WebsiteItem) => {
    playSound("click");
    setActiveWebsite(web);
  };

  const handleWebsiteComplete = (pointsEarned: number) => {
    if (!activeWebsite) return;

    setWebsites(prev => {
      return prev.map(w => w.id === activeWebsite.id ? { ...w, completed: true } : w);
    });

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_web_${Date.now()}`,
      type: "website",
      title: `${activeWebsite.title} Visit Verified`,
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    setActiveWebsite(null);
    triggerHudNotification(`💸 PAYOUT CREDITED: +$${(pointsEarned / 1000).toFixed(2)} USD for visiting sponsor site.`);
  };

  // CAPTCHA INITIATE & COMPLETE
  const handleStartCaptcha = (cap: CaptchaItem) => {
    playSound("click");
    setActiveCaptcha(cap);
  };

  const handleCaptchaComplete = (pointsEarned: number) => {
    if (!activeCaptcha) return;

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_cap_${Date.now()}`,
      type: "captcha",
      title: "Immediate Captcha Solve Matrix",
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    triggerHudNotification(`💸 PAYOUT CREDITED: +$1.00 USD for solving captcha.`);
  };

  // VERIFICATION CODE INITIATE & COMPLETE
  const handleStartVerification = (ver: VerificationCodeItem) => {
    playSound("click");
    setActiveVerification(ver);
  };

  const handleVerificationComplete = (pointsEarned: number) => {
    if (!activeVerification) return;

    setProfile(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      totalEarned: prev.totalEarned + pointsEarned
    }));

    const newTx: Transaction = {
      id: `tx_ver_${Date.now()}`,
      type: "verification_code",
      title: "Immediate System Handshake Decoded",
      amount: pointsEarned,
      timestamp: new Date().toISOString(),
      status: "Completed"
    };

    setTransactions(prev => [newTx, ...prev]);
    triggerHudNotification(`💸 PAYOUT CREDITED: +$1.00 USD for code verification.`);
  };

  // PAYPAL CASHOUT REDEEM EXECUTION
  const handlePayPalRedeem = (reward: RewardItem, emailAddress: string, customTxCode?: string) => {
    setProfile(prev => ({
      ...prev,
      points: Math.max(0, prev.points - reward.pointsCost),
      totalWithdrawn: prev.totalWithdrawn + reward.pointsCost
    }));

    const randomID = Math.floor(100000 + Math.random() * 900000);
    const isVirtualCard = customTxCode?.startsWith("VRT-");
    
    const newTx: Transaction = {
      id: `tx_pay_${Date.now()}`,
      type: "redeem",
      title: isVirtualCard
        ? `Virtual Debit Card (${emailAddress})`
        : `PayPal Instant Deposit (${emailAddress})`,
      amount: -reward.pointsCost,
      timestamp: new Date().toISOString(),
      status: "Completed",
      code: customTxCode || `PAY-PRO-${randomID}X`
    };

    setTransactions(prev => [newTx, ...prev]);
    
    if (isVirtualCard) {
      triggerHudNotification(`💳 VIRTUAL DEBIT CARD ISSUED: $${reward.cashValue.toFixed(2)} USD card minted!`);
    } else {
      triggerHudNotification(`🏦 PAYPAL DISBURSEMENT INITIATED: $${reward.cashValue.toFixed(2)} USD transfer dispatched!`);
    }
  };

  // Helper arrays for categorizing items according to user request
  const categoriesList = [
    { id: "All", name: "All Offers" },
    { id: "highest_paying", name: "🔥 Highest Payouts" },
    { id: "unlimited_captchas", name: "🤖 Unlimited Captchas" },
    { id: "unlimited_codes", name: "🔑 Unlimited Codes" },
    { id: "watch_videos", name: "📺 Premium Paid Videos" },
    { id: "visit_websites", name: "🌐 Paid Website Visits" },
    { id: "puzzle_games", name: "Puzzle Games" },
    { id: "reflex_games", name: "Reflex Games" },
    { id: "short_surveys", name: "Short Surveys" },
    { id: "med_surveys", name: "Medium Surveys" },
    { id: "long_surveys", name: "Long Surveys" }
  ];

  // Map database elements with custom classifications
  const processedGames = GAME_CATALOG.map(game => {
    const isPuzzle = game.type === "memory";
    const categoryName = isPuzzle ? "puzzle_games" : "reflex_games";
    const subLabel = isPuzzle ? "Cognitive Strategy" : "Action Reflex";
    
    return {
      ...game,
      classification: categoryName,
      subLabel,
      points: game.baseReward, // standard points accessor
      typeLabel: "Game"
    };
  });

  const processedSurveys = surveys.map(srv => {
    let classification = "med_surveys";
    if (srv.estimatedMinutes <= 3) {
      classification = "short_surveys";
    } else if (srv.estimatedMinutes >= 9) {
      classification = "long_surveys";
    }

    return {
      ...srv,
      classification,
      subLabel: `${srv.estimatedMinutes} Mins • ${srv.questions.length} Questions`,
      typeLabel: "Survey"
    };
  });

  const processedVideos = videos.map(vid => {
    return {
      ...vid,
      classification: "watch_videos",
      subLabel: `${vid.durationSeconds}s Watch • $1.00 Payout`,
      typeLabel: "Video"
    };
  });

  const processedWebsites = websites.map(web => {
    return {
      ...web,
      classification: "visit_websites",
      subLabel: `${web.durationSeconds}s Visit • $0.50 Payout`,
      typeLabel: "Website"
    };
  });

  const processedCaptchas = CAPTCHA_CATALOG.map(cap => {
    return {
      ...cap,
      classification: "unlimited_captchas",
      subLabel: "Instant Verification • $1.00 Payout",
      typeLabel: "Captcha"
    };
  });

  const processedVerificationCodes = VERIFICATION_CODE_CATALOG.map(ver => {
    return {
      ...ver,
      classification: "unlimited_codes",
      subLabel: "Security Compliance • $1.00 Payout",
      typeLabel: "Verification Code"
    };
  });

  // Combine inventory listings for uniform search, categorization & sorting
  const fullInventory = [
    ...processedGames.map(g => ({ ...g, itemReference: g, isGame: true, isVideo: false, isWebsite: false, isCaptcha: false, isVerificationCode: false })),
    ...processedSurveys.map(s => ({ ...s, itemReference: s, isGame: false, isVideo: false, isWebsite: false, isCaptcha: false, isVerificationCode: false })),
    ...processedVideos.map(v => ({ ...v, itemReference: v, isGame: false, isVideo: true, isWebsite: false, isCaptcha: false, isVerificationCode: false })),
    ...processedWebsites.map(web => ({ ...web, itemReference: web, isGame: false, isVideo: false, isWebsite: true, isCaptcha: false, isVerificationCode: false })),
    ...processedCaptchas.map(cap => ({ ...cap, itemReference: cap, isGame: false, isVideo: false, isWebsite: false, isCaptcha: true, isVerificationCode: false })),
    ...processedVerificationCodes.map(ver => ({ ...ver, itemReference: ver, isGame: false, isVideo: false, isWebsite: false, isCaptcha: false, isVerificationCode: true }))
  ];

  // Apply filters
  const filteredInventory = fullInventory.filter(item => {
    // Search query constraint
    const query = searchQuery.toLowerCase().trim();
    const matchSearch = 
      item.title.toLowerCase().includes(query) || 
      item.description.toLowerCase().includes(query) ||
      item.subLabel.toLowerCase().includes(query);

    // Category filter
    if (selectedCategory === "All") return matchSearch;
    if (selectedCategory === "highest_paying") {
      // Must be above 750 points ($0.75) to count as highest paying
      return matchSearch && item.points >= 750;
    }
    
    return matchSearch && item.classification === selectedCategory;
  });

  // Apply sort
  const sortedInventory = [...filteredInventory].sort((a, b) => {
    if (sortBy === "highest") {
      return b.points - a.points; // high payments first
    }
    if (sortBy === "shortest") {
      const getMinutes = (x: any) => {
        if ('durationSeconds' in x) return x.durationSeconds / 60;
        if ('playTimeSeconds' in x) return x.playTimeSeconds / 60;
        if ('estimatedMinutes' in x) return x.estimatedMinutes;
        return 5;
      };
      return getMinutes(a) - getMinutes(b);
    }
    return 0; // default featured index
  });

  const getWeeklyTrendData = () => {
    const data = [];
    const now = new Date();
    // Start from 6 days ago up to today
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
      
      const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      
      // Sum positive transactions on this day
      const dailyEarnings = transactions
        .filter(tx => {
          const txDate = tx.timestamp.split("T")[0];
          return txDate === dStr && tx.amount > 0;
        })
        .reduce((sum, tx) => sum + tx.amount, 0);

      // Sum all transactions (positive & negative) up to this day to figure out balance
      const endOfDayTime = new Date(d);
      endOfDayTime.setHours(23, 59, 59, 999);
      
      const futureTxsAmount = transactions
        .filter(tx => new Date(tx.timestamp).getTime() > endOfDayTime.getTime())
        .reduce((sum, tx) => sum + tx.amount, 0);
      
      // Work backward from the current wallet balance:
      const dayEndBalance = profile.points - futureTxsAmount;

      data.push({
        label,
        earnings: Number((dailyEarnings / 1000).toFixed(2)),
        balance: Number((Math.max(0, dayEndBalance) / 1000).toFixed(2)),
      });
    }
    return data;
  };

  const trendData = getWeeklyTrendData();
  const nextMilestone = profile.points >= 10000 ? 15.00 : (profile.points >= 5000 ? 10.00 : 5.00);
  const currentValDollars = profile.points / 1000;
  const progressPercent = Math.min(100, Math.round((currentValDollars / nextMilestone) * 100));

  const currentLiveTicker = RECENT_CASH_OUTS[tickerIndex];

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col justify-between overflow-x-hidden antialiased">
      
      {/* 1. HUD DYNAMIC TOP EVENT BANNER */}
      <AnimatePresence>
        {hudMessage && (
          <motion.div
            initial={{ opacity: 0, y: -45 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -45 }}
            className="bg-emerald-500 text-black px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center space-x-2 z-40 relative border-b-2 border-white shadow-xl"
            id="hud-sticky-alert"
          >
            <Sparkles className="w-4 h-4 text-black animate-spin" />
            <span>{hudMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. PLATFORM MAIN HEADER */}
      <header className="border-b-4 border-white p-6 md:p-8 bg-zinc-950 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col">
          <div className="flex items-center space-x-2.5 mb-1.5 flex-wrap gap-y-1.5">
            <span className="text-[10px] bg-emerald-500 text-black font-extrabold px-2 py-0.5 tracking-[0.25em] uppercase font-mono rounded">
              v2.5.0 STABLE
            </span>
            <span className="text-[10px] text-zinc-500 font-bold tracking-widest font-mono uppercase">
              INSTANT CASH CREDITS
            </span>
            <span className="text-zinc-700 font-mono text-[10px]">•</span>
            <button
              id="sound-toggle-header"
              onClick={handleToggleMute}
              className={`text-[10px] font-mono tracking-wider uppercase font-bold px-2 py-0.5 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                soundMuted
                  ? "bg-zinc-900 border border-zinc-805 text-zinc-500 hover:text-zinc-300"
                  : "bg-zinc-850 text-emerald-450 border border-zinc-750 hover:border-emerald-500 hover:text-emerald-300"
              }`}
              title={soundMuted ? "Unmute sounds" : "Mute sounds"}
            >
              {soundMuted ? (
                <>
                  <VolumeX className="w-3 h-3 text-zinc-500" /> [MUTED]
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3 text-emerald-400 animate-pulse" /> [SOUND ON]
                </>
              )}
            </button>
            <span className="text-zinc-700 font-mono text-[10px]">•</span>
            <button
              id="theme-toggle-header"
              onClick={handleToggleTheme}
              className={`text-[10px] font-mono tracking-wider uppercase font-bold px-2 py-0.5 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                theme === "light"
                  ? "bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-zinc-700"
                  : "bg-zinc-850 text-amber-500 border border-zinc-750 hover:border-amber-400 hover:text-amber-300"
              }`}
              title={theme === "light" ? "Switch to Dark Theme" : "Switch to Light Theme"}
            >
              {theme === "light" ? (
                <>
                  <Sun className="w-3 h-3 text-amber-650" /> [LIGHT ACTIVE]
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-zinc-400" /> [DARK ACTIVE]
                </>
              )}
            </button>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none font-mono text-white">
            FREEDOM<span className="text-emerald-500">.LOOT</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm tracking-tight mt-1 max-w-md">
            The ultimate absolute high-payout gaming & survey ledger. Earn real PayPal coordinates with every challenge.
          </p>
        </div>

        {/* Premium balance metric indicators with easy PayPal triggers */}
        <div className="flex items-stretch gap-3 self-start md:self-end">
          {/* Points Container */}
          <div className="bg-zinc-900 border-2 border-zinc-800 p-3 flex flex-col justify-center min-w-[140px]">
            <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase font-mono block mb-1">
              Active Wallet
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black tracking-tight text-emerald-400 font-mono">
                ${(profile.points / 1000).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Quick Cashout trigger button */}
          <button
            id="pay-trigger-toolbar"
            onClick={() => {
              playSound("powerup");
              setShowPayPalModal(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-black px-6 py-2 text-xs md:text-sm uppercase tracking-widest flex items-center gap-2 transition-all cursor-pointer shadow-[0_4px_10px_rgba(16,185,129,0.25)] active:translate-y-0.5 active:shadow-none"
          >
            <Wallet className="w-4 h-4 stroke-[2.5]" />
            <span>Cash Out</span>
          </button>
        </div>
      </header>

      {/* 3. HERO & PERFORMANCE HIGHLIGHTS PANEL */}
      <section className="bg-zinc-950 border-b-2 border-zinc-900 p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Multiplier Event Card */}
          <div className="lg:col-span-8 bg-zinc-900 p-6 border-2 border-white flex flex-col justify-between relative overflow-hidden group">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl transform translate-x-12 -translate-y-12"></div>
            
            <div className="z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-emerald-500 text-black text-[9px] font-black uppercase px-2 py-0.5 tracking-wider font-mono">
                  ACTIVE EVENT
                </span>
                <span className="text-zinc-500 text-xs font-mono">Guaranteed Instant Clears</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold uppercase tracking-tighter leading-tight font-mono mb-2">
                HIGHEST PAYOUT GUARANTEE
              </h2>
              <p className="text-zinc-400 text-xs max-w-xl leading-relaxed">
                We aggregate top enterprise opinion models & interactive reflex nodes. Use the filters below to browse optimized items. Build your wallet balance inside our transparent ledger and cash out instantly as soon as you hit the $5.00 PayPal limit!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-6 pt-6 border-t border-zinc-800/80 z-10">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
                <span className="text-[11px] font-bold tracking-widest text-zinc-300 font-mono uppercase">
                  CURRENT DAILY HIGHLIGHT: MATRIX MEMORY RECALL (+0.50 USD)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats & Streak Panel */}
          <div className="lg:col-span-4 bg-zinc-900/65 p-6 border-2 border-zinc-800 flex flex-col justify-between">
            <div className="mb-4">
              <span className="text-zinc-500 text-[10px] font-black tracking-widest uppercase block mb-1 font-mono">
                LOYALTY DAILY CHECK-IN
              </span>
              <h3 className="text-xl font-bold font-mono text-white flex items-center gap-1.5 uppercase tracking-tight">
                <CalendarClock className="w-4 h-4 text-emerald-400" />
                Streak: {profile.streakDays} Days
              </h3>
              <p className="text-zinc-400 text-xs mt-1">
                Collect +$0.25 instantly every 24 hours to accelerate your payouts.
              </p>
            </div>

            <div className="mt-4 pt-2">
              <button
                id="daily-check-in-btn"
                onClick={handleDailyCheckIn}
                className="w-full py-3.5 bg-zinc-950 hover:bg-zinc-850 text-white font-mono text-xs font-black uppercase tracking-widest border-2 border-zinc-800 hover:border-zinc-500 transition-all cursor-pointer active:scale-98 text-center block"
              >
                Claim Daily Bonus (+$0.25)
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 4. PRIMARY FEED: OFFER INVENTORY (GAMES, SURVEYS, FILTERS, SEARCH) */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Category Navigator & Filters */}
        <section className="lg:col-span-3 space-y-6">
          
          {/* Search Box Inputs */}
          <div className="bg-zinc-950 p-4 border-2 border-zinc-900 rounded-xl">
            <label className="text-zinc-500 text-[10px] font-extrabold tracking-widest uppercase block mb-2 font-mono">
              Search Opportunities
            </label>
            <div className="relative">
              <input
                id="inventory-search-bar"
                type="text"
                placeholder="Search games, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-900/80 text-white placeholder-zinc-650 px-3 py-2.5 rounded border border-zinc-800 focus:border-emerald-500 focus:outline-none focus:ring-0 text-xs font-mono pl-8"
              />
              <Search className="w-3.5 h-3.5 text-zinc-550 absolute left-2.5 top-3.5" />
            </div>
          </div>

          {/* Quick Categories list pills */}
          <div className="bg-zinc-950 p-5 border-2 border-zinc-900 rounded-xl">
            <h3 className="text-zinc-400 text-[10px] font-black tracking-widest uppercase mb-4 font-mono flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-zinc-500" />
              Category Filter
            </h3>
            
            <div className="flex flex-col space-y-1.5" id="categories-filter-rail">
              {categoriesList.map((cat) => {
                const isActive = selectedCategory === cat.id;
                
                // Fetch dynamic items counter for beautiful metadata indexing
                let count = 0;
                if (cat.id === "All") {
                  count = fullInventory.length;
                } else if (cat.id === "highest_paying") {
                  count = fullInventory.filter(item => item.points >= 750).length;
                } else {
                  count = fullInventory.filter(item => item.classification === cat.id).length;
                }

                return (
                  <button
                    key={cat.id}
                    id={`filter-pill-${cat.id}`}
                    onClick={() => {
                      playSound("click");
                      setSelectedCategory(cat.id);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-mono rounded flex items-center justify-between transition-all ${
                      isActive 
                        ? "bg-white text-black font-extrabold" 
                        : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 font-bold font-mono rounded ${isActive ? "bg-black text-white" : "bg-zinc-900 text-zinc-500"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Sort Options */}
          <div className="bg-zinc-950 p-4 border-2 border-zinc-900 rounded-xl">
            <label className="text-zinc-500 text-[10px] font-extrabold tracking-widest uppercase block mb-2 font-mono flex items-center gap-1">
              <ListOrdered className="w-3.5 h-3.5 text-zinc-500" />
              Order By
            </label>
            <select
              id="inventory-sort-selector"
              value={sortBy}
              onChange={(e) => {
                playSound("click");
                setSortBy(e.target.value as any);
              }}
              className="w-full bg-zinc-900 text-white border border-zinc-800 px-3 py-2 rounded focus:outline-none text-xs font-mono outline-none"
            >
              <option value="highest">💸 Highest Paying Payouts</option>
              <option value="shortest">⏱️ Quickest Challenges</option>
              <option value="featured">✨ Default Recommendations</option>
            </select>
          </div>

        </section>

        {/* Right Side: Inventory dynamic rendering */}
        <section className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h2 className="text-xs font-black tracking-[0.3em] text-zinc-500 uppercase font-mono">
              AVAILABLE COMMISSIONS ({sortedInventory.length})
            </h2>
            <div className="text-[10px] text-zinc-500 font-mono tracking-wider">
              Filtered by: <span className="text-zinc-300 font-semibold uppercase">{selectedCategory}</span>
            </div>
          </div>

          {/* Real-time Continuous Usage Tracker & Permissions Console */}
          <div className="bg-zinc-950 border-2 border-zinc-900 p-6 rounded-2xl relative overflow-hidden group shadow-lg" id="app-usage-tracker-console">
            {/* Ambient Background Glow Effect */}
            <div className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl transition-all duration-700 ${
              trackingConsent && trackerActive 
                ? "bg-emerald-500/10 animate-pulse" 
                : "bg-blue-500/5"
            }`} />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              
              {/* Left Context: Explanation & Status details */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono ${
                    trackingConsent 
                      ? (trackerActive ? "bg-emerald-500 text-black animate-pulse font-extrabold" : "bg-amber-400 text-black font-extrabold")
                      : "bg-zinc-800 text-zinc-400 font-bold"
                  }`}>
                    {trackingConsent 
                      ? (trackerActive ? "● ACTIVE MONITOR" : "● PAUSED / SUSPENDED")
                      : "● CONSENT REQUIRED"}
                  </span>
                  <span className="text-zinc-500 text-xs font-mono select-none">Engagement Auditor v2.8</span>
                </div>

                <h3 className="text-lg font-black uppercase tracking-tight text-white font-mono flex items-center gap-2">
                  📊 Passive Engagement Tracker
                </h3>
                
                <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed max-w-xl">
                  {trackingConsent 
                    ? "Your continuous usage audit sequence is initialized. Keep the app open and interact with cards to yield automatic, unlimited payouts of $1.00 USD for every 10 seconds of active verification."
                    : "Activate continuous automated audits to harvest reward points passively. Requires user authorization permission to monitor active viewport sessions."}
                </p>

                {/* Progress bar representing 10-second payout loop */}
                {trackingConsent && trackerActive && (
                  <div className="mt-4 max-w-md">
                    <div className="flex justify-between text-[10px] font-mono mb-1.5">
                      <span className="text-emerald-400 font-bold tracking-wider">SECURE HANDSHAKE SYNCING:</span>
                      <span className="text-zinc-300 font-extrabold">{trackingTime * 10}%</span>
                    </div>
                    {/* The outer track */}
                    <div className="h-2 w-full bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                      {/* The animated fill */}
                      <motion.div 
                        initial={{ width: "0%" }}
                        animate={{ width: `${trackingTime * 10}%` }}
                        transition={{ duration: 0.9, ease: "linear" }}
                        className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                      />
                    </div>
                    <div className="text-[9px] text-zinc-500 font-mono mt-1 w-full text-right uppercase font-bold tracking-widest">
                      Unlimited solves enabled • payout rate $1.00 / 10s
                    </div>
                  </div>
                )}
              </div>

              {/* Right Context: Interactions Buttons */}
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch gap-2.5 shrink-0 self-start md:self-center">
                {trackingConsent ? (
                  <>
                    {/* Audio Muted / Unmuted, Pause / Resume */}
                    <button
                      onClick={() => {
                        try { playSound("click"); } catch(e){}
                        setTrackerActive(!trackerActive);
                      }}
                      className={`px-5 py-3 text-xs font-black font-mono tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                        trackerActive 
                          ? "bg-zinc-900 hover:bg-zinc-850 hover:border-amber-400/50 border border-zinc-800 text-amber-400 text-center" 
                          : "bg-emerald-400 hover:bg-emerald-300 text-black text-center font-black rounded"
                      }`}
                    >
                      {trackerActive ? "⏸ Pause Auditor" : "▶ Resume Auditor"}
                    </button>

                    <button
                      onClick={() => {
                        try { playSound("fail"); } catch(e){}
                        setTrackerActive(false);
                        setTrackingConsent(false);
                        triggerHudNotification("🔒 Usage tracker permissions revoked.");
                      }}
                      className="px-4 py-3 text-xs font-bold font-mono tracking-wider uppercase bg-transparent text-zinc-500 hover:text-rose-450 border border-transparent hover:border-zinc-800 rounded transition-colors text-center cursor-pointer"
                    >
                      Revoke Consent
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      try { playSound("click"); } catch(e){}
                      setShowPermissionPrompt(true);
                    }}
                    className="px-6 py-3.5 bg-blue-500 hover:bg-blue-400 text-black font-black uppercase text-xs font-mono tracking-widest transition-all cursor-pointer shadow-[0_4px_15px_rgba(59,130,246,0.2)] hover:-translate-y-0.5 active:translate-y-0 text-center"
                  >
                    Grant Consent & Enable
                  </button>
                )}
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="ledger-inventory-grid">
            <AnimatePresence>
              {sortedInventory.length > 0 ? (
                sortedInventory.map((item) => {
                  const isHighPayout = item.points >= 750; // high value delimiter
                  const isCompleted = "completed" in item && item.completed;
                  
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`relative flex flex-col justify-between p-5 rounded-2xl bg-zinc-950/40 border-2 transition-all duration-200 hover:-translate-y-0.5 ${
                        isCompleted 
                          ? "border-zinc-900 opacity-60" 
                          : isHighPayout 
                            ? "border-emerald-500 hover:border-emerald-400 bg-gradient-to-br from-black via-black to-emerald-950/15" 
                            : "border-zinc-800 hover:border-zinc-750"
                      }`}
                      id={`offer-card-${item.id}`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-1.5">
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded font-mono ${
                            item.isGame 
                              ? "bg-amber-500 text-black" 
                              : item.isVideo 
                                ? "bg-purple-600 text-white" 
                                : item.isWebsite
                                  ? "bg-cyan-450 text-black font-extrabold"
                                  : item.isCaptcha
                                    ? "bg-emerald-500 text-black font-extrabold"
                                    : item.isVerificationCode
                                      ? "bg-blue-400 text-black font-extrabold"
                                      : "bg-blue-500 text-white"
                          }`}>
                            {item.isGame ? "Game" : item.isVideo ? "Video" : item.isWebsite ? "Website" : item.isCaptcha ? "Captcha" : item.isVerificationCode ? "Code" : "Survey"}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-bold font-mono">
                            {item.subLabel}
                          </span>
                        </div>

                        {isCompleted && (
                          <span className="bg-zinc-800 text-[8px] font-black tracking-widest uppercase text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                            COMPLETED
                          </span>
                        )}

                        {!isCompleted && isHighPayout && (
                          <span className="bg-emerald-500 text-black text-[8px] font-black tracking-widest uppercase px-1.5 py-0.5 rounded font-mono flex items-center gap-0.5 animate-pulse">
                            <Flame className="w-2.5 h-2.5 fill-black stroke-none" /> HIGHEST PAYOUT
                          </span>
                        )}
                      </div>

                      {/* Content headings */}
                      <div className="flex-1">
                        <h3 className="text-xl font-extrabold uppercase leading-snug tracking-tight text-white mb-1.5 font-mono">
                          {item.title}
                        </h3>
                        <p className="text-zinc-400 text-xs leading-relaxed mb-4">
                          {item.description}
                        </p>
                      </div>

                      {/* Footer Actions / Cash indicators */}
                      <div className="flex items-end justify-between pt-4 border-t border-zinc-900/80 mt-2">
                        <div className="text-left font-mono">
                          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                            PAY VALUE
                          </div>
                          <div className="text-2xl font-black text-emerald-400">
                            +${(item.points / 1000).toFixed(2)}
                          </div>
                        </div>

                        {isCompleted ? (
                          <div className="flex items-center space-x-1 text-zinc-500 text-xs font-mono">
                            <CheckCircle className="w-4 h-4 text-zinc-650" />
                            <span>Claimed</span>
                          </div>
                        ) : (
                          <button
                            id={`action-btn-${item.id}`}
                            onClick={() => {
                              if (item.isGame) {
                                handleStartGame(item.itemReference as GameItem);
                              } else if (item.isVideo) {
                                handleStartVideo(item.itemReference as VideoItem);
                              } else if (item.isWebsite) {
                                handleStartWebsite(item.itemReference as WebsiteItem);
                              } else if (item.isCaptcha) {
                                handleStartCaptcha(item.itemReference as CaptchaItem);
                              } else if (item.isVerificationCode) {
                                handleStartVerification(item.itemReference as VerificationCodeItem);
                              } else {
                                handleStartSurvey(item.itemReference as Survey);
                              }
                            }}
                            className={`px-4 py-2 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                              isHighPayout
                                ? "bg-emerald-500 hover:bg-emerald-400 text-black hover:shadow-[0_2px_8px_rgba(16,185,129,0.3)]"
                                : "bg-neutral-200 hover:bg-white text-black"
                            }`}
                          >
                            {item.isGame ? "Play Game" : item.isVideo ? "Watch Video" : item.isWebsite ? "Visit Website" : item.isCaptcha ? "Solve Captcha" : item.isVerificationCode ? "Verify Code" : "Fill Survey"}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center">
                  <AlertCircle className="w-10 h-10 text-zinc-650 mb-3" />
                  <h3 className="text-lg font-bold font-mono text-white uppercase">No opportunities found</h3>
                  <p className="text-zinc-500 text-xs max-w-sm mt-1 mb-4">
                    Adjust your keyboard search strings or categories pills to discover matching microrewards.
                  </p>
                  <button
                    id="clear-filter-pills"
                    onClick={() => {
                      playSound("click");
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                    className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* 5. USER TRANSACTION ACCOUNTING LEDGER (HISTORIC STATS) */}
          <div className="mt-8 bg-zinc-950 p-6 border-2 border-zinc-900 rounded-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-900 mb-4 font-mono">
              <h3 className="text-xs font-black tracking-[0.25em] text-zinc-500 uppercase flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Durable Transaction Ledger
              </h3>
              <span className="text-[10px] text-zinc-400">
                Total Withdrawn: <span className="text-blue-400 font-bold">${(profile.totalWithdrawn / 1000).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mt-6">
              {/* Left Side: Weekly Earnings Trend Visualized Chart & Goal progress */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5 bg-zinc-950/20 p-4 rounded-2xl border border-zinc-900">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 font-mono">
                    <div>
                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-0.5">
                        Weekly Summary Trend
                      </span>
                      <h4 className="text-sm font-bold text-white uppercase tracking-tight gap-1.5 flex items-center">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Daily Payouts & Balance Curve
                      </h4>
                    </div>
                    {/* Goal Progress widget */}
                    <div className="text-left sm:text-right">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">
                        Target Goal Progress
                      </span>
                      <div className="flex items-center sm:justify-end gap-2">
                        <span className="text-xs font-black text-amber-400">
                          {progressPercent}%
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          to ${nextMilestone.toFixed(2)} cash-out
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Micro custom progress bar */}
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden mb-4 border border-zinc-800">
                    <motion.div 
                      className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Recharts Container */}
                <div className="w-full h-[240px]" id="earnings-recharts-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={trendData}
                      margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="label" 
                        stroke="#52525b" 
                        fontSize={9} 
                        fontFamily="monospace"
                        tickLine={false} 
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#52525b" 
                        fontSize={9} 
                        fontFamily="monospace"
                        tickLine={false} 
                        axisLine={false}
                        tickFormatter={(val) => `$${val}`}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#27272a', strokeWidth: 1 }} />
                      <ReferenceLine 
                        y={nextMilestone} 
                        stroke="#f59e0b" 
                        strokeDasharray="4 4" 
                        label={{ 
                          value: `GOAL: $${nextMilestone}`, 
                          fill: '#f59e0b', 
                          fontSize: 8, 
                          fontFamily: 'monospace',
                          position: 'insideBottomRight',
                          offset: 5
                        }} 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="balance" 
                        name="Wallet Balance"
                        stroke="#10b981" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorBalance)" 
                      />
                      <Bar 
                        dataKey="earnings" 
                        name="Daily Earnings"
                        barSize={18} 
                        fill="#f59e0b" 
                        radius={[3, 3, 0, 0]}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend details */}
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 pt-2 border-t border-zinc-900/60">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded bg-amber-500 block"></span>
                    <span>Amber Core Daily Earnings</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-0.5 bg-emerald-500 block"></span>
                    <span>Emerald Trailing End Balance</span>
                  </div>
                </div>
              </div>

              {/* Right Side: Ledger Feed List */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-zinc-500 font-mono mb-3">
                    HISTORY LOGS ({transactions.length})
                  </h4>
                  <div className="divide-y divide-zinc-900/80 max-h-[260px] overflow-y-auto pr-1 space-y-1.5">
                    {transactions.map((tx) => {
                      const isRedeem = tx.amount < 0;
                      return (
                        <div key={tx.id} className="py-2 flex items-center justify-between text-xs font-mono" id={`tx-row-${tx.id}`}>
                          <div className="flex flex-col">
                            <span className="font-extrabold text-zinc-205 text-xs tracking-tight uppercase leading-snug">
                              {tx.title}
                            </span>
                            <div className="flex items-center gap-1.5 text-[9px] text-zinc-500 mt-0.5">
                              <span className="uppercase font-semibold text-[8px] px-1 bg-zinc-900 rounded">
                                {tx.type === "verification_code" 
                                  ? "Verification" 
                                  : tx.type === "usage_tracker" 
                                    ? "Engagement Auditor" 
                                    : tx.type}
                              </span>
                              <span>•</span>
                              <span>
                                {new Date(tx.timestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                              </span>
                            </div>
                          </div>

                          <div className={`text-right text-xs font-black ${isRedeem ? "text-rose-450 font-bold" : "text-emerald-400 font-bold"}`}>
                            {isRedeem ? "-" : "+"}${(Math.abs(tx.amount) / 1000).toFixed(2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="text-[9px] font-mono text-zinc-600 bg-zinc-950 p-2.5 rounded border border-zinc-900 mt-4 leading-relaxed">
                  💡 Payout records are synchronized continuously with localStorage.
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* 6. SECURE FOOTER TICKER */}
      <footer className="border-t-4 border-white bg-zinc-950 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Dynamic payouts ticker */}
        <div className="flex items-center space-x-3 overflow-hidden whitespace-nowrap py-1">
          <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800/80 rounded-full py-1.5 px-3.5 pr-4 text-xs font-mono shadow-xs">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-zinc-500 font-semibold uppercase text-[10px]">LIVE CASHOUTS:</span>
            <span className="text-zinc-200 font-extrabold text-[11px] font-mono">
              {currentLiveTicker.user}
            </span>
            <span className="text-zinc-500">claimed</span>
            <span className="text-emerald-400 font-black">
              ${currentLiveTicker.amount.toFixed(2)} USD
            </span>
            <span className="text-zinc-500 text-[10px]">({currentLiveTicker.platform})</span>
            <span className="text-zinc-650 text-[10px] italic">({currentLiveTicker.delayAgo})</span>
          </div>
        </div>

        {/* Brand credit */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-black tracking-[0.2em] text-zinc-500 uppercase font-mono">
          <button
            id="sound-toggle-footer"
            onClick={handleToggleMute}
            className="text-[10px] font-mono tracking-wider uppercase font-bold flex items-center gap-1 cursor-pointer text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {soundMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" /> Muted
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> Sound Active
              </>
            )}
          </button>
          <span className="text-zinc-800">|</span>
          <span className="text-zinc-300">PayPal Verified</span>
          <span>Terms</span>
          <span>Freedom Loot System Hub</span>
        </div>
      </footer>

      {/* 7. POPUP MODALS MOUNT FLUID ACTIONS */}
      
      {/* Dynamic Survey Modal */}
      <AnimatePresence>
        {activeSurvey && (
          <ActiveSurveyModal
            survey={activeSurvey}
            onClose={() => {
              playSound("click");
              setActiveSurvey(null);
            }}
            onComplete={handleSurveyComplete}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Playable Mini-game Modal */}
      <AnimatePresence>
        {activeGame && (
          <ActiveGameModal
            game={activeGame}
            onClose={() => {
              playSound("click");
              setActiveGame(null);
            }}
            onComplete={handleGameComplete}
          />
        )}
      </AnimatePresence>

      {/* PayPal Cashout Redeem Modal */}
      <AnimatePresence>
        {showPayPalModal && (
          <PayPalRedeemModal
            userProfile={profile}
            paypalRewards={REWARDS_SHOP.filter(r => r.brand === "PayPal")}
            onClose={() => {
              playSound("click");
              setShowPayPalModal(false);
            }}
            onRedeem={handlePayPalRedeem}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Paid Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <ActiveVideoModal
            video={activeVideo}
            onClose={() => {
              playSound("click");
              setActiveVideo(null);
            }}
            onComplete={handleVideoComplete}
            soundMuted={soundMuted}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Paid Website Modal */}
      <AnimatePresence>
        {activeWebsite && (
          <ActiveWebsiteModal
            website={activeWebsite}
            onClose={() => {
              playSound("click");
              setActiveWebsite(null);
            }}
            onComplete={handleWebsiteComplete}
            soundMuted={soundMuted}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Paid Captcha Modal */}
      <AnimatePresence>
        {activeCaptcha && (
          <ActiveCaptchaModal
            captcha={activeCaptcha}
            onClose={() => {
              playSound("click");
              setActiveCaptcha(null);
            }}
            onComplete={handleCaptchaComplete}
            soundMuted={soundMuted}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Paid Verification Modal */}
      <AnimatePresence>
        {activeVerification && (
          <ActiveVerificationModal
            verification={activeVerification}
            onClose={() => {
              playSound("click");
              setActiveVerification(null);
            }}
            onComplete={handleVerificationComplete}
            soundMuted={soundMuted}
          />
        )}
      </AnimatePresence>

      {/* Simulated System Compliance Permission Modal */}
      <AnimatePresence>
        {showPermissionPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-md bg-zinc-950 border border-zinc-850 rounded-2xl shadow-2xl overflow-hidden flex flex-col p-6"
              id="compliance-permission-dialog"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-blue-950/50 p-2.5 border border-blue-900 rounded-lg">
                  <ShieldCheck className="w-6 h-6 text-blue-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-widest text-white uppercase font-mono">
                    Node Authorization Needed
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider animate-pulse">
                    Ledger Client Security Request
                  </p>
                </div>
              </div>

              <div className="space-y-3 my-4">
                <p className="text-zinc-300 text-xs leading-relaxed">
                  To stream secure, high-value developer incentive bonuses, the Ledger Client requires permission to track applet active states.
                </p>

                <div className="p-3.5 bg-zinc-900/60 rounded-xl border border-zinc-850 space-y-2">
                  <div className="flex items-start gap-2.5 text-[11px] text-zinc-400 font-mono">
                    <span className="text-zinc-600 font-extrabold">01.</span>
                    <span>Monitor window visibility and active viewport focus times.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[11px] text-zinc-400 font-mono">
                    <span className="text-zinc-600 font-extrabold">02.</span>
                    <span>Verify cognitive engagement via random scroll intervals.</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[11px] text-zinc-400 font-mono">
                    <span className="text-zinc-600 font-extrabold">03.</span>
                    <span>Encrypt verified telemetry hashes and stream to node ledger.</span>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-500 font-mono text-center pt-2 leading-tight">
                  🔒 Encrypted with end-to-end LocalSession compliance signatures. No outside server-side database storage is initiated.
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  onClick={() => {
                    try { playSound("click"); } catch(e){}
                    setShowPermissionPrompt(false);
                  }}
                  className="px-4 py-2 text-xs font-bold font-mono text-zinc-400 hover:text-white hover:bg-zinc-900 rounded transition-colors cursor-pointer"
                >
                  Deny
                </button>
                <button
                  onClick={() => {
                    try { playSound("success"); } catch(e){}
                    setTrackingConsent(true);
                    setTrackerActive(true);
                    setShowPermissionPrompt(false);
                    // Reward immediate +$1.00 USD entry bonus for granting permissions!
                    setProfile(prev => ({
                      ...prev,
                      points: prev.points + 1000,
                      totalEarned: prev.totalEarned + 1000
                    }));
                    const initialTx: Transaction = {
                      id: `tx_track_init_${Date.now()}`,
                      type: "usage_tracker",
                      title: "Usage Tracker Authorized (Entry Reward)",
                      amount: 1000,
                      timestamp: new Date().toISOString(),
                      status: "Completed"
                    };
                    setTransactions(prev => [initialTx, ...prev]);
                    triggerHudNotification("⚡ SYSTEM PERMISSION GRANTED: +$1.00 USD Initial Audit Bonus credited!");
                  }}
                  className="px-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-black font-black uppercase text-xs font-mono tracking-wider cursor-pointer"
                >
                  Authorize & Enable
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
