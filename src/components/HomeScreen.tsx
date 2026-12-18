import { ArrowRight, Bookmark, BookOpen, Calculator, Layers, MessageSquareText, Pencil, Plus, Rocket, Trash2, Trophy } from "lucide-react";
import { EXAM_TERM_META, EXAM_TERM_ORDER } from "../data/curriculumQuizPack";
import {
  CORE_SUBJECTS,
  QUESTIONS_PER_EXAM,
  SampleMockExam,
  SampleMockSubject,
  SUBJECT_META,
} from "../data/defaultQuestions";
import { ENGLISH_GRADE1_SENTENCE_ENTRIES } from "../data/englishSentencePack";
import { ENGLISH_GRADE1_VOCAB_ENTRIES } from "../data/englishVocabPack";
import { GRADE1_MATH_LESSONS } from "../data/grade1MathPack";
import {
  GRADE1_VIETNAMESE_ALPHABET,
  GRADE1_VIETNAMESE_LESSONS,
} from "../data/grade1VietnamesePack";
import { getPaperExamsBySubjectTerm, PaperExamDefinition } from "../data/paperExams";
import { CoreSubjectId, ExamHistoryEntry, ExamTerm, QuestionBank, SubjectId } from "../types/quiz";

interface HomeScreenProps {
  isAdmin?: boolean;
  questionBank: QuestionBank;
  history: ExamHistoryEntry[];
  customPaperExams?: PaperExamDefinition[];
  sampleMockExams?: SampleMockExam[];
  onStartQuiz: (subject: SubjectId) => void;
  onStartSampleMockExam?: (exam: SampleMockExam) => void;
  onOpenSampleExamComposer?: (subject: SampleMockSubject, editingExam?: SampleMockExam) => void;
  onDeleteSampleMockExam?: (exam: SampleMockExam) => void;
  onStartTermQuiz?: (subject: SubjectId, term: ExamTerm) => void;
  onOpenPaperComposer?: (subject: "math" | "vietnamese") => void;
  onOpenManager: (subject: CoreSubjectId) => void;
  onOpenHistory: () => void;
  onOpenVocab: () => void;
  onStartVocabQuiz: () => void;
  onOpenSentences: () => void;
  onStartSentenceQuiz: () => void;
  onOpenMathLearn?: () => void;
  onOpenVietnameseLearn?: () => void;
  hardVocabCount?: number;
  onOpenHardVocab?: () => void;
}

const SUBJECT_CARD_STYLES: Record<
  CoreSubjectId,
  { border: string; iconBg: string; buttonBg: string; hoverBorder: string }
> = {
  math: {
    border: "border-slate-200",
    hoverBorder: "hover:border-sky-300",
    iconBg: "bg-sky-100 text-sky-700",
    buttonBg: "bg-sky-600 hover:bg-sky-700 text-white",
  },
  vietnamese: {
    border: "border-slate-200",
    hoverBorder: "hover:border-emerald-300",
    iconBg: "bg-emerald-100 text-emerald-700",
    buttonBg: "bg-emerald-600 hover:bg-emerald-700 text-white",
  },
  english: {
    border: "border-slate-200",
    hoverBorder: "hover:border-rose-300",
    iconBg: "bg-rose-100 text-rose-700",
    buttonBg: "bg-rose-600 hover:bg-rose-700 text-white",
  },
};

export function HomeScreen({
  isAdmin = false,
  questionBank,
  history,
  customPaperExams = [],
  sampleMockExams = [],
  onStartQuiz,
  onStartSampleMockExam,
  onOpenSampleExamComposer,
  onDeleteSampleMockExam,
  onStartTermQuiz,
  onOpenPaperComposer,
  onOpenManager,
  onOpenHistory,
  onOpenVocab,
  onStartVocabQuiz,
  onOpenSentences,
  onStartSentenceQuiz,
  onOpenMathLearn,
  onOpenVietnameseLearn,
  hardVocabCount = 0,
  onOpenHardVocab,
}: HomeScreenProps) {
  const totalQuestions =
    questionBank.math.length +
    questionBank.vietnamese.length +
    questionBank.english.length;

  const goldCount = history.filter((item) => item.medal === "gold").length;
  const bestScore = history.reduce((max, item) => Math.max(max, item.score), 0);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8 lg:p-10">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <p className="text-xs font-bold text-sky-700 sm:text-sm">
              Luyện thi Violympic Tiểu học · Dành cho học sinh Lớp 1
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Bé muốn thử sức môn nào hôm nay?
            </h1>
            <p className="text-sm font-medium leading-relaxed text-slate-600 sm:text-base lg:text-lg">
              Mỗi bài thi gồm <strong className="font-extrabold text-slate-900">{QUESTIONS_PER_EXAM} câu hỏi</strong>{" "}
              chọn lọc ngẫu nhiên trong 30 phút, có hình ảnh minh họa sinh động và giải thích chi tiết sau khi nộp bài.
            </p>
          </div>

          {/* Inline SVG Geometric Trophy Emblem */}
          <div className="flex w-full shrink-0 items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4 lg:w-auto">
            <svg
              width="56"
              height="56"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
            >
              <circle cx="32" cy="32" r="30" fill="#E0F2FE" />
              <path
                d="M21 18H43V29C43 35.0751 38.0751 40 32 40C25.9249 40 21 35.0751 21 29V18Z"
                fill="#F59E0B"
              />
              <path
                d="M21 21H15C15 26 17.5 30 21 30.5"
                stroke="#D97706"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M43 21H49C49 26 46.5 30 43 30.5"
                stroke="#D97706"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="29" y="39" width="6" height="8" rx="1" fill="#D97706" />
              <rect x="23" y="47" width="18" height="4" rx="2" fill="#B45309" />
              <path
                d="M32 23L33.8 26.7L37.9 27.3L34.9 30.2L35.6 34.3L32 32.3L28.4 34.3L29.1 30.2L26.1 27.3L30.2 26.7L32 23Z"
                fill="#FEF3C7"
              />
            </svg>
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-bold text-slate-500">Hành trình luyện tập</div>
              {history.length > 0 ? (
                <div className="text-xs font-bold text-slate-800 tabular-nums sm:text-sm">
                  {history.length} bài thi · {goldCount} huy chương vàng · Cao nhất {bestScore}/10
                </div>
              ) : (
                <div className="text-xs font-bold text-slate-700 sm:text-sm">
                  Kho {totalQuestions} câu hỏi sẵn sàng
                </div>
              )}
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline whitespace-nowrap"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>Xem bảng thành tích</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Grid */}
      <section aria-label="Danh sách môn thi và ôn tập" className="space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
          {CORE_SUBJECTS.map((subjectId) => {
            const meta = SUBJECT_META[subjectId];
            const styles = SUBJECT_CARD_STYLES[subjectId];
            const count = questionBank[subjectId].length;

            return (
              <article
                key={subjectId}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-colors sm:p-6 ${styles.border} ${styles.hoverBorder}`}
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl sm:h-14 sm:w-14 sm:text-3xl ${styles.iconBg}`}
                    aria-hidden="true"
                  >
                    {meta.icon}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">{meta.title}</h2>
                      <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                        {count} câu hỏi
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-slate-600">
                      {meta.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 sm:mt-6">
                  {(subjectId === "math" || subjectId === "vietnamese") &&
                    onStartSampleMockExam && (
                      <div className="space-y-2 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-amber-900">
                            ⭐ Đề thi thử mẫu chuẩn (30 câu)
                          </span>
                          {isAdmin && onOpenSampleExamComposer && (
                            <button
                              type="button"
                              onClick={() => onOpenSampleExamComposer(subjectId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Tạo đề mới</span>
                            </button>
                          )}
                        </div>

                        <div className="max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
                          {sampleMockExams
                            .filter((item) => item.subject === subjectId)
                            .map((exam, examIdx) => (
                              <div
                                key={exam.id}
                                className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-white px-2.5 py-1.5"
                              >
                                <button
                                  type="button"
                                  onClick={() => onStartSampleMockExam(exam)}
                                  className="min-w-0 flex-1 text-left"
                                >
                                  <div className="truncate text-xs font-extrabold text-slate-800 hover:text-amber-700">
                                    {exam.title}
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-500 tabular-nums">
                                    {exam.questions.length} câu · 30 phút
                                  </div>
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                  {isAdmin && onOpenSampleExamComposer && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenSampleExamComposer(subjectId, exam)}
                                      title="Sửa đề mẫu này"
                                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                                    >
                                      <Pencil className="h-3 w-3" />
                                      <span className="hidden sm:inline">Sửa</span>
                                    </button>
                                  )}
                                  {isAdmin && !exam.isBuiltin && onDeleteSampleMockExam && (
                                    <button
                                      type="button"
                                      onClick={() => onDeleteSampleMockExam(exam)}
                                      title="Xóa đề mẫu này"
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => onStartSampleMockExam(exam)}
                                    className={`btn-tactile inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-black text-white whitespace-nowrap ${
                                      examIdx === 0
                                        ? "bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-600 hover:to-rose-700"
                                        : "bg-amber-600 hover:bg-amber-700"
                                    }`}
                                  >
                                    Thi ngay
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                  <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onOpenManager(subjectId)}
                        className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:flex-initial sm:px-4"
                      >
                        <Pencil className="h-4 w-4 text-slate-500" />
                        <span>Quản lý câu hỏi</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onStartQuiz(subjectId)}
                      className={`btn-tactile inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isAdmin ? "flex-1 sm:flex-initial sm:px-5" : "w-full"
                      } ${styles.buttonBg}`}
                    >
                      <span>Bắt đầu thi</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Grade 1 English Study Sections: Vocabulary & Sentence Patterns */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-amber-300 sm:p-6">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-2xl text-amber-700 sm:h-14 sm:w-14 sm:text-3xl"
                aria-hidden="true"
              >
                🗂️
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    Ôn Từ Vựng Tiếng Anh Lớp 1
                  </h2>
                  <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {ENGLISH_GRADE1_VOCAB_ENTRIES.length} từ · 16 Unit
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  Học theo từng Unit hoặc trộn nhiều Unit, nghe phát âm chuẩn, lật thẻ ghi nhớ và làm bài ôn nhanh.
                </p>
                {hardVocabCount > 0 && onOpenHardVocab && (
                  <button
                    type="button"
                    onClick={onOpenHardVocab}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-700 hover:underline sm:text-sm"
                  >
                    <Bookmark className="h-3.5 w-3.5 fill-current" />
                    <span>Ôn tập {hardVocabCount} từ khó nhớ đã đánh dấu</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 sm:mt-6 sm:gap-3">
              <button
                type="button"
                onClick={onStartVocabQuiz}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 sm:flex-initial sm:px-4"
              >
                <Layers className="h-4 w-4 text-slate-500" />
                <span>Thi nhanh từ vựng</span>
              </button>

              <button
                type="button"
                onClick={onOpenVocab}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-amber-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-600 sm:flex-initial sm:px-5"
              >
                <span>Mở kho từ vựng</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-teal-300 sm:p-6">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-2xl text-teal-700 sm:h-14 sm:w-14 sm:text-3xl"
                aria-hidden="true"
              >
                💬
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    Ôn Tập Mẫu Câu Tiếng Anh Lớp 1
                  </h2>
                  <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {ENGLISH_GRADE1_SENTENCE_ENTRIES.length} mẫu câu · 16 Unit
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  Luyện mẫu câu giao tiếp theo từng Unit hoặc trộn nhiều Unit, nghe đọc từng câu và thực hành ghép câu.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 sm:mt-6 sm:gap-3">
              <button
                type="button"
                onClick={onStartSentenceQuiz}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 sm:flex-initial sm:px-4"
              >
                <MessageSquareText className="h-4 w-4 text-slate-500" />
                <span>Thi nhanh mẫu câu</span>
              </button>

              <button
                type="button"
                onClick={onOpenSentences}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-teal-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 sm:flex-initial sm:px-5"
              >
                <span>Mở kho mẫu câu</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>

        {/* Grade 1 Math & Vietnamese Learning Sections */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-sky-300 sm:p-6">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-2xl text-sky-700 sm:h-14 sm:w-14 sm:text-3xl"
                aria-hidden="true"
              >
                🔢
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    Học Toán Lớp 1
                  </h2>
                  <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {GRADE1_MATH_LESSONS.length} bài học · Bảng 1–100
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  Ôn kiến thức trọng tâm từng chủ đề, tương tác trên bảng số 1–100 và thực hành cộng trừ tách gộp trực quan.
                </p>
              </div>
            </div>

            {/* Math Term Exam Selector */}
            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-500">
                  Ôn luyện đề thi theo kỳ
                </span>
                {onOpenPaperComposer && (
                  <button
                    type="button"
                    onClick={() => onOpenPaperComposer("math")}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs font-extrabold text-sky-700 hover:bg-sky-50 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm đề</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {EXAM_TERM_ORDER.map((term) => {
                  const countForTerm = getPaperExamsBySubjectTerm(
                    customPaperExams,
                    "math",
                    term
                  ).length;
                  return (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onStartTermQuiz?.("math", term)}
                      className="btn-tactile min-h-9 rounded-xl border border-sky-200 bg-sky-50/70 px-2 py-1.5 text-xs font-extrabold text-sky-800 transition-colors hover:border-sky-600 hover:bg-sky-600 hover:text-white whitespace-nowrap"
                    >
                      {EXAM_TERM_META[term].label}
                      {countForTerm > 1 ? ` (${countForTerm})` : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 sm:gap-3">
              <button
                type="button"
                onClick={() => onStartQuiz("math")}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:flex-initial sm:px-4"
              >
                <Calculator className="h-4 w-4 text-slate-500" />
                <span>Thi thử Toán</span>
              </button>

              <button
                type="button"
                onClick={onOpenMathLearn}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:flex-initial sm:px-5"
              >
                <span>Mở bài học Toán</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-300 sm:p-6">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700 sm:h-14 sm:w-14 sm:text-3xl"
                aria-hidden="true"
              >
                📚
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    Học Tiếng Việt Lớp 1
                  </h2>
                  <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {GRADE1_VIETNAMESE_ALPHABET.length} chữ cái · {GRADE1_VIETNAMESE_LESSONS.length} chuyên đề
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  Luyện phát âm 29 chữ cái, âm ghép, 6 thanh điệu và nắm chắc quy tắc chính tả, ghép vần trọng tâm lớp 1.
                </p>
              </div>
            </div>

            {/* Vietnamese Term Exam Selector */}
            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-500">
                  Ôn luyện đề thi theo kỳ
                </span>
                {onOpenPaperComposer && (
                  <button
                    type="button"
                    onClick={() => onOpenPaperComposer("vietnamese")}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-extrabold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm đề</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {EXAM_TERM_ORDER.map((term) => {
                  const countForTerm = getPaperExamsBySubjectTerm(
                    customPaperExams,
                    "vietnamese",
                    term
                  ).length;
                  return (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onStartTermQuiz?.("vietnamese", term)}
                      className="btn-tactile min-h-9 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2 py-1.5 text-xs font-extrabold text-emerald-800 transition-colors hover:border-emerald-600 hover:bg-emerald-600 hover:text-white whitespace-nowrap"
                    >
                      {EXAM_TERM_META[term].label}
                      {countForTerm > 1 ? ` (${countForTerm})` : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 sm:gap-3">
              <button
                type="button"
                onClick={() => onStartQuiz("vietnamese")}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:flex-initial sm:px-4"
              >
                <BookOpen className="h-4 w-4 text-slate-500" />
                <span>Thi thử Tiếng Việt</span>
              </button>

              <button
                type="button"
                onClick={onOpenVietnameseLearn}
                className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:flex-initial sm:px-5"
              >
                <span>Mở bài học Tiếng Việt</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Mixed Challenge Card */}
      <section aria-label="Thử thách tổng hợp">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:gap-5 sm:p-6 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 sm:h-14 sm:w-14">
              <Rocket className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-700">
                <span>Đề thi tổng hợp 3 môn</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{totalQuestions} câu hỏi trong kho</span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                {SUBJECT_META.mixed.title}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {SUBJECT_META.mixed.description} (4 Toán, 3 Tiếng Việt, 3 Tiếng Anh).
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2.5 shrink-0 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onOpenManager("math")}
                className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 sm:w-auto"
              >
                <BookOpen className="h-4 w-4 text-slate-500" />
                <span>Xem kho đề</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartQuiz("mixed")}
              className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 sm:w-auto"
            >
              <span>Thi tổng hợp</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
