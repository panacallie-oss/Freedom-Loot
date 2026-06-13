/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  name: string;
  points: number; // 1,000 points = $1.00 USD
  totalEarned: number;
  totalWithdrawn: number;
  streakDays: number;
  lastCheckIn: string | null; // Date ISO string or null
}

export interface SurveyQuestion {
  id: string;
  text: string;
  options: string[];
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  points: number;
  estimatedMinutes: number;
  questions: SurveyQuestion[];
  category: "technology" | "consumer" | "entertainment" | "finance" | "lifestyle";
  completed?: boolean;
}

export interface GameItem {
  id: string;
  title: string;
  description: string;
  baseReward: number; // Max potential reward points
  playTimeSeconds: number;
  difficulty: "Easy" | "Medium" | "Hard";
  type: "bubble" | "memory";
  clicksRequired?: number;
}

export interface RewardItem {
  id: string;
  name: string;
  brand: "PayPal" | "Amazon" | "Steam" | "Google Play" | "Apple Store";
  pointsCost: number;
  cashValue: number;
  description: string;
  imageUrl?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  points: number; // usually 1000 for $1.00
  durationSeconds: number;
  videoUrl: string;
  completed?: boolean;
}

export interface WebsiteItem {
  id: string;
  title: string;
  url: string;
  description: string;
  points: number; // 500 points = $0.50
  durationSeconds: number;
  completed?: boolean;
}

export interface CaptchaItem {
  id: string;
  title: string;
  description: string;
  points: number; // 1,000 points = $1.00 USD
  completed?: boolean;
}

export interface VerificationCodeItem {
  id: string;
  title: string;
  description: string;
  points: number; // 1,000 points = $1.00 USD
  completed?: boolean;
}

export interface Transaction {
  id: string;
  type: "survey" | "game" | "redeem" | "bonus" | "video" | "website" | "captcha" | "verification_code" | "usage_tracker";
  title: string;
  amount: number; // Positive for earnings, negative for redemptions
  timestamp: string; // ISO string
  status: "Completed" | "Processing";
  code?: string; // Voucher code if redeemed
}
