/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Survey, GameItem, RewardItem, VideoItem, WebsiteItem, CaptchaItem, VerificationCodeItem } from "../types";

export const DEFAULT_SURVEYS: Survey[] = [
  {
    id: "survey_short_1",
    title: "Brand Logo Impression",
    description: "Provide quick feedback on a tech startup's visual brand logo options. Quick & instant payout.",
    points: 250, // Value: $0.25
    estimatedMinutes: 2,
    category: "consumer",
    questions: [
      {
        id: "logo_q1",
        text: "Which primary color scheme feels most trustworthy for a modern fintech security brand?",
        options: ["Deep Blue & Gold", "Neon Violet & Charcoal", "Emerald Green & Slate Grey", "Classic Maroon & Ivory"]
      },
      {
        id: "logo_q2",
        text: "Does a sharp geometric icon speak more of precision than a soft, organic symbol?",
        options: ["Yes, sharp geometry looks far more secure", "No, organic icons feel more approachably human", "They indicate equal levels", "It depends entirely on the typeface styling"]
      }
    ]
  },
  {
    id: "survey_short_2",
    title: "Daily App Habit Research",
    description: "What keeps you engaged in digital trackers or learning apps? Help developers design better cues.",
    points: 400, // Value: $0.40
    estimatedMinutes: 3,
    category: "technology",
    questions: [
      {
        id: "habit_q1",
        text: "How often do you dismiss daily push notifications without sliding them open?",
        options: ["Almost always (>90% of times)", "Sometimes, if the subject headline looks boring", "Rarely, I open most notifications", "I have notifications fully disabled"]
      },
      {
        id: "habit_q2",
        text: "What reward structure motivates you the most for streak retention?",
        options: ["Visual level-up badges & trophy chest", "Direct trade value / micro-currency points", "Competitive leaderboards with friends", "Pure sound effect feedback & streak number increment"]
      }
    ]
  },
  {
    id: "survey_med_1",
    title: "Consumer Electronics Trend",
    description: "Share your candid thoughts on next-generation wearable VR goggles and portable power banks.",
    points: 750, // Value: $0.75
    estimatedMinutes: 5,
    category: "consumer",
    questions: [
      {
        id: "wear_q1",
        text: "What is your maximum acceptable weight for a VR headset for comfortable continuous use?",
        options: ["Under 250 grams (featherweight ultraportable)", "250g - 400g (standard commuter weight)", "400g - 600g (robust professional scale)", "Weight is negligible if counter-balances are highly cushioned"]
      },
      {
        id: "wear_q2",
        text: "Which charging mechanism do you expect to survive for the next decade?",
        options: ["Standard USB-C cable charging", "High-efficiency inductive wireless pucks", "Solar-film embedded strap chargers", "Magnetic clip-on exchangeable battery packs"]
      },
      {
        id: "wear_q3",
        text: "How much would you pay for fully responsive spatial audio integration?",
        options: ["Nothing, basic stereo is enough", "An extra $20 to $50 upgrade premium", "$50 to $100 for premium certified acoustics", "Must be integrated default at no accessory charge"]
      }
    ]
  },
  {
    id: "survey_med_2",
    title: "Smart Home Tech Trend",
    description: "Tell us about your home appliance automation setup or areas you prefer to keep fully manual.",
    points: 900, // Value: $0.90
    estimatedMinutes: 6,
    category: "lifestyle",
    questions: [
      {
        id: "sh_q1",
        text: "Which home asset would you enjoy controlling remotely through a synchronized smartphone dashboard?",
        options: ["Main gate locks & security systems", "Ambient lighting circuits & soundscapes", "Climate thermostat coolers & heaters", "Kitchen coffee grinders & ovens"]
      },
      {
        id: "sh_q2",
        text: "What is your primary hesitation when deploying smart microphones in private rooms?",
        options: ["Continuous audio leak surveillance worries", "Inaccurate speech recognition & voice command false-positives", "Hardware latency & slow internet fallback problems", "High standalone cost and setup complexity"]
      },
      {
        id: "sh_q3",
        text: "Do you believe light-based alarm clocks help you wake up with higher energy?",
        options: ["Definitely, blue-amber spectrum simulates sunrise beautifully", "Vaguely, but rapid high-pitch alarms are still required", "No, light does not pierce heavy sleep filters", "I have never experimented with light stimulus therapy"]
      }
    ]
  },
  {
    id: "survey_long_1",
    title: "Enterprise Workspace Deep-Dive",
    description: "A comprehensive industry insight study reviewing real team collaboration pipelines and video platform setups.",
    points: 1500, // Value: $1.50
    estimatedMinutes: 10,
    category: "technology",
    questions: [
      {
        id: "ent_q1",
        text: "How many distinct software-as-a-service communication platforms does your team deploy hourly?",
        options: ["1 platform (fully consolidated unified workspace)", "2 to 3 isolated tools (e.g. Chat + separate Ticketing)", "4 to 6 toolsets (spread across separate units)", "7+ tools requiring severe tab swaps"]
      },
      {
        id: "ent_q2",
        text: "Which feature of video collaboration requires the most immediate engineer improvement?",
        options: ["Screen capture compression artifacting", "Noisy audio static and cross-talk audio cancellation", "Calendar meeting invite auto-syncing glitches", "In-meeting canvas and whiteboard persistence draw tools"]
      },
      {
        id: "ent_q3",
        text: "How much agency should AI summarization utilities possess during live call transcriptions?",
        options: ["None, transcripts must remain completely manual raw feeds", "Basic outline tagging (detect actionable action highlights)", "Full meeting scribe (generate drafts, bullet summaries, assign tasks)", "Autonomous facilitator (ping humans to fill checklist gaps)"]
      },
      {
        id: "ent_q4",
        text: "Does continuous video-on meet expectations, or does it trigger video-fatigue effects?",
        options: ["We prefer video always-on to sustain authentic connection", "Video is highly optional; voice-only is our comfort standard", "It severely increases mental exhaustion (camera fatigue)", "We have banned live meetings relative to asynchronous written memos"]
      }
    ]
  },
  {
    id: "survey_long_2",
    title: "Global Video & Music Streaming Habit",
    description: "Deep study about micro-subscription fatigue and your preferences for visual entertainment.",
    points: 1800, // Value: $1.80
    estimatedMinutes: 12,
    category: "entertainment",
    questions: [
      {
        id: "stream_q1",
        text: "How many streaming service channels are currently active in your monthly budget?",
        options: ["Zero, I watch free ad-supported channels", "1 to 2 premium subscriptions", "3 to 4 premium channels", "5 or more channels integrated"]
      },
      {
        id: "stream_q2",
        text: "What catalyst triggers you to immediately cancel or suspend a recurring channel subscription?",
        options: ["End of a specific drama or blockbuster season", "Sudden price hikes in tier plans", "App interface performance degradation and buffering", "Zero interesting recommendations shown on key dashboard"]
      },
      {
        id: "stream_q3",
        text: "Which entertainment search layout assists you in selecting video content?",
        options: ["Immersive fullscreen dynamic cinematic trailer auto-play", "Categorized grid list with rich user feedback stars", "Algorithmic customized landing carousels based on prior plays", "Text-based quick search with custom actor tags"]
      },
      {
        id: "stream_q4",
        text: "Do you share subscription profile slots outside of your primary household?",
        options: ["Yes, we split monthly dues globally", "Occasionally with close immediate relatives", "No, I run a strictly private household subscription", "It varies depending on standard channel regulations"]
      }
    ]
  }
];

export const GAME_CATALOG: GameItem[] = [
  {
    id: "game_bubble_pop",
    title: "Neon Bubble Popper",
    description: "Test your focus & reaction! Click and shatter floating neon orbs before they disappear. Faster clicks unlock multipliers.",
    baseReward: 350,
    playTimeSeconds: 20,
    difficulty: "Easy",
    type: "bubble",
    clicksRequired: 15
  },
  {
    id: "game_memory_matrix",
    title: "Matrix Memory Recall",
    description: "Enhance your cognitive recall. Memorize and repeat complex sequence flashes. Each clear increases payout stack.",
    baseReward: 500,
    playTimeSeconds: 30,
    difficulty: "Medium",
    type: "memory"
  }
];

export const VIDEO_CATALOG: VideoItem[] = [
  {
    id: "video_cybercar_2026",
    title: "Cybernetic Hypercar 2026 Trailer",
    description: "Experience the ultimate fusion of raw torque, neural navigation, and liquid cooling. Watch this sponsor's teaser of tomorrow.",
    points: 1000, // Value: $1.00 USD
    durationSeconds: 15,
    videoUrl: ""
  },
  {
    id: "video_ai_ledger",
    title: "Fintech Guard: Next-Gen AI Ledger",
    description: "Discover how trustless quantum vaults secure daily micro-transfers with zero-knowledge mathematics and secure edge relays.",
    points: 1000, // Value: $1.00 USD
    durationSeconds: 20,
    videoUrl: ""
  },
  {
    id: "video_nebula_quest",
    title: "Nebula Quest: VR Space Mining",
    description: "Watch the premium preview trailer for the highly anticipated interstellar metaverse launch. Mine asteroid cores, earn coin.",
    points: 1000, // Value: $1.00 USD
    durationSeconds: 15,
    videoUrl: ""
  },
  {
    id: "video_loot_liquidity",
    title: "Instant Cashout Flow Demo",
    description: "Partner broadcast demonstrating high-velocity automated ledger matching, facilitating instant withdrawals down to the penny.",
    points: 1000, // Value: $1.00 USD
    durationSeconds: 15,
    videoUrl: ""
  }
];

export const WEBSITE_CATALOG: WebsiteItem[] = [
  {
    id: "web_techpulse",
    title: "TechPulse Global News Feed",
    url: "https://techpulse.global-news.net/main-feed",
    description: "Browse the front page of our partner tech publication. Keep active for 10 seconds to authorize 50¢ payout.",
    points: 500, // Value: 50¢
    durationSeconds: 10
  },
  {
    id: "web_ecogreen",
    title: "EcoGreen Sustainable living",
    url: "https://ecogreenhabit.org/green-tips-daily",
    description: "Learn 10 actionable daily habits to reduce digital waste and server emissions. Complete focus verification for 50¢.",
    points: 500, // Value: 50¢
    durationSeconds: 10
  },
  {
    id: "web_gigacloud",
    title: "GigaCloud edge Server Platform",
    url: "https://gigacloud-edge.net/status-dashboard",
    description: "Check the active edge network status dashboard of our companion hosting cluster to receive your 50¢ loot envelope.",
    points: 500, // Value: 50¢
    durationSeconds: 10
  },
  {
    id: "web_cryptosafe",
    title: "CryptoSafe Ledger protection",
    url: "https://cryptosafe-ledger.io/secure-vault-guides",
    description: "Review simple steps for setting up secure, cold-storage offline keys with multi-factor biometric systems for 50¢.",
    points: 500, // Value: 50¢
    durationSeconds: 10
  }
];

export const REWARDS_SHOP: RewardItem[] = [
  {
    id: "reward_paypal_5",
    name: "PayPal Cash Transfer",
    brand: "PayPal",
    pointsCost: 5000,
    cashValue: 5.00,
    description: "Direct instant deposit into your verified PayPal digital wallet."
  },
  {
    id: "reward_paypal_10",
    name: "PayPal Cash Transfer",
    brand: "PayPal",
    pointsCost: 10000,
    cashValue: 10.00,
    description: "Direct premium credit to your linked PayPal financial portal."
  },
  {
    id: "reward_amazon_5",
    name: "Amazon Gift Card Voucher",
    brand: "Amazon",
    pointsCost: 5000,
    cashValue: 5.00,
    description: "Instant redeemable voucher valid for physical and digital shopping checkout."
  },
  {
    id: "reward_amazon_15",
    name: "Amazon Gift Card Voucher",
    brand: "Amazon",
    pointsCost: 15000,
    cashValue: 15.00,
    description: "High-value digital coupon code immediately claimable site-wide."
  },
  {
    id: "reward_steam_10",
    name: "Steam Store Wallet Credit",
    brand: "Steam",
    pointsCost: 10000,
    cashValue: 10.00,
    description: "Top-up your Steam account to unlock the latest PC titles and visual assets."
  },
  {
    id: "reward_google_5",
    name: "Google Play Balance Code",
    brand: "Google Play",
    pointsCost: 5000,
    cashValue: 5.00,
    description: "Perfect for movies, books, and premium smartphone in-app purchases."
  },
  {
    id: "reward_apple_10",
    name: "Apple Gift Card Voucher",
    brand: "Apple Store",
    pointsCost: 10000,
    cashValue: 10.00,
    description: "Unlock premium utilities on iOS, Apple Arcade, or buy physical gear."
  }
];

export const RECENT_CASH_OUTS = [
  { user: "Sarah_K", amount: 15.00, platform: "PayPal", delayAgo: "2 mins ago" },
  { user: "David_Dev", amount: 5.00, platform: "Amazon", delayAgo: "5 mins ago" },
  { user: "Gamer_X", amount: 10.00, platform: "Steam", delayAgo: "12 mins ago" },
  { user: "Allie_P", amount: 10.00, platform: "PayPal", delayAgo: "20 mins ago" },
  { user: "NeoMax", amount: 5.00, platform: "Google Play", delayAgo: "34 mins ago" },
  { user: "HackerOne", amount: 15.00, platform: "Amazon", delayAgo: "41 mins ago" }
];

export const CAPTCHA_CATALOG: CaptchaItem[] = [
  {
    id: "captcha_unlimited",
    title: "🤖 Unlimited Instant Captcha Solver",
    description: "Solve micro-distortion human verification matrices. Unlocks a guaranteed $1.00 USD cash credit instantly upon every successful solve, with no daily or hourly limits!",
    points: 1000
  }
];

export const VERIFICATION_CODE_CATALOG: VerificationCodeItem[] = [
  {
    id: "verification_unlimited",
    title: "🔑 Unlimited Verification Code Decoder",
    description: "Decode random micro-security compliance hashes. Receive a guaranteed $1.00 USD cash credit instantly upon entering every generated validation key! No limits.",
    points: 1000
  }
];

