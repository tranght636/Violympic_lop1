import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Eye, EyeOff, Flag, Lightbulb, Pencil, Plus, Trash2 } from "lucide-react";
import {
  formatDuration,
  isQuestionAnswerCorrect,
  parseEssayAnswers,
  SUBJECT_META,
} from "../data/defaultQuestions";
import { Question, SubjectId, UserAnswer } from "../types/quiz";
import { ExamQuestionBody } from "./ExamQuestionBody";

const OPTION_LABELS = ["A", "B", "C", "D"];

interface QuizScreenProps {
  subject: SubjectId;
  quizTitle?: string;
  quizSessionId?: number;
  questions: Question[];
  userAnswers: UserAnswer[];
  currentIndex: number;
  timeRemaining: number;
  autoNext: boolean;
  onToggleAutoNext: (value: boolean) => void;
  onJumpToQuestion: (index: number) => void;
  onAnswerChange: (answer: UserAnswer, shouldAutoAdvance?: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
  onRequestSubmit: () => void;
  canEditQuestion?: boolean;
  onEditCurrentQuestion?: () => void;
  onUpdateCurrentQuestion?: (updatedQuestion: Question) => void;
  onAddQuestion?: () => void;
  onDeleteCurrentQuestion?: () => void;
  onInlineEditingChange?: (editing: boolean) => void;
  canFreeNavigate?: boolean;
  canPreviewAnswer?: boolean;
}

function isQuestionAnsweredComplete(question: Question | undefined, ans: UserAnswer): boolean {
  if (!question || ans === null || ans === "") return false;
  if (question.questionType === "essay" && question.essaySpec) {
    const values = parseEssayAnswers(ans, question.essaySpec.acceptedAnswers.length);
    return values.length > 0 && values.every((v) => v.trim().length > 0);
  }
  if (question.questionType === "arrange" && question.targetWord) {
    if (typeof ans !== "string") return false;
    return (
      ans.trim().replace(/\s+/g, " ").length >=
      question.targetWord.trim().replace(/\s+/g, " ").length
    );
  }
  return true;
}

export function QuizScreen({
  subject,
  quizTitle,
  quizSessionId = 0,
  questions,
  userAnswers,
  currentIndex,
  timeRemaining,
  autoNext,
  onToggleAutoNext,
  onJumpToQuestion,
  onAnswerChange,
  onPrev,
  onNext,
  onRequestSubmit,
  canEditQuestion = false,
  onEditCurrentQuestion,
  onUpdateCurrentQuestion,
  onAddQuestion,
  onDeleteCurrentQuestion,
  onInlineEditingChange,
  canFreeNavigate = false,
  canPreviewAnswer = false,
}: QuizScreenProps) {
  const [arrangeTileMap, setArrangeTileMap] = useState<Record<number, number[]>>({});
  const [slowMode, setSlowMode] = useState(false);
  const [showAnswerPreview, setShowAnswerPreview] = useState(false);
  const [isEditingInline, setIsEditingInline] = useState(false);
  const prevQuestionsRef = useRef<Question[]>(questions);

  function setInlineEditing(next: boolean) {
    setIsEditingInline(next);
    onInlineEditingChange?.(next);
  }

  useEffect(() => {
    setArrangeTileMap({});
    setShowAnswerPreview(false);
    setInlineEditing(false);
    prevQuestionsRef.current = questions;
  }, [quizSessionId]);

  useEffect(() => {
    const prev = prevQuestionsRef.current;
    if (prev !== questions && prev.length !== questions.length) {
      if (questions.length < prev.length) {
        let diffIdx = prev.findIndex((item, i) => questions[i] !== item);
        if (diffIdx < 0) diffIdx = questions.length;
        setArrangeTileMap((map) => {
          const next: Record<number, number[]> = {};
          for (const [kStr, val] of Object.entries(map)) {
            const k = Number(kStr);
            if (k < diffIdx) next[k] = val;
            else if (k > diffIdx) next[k - 1] = val;
          }
          return next;
        });
      } else {
        let diffIdx = questions.findIndex((item, i) => prev[i] !== item);
        if (diffIdx < 0) diffIdx = prev.length;
        setArrangeTileMap((map) => {
          const next: Record<number, number[]> = {};
          for (const [kStr, val] of Object.entries(map)) {
            const k = Number(kStr);
            if (k < diffIdx) next[k] = val;
            else next[k + 1] = val;
          }
          return next;
        });
      }
      setInlineEditing(false);
      setShowAnswerPreview(false);
    }
    prevQuestionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    setInlineEditing(false);
  }, [currentIndex]);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q, idx) =>
    isQuestionAnsweredComplete(q, userAnswers[idx])
  ).length;
  const gradedCount = questions.filter(
    (q, idx) => idx < currentIndex && isQuestionAnsweredComplete(q, userAnswers[idx])
  ).length;
  const gradedCorrectCount = questions.filter(
    (q, idx) =>
      idx < currentIndex &&
      isQuestionAnsweredComplete(q, userAnswers[idx]) &&
      isQuestionAnswerCorrect(q, userAnswers[idx])
  ).length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const meta = SUBJECT_META[subject];
  const isLowTime = timeRemaining <= 120;

  const isCurrentAnswered = isQuestionAnsweredComplete(
    currentQuestion,
    userAnswers[currentIndex]
  );

  if (!currentQuestion) return null;

  const previewAnswerText =
    currentQuestion.questionType === "essay" && currentQuestion.essaySpec
      ? currentQuestion.essaySpec.displayAnswer
      : currentQuestion.questionType === "arrange" && currentQuestion.targetWord
      ? currentQuestion.targetWord
      : `${OPTION_LABELS[currentQuestion.answer] ?? "A"}. ${
          currentQuestion.options[currentQuestion.answer] ?? ""
        }`;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 sm:space-y-5">
      {/* Status & Timer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:gap-4 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="text-xl sm:text-2xl" aria-hidden="true">
            {meta.icon}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
              {quizTitle || meta.title}
            </div>
            <div className="text-xs font-bold text-slate-500 tabular-nums">
              Câu {currentIndex + 1} / {totalQuestions} · Đã làm {answeredCount}/{totalQuestions}
              {gradedCount > 0 ? ` · Đúng ${gradedCorrectCount}/${gradedCount}` : ""}
            </div>
          </div>
        </div>

        <div className="order-3 w-full sm:order-2 sm:w-56">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 sm:h-3">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div
          className={`order-2 flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-extrabold tabular-nums sm:order-3 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-base ${
            isLowTime
              ? "border-rose-300 bg-rose-50 text-rose-700"
              : "border-slate-200 bg-slate-50 text-slate-800"
          }`}
          aria-label="Thời gian còn lại"
        >
          <Clock className="h-4 w-4 shrink-0" />
          <span>{formatDuration(timeRemaining)}</span>
        </div>
      </div>

      {/* Question Progress Dots (Sequential / Graded) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" aria-label="Tiến độ các câu hỏi">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const userAns = userAnswers[idx];
          const isAnswered = isQuestionAnsweredComplete(q, userAns);
          const isCorrect = isAnswered ? isQuestionAnswerCorrect(q, userAns) : null;

          let buttonStyle = "border-slate-200 bg-white text-slate-400";
          if (isCurrent) {
            buttonStyle = "border-sky-700 bg-sky-600 text-white shadow-sm ring-2 ring-sky-300";
          } else if (isAnswered) {
            if (isCorrect) {
              buttonStyle = "border-emerald-300 bg-emerald-100 text-emerald-800 font-extrabold";
            } else {
              buttonStyle = "border-rose-400 bg-rose-600 text-white font-extrabold shadow-xs";
            }
          }

          if (canFreeNavigate) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onJumpToQuestion(idx)}
                className={`btn-tactile flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-extrabold tabular-nums transition-all hover:ring-2 hover:ring-sky-300 sm:h-10 sm:w-10 sm:text-sm ${buttonStyle}`}
                title={`Chuyển tới câu ${idx + 1}${isAnswered ? (isCorrect ? " (Đúng)" : " (Sai)") : " (Chưa làm)"}`}
              >
                {idx + 1}
              </button>
            );
          }

          return (
            <div
              key={idx}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-extrabold tabular-nums sm:h-10 sm:w-10 sm:text-sm ${buttonStyle}`}
              title={`Câu ${idx + 1}${isAnswered ? (isCorrect ? " (Đúng)" : " (Sai)") : " (Chưa làm)"}`}
            >
              {idx + 1}
            </div>
          );
        })}
      </div>

      {/* Main Question Card */}
      <ExamQuestionBody
        question={currentQuestion}
        questionNumber={currentIndex + 1}
        subject={subject}
        userAnswer={userAnswers[currentIndex]}
        placedTileIndices={arrangeTileMap[currentIndex] ?? []}
        onPlacedTileIndicesChange={(nextIndices) =>
          setArrangeTileMap((prev) => ({
            ...prev,
            [currentIndex]: nextIndices,
          }))
        }
        onAnswerChange={onAnswerChange}
        slowMode={slowMode}
        onSlowModeChange={setSlowMode}
        isEditingInline={canEditQuestion && isEditingInline}
        onUpdateQuestion={onUpdateCurrentQuestion}
        onCloseInlineEdit={() => setInlineEditing(false)}
        onOpenFullEditor={
          canEditQuestion && onEditCurrentQuestion
            ? () => {
                setInlineEditing(false);
                onEditCurrentQuestion();
              }
            : undefined
        }
        headerRightSlot={
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {canEditQuestion && onAddQuestion && (
              <button
                type="button"
                onClick={onAddQuestion}
                className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap sm:text-sm"
                title="Thêm một câu hỏi mới ngay sau câu hiện tại"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm câu hỏi</span>
              </button>
            )}
            {canEditQuestion && (
              <button
                type="button"
                onClick={() => {
                  if (onUpdateCurrentQuestion) {
                    setInlineEditing(!isEditingInline);
                  } else {
                    onEditCurrentQuestion?.();
                  }
                }}
                className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap sm:text-sm ${
                  isEditingInline
                    ? "border-amber-600 bg-amber-500 text-white"
                    : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{isEditingInline ? "Đang sửa" : "Sửa câu hỏi"}</span>
              </button>
            )}
            {canEditQuestion && onDeleteCurrentQuestion && (
              <button
                type="button"
                onClick={onDeleteCurrentQuestion}
                disabled={totalQuestions <= 1}
                className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap sm:text-sm"
                title={
                  totalQuestions <= 1
                    ? "Bài thi cần ít nhất 1 câu hỏi"
                    : `Xóa câu hỏi số ${currentIndex + 1}`
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa câu hỏi</span>
              </button>
            )}
            <label className="flex cursor-pointer items-center gap-2 pl-1 text-xs font-bold text-slate-600 select-none sm:text-sm">
              <input
                type="checkbox"
                checked={autoNext}
                onChange={(e) => onToggleAutoNext(e.target.checked)}
                className="h-4 w-4 rounded accent-sky-600"
              />
              <span>Tự chuyển câu</span>
            </label>
          </div>
        }
      />

      {/* Optional Answer Preview Panel (Admin Only) */}
      {canPreviewAnswer && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-3.5 shadow-xs sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-900 sm:text-sm">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              <span>Tra cứu nhanh đáp án (Câu {currentIndex + 1})</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAnswerPreview((prev) => !prev)}
              aria-expanded={showAnswerPreview}
              className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors sm:text-sm ${
                showAnswerPreview
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
              }`}
            >
              {showAnswerPreview ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span>Ẩn đáp án</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Xem trước đáp án</span>
                </>
              )}
            </button>
          </div>

          {showAnswerPreview && (
            <div className="mt-3 space-y-2 border-t border-indigo-100 pt-3">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-extrabold text-emerald-900 sm:text-base">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>Đáp án đúng: {previewAnswerText}</span>
              </div>
              {currentQuestion.explanation && (
                <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-950 sm:text-sm">
                  <strong className="font-extrabold">Giải thích: </strong>
                  {currentQuestion.explanation}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Navigation Controls */}
      {canFreeNavigate ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            className="btn-tactile inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Câu trước</span>
          </button>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5 sm:flex-initial">
            {currentIndex < totalQuestions - 1 && (
              <button
                type="button"
                onClick={onNext}
                className="btn-tactile inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:flex-initial"
              >
                <span>Câu sau</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onRequestSubmit}
              className="btn-tactile inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:flex-initial"
            >
              <Flag className="h-4 w-4" />
              <span>Nộp bài</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-end gap-3">
          {currentIndex < totalQuestions - 1 ? (
            <button
              type="button"
              onClick={onNext}
              disabled={!isCurrentAnswered}
              className="btn-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-700 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:w-auto"
            >
              <span>Câu sau</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestSubmit}
              disabled={!isCurrentAnswered}
              className="btn-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:w-auto"
            >
              <Flag className="h-4 w-4" />
              <span>Nộp bài</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
