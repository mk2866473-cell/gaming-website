import React, { useState } from 'react';
import {
  HelpCircle,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Copy,
  Check,
  Shield,
  Flame,
  Swords,
  Target
} from 'lucide-react';
import {
  LOL_QUIZ_QUESTIONS,
  scoreLolQuiz,
  LolQuizResult
} from '../../data/lolGeneratorsQuizData';

export default function LolChampionQuiz() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<LolQuizResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const currentQuestion = LOL_QUIZ_QUESTIONS[currentQuestionIndex];
  const totalQuestions = LOL_QUIZ_QUESTIONS.length;
  const progressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100);

  const handleSelectOption = (optionIndex: number) => {
    const updatedAnswers = {
      ...answers,
      [currentQuestion.id]: optionIndex
    };
    setAnswers(updatedAnswers);

    // Auto advance or show results on last question
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      const result = scoreLolQuiz(updatedAnswers);
      setQuizResult(result);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setQuizResult(null);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Quiz Header */}
      {!quizResult && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-2">
                <HelpCircle className="w-3.5 h-3.5" />
                Playstyle Archetype Profiler
              </div>
              <h2 className="text-xl font-bold text-[var(--text)]">
                Which Champion Should You Main?
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
              <span className="text-sm font-bold text-indigo-400">{progressPercent}% Completed</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[var(--surface)] h-2 rounded-full overflow-hidden border border-[var(--border)]">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Active Question View */}
      {!quizResult && currentQuestion && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Trait Assessment #{currentQuestionIndex + 1}
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-[var(--text)] mt-1 mb-2">
              {currentQuestion.question}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">{currentQuestion.subtitle}</p>
          </div>

          {/* Option Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = answers[currentQuestion.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`p-5 rounded-2xl text-left transition-all border group relative flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/50 shadow-md'
                      : 'bg-[var(--surface)] border-[var(--border)] hover:border-indigo-500/50 hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                        {opt.label}
                      </span>
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-[var(--border)] group-hover:border-indigo-500/50 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] disabled:opacity-30 disabled:cursor-not-allowed border border-[var(--border)] transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Question
            </button>
            <span className="text-xs text-[var(--text-secondary)]">
              Tap any option to save and advance
            </span>
          </div>
        </div>
      )}

      {/* Quiz Results View */}
      {quizResult && (
        <div className="space-y-8 animate-fadeIn">
          {/* Archetype Profile Card */}
          <div className="bg-gradient-to-br from-indigo-950/40 via-[var(--card)] to-[var(--card)] border-2 border-indigo-500/50 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-[var(--border)]">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Your Playstyle Result
                </div>
                <h3 className="text-3xl font-black text-white tracking-tight">
                  {quizResult.topArchetypes[0]?.label || 'Versatile Skirmisher'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Matched across your preferred position ({quizResult.preferredRole.toUpperCase()}), combat aggression, execution depth, and game pacing.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] border border-[var(--border)] transition-all self-start md:self-auto"
              >
                <RotateCcw className="w-4 h-4 text-indigo-400" />
                Retake Quiz
              </button>
            </div>

            {/* Archetype Trait Distribution */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                Top Archetype Fit Scores
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {quizResult.topArchetypes.map((arch, i) => (
                  <div key={arch.archetype} className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-white">#{i + 1} {arch.label}</span>
                      <span className="font-mono text-indigo-400 font-bold">{arch.score} pts</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${Math.min(100, (arch.score / 25) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Champions Shortlist (Top 3) */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="mb-6 pb-4 border-b border-[var(--border)]">
              <h3 className="text-2xl font-bold text-[var(--text)] flex items-center gap-2">
                <Swords className="w-6 h-6 text-indigo-400" />
                Top 3 Recommended Champions to Main
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Selected from the shared champion roster based purely on archetype alignment and combat identity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quizResult.recommendedChampions.map((champ, rank) => (
                <div
                  key={champ.id}
                  className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-indigo-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-indigo-600 text-white shadow-sm">
                        Top Pick #{rank + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(champ.name, champ.id)}
                        className="p-1.5 rounded-lg bg-[var(--card)] hover:bg-slate-700 text-[var(--text-secondary)] hover:text-white transition-colors"
                        title="Copy champion name"
                      >
                        {copiedId === champ.id ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <h4 className="text-2xl font-black text-white tracking-tight mb-2">
                      {champ.name}
                    </h4>

                    {/* Roles and Complexity Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {champ.roles.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-slate-800 text-indigo-300"
                        >
                          {r}
                        </span>
                      ))}
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                          champ.difficulty === 'easy'
                            ? 'text-emerald-400 bg-emerald-500/10'
                            : champ.difficulty === 'medium'
                            ? 'text-amber-400 bg-amber-500/10'
                            : 'text-rose-400 bg-rose-500/10'
                        }`}
                      >
                        {champ.difficulty}
                      </span>
                    </div>

                    {/* Archetype Reason (Strictly no stats, no tier text) */}
                    <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--text-secondary)] leading-relaxed">
                      <span className="font-semibold text-white block mb-1">Archetype Fit:</span>
                      {champ.archetypeReason}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Methodology Card */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
            <h4 className="text-base font-bold text-[var(--text)] mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-400" />
              Playstyle Profiling Methodology
            </h4>
            <ul className="text-sm text-[var(--text-secondary)] space-y-2 leading-relaxed list-disc list-inside">
              <li>
                <strong className="text-[var(--text)]">Playstyle Archetypes:</strong> Evaluates your answers across twelve verified tactical combat archetypes (assassins, skirmishers, divers, juggernauts, burst mages, vanguards, wardens, marksmen, and enchanters).
              </li>
              <li>
                <strong className="text-[var(--text)]">No Tier Lists or Patch Stats:</strong> Matches are calculated exclusively from playstyle synergy, lane positioning, and mechanical comfort, ensuring recommendations remain timeless across balance patches.
              </li>
              <li>
                <strong className="text-[var(--text)]">Objective Fit:</strong> Highlights how each champion’s kit executes the power spikes and combat moments you enjoy most.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
