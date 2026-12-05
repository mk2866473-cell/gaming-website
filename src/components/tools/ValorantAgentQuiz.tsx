/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  RotateCcw,
} from 'lucide-react';
import {
  VALORANT_QUIZ_QUESTIONS,
  ValorantQuizResult,
  scoreValorantAgentQuiz,
} from '../../data/valorantCommunityToolsData';

export default function ValorantAgentQuiz() {
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ValorantQuizResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const totalQuestions = VALORANT_QUIZ_QUESTIONS.length;
  const currentQuestion = VALORANT_QUIZ_QUESTIONS[questionIdx];
  const progressPct = Math.round(((questionIdx + 1) / totalQuestions) * 100);

  const handleSelectOption = (optionIdx: number) => {
    const updated = {
      ...answers,
      [currentQuestion.id]: optionIdx,
    };
    setAnswers(updated);

    if (questionIdx < totalQuestions - 1) {
      setQuestionIdx((prev) => prev + 1);
    } else {
      setResult(scoreValorantAgentQuiz(updated));
    }
  };

  const handleBack = () => {
    if (questionIdx > 0) {
      setQuestionIdx((prev) => prev - 1);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setQuestionIdx(0);
    setResult(null);
    setCopied(false);
  };

  const handleCopyResult = async () => {
    if (!result) return;
    const text = [
      `Valorant Agent Quiz — ${result.archetypeLabel}`,
      ...result.recommendations.map(
        (rec, idx) =>
          `${idx + 1}. ${rec.agent.name} (${rec.agent.role}) — ${rec.reason}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {!result && currentQuestion && (
        <>
          {/* Progress Header */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2 mb-1">
                  <Compass className="w-4 h-4" />
                  <span>Playstyle Archetype Quiz · 9 Questions</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
                  Which Valorant Agent Should You Main?
                </h2>
              </div>
              <div className="text-left sm:text-right font-mono tabular-nums">
                <span className="text-xs text-[var(--muted)] block">
                  Question {questionIdx + 1} of {totalQuestions}
                </span>
                <span className="text-sm font-bold text-[var(--primary-light)]">
                  {progressPct}%
                </span>
              </div>
            </div>

            <div className="w-full h-2 bg-[var(--surface)] rounded-full overflow-hidden border border-[var(--border)]">
              <div
                className="h-full bg-[var(--primary)] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
              {questionIdx + 1}. {currentQuestion.prompt}
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[rgba(139,92,246,0.14)] border-[var(--primary)] text-[var(--text)]'
                        : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text)]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {opt.label}
                      </div>
                      <div className="text-xs text-[var(--text-soft)]">
                        {opt.description}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={handleBack}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] disabled:opacity-40 flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-5">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-[var(--accent)] block mb-1">
                  Your Playstyle Archetype
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text)]">
                  {result.archetypeLabel}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 transition-colors"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Shortlist'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Quiz</span>
                </button>
              </div>
            </div>

            <p className="text-sm text-[var(--text-soft)] leading-relaxed">
              {result.archetypeSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.recommendations.map((rec, idx) => (
              <div
                key={rec.agent.id}
                className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="text-xs font-mono text-[var(--muted)] flex items-center gap-1.5">
                    <span>0{idx + 1}.</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--accent)]">{rec.matchLabel}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text)]">
                    {rec.agent.name}
                  </h3>
                  <div className="text-xs font-semibold text-[var(--primary-light)]">
                    {rec.agent.role}
                  </div>
                </div>

                <p className="text-xs text-[var(--text-soft)] leading-relaxed pt-2 border-t border-[var(--border)]">
                  {rec.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
