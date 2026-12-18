import { useEffect } from "react";
import confetti from "canvas-confetti";
import { CheckCircle2, Home, Lightbulb, RotateCcw, Star, XCircle } from "lucide-react";
import {
  formatDuration,
  formatEssayAnswerForDisplay,
  getMedalForScore,
  isQuestionAnswerCorrect,
  parseEssayAnswers,
  SUBJECT_META,
} from "../data/defaultQuestions";
import { Question, SubjectId, UserAnswer } from "../types/quiz";
import {
  getEssayWordChoicesAudio,
  getResultReviewAudio,
} from "../utils/englishAudioHelper";
import { QuestionAudioPlayer } from "./QuestionAudioPlayer";
import { QuestionIllustration } from "./QuestionIllustration";
import { SpeakIconButton } from "./SpeakIconButton";

interface ResultScreenProps {
  subject: SubjectId;
  quizTitle?: string;
  retryLabel?: string;
  questions: Question[];
  userAnswers: UserAnswer[];
  timeUsedSeconds: number;
  onRetry: () => void;
  onGoHome: () => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"];

export function ResultScreen({
  subject,
  quizTitle,
  retryLabel,
  questions,
  userAnswers,
  timeUsedSeconds,
  onRetry,
  onGoHome,
}: ResultScreenProps) {
  const total = questions.length;
  const score = questions.reduce(
    (acc, q, idx) => (isQuestionAnswerCorrect(q, userAnswers[idx]) ? acc + 1 : acc),
    0
  );
  const medalInfo = getMedalForScore(score, total);
  const meta = SUBJECT_META[subject];

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti failures in headless environments.
    }
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
      {/* Score & Medal Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:rounded-3xl sm:p-10">
        <div className="mb-3 text-5xl sm:text-7xl" aria-hidden="true">
          {medalInfo.emoji}
        </div>
        <p className="mb-1 text-xs font-bold text-slate-500 sm:text-sm">
          {quizTitle || meta.title} · Hoàn thành {total} câu hỏi
        </p>
        <h2 className="mb-2 text-2xl font-black text-slate-900 sm:text-3xl">
          {medalInfo.title}
        </h2>
        <p className="mx-auto mb-5 max-w-xl text-sm font-medium text-slate-600 sm:text-base">
          {medalInfo.subtitle}
        </p>

        {/* Stars Row */}
        <div className="mb-6 flex items-center justify-center gap-1.5" aria-label={`${medalInfo.stars} trên 5 sao`}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className={`h-7 w-7 sm:h-8 sm:w-8 ${
                idx < medalInfo.stars
                  ? "fill-amber-400 text-amber-500"
                  : "fill-slate-100 text-slate-200"
              }`}
            />
          ))}
        </div>

        {/* Tabular KPIs */}
        <div className="mx-auto mb-7 grid max-w-md grid-cols-2 gap-3 sm:mb-8 sm:gap-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 sm:p-4">
            <span className="block text-xs font-bold text-sky-700">Số câu đúng</span>
            <span className="mt-1 block text-2xl font-black text-sky-900 tabular-nums sm:text-4xl">
              {score}/{total}
            </span>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 sm:p-4">
            <span className="block text-xs font-bold text-emerald-700">Thời gian làm</span>
            <span className="mt-1 block text-2xl font-black text-emerald-900 tabular-nums sm:text-4xl">
              {formatDuration(timeUsedSeconds)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex w-full flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="btn-tactile inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{retryLabel || "Thi lại đề khác"}</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="btn-tactile inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-extrabold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <Home className="h-4 w-4" />
            <span>Chọn môn khác</span>
          </button>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
        <div className="mb-5 border-b border-slate-100 pb-4 sm:mb-6">
          <h3 className="text-lg font-extrabold text-slate-900 sm:text-2xl">
            Xem lại bài làm và lời giải
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
            Ba mẹ cùng bé xem lại từng câu hỏi và phần giải thích chi tiết bên dưới nhé.
          </p>
        </div>

        <div className="space-y-3.5 sm:space-y-4">
          {questions.map((item, idx) => {
            const userAns = userAnswers[idx];
            const isCorrect = isQuestionAnswerCorrect(item, userAns);
            const isArrange = item.questionType === "arrange" && Boolean(item.targetWord);
            const isEssay = item.questionType === "essay" && Boolean(item.essaySpec);
            const isUnanswered = userAns === null || userAns === "";
            const reviewAudio = getResultReviewAudio(item, subject);
            const essayAudioWords = getEssayWordChoicesAudio(item, subject);

            return (
              <article
                key={idx}
                className={`rounded-2xl border p-4 sm:p-5 ${
                  isCorrect
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-rose-200 bg-rose-50/40"
                }`}
              >
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <h4 className="min-w-0 flex-1 break-words text-sm font-extrabold text-slate-900 sm:text-lg">
                    Câu {idx + 1}: {item.q}
                  </h4>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 sm:text-sm ${
                      isCorrect ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Đúng rồi</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        <span>Chưa đúng</span>
                      </>
                    )}
                  </span>
                </div>

                {(item.audioText || item.audioUrl) ? (
                  <div className="mb-3">
                    <QuestionAudioPlayer
                      audioText={item.audioText}
                      audioLang={item.audioLang ?? (subject === "english" ? "en" : "vi")}
                      audioUrl={item.audioUrl}
                      showTranscript
                      compact
                    />
                  </div>
                ) : reviewAudio ? (
                  <div className="mb-3">
                    <QuestionAudioPlayer
                      audioText={reviewAudio.text}
                      audioLang="en"
                      labelText={reviewAudio.badgeLabel}
                      showTranscript
                      compact
                    />
                  </div>
                ) : null}

                {essayAudioWords.length > 0 && (
                  <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-white p-2.5">
                    <span className="text-xs font-extrabold text-sky-900">
                      Nghe phát âm các từ:
                    </span>
                    {essayAudioWords.map((wordItem) => (
                      <div
                        key={wordItem}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/50 py-1 pr-1 pl-2.5 text-xs font-extrabold text-slate-900"
                      >
                        <span>{wordItem}</span>
                        <SpeakIconButton
                          text={wordItem}
                          lang="en"
                          size="sm"
                          label={`Nghe đọc ${wordItem}`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {(item.image || item.diagramId) && (
                  <div className="mb-3">
                    <QuestionIllustration
                      image={item.image}
                      imageCrop={item.imageCrop}
                      diagramId={item.diagramId}
                      alt={item.q}
                      interactiveEssayValues={
                        isEssay && item.essaySpec
                          ? parseEssayAnswers(userAns, item.essaySpec.acceptedAnswers.length)
                          : undefined
                      }
                      compact
                    />
                  </div>
                )}

                {item.visual && (
                  <div className="mb-3 inline-block max-w-full overflow-x-auto break-words rounded-xl border border-slate-200 bg-white px-3 py-2 text-lg sm:text-2xl">
                    {item.visual}
                  </div>
                )}

                {isEssay && item.essaySpec ? (
                  <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <span className="block text-xs font-bold text-slate-500">Bài làm của bé</span>
                      {(() => {
                        const formatted = formatEssayAnswerForDisplay(item, userAns);
                        if (!formatted) {
                          return (
                            <span className="text-sm font-semibold italic text-slate-400">
                              Bé chưa điền đáp án
                            </span>
                          );
                        }
                        return (
                          <span
                            className={`break-words text-sm font-extrabold tabular-nums sm:text-base ${
                              isCorrect ? "text-emerald-700" : "text-rose-700"
                            }`}
                          >
                            {formatted}
                          </span>
                        );
                      })()}
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-white p-3">
                      <span className="block text-xs font-bold text-slate-500">Đáp án đúng</span>
                      <span className="break-words text-sm font-extrabold text-emerald-700 tabular-nums sm:text-base">
                        {item.essaySpec.displayAnswer}
                      </span>
                    </div>
                  </div>
                ) : isArrange ? (
                  (() => {
                    const isPhraseArrange = Boolean(
                      item.targetWord?.includes(" ") ||
                        item.scrambledLetters?.some((t) => t.trim().length > 1)
                    );
                    return (
                      <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-white p-3">
                          <span className="block text-xs font-bold text-slate-500">Bé sắp xếp</span>
                          {isUnanswered ? (
                            <span className="text-sm font-semibold italic text-slate-400">
                              {isPhraseArrange ? "Bé chưa xếp câu" : "Bé chưa xếp chữ"}
                            </span>
                          ) : (
                            <span
                              className={`break-words text-sm sm:text-base ${
                                isPhraseArrange ? "font-extrabold" : "font-black tracking-widest"
                              } ${isCorrect ? "text-emerald-700" : "text-rose-700"}`}
                            >
                              {isPhraseArrange ? String(userAns) : String(userAns).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-white p-3">
                          <span className="block text-xs font-bold text-slate-500">
                            {isPhraseArrange ? "Câu đúng" : "Từ đúng"}
                          </span>
                          <span
                            className={`break-words text-sm text-emerald-700 sm:text-base ${
                              isPhraseArrange ? "font-extrabold" : "font-black tracking-widest"
                            }`}
                          >
                            {isPhraseArrange ? item.targetWord : item.targetWord?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <span className="block text-xs font-bold text-slate-500">Bé chọn</span>
                      {isUnanswered || typeof userAns !== "number" ? (
                        <span className="text-sm font-semibold italic text-slate-400">
                          Bé chưa chọn đáp án
                        </span>
                      ) : (
                        <span
                          className={`break-words text-sm font-extrabold sm:text-base ${
                            isCorrect ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {OPTION_LABELS[userAns]}. {item.options[userAns]}
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-white p-3">
                      <span className="block text-xs font-bold text-slate-500">Đáp án đúng</span>
                      <span className="break-words text-sm font-extrabold text-emerald-700 sm:text-base">
                        {OPTION_LABELS[item.answer]}. {item.options[item.answer]}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs font-medium text-amber-950 sm:text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="min-w-0 break-words">
                    <strong className="font-extrabold">Giải thích: </strong>
                    {item.explanation}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
