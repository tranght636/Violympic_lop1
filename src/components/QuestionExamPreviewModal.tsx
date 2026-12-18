import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, Pencil, RotateCcw, X, XCircle } from "lucide-react";
import { isQuestionAnswerCorrect, SUBJECT_META } from "../data/defaultQuestions";
import { CoreSubjectId, Question, UserAnswer } from "../types/quiz";
import { ExamQuestionBody } from "./ExamQuestionBody";

interface QuestionExamPreviewModalProps {
  isOpen: boolean;
  question: Question | null;
  questionNumber: number;
  subject: CoreSubjectId;
  onClose: () => void;
  onEditQuestion?: () => void;
}

export function QuestionExamPreviewModal({
  isOpen,
  question,
  questionNumber,
  subject,
  onClose,
  onEditQuestion,
}: QuestionExamPreviewModalProps) {
  const [previewAnswer, setPreviewAnswer] = useState<UserAnswer>(null);
  const [placedTiles, setPlacedTiles] = useState<number[]>([]);
  const [showCheckResult, setShowCheckResult] = useState(false);

  useEffect(() => {
    setPreviewAnswer(null);
    setPlacedTiles([]);
    setShowCheckResult(false);
  }, [question, isOpen]);

  if (!isOpen || !question) return null;

  const meta = SUBJECT_META[subject];
  const isCorrect = isQuestionAnswerCorrect(question, previewAnswer);
  const hasAnswer = previewAnswer !== null && previewAnswer !== "";

  function handleResetPreview() {
    setPreviewAnswer(null);
    setPlacedTiles([]);
    setShowCheckResult(false);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-2 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-preview-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f8fc] shadow-2xl sm:max-h-[92vh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 shrink-0 text-sky-600" />
              <h3
                id="question-preview-title"
                className="truncate text-base font-extrabold text-slate-900 sm:text-lg"
              >
                Xem trước câu hỏi trên đề thi
              </h3>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
              {meta.title} · Câu số {questionNumber} · Ba mẹ có thể bấm chọn thử đáp án bên dưới
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem trước"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Exam Stage */}
        <div className="flex-1 space-y-4 overflow-y-auto p-3 sm:p-6">
          <ExamQuestionBody
            question={question}
            questionNumber={questionNumber}
            subject={subject}
            userAnswer={previewAnswer}
            placedTileIndices={placedTiles}
            onPlacedTileIndicesChange={setPlacedTiles}
            onAnswerChange={(ans) => {
              setPreviewAnswer(ans);
            }}
            headerRightSlot={
              <span className="text-xs font-bold text-slate-500">
                Giao diện làm bài thi thực tế
              </span>
            }
          />

          {showCheckResult && (
            <div
              className={`rounded-2xl border p-3.5 sm:p-4 ${
                !hasAnswer
                  ? "border-amber-200 bg-amber-50 text-amber-950"
                  : isCorrect
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-rose-200 bg-rose-50 text-rose-950"
              }`}
            >
              <div className="mb-1.5 flex items-center gap-2 text-sm font-extrabold sm:text-base">
                {!hasAnswer ? (
                  <>
                    <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Gợi ý đáp án &amp; lời giải</span>
                  </>
                ) : isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>Chính xác! Đáp án thử nghiệm đúng rồi.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                    <span>Chưa đúng — ba mẹ xem lại gợi ý bên dưới nhé.</span>
                  </>
                )}
              </div>
              <p className="text-xs font-semibold leading-relaxed sm:text-sm">
                {question.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5 sm:px-6 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCheckResult((prev) => !prev)}
              className={`btn-tactile inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold whitespace-nowrap sm:flex-initial sm:text-sm ${
                showCheckResult
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{showCheckResult ? "Ẩn kiểm tra đáp án" : "Kiểm tra đáp án & lời giải"}</span>
            </button>

            {(hasAnswer || placedTiles.length > 0) && (
              <button
                type="button"
                onClick={handleResetPreview}
                className="btn-tactile inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Làm lại</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onEditQuestion && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditQuestion();
                }}
                className="btn-tactile inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap sm:flex-initial sm:text-sm"
              >
                <Pencil className="h-4 w-4" />
                <span>Chỉnh sửa câu này</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile min-h-10 flex-1 rounded-xl bg-slate-900 px-5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 whitespace-nowrap sm:flex-initial sm:text-sm"
            >
              Đóng xem trước
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
