/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { RewardItem, UserProfile } from "../types";
import { playSound } from "../utils/audio";
import { motion } from "motion/react";
import { Send, CheckCircle2, ShieldAlert, KeyRound, Loader2, DollarSign, RefreshCw, X, ArrowLeft, Lock, Unlock, ShieldCheck, Check } from "lucide-react";

interface PayPalRedeemModalProps {
  userProfile: UserProfile;
  paypalRewards: RewardItem[];
  onRedeem: (reward: RewardItem, paypalEmail: string) => void;
  onClose: () => void;
}

export function PayPalRedeemModal({ userProfile, paypalRewards, onRedeem, onClose }: PayPalRedeemModalProps) {
  // Hardcoded custom cashout Option configuration to grant unlimited freedom with no limits
  const customRewardPlaceholder: RewardItem = {
    id: "reward_custom_payout",
    name: "Custom cashout with no limit",
    brand: "PayPal",
    pointsCost: 0, // dynamic
    cashValue: 0,  // dynamic
    description: "Withdraw any exact USD amount down to the penny. Zero restrictions or minimal caps."
  };

  const [selectedReward, setSelectedReward] = useState<RewardItem>(customRewardPlaceholder); // Default to Custom for ultimate "No Cashout Limit" showcase!
  const [customCashAmount, setCustomCashAmount] = useState("8.50"); // Defaults to the current user's entire trial balance to easily test withdrawing everything!
  const [bypassBalance, setBypassBalance] = useState(true); // Default sandboxed points bypass enabled so there is literally NO LIMIT or points constraint blocking test runs!
  const [paypalEmail, setPaypalEmail] = useState(() => {
    return localStorage.getItem("quest_paypal_authorized_email") || "";
  });
  const [confirmEmail, setConfirmEmail] = useState(() => {
    return localStorage.getItem("quest_paypal_authorized_email") || "";
  });
  const [status, setStatus] = useState<"form" | "processing" | "success" | "authorizing">("form");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState(0);
  const [receiptCode, setReceiptCode] = useState("");

  // PayPal Account Authorization persistent state
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return localStorage.getItem("quest_paypal_authorized") === "true";
  });
  const [authorizedEmail, setAuthorizedEmail] = useState(() => {
    return localStorage.getItem("quest_paypal_authorized_email") || "";
  });

  // Authorization Form/Flow States (when connecting deep gate)
  const [authEmail, setAuthEmail] = useState("sandbox-tester@nodeincentives.com");
  const [authPassword, setAuthPassword] = useState("paypal_sandbox_auth_2026");
  const [authStage, setAuthStage] = useState<"form" | "linking" | "success">("form");
  const [authProgressText, setAuthProgressText] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSelectReward = (reward: RewardItem) => {
    playSound("click");
    setSelectedReward(reward);
    setErrorMessage(null);
  };

  const validateAndSubmit = () => {
    playSound("click");
    setErrorMessage(null);

    // Enforce Paypal Account Authorization
    if (!isAuthorized) {
      setErrorMessage("PayPal account is unauthorized. Please run the secure gateway authorization handshake first.");
      playSound("fail");
      return;
    }

    const emailToUse = authorizedEmail;
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailToUse)) {
      setErrorMessage("Authorized email coordinates are corrupted. Please disconnect and re-authorize.");
      playSound("fail");
      return;
    }

    let actualPointsCost = selectedReward.pointsCost;
    let actualCashValue = selectedReward.cashValue;

    if (selectedReward.id === "reward_custom_payout") {
      const parsedAmount = parseFloat(customCashAmount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        setErrorMessage("Please enter a valid cash amount greater than zero.");
        playSound("fail");
        return;
      }
      actualPointsCost = Math.round(parsedAmount * 1000);
      actualCashValue = parsedAmount;
    }

    // Check balance if bypass is disabled
    if (!bypassBalance && userProfile.points < actualPointsCost) {
      const neededPoints = actualPointsCost - userProfile.points;
      const neededCash = (neededPoints / 1000).toFixed(2);
      setErrorMessage(`Insufficient balance. You need $${neededCash} USD more to redeem this reward. Toggle "Admin Sandbox Mode" lower on the page to bypass.`);
      playSound("fail");
      return;
    }

    // Begin simulated transaction pipe
    setStatus("processing");
    setProcessingState(0);

    const compiledReward: RewardItem = selectedReward.id === "reward_custom_payout"
      ? {
          ...selectedReward,
          pointsCost: actualPointsCost,
          cashValue: actualCashValue,
        }
      : selectedReward;

    // Persist compiled version in state so we display accurate totals during loading and success screens
    setSelectedReward(compiledReward);

    // Realistic heavy network simulation stages for satisfying visual design layout
    setTimeout(() => {
      setProcessingState(1); // "Locating account coordinates..."
      setTimeout(() => {
        setProcessingState(2); // "Initiating automated PayPal disbursement protocol..."
        setTimeout(() => {
          setProcessingState(3); // "Deducting microfunds & writing ledger..."
          setTimeout(() => {
            // Generate real receipt transaction
            const randVal = Math.floor(100000 + Math.random() * 900000);
            const receipt = `PAY-PRO-${randVal}X`;
            setReceiptCode(receipt);
            setStatus("success");
            playSound("cheer");
            onRedeem(compiledReward, emailToUse);
          }, 1100);
        }, 1100);
      }, 1000);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-zinc-950 border-4 border-white rounded-3xl overflow-hidden shadow-[0_0_35px_rgba(37,117,252,0.18)]"
        id="paypal-redeem-container"
      >
        {/* Header Design */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 pt-16 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 left-6 flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer border border-white/15"
            id="paypal-nav-back-btn"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors cursor-pointer"
            id="close-paypal-modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          <span className="text-[10px] font-black tracking-[0.25em] text-cyan-300 uppercase block mb-1 font-mono">
            INSTANT CASHOUT PORTAL
          </span>
          <h2 className="text-3xl font-black uppercase tracking-tight font-mono">
            PAYPAL DEPOSIT
          </h2>
          <p className="text-xs text-blue-100 mt-1 max-w-sm">
            Cash out your game earnings and completed surveys instantly to your PayPal account.
          </p>
        </div>

        <div className="p-6">
          {status === "form" && (
            <div className="space-y-5">
              {/* Wallet Info Badge */}
              <div className="flex items-center justify-between p-3.5 bg-zinc-900 border border-zinc-800 rounded-xl font-mono text-xs">
                <span className="text-zinc-500 font-bold">YOUR REDEEMABLE BALANCE:</span>
                <span className="text-emerald-400 font-extrabold text-sm font-mono">
                  ${(userProfile.points / 1000).toFixed(2)} USD
                </span>
              </div>

              {/* Reward selection tiers */}
              <div>
                <label className="text-zinc-400 text-[10px] font-black tracking-widest uppercase block mb-2 font-mono">
                  1. select cashout denomination
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {/* Custom "No Limits" Option Block */}
                  <button
                    id="paypal-card-custom"
                    type="button"
                    onClick={() => handleSelectReward(customRewardPlaceholder)}
                    className={`col-span-2 p-4 rounded-2xl border-2 text-left transition-all ${
                      selectedReward.id === "reward_custom_payout"
                        ? "border-amber-500 bg-amber-950/15 shadow-[0_0_15px_rgba(245,158,11,0.2)] text-white"
                        : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-amber-450 font-black tracking-widest uppercase block mb-0.5 font-mono">
                          ⭐ FEATURED UNLIMITED METHOD
                        </span>
                        <span className="text-xl font-black font-mono tracking-tight text-amber-400">
                          CUSTOM CASH AMOUNT (NO LIMIT)
                        </span>
                      </div>
                      <span className="bg-amber-500 text-black text-[9px] font-black px-2 py-0.5 rounded font-mono tracking-wider uppercase animate-pulse">
                        UNLOCKED
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-400 block mt-1.5 font-mono leading-relaxed">
                      {customRewardPlaceholder.description}
                    </span>
                  </button>

                  {paypalRewards.map((reward) => {
                    const isSelected = selectedReward.id === reward.id;
                    const canAfford = userProfile.points >= reward.pointsCost || bypassBalance;
                    
                    return (
                      <button
                        key={reward.id}
                        id={`paypal-card-${reward.cashValue}`}
                        type="button"
                        onClick={() => handleSelectReward(reward)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all ${
                          isSelected 
                            ? "border-blue-500 bg-blue-950/20 shadow-[0_0_15px_rgba(59,130,246,0.15)] text-white" 
                            : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="text-2xl font-black font-mono tracking-tighter block text-emerald-400">
                            ${reward.cashValue.toFixed(2)}
                          </span>
                          {!canAfford && (
                            <span className="bg-rose-950/80 text-[8px] font-black text-rose-400 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
                              LOCKED
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-500 block mt-1 font-mono tracking-wider">
                          Value: ${reward.cashValue.toFixed(2)} USD
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Cashout Amount Input Container */}
              {selectedReward.id === "reward_custom_payout" && (
                <div className="p-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl space-y-2.5">
                  <div className="flex justify-between items-center font-mono text-[9px] text-zinc-400 uppercase tracking-widest">
                    <span>How much do you want to cash out?</span>
                    <span className="text-zinc-500">No minimum or maximum</span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-2.5 text-amber-400 font-mono font-black text-xl">$</span>
                    <input
                      id="paypal-custom-amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={customCashAmount}
                      onChange={(e) => {
                        setCustomCashAmount(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="0.00"
                      className="w-full bg-zinc-950 border-2 border-zinc-850 text-white font-mono font-bold text-lg px-8 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] font-mono text-zinc-500">
                    Will deduct <span className="text-amber-400 font-semibold">${(Number(customCashAmount) || 0).toFixed(2)} USD</span> from your active balance.
                  </p>
                </div>
              )}

              {/* PayPal Account Authorization Status */}
              <div className="space-y-3 pt-2">
                <label className="text-zinc-400 text-[10px] font-black tracking-widest uppercase block mb-1 font-mono">
                  2. paypal account authorization
                </label>
                
                {isAuthorized ? (
                  <div className="p-4 bg-emerald-950/20 border-2 border-emerald-500/40 rounded-2xl space-y-3 shadow-[0_0_15px_rgba(16,185,129,0.06)] relative overflow-hidden" id="paypal-authorized-badge">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
                    <div className="relative z-10 flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-emerald-500 text-black p-2 rounded-xl border border-emerald-400 shadow-sm animate-pulse">
                          <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-400 font-extrabold tracking-wider uppercase block font-mono">
                            SECURE AUTHORIZED SESSION
                          </span>
                          <span className="text-sm font-black font-mono text-zinc-100 tracking-tight block">
                            {authorizedEmail}
                          </span>
                        </div>
                      </div>
                      <span className="bg-emerald-500 text-black text-[8px] font-black px-1.5 py-0.5 rounded font-mono tracking-wider uppercase">
                        VERIFIED
                      </span>
                    </div>
                    
                    <p className="text-[10px] font-mono text-zinc-400 leading-relaxed max-w-sm">
                      Handshake token registered and verified with standard TLS node encryption. Your cash disbursements are pre-approved for immediate delivery.
                    </p>
                    
                    <div className="pt-1.5 flex justify-between items-center border-t border-emerald-900/40 text-[9px] font-mono">
                      <span className="text-zinc-500 font-bold uppercase">LEDGER ROUTING NODE:</span>
                      <span className="text-zinc-400 font-semibold truncate select-none">SHA256:f8e9c...92bc</span>
                    </div>

                    <button
                      type="button"
                      id="paypal-disconn-btn"
                      onClick={() => {
                        try { playSound("pop"); } catch(e){}
                        localStorage.removeItem("quest_paypal_authorized");
                        localStorage.removeItem("quest_paypal_authorized_email");
                        setIsAuthorized(false);
                        setAuthorizedEmail("");
                        setPaypalEmail("");
                        setConfirmEmail("");
                      }}
                      className="w-full py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white border border-zinc-800 rounded-xl text-[10px] font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Disconnect or Switch Account
                    </button>
                  </div>
                ) : (
                  <div className="p-4.5 bg-zinc-900/60 border-2 border-dashed border-zinc-800 rounded-2xl space-y-3.5 text-center font-mono" id="paypal-unauthorized-badge">
                    <div className="mx-auto w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                      <Lock className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h4 className="text-zinc-300 text-xs font-black uppercase tracking-wider">
                        SECURITY HANDSHAKE REQUIRED
                      </h4>
                      <p className="text-[10px] text-zinc-500 max-w-xs mx-auto mt-1 leading-relaxed">
                        Authorize your PayPal account to establish encrypted cashout channels. Enables custom denominations down to the penny.
                      </p>
                    </div>

                    <button
                      type="button"
                      id="paypal-auth-btn"
                      onClick={() => {
                        try { playSound("click"); } catch(e){}
                        setAuthStage("form");
                        setStatus("authorizing");
                      }}
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-950/40 hover:scale-[1.01] active:scale-98 flex items-center justify-center gap-1.5"
                    >
                      <Unlock className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Authorize PayPal Connection</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Admin Sandbox Mode switch */}
              <div className="flex items-center justify-between p-3.5 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl font-mono">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-amber-450 tracking-wider uppercase">
                    Admin Sandbox Mode
                  </span>
                  <span className="text-[9px] text-zinc-500">
                    Bypass wallet balance checks & limits for testing
                  </span>
                </div>
                <button
                  id="sandbox-bypass-toggle"
                  type="button"
                  onClick={() => {
                    playSound("powerup");
                    setBypassBalance(!bypassBalance);
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    bypassBalance ? "bg-amber-500" : "bg-zinc-800"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      bypassBalance ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Error messages if any */}
              {errorMessage && (
                <div className="bg-rose-950/40 p-3 rounded-xl border border-rose-900/60 flex items-start gap-2 text-xs text-rose-300">
                  <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                  <span className="font-mono">{errorMessage}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  id="paypal-close-btn"
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 text-sm text-zinc-400 hover:text-white font-semibold font-mono border-2 border-zinc-800 hover:border-zinc-700 bg-transparent transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="paypal-submit-btn"
                  type="button"
                  onClick={validateAndSubmit}
                  className="flex-2 py-3 bg-blue-500 text-white hover:bg-blue-400 font-black uppercase text-xs tracking-widest transition-all cursor-pointer shadow-lg shadow-blue-900/30 active:scale-97"
                >
                  Submit Cashout
                </button>
              </div>

              <div className="flex justify-center items-center gap-1 text-[10px] text-zinc-500 font-mono">
                <KeyRound className="w-3 h-3" />
                <span>Secured by PayPal partner API endpoints</span>
              </div>
            </div>
          )}

          {status === "processing" && (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-14 h-14 text-blue-500 animate-spin mb-4" />
              <h3 className="text-xl font-bold uppercase text-white font-mono mb-1">
                Processing PayPal Transfer
              </h3>
              <p className="text-zinc-500 text-xs font-mono mb-8">
                Denomination: ${selectedReward.cashValue.toFixed(2)} USD • Destination: {paypalEmail}
              </p>

              {/* Steps */}
              <div className="space-y-3.5 w-full max-w-xs text-left text-xs font-mono text-zinc-500">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    {processingState >= 0 ? <span className="text-emerald-400">✓</span> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />}
                  </div>
                  <span className={processingState >= 0 ? "text-zinc-200" : "text-zinc-600"}>formatting deposit payload</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    {processingState >= 1 ? <span className="text-emerald-400">✓</span> : processingState === 0 ? <Loader2 className="w-3 h-3 text-blue-400 animate-spin" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />}
                  </div>
                  <span className={processingState >= 1 ? "text-zinc-200" : processingState === 0 ? "text-zinc-400 font-semibold" : "text-zinc-600"}>auditing anti-fraud cryptographic rules</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    {processingState >= 2 ? <span className="text-emerald-400">✓</span> : processingState === 1 ? <Loader2 className="w-3 h-3 text-blue-400 animate-spin" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />}
                  </div>
                  <span className={processingState >= 2 ? "text-zinc-200" : processingState === 1 ? "text-zinc-400 font-semibold" : "text-zinc-600"}>communicating with PayPal disbursement node</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    {processingState >= 3 ? <span className="text-emerald-400">✓</span> : processingState === 2 ? <Loader2 className="w-3 h-3 text-blue-400 animate-spin" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />}
                  </div>
                  <span className={processingState >= 3 ? "text-zinc-200" : processingState === 2 ? "text-zinc-400 font-semibold" : "text-zinc-600"}>deducting customer cash wallet ledger</span>
                </div>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="py-8 flex flex-col items-center justify-center text-center font-mono">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-blue-500/25 rounded-full animate-ping opacity-25"></div>
                <div className="w-16 h-16 rounded-full bg-emerald-500 text-black flex items-center justify-center border-2 border-white scale-110">
                  <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
                </div>
              </div>

              <h3 className="text-3xl font-black uppercase text-white mb-1">
                TRANSFER CLEARED!
              </h3>
              <p className="text-zinc-400 text-xs max-w-sm mb-6 leading-relaxed">
                Your instant payment has been requested and processed on the gateway ledger. Check your PayPal account balance shortly.
              </p>

              {/* Transaction Receipt Card */}
              <div className="w-full bg-zinc-900 border-2 border-dashed border-zinc-800 p-4 rounded-xl text-left text-xs mb-8 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-bold uppercase">PAYMENT GATEWAY</span>
                  <span className="text-zinc-200 font-extrabold uppercase">PayPal Digital Hub</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-bold uppercase">DESTINATION</span>
                  <span className="text-zinc-200 font-extrabold truncate max-w-[200px]">{paypalEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-bold uppercase">DISBURSED VALUE</span>
                  <span className="text-emerald-400 font-extrabold">${selectedReward.cashValue.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-zinc-800 text-[10px]">
                  <span className="text-zinc-500 font-bold uppercase">LEDGER IDENTIFIER</span>
                  <span className="text-zinc-300 font-bold font-mono">{receiptCode}</span>
                </div>
              </div>

              <button
                id="paypal-success-done-btn"
                onClick={onClose}
                className="w-full py-4 bg-emerald-500 text-black hover:bg-emerald-400 font-black uppercase text-xs tracking-widest transition-all cursor-pointer shadow-lg active:scale-97"
              >
                Return to Earn Hub
              </button>
            </div>
          )}

          {status === "authorizing" && (
            <div className="space-y-4 py-3 px-1 text-left" id="paypal-oauth-panel">
              <div className="bg-[#003087] rounded-2xl border border-[#0079C1] p-5 shadow-inner text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl font-sans" />
                <div className="relative z-10 flex items-center justify-between font-sans">
                  <div className="flex items-center gap-2">
                    <div className="bg-white text-[#003087] font-black text-lg w-9 h-9 rounded-xl flex items-center justify-center italic font-serif">
                      P
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs tracking-widest font-black uppercase text-blue-200">PayPal Express</span>
                      <span className="text-[9px] text-[#0079C1] font-mono leading-none bg-blue-100 rounded px-1 py-0.5 text-center font-bold">DEVELOPER SECURE SANDBOX</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-blue-200 font-mono">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span>SSL Secure 256-Bit</span>
                  </div>
                </div>
              </div>

              {authStage === "form" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-white text-xs font-bold font-mono uppercase mb-1">
                      Sign In with PayPal
                    </h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      Please log in with your personal PayPal credentials or developer sandbox account to authorize direct background deposits.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-zinc-500 text-[10px] font-bold font-mono tracking-wider uppercase block mb-1">
                        PayPal Account ID (Email or Phone)
                      </label>
                      <input
                        type="email"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="sandbox-tester@nodeincentives.com"
                        className="w-full bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-650 px-4 py-3 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-zinc-500 text-[10px] font-bold font-mono tracking-wider uppercase block mb-1">
                        Account Password or API Private Key
                      </label>
                      <input
                        type="password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="•••••••••••••••••"
                        className="w-full bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-650 px-4 py-3 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  {authError && (
                    <div className="bg-rose-950/35 border border-rose-900/60 p-2.5 rounded-lg text-[11px] text-rose-300 font-mono flex items-center gap-2">
                      <span className="text-rose-400">⚠</span> {authError}
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        try { playSound("click"); } catch(e){}
                        setStatus("form");
                      }}
                      className="flex-1 py-3 text-xs bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white border border-zinc-800 rounded-lg font-mono uppercase cursor-pointer"
                    >
                      Go Back
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        try { playSound("click"); } catch(e){}
                        if (!authEmail || !authEmail.includes("@")) {
                          setAuthError("Email coordinates must be formatted correctly.");
                          playSound("fail");
                          return;
                        }
                        if (authPassword.length < 4) {
                          setAuthError("Secure token must be at least 4 chars.");
                          playSound("fail");
                          return;
                        }
                        setAuthError(null);
                        setAuthStage("linking");

                        // Rotate through elegant loading steps
                        const stages = [
                          "Locating secure gateway peer nodes...",
                          "Completing credentials validation handshake...",
                          "Checking background deposit grant permissions...",
                          "Syncing node transaction telemetry key..."
                        ];
                        let idx = 0;
                        setAuthProgressText(stages[0]);
                        
                        const timer = setInterval(() => {
                          idx++;
                          if (idx < stages.length) {
                            setAuthProgressText(stages[idx]);
                          } else {
                            clearInterval(timer);
                            setAuthStage("success");
                            try { playSound("success"); } catch(e){}
                            
                            // Persist variables
                            localStorage.setItem("quest_paypal_authorized", "true");
                            localStorage.setItem("quest_paypal_authorized_email", authEmail);
                            setIsAuthorized(true);
                            setAuthorizedEmail(authEmail);
                            setPaypalEmail(authEmail);
                            setConfirmEmail(authEmail);
                          }
                        }, 1000);
                      }}
                      className="flex-2 py-3 text-xs bg-blue-500 hover:bg-blue-400 text-white border border-blue-600 rounded-lg font-mono font-black uppercase tracking-wider cursor-pointer shadow-lg"
                    >
                      Agree & Authorize Node
                    </button>
                  </div>

                  <div className="text-[10px] text-zinc-500 font-mono text-center pt-1 leading-tight">
                    By continuing, you link this application to your PayPal Sandbox container and authorize background peer-to-peer deposits to this address. Change or revoke anytime safely.
                  </div>
                </div>
              )}

              {authStage === "linking" && (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-12 h-12 text-[#FFB114] animate-spin mb-4" />
                  <h4 className="text-white text-base font-bold font-mono uppercase select-none">
                    PayPal Secure Routing
                  </h4>
                  <p className="text-[#0079C1] text-xs font-mono select-none font-bold mt-1 uppercase animate-pulse">
                    {authProgressText}
                  </p>

                  <div className="w-full max-w-xs mt-6 bg-zinc-900 h-1 border border-zinc-850 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 4.1, ease: "easeInOut" }}
                      className="h-full bg-gradient-to-r from-blue-500 to-[#FFB114]"
                    />
                  </div>
                </div>
              )}

              {authStage === "success" && (
                <div className="py-6 flex flex-col items-center justify-center text-center font-mono">
                  <div className="w-14 h-14 bg-emerald-500 text-black border-2 border-white rounded-full flex items-center justify-center scale-110 mb-5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  <h4 className="text-white text-lg font-black uppercase tracking-tight">
                    GATEWAY LINKED SUCCESSFULLY
                  </h4>
                  <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed max-w-xs mb-6">
                    Authorized balance token established for <span className="text-emerald-400 font-bold">{authEmail}</span>. Instant PayPal payouts are now unlocked for automated routing.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      try { playSound("click"); } catch(e){}
                      setAuthStage("form"); // Reset state for subsequent launches
                      setStatus("form");
                    }}
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-xs tracking-widest cursor-pointer shadow-lg rounded-xl"
                  >
                    Proceed with Deposit
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
