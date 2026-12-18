import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ClipboardCheck,
  Grid3X3,
  Lightbulb,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { EXAM_TERM_META, EXAM_TERM_ORDER } from "../data/curriculumQuizPack";
import { GRADE1_MATH_LESSONS, MathLessonEntry } from "../data/grade1MathPack";
import { getPaperExamsBySubjectTerm, PaperExamDefinition } from "../data/paperExams";
import { ExamTerm } from "../types/quiz";
import { fetchTtsAudioDataUrl } from "../utils/ttsClient";
import { SpeakIconButton } from "./SpeakIconButton";

const STORAGE_KEY_MATH_LEARNED = "olympic_lop1_math_learned_v1";

type SemesterFilter = "all" | "hk1" | "hk2";
type MathTab = "lessons" | "practice";

interface MathLearnScreenProps {
  customPaperExams?: PaperExamDefinition[];
  onBackHome: () => void;
  onSwitchToVietnamese: () => void;
  onStartMathQuiz: () => void;
  onStartLessonExercise: (lessonId: string, lessonTitle: string) => void;
  onStartTermExam: (term: ExamTerm) => void;
  onOpenPaperComposer?: () => void;
  onPlayClickSound?: () => void;
}

function loadLearnedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MATH_LEARNED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function saveLearnedIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_MATH_LEARNED, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors.
  }
}

export function MathLearnScreen({
  customPaperExams = [],
  onBackHome,
  onSwitchToVietnamese,
  onStartMathQuiz,
  onStartLessonExercise,
  onStartTermExam,
  onOpenPaperComposer,
  onPlayClickSound,
}: MathLearnScreenProps) {
  const [activeTab, setActiveTab] = useState<MathTab>("lessons");
  const [semester, setSemester] = useState<SemesterFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const [learnedIds, setLearnedIds] = useState<string[]>(() => loadLearnedIds());
  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds]);

  // Quick check answers per lesson ID
  const [quickAnswers, setQuickAnswers] = useState<Record<string, number>>({});

  // Interactive 1-100 board state
  const [selectedNumber, setSelectedNumber] = useState<number>(25);

  // Interactive visual calculator state
  const [calcOp, setCalcOp] = useState<"+" | "-">("+");
  const [numA, setNumA] = useState<number>(5);
  const [numB, setNumB] = useState<number>(3);

  // Audio playback for number tiles
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const slowModeRef = useRef(slowMode);
  slowModeRef.current = slowMode;

  useEffect(() => {
    return () => {
      stopTileAudio();
    };
  }, []);

  function stopTileAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function applyAudioRate(audio: HTMLAudioElement, rate: number) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    audio.preservesPitch = true;
  }

  async function speakVietnamese(text: string) {
    const clean = text.trim();
    if (!clean) return;
    stopTileAudio();

    const audioDataUrl = await fetchTtsAudioDataUrl(clean, "vi");
    const activeSlow = slowModeRef.current;

    if (audioDataUrl) {
      const audio = new Audio(audioDataUrl);
      applyAudioRate(audio, activeSlow ? 0.58 : 1.0);
      audioRef.current = audio;
      audio.onloadedmetadata = () => {
        applyAudioRate(audio, slowModeRef.current ? 0.58 : 1.0);
      };
      audio.onplay = () => {
        audio.playbackRate = slowModeRef.current ? 0.58 : 1.0;
      };
      audio.onended = () => {
        audioRef.current = null;
      };
      audio.onerror = () => {
        audioRef.current = null;
      };
      audio.play().catch(() => {
        audioRef.current = null;
      });
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = "vi-VN";
        utter.rate = activeSlow ? 0.55 : 1.0;
        const voices = window.speechSynthesis.getVoices();
        const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith("vi"));
        if (viVoice) utter.voice = viVoice;
        utter.onend = () => {
          utteranceRef.current = null;
        };
        utter.onerror = () => {
          utteranceRef.current = null;
        };
        utteranceRef.current = utter;
        window.speechSynthesis.speak(utter);
      } catch {
        utteranceRef.current = null;
      }
    }
  }

  function toggleLearned(id: string) {
    onPlayClickSound?.();
    setLearnedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveLearnedIds(next);
      return next;
    });
  }

  function handleSelectQuickOption(lessonId: string, optionIdx: number) {
    onPlayClickSound?.();
    setQuickAnswers((prev) => ({ ...prev, [lessonId]: optionIdx }));
  }

  function handleClearQuickOption(lessonId: string) {
    onPlayClickSound?.();
    setQuickAnswers((prev) => {
      const next = { ...prev };
      delete next[lessonId];
      return next;
    });
  }

  function handlePickNumber(n: number) {
    const clamped = Math.max(1, Math.min(100, n));
    onPlayClickSound?.();
    setSelectedNumber(clamped);
    const tens = Math.floor(clamped / 10);
    const ones = clamped % 10;
    const desc =
      clamped === 100
        ? "Số 100, gồm 10 chục"
        : clamped < 10
        ? `Số ${clamped}, gồm ${ones} đơn vị`
        : `Số ${clamped}, gồm ${tens} chục và ${ones} đơn vị`;
    void speakVietnamese(desc);
  }

  function handleToggleOp(nextOp: "+" | "-") {
    onPlayClickSound?.();
    setCalcOp(nextOp);
    if (nextOp === "-" && numB > numA) {
      setNumB(numA);
    }
  }

  function handleAdjustA(delta: number) {
    onPlayClickSound?.();
    const nextA = Math.max(0, Math.min(10, numA + delta));
    setNumA(nextA);
    if (calcOp === "-" && numB > nextA) {
      setNumB(nextA);
    }
  }

  function handleAdjustB(delta: number) {
    onPlayClickSound?.();
    const maxB = calcOp === "-" ? numA : 10;
    const nextB = Math.max(0, Math.min(maxB, numB + delta));
    setNumB(nextB);
  }

  const hk1Count = useMemo(
    () => GRADE1_MATH_LESSONS.filter((l) => l.semester === "hk1").length,
    []
  );
  const hk2Count = useMemo(
    () => GRADE1_MATH_LESSONS.filter((l) => l.semester === "hk2").length,
    []
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRADE1_MATH_LESSONS.filter((lesson) => {
      if (semester !== "all" && lesson.semester !== semester) return false;
      if (onlyUnlearned && learnedSet.has(lesson.id)) return false;
      if (q) {
        const hay = `${lesson.title} ${lesson.topicTitle} ${lesson.summary} ${lesson.keyPoints.join(" ")}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [semester, searchQuery, onlyUnlearned, learnedSet]);

  const totalLessons = GRADE1_MATH_LESSONS.length;
  const learnedCount = learnedIds.filter((id) =>
    GRADE1_MATH_LESSONS.some((l) => l.id === id)
  ).length;
  const progressPercent = Math.round((learnedCount / totalLessons) * 100);

  const tensCount = Math.floor(selectedNumber / 10);
  const onesCount = selectedNumber % 10;

  const calcResult = calcOp === "+" ? numA + numB : numA - numB;
  const calcSpeakText =
    calcOp === "+"
      ? `${numA} cộng ${numB} bằng ${calcResult}`
      : `${numA} trừ ${numB} bằng ${calcResult}`;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 sm:space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại chọn môn</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToVietnamese}
            className="btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4" />
            <span>Sang Học Tiếng Việt</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={slowMode}
            onClick={() => {
              onPlayClickSound?.();
              const nextSlow = !slowMode;
              slowModeRef.current = nextSlow;
              setSlowMode(nextSlow);
              if (nextSlow) {
                void speakVietnamese("Đã bật chế độ đọc chậm dễ nghe");
              }
            }}
            className={`btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              slowMode
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{slowMode ? "Đọc chậm: Bật" : "Đọc chậm dễ nghe"}</span>
          </button>

          <button
            type="button"
            onClick={onStartMathQuiz}
            className="btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Làm đề thi Toán Lớp 1</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Header + Mastery Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-sky-700 sm:text-sm">
              Chương trình Toán Lớp 1 · 10 bài học trọng tâm · Bảng số 1–100
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Học Toán Lớp 1
            </h1>
            <p className="text-sm font-medium text-slate-600 sm:text-base">
              Nắm chắc kiến thức trọng tâm từng chủ đề, làm câu hỏi kiểm tra nhanh và thực hành trực quan trên bảng số.
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 lg:w-72">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Tiến độ nắm bài</span>
              <span className="text-sky-700 tabular-nums">
                Đã hiểu {learnedCount}/{totalLessons} bài
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>{progressPercent}% hoàn thành</span>
              {learnedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClickSound?.();
                    setLearnedIds([]);
                    saveLearnedIds([]);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-rose-600 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Term Exam Selector Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-slate-600 sm:text-sm">
              Ôn luyện đề thi Toán:
            </span>
            <div className="flex flex-wrap items-center gap-2">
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
                    onClick={() => onStartTermExam(term)}
                    className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/80 px-3 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-600 hover:text-white whitespace-nowrap sm:text-sm"
                  >
                    <span>
                      {EXAM_TERM_META[term].label}
                      {countForTerm > 1 ? ` (${countForTerm})` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {onOpenPaperComposer && (
            <button
              type="button"
              onClick={() => {
                onPlayClickSound?.();
                onOpenPaperComposer();
              }}
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sky-600 bg-white px-3 py-1.5 text-xs font-extrabold text-sky-700 hover:bg-sky-50 whitespace-nowrap sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm đề / Soạn đề tương tự</span>
            </button>
          )}
        </div>

        {/* Tab Switcher + Controls */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setActiveTab("lessons");
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                  activeTab === "lessons"
                    ? "bg-white text-sky-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Bài học trọng tâm ({totalLessons})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setActiveTab("practice");
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                  activeTab === "practice"
                    ? "bg-white text-sky-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
                <span>Bảng số 1–100 & Thực hành tính</span>
              </button>
            </div>

            {activeTab === "lessons" && (
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: `Tất cả (${totalLessons})` },
                    { id: "hk1", label: `Học kì 1 (${hk1Count})` },
                    { id: "hk2", label: `Học kì 2 (${hk2Count})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setSemester(item.id);
                    }}
                    className={`min-h-9 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                      semester === item.id
                        ? "border-sky-600 bg-sky-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                <button
                  type="button"
                  aria-pressed={onlyUnlearned}
                  onClick={() => {
                    onPlayClickSound?.();
                    setOnlyUnlearned((v) => !v);
                  }}
                  className={`min-h-9 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                    onlyUnlearned
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Chưa hiểu ({totalLessons - learnedCount})
                </button>
              </div>
            )}
          </div>

          {activeTab === "lessons" && (
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm bài học Toán (ví dụ: cộng trừ, so sánh, hình học, đồng hồ, lời văn)..."
                aria-label="Tìm bài học Toán"
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-10 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* TAB 1: LESSONS */}
      {activeTab === "lessons" && (
        <section aria-label="Danh sách bài học Toán Lớp 1" className="space-y-4">
          {filteredLessons.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-base font-bold text-slate-700">
                Không tìm thấy bài học phù hợp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setSemester("all");
                  setOnlyUnlearned(false);
                  setSearchQuery("");
                }}
                className="btn-tactile mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-700"
              >
                Hiện lại tất cả bài học
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredLessons.map((lesson) => (
                <MathLessonCard
                  key={lesson.id}
                  lesson={lesson}
                  isLearned={learnedSet.has(lesson.id)}
                  slowMode={slowMode}
                  selectedAnswer={quickAnswers[lesson.id]}
                  onToggleLearned={() => toggleLearned(lesson.id)}
                  onSelectAnswer={(idx) => handleSelectQuickOption(lesson.id, idx)}
                  onResetAnswer={() => handleClearQuickOption(lesson.id)}
                  onStartExercise={() => onStartLessonExercise(lesson.id, lesson.title)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: INTERACTIVE 1-100 BOARD & VISUAL ARITHMETIC */}
      {activeTab === "practice" && (
        <div className="space-y-6">
          {/* Interactive 1-100 Number Board */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Bảng số 1 – 100 tương tác
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  Bấm vào bất kỳ số nào để nghe đọc và xem cấu tạo hàng chục, hàng đơn vị.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SpeakIconButton
                  text={
                    selectedNumber === 100
                      ? "Số 100, gồm 10 chục"
                      : selectedNumber < 10
                      ? `Số ${selectedNumber}, gồm ${onesCount} đơn vị`
                      : `Số ${selectedNumber}, gồm ${tensCount} chục và ${onesCount} đơn vị`
                  }
                  lang="vi"
                  slow={slowMode}
                  label={`Nghe đọc số ${selectedNumber}`}
                />
                <span className="text-sm font-extrabold text-sky-700 tabular-nums">
                  Đang chọn: {selectedNumber}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* 10x10 Grid */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                  {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => {
                    const isSelected = num === selectedNumber;
                    const isRoundTen = num % 10 === 0;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handlePickNumber(num)}
                        aria-pressed={isSelected}
                        className={`flex min-h-9 items-center justify-center rounded-lg border text-xs font-extrabold tabular-nums transition-colors sm:min-h-10 sm:text-sm ${
                          isSelected
                            ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                            : isRoundTen
                            ? "border-amber-200 bg-amber-50 text-amber-800 hover:border-sky-400 hover:bg-sky-50"
                            : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-sky-400 hover:bg-sky-50"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inspector */}
              <div className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-sky-50/50 p-4 sm:p-5 lg:col-span-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-500">Cấu tạo số</div>
                      <div className="text-4xl font-black text-sky-700 tabular-nums sm:text-5xl">
                        {selectedNumber}
                      </div>
                    </div>
                    <div className="text-right text-sm font-extrabold text-slate-800 tabular-nums">
                      <div>{tensCount} chục</div>
                      <div className="text-emerald-700">{onesCount} đơn vị</div>
                    </div>
                  </div>

                  {/* Quick neighbor buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "-10", val: selectedNumber - 10 },
                      { label: "-1", val: selectedNumber - 1 },
                      { label: "+1", val: selectedNumber + 1 },
                      { label: "+10", val: selectedNumber + 10 },
                    ].map((step) => {
                      const disabled = step.val < 1 || step.val > 100;
                      return (
                        <button
                          key={step.label}
                          type="button"
                          disabled={disabled}
                          onClick={() => handlePickNumber(step.val)}
                          className="btn-tactile min-h-10 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-700 tabular-nums hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                        >
                          {step.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Visual Tens & Ones Blocks */}
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
                    <div>
                      <div className="mb-1.5 text-xs font-bold text-slate-500">
                        Thanh chục ({tensCount} thanh × 10):
                      </div>
                      {tensCount === 0 ? (
                        <p className="text-xs font-medium text-slate-400">
                          Chưa có chục nào (số có 1 chữ số)
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from({ length: tensCount }).map((_, idx) => (
                            <div
                              key={idx}
                              title="1 chục (10 đơn vị)"
                              className="flex h-6 items-center gap-0.5 rounded-md border border-sky-300 bg-sky-100 px-1.5 text-[11px] font-black text-sky-800 tabular-nums"
                            >
                              10
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-bold text-slate-500">
                        Khối đơn vị ({onesCount} khối):
                      </div>
                      {onesCount === 0 ? (
                        <p className="text-xs font-medium text-slate-400">
                          0 đơn vị (số tròn chục)
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {Array.from({ length: onesCount }).map((_, idx) => (
                            <div
                              key={idx}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-300 bg-emerald-100 text-[11px] font-black text-emerald-800"
                            >
                              1
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs font-semibold text-slate-600">
                  Mẹo: Các ô màu vàng nhạt ở cột cuối cùng là dãy số tròn chục: 10, 20, 30, ..., 100.
                </p>
              </div>
            </div>
          </section>

          {/* Visual Addition & Subtraction Explorer */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Thực hành Tách – Gộp & Cộng – Trừ trực quan
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  Thay đổi số lượng quả táo để quan sát cách gộp (phép cộng) và bớt đi (phép trừ).
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start">
                <button
                  type="button"
                  onClick={() => handleToggleOp("+")}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                    calcOp === "+"
                      ? "bg-white text-sky-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  <span>Phép cộng (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleOp("-")}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                    calcOp === "-"
                      ? "bg-white text-rose-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Minus className="h-4 w-4" />
                  <span>Phép trừ (-)</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Controls */}
              <div className="space-y-4 md:col-span-5">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-slate-500">
                      {calcOp === "+" ? "Số thứ nhất" : "Số ban đầu"}
                    </div>
                    <div className="text-2xl font-black text-slate-900 tabular-nums">
                      {numA}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={numA <= 0}
                      onClick={() => handleAdjustA(-1)}
                      aria-label="Giảm số thứ nhất"
                      className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={numA >= 10}
                      onClick={() => handleAdjustA(1)}
                      aria-label="Tăng số thứ nhất"
                      className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-slate-500">
                      {calcOp === "+" ? "Thêm vào" : "Bớt đi"}
                    </div>
                    <div className="text-2xl font-black text-slate-900 tabular-nums">
                      {numB}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={numB <= 0}
                      onClick={() => handleAdjustB(-1)}
                      aria-label="Giảm số thứ hai"
                      className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={calcOp === "-" ? numB >= numA : numB >= 10}
                      onClick={() => handleAdjustB(1)}
                      aria-label="Tăng số thứ hai"
                      className="btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Big Equation Banner */}
                <div className="flex items-center justify-between rounded-2xl border border-sky-200 bg-sky-50 p-4">
                  <div className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-sky-700" />
                    <span className="text-2xl font-black text-slate-900 tabular-nums sm:text-3xl">
                      {numA} {calcOp} {numB} ={" "}
                      <span className="text-sky-700">{calcResult}</span>
                    </span>
                  </div>
                  <SpeakIconButton
                    text={calcSpeakText}
                    lang="vi"
                    slow={slowMode}
                    label={`Nghe đọc phép tính ${calcSpeakText}`}
                  />
                </div>
              </div>

              {/* Visual Apple Groups */}
              <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50/50 p-5 md:col-span-7">
                {calcOp === "+" ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex-1 rounded-xl border border-rose-200 bg-white p-3.5">
                        <div className="mb-2 text-xs font-bold text-rose-700 tabular-nums">
                          Nhóm 1 ({numA} táo đỏ)
                        </div>
                        <div className="flex min-h-9 flex-wrap gap-1.5 text-2xl">
                          {numA === 0 ? (
                            <span className="text-xs font-medium text-slate-400">
                              Không có quả nào
                            </span>
                          ) : (
                            Array.from({ length: numA }).map((_, i) => (
                              <span key={i} aria-hidden="true">
                                🍎
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <span className="text-2xl font-black text-sky-700">+</span>

                      <div className="flex-1 rounded-xl border border-emerald-200 bg-white p-3.5">
                        <div className="mb-2 text-xs font-bold text-emerald-700 tabular-nums">
                          Nhóm 2 ({numB} táo xanh)
                        </div>
                        <div className="flex min-h-9 flex-wrap gap-1.5 text-2xl">
                          {numB === 0 ? (
                            <span className="text-xs font-medium text-slate-400">
                              Không có quả nào
                            </span>
                          ) : (
                            Array.from({ length: numB }).map((_, i) => (
                              <span key={i} aria-hidden="true">
                                🍏
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-center text-sm font-bold text-slate-700 tabular-nums">
                      Gộp cả hai nhóm lại ta đếm được tất cả{" "}
                      <span className="text-sky-700">{calcResult}</span> quả táo!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="mb-2 text-xs font-bold text-slate-600 tabular-nums">
                        Ban đầu có {numA} quả táo · Bớt đi {numB} quả (làm mờ)
                      </div>
                      <div className="flex min-h-10 flex-wrap gap-2 text-2xl sm:text-3xl">
                        {numA === 0 ? (
                          <span className="text-xs font-medium text-slate-400">
                            Không có quả nào
                          </span>
                        ) : (
                          Array.from({ length: numA }).map((_, i) => {
                            const isRemoved = i >= numA - numB;
                            return (
                              <span
                                key={i}
                                aria-hidden="true"
                                className={
                                  isRemoved
                                    ? "relative opacity-25 grayscale"
                                    : "transition-transform"
                                }
                              >
                                🍎
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <p className="text-center text-sm font-bold text-slate-700 tabular-nums">
                      Còn lại <span className="text-rose-700">{calcResult}</span> quả táo nguyên vẹn!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

interface MathLessonCardProps {
  lesson: MathLessonEntry;
  isLearned: boolean;
  slowMode: boolean;
  selectedAnswer: number | undefined;
  onToggleLearned: () => void;
  onSelectAnswer: (idx: number) => void;
  onResetAnswer: () => void;
  onStartExercise: () => void;
}

function MathLessonCard({
  lesson,
  isLearned,
  slowMode,
  selectedAnswer,
  onToggleLearned,
  onSelectAnswer,
  onResetAnswer,
  onStartExercise,
}: MathLessonCardProps) {
  const hasAnswered = typeof selectedAnswer === "number";
  const isCorrect = hasAnswered && selectedAnswer === lesson.quickCheck.answer;
  const semesterLabel = lesson.semester === "hk1" ? "Học kì 1" : "Học kì 2";

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-colors sm:p-6 ${
        isLearned ? "border-emerald-300 bg-emerald-50/15" : "border-slate-200"
      }`}
    >
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-2xl"
              aria-hidden="true"
            >
              {lesson.emoji}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-bold text-sky-700">
                {semesterLabel} · Chủ đề {lesson.topicNumber}: {lesson.topicTitle}
              </p>
              <h2 className="text-lg font-extrabold leading-snug text-slate-900">
                {lesson.title}
              </h2>
            </div>
          </div>

          <SpeakIconButton
            text={lesson.speakText}
            lang="vi"
            slow={slowMode}
            label={`Nghe giảng bài ${lesson.title}`}
          />
        </div>

        {/* Summary */}
        <p className="text-sm font-medium leading-relaxed text-slate-600">
          {lesson.summary}
        </p>

        {/* Visual Formula Strip */}
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-center text-sm font-extrabold text-sky-900 tabular-nums sm:text-base">
          {lesson.visualFormula}
        </div>

        {/* Key Points */}
        <ul className="space-y-1.5 text-sm font-medium text-slate-700">
          {lesson.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        {/* Worked Example */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm">
          <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
            <Lightbulb className="h-4 w-4 shrink-0" />
            <span>Ví dụ minh họa</span>
          </div>
          <p className="mt-1 font-bold text-slate-900">{lesson.examplePrompt}</p>
          <p className="mt-1 font-medium text-slate-700">{lesson.exampleSolution}</p>
        </div>

        {/* Interactive Quick Check */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-700">
              Kiểm tra nhanh
            </span>
            {hasAnswered && (
              <button
                type="button"
                onClick={onResetAnswer}
                className="text-xs font-bold text-sky-700 hover:underline"
              >
                Thử lại
              </button>
            )}
          </div>
          <p className="mt-1.5 text-sm font-bold text-slate-900">
            {lesson.quickCheck.question}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {lesson.quickCheck.options.map((opt, idx) => {
              const isChosen = selectedAnswer === idx;
              const isAnswerOpt = idx === lesson.quickCheck.answer;
              let btnStyle =
                "border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50";
              if (hasAnswered) {
                if (isAnswerOpt) {
                  btnStyle = "border-emerald-600 bg-emerald-50 text-emerald-900";
                } else if (isChosen) {
                  btnStyle = "border-rose-500 bg-rose-50 text-rose-800";
                } else {
                  btnStyle = "border-slate-200 bg-white/70 text-slate-400";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectAnswer(idx)}
                  className={`min-h-10 rounded-xl border px-3 py-1.5 text-left text-xs font-bold transition-colors sm:text-sm ${btnStyle}`}
                >
                  <span className="mr-1.5 font-black">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {hasAnswered && (
            <p
              className={`mt-2.5 text-xs font-bold ${
                isCorrect ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              {isCorrect ? "Chính xác! " : "Chưa đúng rồi. "}
              <span className="font-semibold text-slate-700">
                {lesson.quickCheck.explanation}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={onStartExercise}
          className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap sm:text-sm"
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Làm bài tập</span>
        </button>

        <button
          type="button"
          onClick={onToggleLearned}
          aria-pressed={isLearned}
          className={`btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
            isLearned
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{isLearned ? "Đã hiểu bài này" : "Đánh dấu đã hiểu"}</span>
        </button>
      </div>
    </article>
  );
}
