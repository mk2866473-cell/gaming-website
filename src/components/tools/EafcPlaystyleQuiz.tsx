/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { AlertCircle, Check, ChevronLeft, ChevronRight, Compass, Copy, RotateCcw } from 'lucide-react';
import {
  EAFC_PLAYSTYLE_QUIZ_QUESTIONS,
  EAFC_QUIZ_ARCHETYPES,
  EafcPlaystyleQuizResult,
  scoreEafcPlaystyleQuiz,
} from '../../data/eafcCommunityToolsData';

export default function EafcPlaystyleQuiz() {
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<EafcPlaystyleQuizResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const totalQuestions = EAFC_PLAYSTYLE_QUIZ_QUESTIONS.length;
  const currentQuestion = EAFC_PLAYSTYLE_QUIZ_QUESTIONS[questionIdx];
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
      setResult(scoreEafcPlaystyleQuiz(updated));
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
    setCopyError(null);
  };

  const handleCopyResult = async () => {
    if (!result) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopyError(null);

    const text = [
      "What's Your EA FC Playstyle? — Quiz Result",
      `Main Archetype: ${result.topArchetype.name} — ${result.topArchetype.description}`,
      `Runner-Up Archetype: ${result.runnerUp.name} — ${result.runnerUp.description}`,
    ].join('\n');

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError('Could not copy quiz result automatically — clipboard permission was denied or unavailable.');
      copyTimerRef.current = window.setTimeout(() => setCopyError(null), 4000);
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
                  <span>6 Playstyle Archetypes · {totalQuestions} Questions</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
                  What&apos;s Your EA FC Playstyle?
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
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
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
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Quiz</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Results View: Main Archetype + Runner-Up + Retake */}
      {result && (
        <div className="space-y-5">
          {/* Main Archetype Card */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-[var(--accent)] block mb-1">
                  Your Main EA FC Playstyle Archetype
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
                  {result.topArchetype.name}
                </h2>
                <div className="text-xs font-semibold text-[var(--primary-light)] mt-1">
                  {result.topArchetype.tagline}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : copyError ? 'Copy Failed' : 'Copy Result'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Quiz</span>
                </button>
              </div>
            </div>

            {copyError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{copyError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCopyError(null)}
                  className="text-[11px] font-semibold text-rose-300 hover:underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <p className="text-sm text-[var(--text-soft)] leading-relaxed pt-3 border-t border-[var(--border)]">
              {result.topArchetype.description}
            </p>
          </div>

          {/* Runner-Up Archetype Card */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <span className="text-xs font-mono text-[var(--muted)]">
                Runner-Up Archetype
              </span>
              <span className="text-xs font-medium text-[var(--primary-light)]">
                {result.runnerUp.tagline}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[var(--text)]">{result.runnerUp.name}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed">
              {result.runnerUp.description}
            </p>
          </div>

          {/* All 6 Archetypes Reference */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                All 6 EA FC Playstyle Archetypes
              </h4>
              <span className="text-[11px] text-[var(--muted)]">
                Archetype descriptions only
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {EAFC_QUIZ_ARCHETYPES.map((arch) => {
                const isTop = arch.id === result.topArchetype.id;
                const isRunnerUp = arch.id === result.runnerUp.id;
                return (
                  <div
                    key={arch.id}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      isTop
                        ? 'bg-[rgba(139,92,246,0.12)] border-[var(--primary)]'
                        : isRunnerUp
                        ? 'bg-[var(--surface-raised)] border-[var(--border)]'
                        : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text)]">{arch.name}</span>
                      {isTop && (
                        <span className="text-[10px] font-mono text-[var(--accent)]">
                          Main Match
                        </span>
                      )}
                      {!isTop && isRunnerUp && (
                        <span className="text-[10px] font-mono text-[var(--primary-light)]">
                          Runner-Up
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-soft)] leading-relaxed">
                      {arch.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
