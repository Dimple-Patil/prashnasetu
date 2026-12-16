import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { ExamPaper, Question } from '../types/exam';
import { scoreQuiz } from '../utils/examEngine';

interface InteractiveQuizProps {
  exam: ExamPaper;
  onExitQuiz: () => void;
}

export const InteractiveQuiz: React.FC<InteractiveQuizProps> = ({
  exam,
  onExitQuiz,
}) => {
  // Collect all questions across sections
  const questions = exam.sections.flatMap((s) => s.questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(
    exam.paperPattern.durationMinutes * 60
  );

  useEffect(() => {
    if (isSubmitted || timeRemaining <= 0) return;
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted, timeRemaining]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (qId: string, answer: string) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: answer,
    }));
  };

  const handleReset = () => {
    setUserAnswers({});
    setIsSubmitted(false);
    setCurrentIndex(0);
    setTimeRemaining(exam.paperPattern.durationMinutes * 60);
  };

  const quizResult = scoreQuiz(questions, userAnswers);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar with Timer and Progress */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block">
            Interactive Test Arena
          </span>
          <h2 className="font-bold text-slate-900 text-sm sm:text-base">
            {exam.title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold ${
              timeRemaining < 300
                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                : 'bg-slate-100 text-slate-800 border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-slate-500" />
            <span>{formatTimer(timeRemaining)}</span>
          </div>

          <button
            onClick={onExitQuiz}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
          >
            Back to Paper
          </button>
        </div>
      </div>

      {!isSubmitted ? (
        <div className="space-y-6">
          {/* Question Stepper Indicator */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            {questions.map((q, idx) => {
              const isAnswered = Boolean(userAnswers[q.id]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold shrink-0 transition ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400'
                      : isAnswered
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question Card */}
          {currentQ && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
                  {currentQ.marks} Mark{currentQ.marks > 1 ? 's' : ''}
                </span>
              </div>

              <div className="text-base font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                {currentQ.questionText}
              </div>

              {/* MCQ Options */}
              {currentQ.options && currentQ.options.length > 0 ? (
                <div className="space-y-2.5 pt-2">
                  {currentQ.options.map((opt, oIdx) => {
                    const letter = String.fromCharCode(65 + oIdx);
                    const isSelected = userAnswers[currentQ.id] === opt;
                    return (
                      <div
                        key={oIdx}
                        onClick={() => handleSelectOption(currentQ.id, opt)}
                        className={`p-3.5 rounded-xl border cursor-pointer text-sm font-medium flex items-center gap-3 transition ${
                          isSelected
                            ? 'bg-indigo-50/70 border-indigo-600 text-indigo-900 ring-1 ring-indigo-500/30'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800 hover:bg-slate-50/50'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Text Input for short answer or numerical questions */
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Type your concise response / numerical result:
                  </label>
                  <textarea
                    rows={4}
                    value={userAnswers[currentQ.id] || ''}
                    onChange={(e) =>
                      handleSelectOption(currentQ.id, e.target.value)
                    }
                    placeholder="Type answer here..."
                    className="w-full text-sm p-3 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((prev) =>
                        Math.min(questions.length - 1, prev + 1)
                      )
                    }
                    className="flex items-center gap-1 px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(true)}
                    className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/30 active:scale-95 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit &amp; View Score</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Results View */
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-8 text-white text-center space-y-4 shadow-xl border border-indigo-800">
            <div className="w-16 h-16 rounded-2xl bg-white/10 mx-auto flex items-center justify-center backdrop-blur-xs">
              <Award className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="text-2xl font-bold">Quiz Assessment Completed</h3>
            <div className="text-4xl sm:text-5xl font-black text-amber-300">
              {quizResult.score} / {quizResult.maxScore}
              <span className="text-lg sm:text-xl font-normal text-indigo-200 ml-2">
                ({quizResult.percentage}%)
              </span>
            </div>
            <p className="text-xs text-indigo-200 max-w-md mx-auto">
              You answered {quizResult.correctCount} of {quizResult.totalQuestions}{' '}
              questions accurately based on the official rubric.
            </p>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
              <button
                onClick={onExitQuiz}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition"
              >
                <span>Return to Paper View</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-800">
              Detailed Question Analysis:
            </h4>
            {quizResult.results.map((res, i) => (
              <div
                key={res.questionId}
                className={`p-5 rounded-2xl border bg-white space-y-2 text-xs ${
                  res.isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    {res.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span className="font-semibold text-slate-900">
                      Q{i + 1}. {res.questionText}
                    </span>
                  </div>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      res.isCorrect
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {res.marksAwarded} Marks
                  </span>
                </div>

                <div className="pl-6 space-y-1">
                  <div>
                    <span className="text-slate-500 font-medium">Your Answer: </span>
                    <span
                      className={`font-semibold ${
                        res.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {res.userAnswer}
                    </span>
                  </div>

                  {!res.isCorrect && (
                    <div>
                      <span className="text-slate-500 font-medium">
                        Correct Answer:{' '}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {res.correctAnswer}
                      </span>
                    </div>
                  )}

                  {res.explanation && (
                    <div className="p-2.5 rounded-lg bg-slate-50 text-slate-600 mt-2 border border-slate-100">
                      <span className="font-semibold text-slate-700">
                        Explanation:{' '}
                      </span>
                      {res.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
