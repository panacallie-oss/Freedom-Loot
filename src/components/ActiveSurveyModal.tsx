/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Survey } from "../types";
import { playSound } from "../utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { Check, ArrowRight, ShieldCheck, HelpCircle, Loader2, Award, ClipboardCheck, ArrowLeft } from "lucide-react";

interface ActiveSurveyModalProps {
  survey: Survey;
  onClose: () => void;
  onComplete: (points: number) => void;
}

export function ActiveSurveyModal({ survey, onClose, onComplete }: ActiveSurveyModalProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [status, setStatus] = useState<"survey" | "submitting" | "completed">("survey");
  const [submittingStep, setSubmittingStep] = useState(0);

  const currentQuestion = survey.questions[currentQuestionIndex];
  const progressPercent = Math.round(((currentQuestionIndex + 1) / survey.questions.length) * 100);

  const handleOptionSelect = (option: string) => {
    playSound("click");
    setSelectedOption(option);
  };

  const handleNext = () => {
    if (!selectedOption) return;

    // Save answer
    const newAnswers = { ...answers, [currentQuestion.id]: selectedOption };
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQuestionIndex + 1 < survey.questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Begin submission pipeline
      setStatus("submitting");
      playSound("powerup");
      
      // Step through submission checks incrementally for realism and high craft
      setTimeout(() => {
        setSubmittingStep(1); // "Verifying data consistency..."
        setTimeout(() => {
          setSubmittingStep(2); // "Crediting microbalance..."
          setTimeout(() => {
            setStatus("completed");
            playSound("cheer");
            onComplete(survey.points);
          }, 1000);
        }, 1000);
      }, 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg overflow-hidden bg-white rounded-3xl shadow-2xl border border-emerald-50 my-auto"
        id="survey-modal-container"
      >
        {/* Header decoration */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                try { playSound("click"); } catch(e){}
                onClose();
              }}
              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border border-white/15 hover:border-white/30"
              id="survey-nav-back-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="h-4 w-[1px] bg-white/20 select-none" />
            <div className="flex items-center space-x-1.5">
              <ClipboardCheck className="w-4 h-4 text-emerald-100" />
              <span className="font-semibold text-xs tracking-wide uppercase">Partner Survey</span>
            </div>
          </div>
          <div className="bg-white/25 px-2 py-0.5 rounded-full text-xs font-mono font-bold">
            +${(survey.points / 1000).toFixed(2)}
          </div>
        </div>

        <div className="p-6">
          {status === "survey" && (
            <div>
              {/* Progress Indicator */}
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>Completed {currentQuestionIndex} of {survey.questions.length} Questions</span>
                <span className="font-semibold text-emerald-600">{progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-6">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-emerald-500 rounded-full"
                ></motion.div>
              </div>

              {/* Question Text */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestionIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="min-h-[220px]"
                >
                  <div className="flex items-start space-x-2.5 mb-4">
                    <span className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold font-mono">
                      {currentQuestionIndex + 1}
                    </span>
                    <h3 className="text-lg font-medium text-gray-900 leading-snug">
                      {currentQuestion.text}
                    </h3>
                  </div>

                  {/* Options List */}
                  <div className="space-y-2.5 mt-4 pl-8">
                    {currentQuestion.options.map((option, idx) => {
                      const isSelected = selectedOption === option;
                      return (
                        <button
                          key={idx}
                          id={`survey-opt-${currentQuestionIndex}-${idx}`}
                          onClick={() => handleOptionSelect(option)}
                          className={`w-full text-left p-3.5 rounded-xl border-2 transition-all duration-150 flex items-center justify-between text-sm outline-none ${
                            isSelected 
                              ? "bg-emerald-50/70 border-emerald-500 text-emerald-900 font-medium translate-x-1 shadow-xs" 
                              : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50/50"
                          }`}
                        >
                          <span>{option}</span>
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                            isSelected 
                              ? "bg-emerald-500 border-emerald-500 text-white scale-110" 
                              : "border-gray-300 bg-white"
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Survey Footer Controls */}
              <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-100">
                <button
                  id="survey-back-btn"
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Cancel Survey
                </button>
                <button
                  id="survey-submit-btn"
                  disabled={!selectedOption}
                  onClick={handleNext}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-1.5 shadow-sm transition-all ${
                    selectedOption 
                      ? "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 cursor-pointer" 
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <span>
                    {currentQuestionIndex + 1 === survey.questions.length ? "Submit Survey" : "Next Question"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {status === "submitting" && (
            <div className="py-12 flex flex-col items-center text-center">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Processing Survey Answers
              </h3>
              
              <div className="space-y-2.5 mt-6 w-full max-w-xs text-left text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    {submittingStep >= 0 ? <Check className="w-4 h-4 text-emerald-500" /> : <div className="w-2 h-2 rounded-full bg-gray-300"></div>}
                  </div>
                  <span className={submittingStep >= 0 ? "text-gray-800 font-medium" : "text-gray-400"}>formatting response metadata</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    {submittingStep >= 1 ? <Check className="w-4 h-4 text-emerald-500" /> : submittingStep === 0 ? <Loader2 className="w-3.5 h-3.5 text-emerald-500 animate-spin" /> : <div className="w-2 h-2 rounded-full bg-gray-300"></div>}
                  </div>
                  <span className={submittingStep >= 1 ? "text-gray-800 font-medium" : submittingStep === 0 ? "text-gray-600" : "text-gray-400"}>verifying answer authenticity</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 flex items-center justify-center">
                    {submittingStep >= 2 ? <Check className="w-4 h-4 text-emerald-500" /> : submittingStep === 1 ? <Loader2 className="w-3.5 h-3.5 text-emerald-500 animate-spin" /> : <div className="w-2 h-2 rounded-full bg-gray-300"></div>}
                  </div>
                  <span className={submittingStep >= 2 ? "text-gray-800 font-medium" : submittingStep === 1 ? "text-gray-600" : "text-gray-400"}>auditing microcredits wallet update</span>
                </div>
              </div>
            </div>
          )}

          {status === "completed" && (
            <div className="py-10 text-center flex flex-col items-center">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-20"></div>
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Award className="w-10 h-10" />
                </div>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">Rewards Credited!</h3>
              <p className="text-gray-600 text-sm max-w-sm mb-6 leading-relaxed">
                Thank you for your valuable feedback on <span className="font-semibold text-gray-800 font-mono">"{survey.title}"</span>. Your responses have been processed successfully.
              </p>

              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl py-3 px-6 mb-8 flex items-center space-x-3">
                <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold font-mono">You Earned</span>
                <span className="text-3xl font-extrabold text-emerald-600 font-mono">+${(survey.points / 1000).toFixed(2)} USD</span>
              </div>

              <button
                id="survey-done-btn"
                onClick={onClose}
                className="w-full py-3.5 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 font-semibold shadow-md active:scale-98 transition-all"
              >
                Return to Earn Hub
              </button>

              <div className="flex items-center space-x-1.5 justify-center mt-5 text-gray-400 text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>100% verified payout compliance</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
