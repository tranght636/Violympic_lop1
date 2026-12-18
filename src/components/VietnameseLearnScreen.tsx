import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ClipboardCheck,
  Lightbulb,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Type,
  Volume2,
  X,
} from "lucide-react";
import { EXAM_TERM_META, EXAM_TERM_ORDER } from "../data/curriculumQuizPack";
import {
  GRADE1_VIETNAMESE_ALPHABET,
  GRADE1_VIETNAMESE_DIGRAPHS,
  GRADE1_VIETNAMESE_LESSONS,
  GRADE1_VIETNAMESE_TONES,
  VietnameseLessonEntry,
  VietnameseLetterTile,
} from "../data/grade1VietnamesePack";
import { getPaperExamsBySubjectTerm, PaperExamDefinition } from "../data/paperExams";
import { ExamTerm } from "../types/quiz";
import { fetchTtsAudioDataUrl } from "../utils/ttsClient";
import { SpeakIconButton } from "./SpeakIconButton";

const STORAGE_KEY_VI_LEARNED = "olympic_lop1_vi_learned_v1";

type SemesterFilter = "all" | "hk1" | "hk2";
type VietnameseTab = "lessons" | "alphabet";
type LetterKindFilter = "all" | "vowel" | "consonant";

interface VietnameseLearnScreenProps {
  customPaperExams?: PaperExamDefinition[];
  onBackHome: () => void;
  onSwitchToMath: () => void;
  onStartVietnameseQuiz: () => void;
  onStartLessonExercise: (lessonId: string, lessonTitle: string) => void;
  onStartTermExam: (term: ExamTerm) => void;
  onOpenPaperComposer?: () => void;
  onPlayClickSound?: () => void;
}

function loadMasteredLessons(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VI_LEARNED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function saveMasteredLessons(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_VI_LEARNED, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors.
  }
}

export function VietnameseLearnScreen({
  customPaperExams = [],
  onBackHome,
  onSwitchToMath,
  onStartVietnameseQuiz,
  onStartLessonExercise,
  onStartTermExam,
  onOpenPaperComposer,
  onPlayClickSound,
}: VietnameseLearnScreenProps) {
  const [activeTab, setActiveTab] = useState<VietnameseTab>("lessons");
  const [semester, setSemester] = useState<SemesterFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const [masteredIds, setMasteredIds] = useState<string[]>(() =>
    loadMasteredLessons()
  );
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);
  const [quickAnswers, setQuickAnswers] = useState<Record<string, number>>({});

  // Alphabet / digraph / tone interactive state
  const [letterKind, setLetterKind] = useState<LetterKindFilter>("all");
  const [selectedLetter, setSelectedLetter] = useState<VietnameseLetterTile>(
    GRADE1_VIETNAMESE_ALPHABET[0]
  );
  const [activeDigraph, setActiveDigraph] = useState<string>(
    GRADE1_VIETNAMESE_DIGRAPHS[0].sound
  );
  const [activeTone, setActiveTone] = useState<string>(
    GRADE1_VIETNAMESE_TONES[0].sample
  );

  // Audio playback for interactive tiles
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

  function toggleMastered(id: string) {
    onPlayClickSound?.();
    setMasteredIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveMasteredLessons(next);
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

  const hk1Count = useMemo(
    () => GRADE1_VIETNAMESE_LESSONS.filter((l) => l.semester === "hk1").length,
    []
  );
  const hk2Count = useMemo(
    () => GRADE1_VIETNAMESE_LESSONS.filter((l) => l.semester === "hk2").length,
    []
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRADE1_VIETNAMESE_LESSONS.filter((lesson) => {
      if (semester !== "all" && lesson.semester !== semester) return false;
      if (onlyUnlearned && masteredSet.has(lesson.id)) return false;
      if (q) {
        const hay = `${lesson.title} ${lesson.categoryTitle} ${lesson.rule} ${lesson.tip} ${lesson.examples
          .map((e) => `${e.word} ${e.note}`)
          .join(" ")}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [semester, searchQuery, onlyUnlearned, masteredSet]);

  const filteredLetters = useMemo(() => {
    if (letterKind === "all") return GRADE1_VIETNAMESE_ALPHABET;
    return GRADE1_VIETNAMESE_ALPHABET.filter((item) => item.kind === letterKind);
  }, [letterKind]);

  const vowelCount = useMemo(
    () => GRADE1_VIETNAMESE_ALPHABET.filter((l) => l.kind === "vowel").length,
    []
  );
  const consonantCount = useMemo(
    () => GRADE1_VIETNAMESE_ALPHABET.filter((l) => l.kind === "consonant").length,
    []
  );

  const totalLessons = GRADE1_VIETNAMESE_LESSONS.length;
  const masteredCount = masteredIds.filter((id) =>
    GRADE1_VIETNAMESE_LESSONS.some((l) => l.id === id)
  ).length;
  const progressPercent = Math.round((masteredCount / totalLessons) * 100);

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
            onClick={onSwitchToMath}
            className="btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm font-bold text-sky-700 hover:bg-sky-100 whitespace-nowrap shrink-0"
          >
            <Calculator className="h-4 w-4" />
            <span>Sang Học Toán</span>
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
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{slowMode ? "Đọc chậm: Bật" : "Đọc chậm dễ nghe"}</span>
          </button>

          <button
            type="button"
            onClick={onStartVietnameseQuiz}
            className="btn-tactile inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Làm đề thi Tiếng Việt Lớp 1</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Header + Mastery Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-emerald-700 sm:text-sm">
              Chương trình Tiếng Việt Lớp 1 · 29 chữ cái · 8 chuyên đề chính tả & ghép vần
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Học Tiếng Việt Lớp 1
            </h1>
            <p className="text-sm font-medium text-slate-600 sm:text-base">
              Luyện đọc bảng 29 chữ cái, âm ghép, 6 thanh điệu và ghi nhớ các quy tắc chính tả quan trọng của lớp 1.
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 lg:w-72">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Tiến độ chuyên đề</span>
              <span className="text-emerald-700 tabular-nums">
                Đã thuộc {masteredCount}/{totalLessons} chuyên đề
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>{progressPercent}% hoàn thành</span>
              {masteredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClickSound?.();
                    setMasteredIds([]);
                    saveMasteredLessons([]);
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
              Ôn luyện đề thi Tiếng Việt:
            </span>
            <div className="flex flex-wrap items-center gap-2">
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
                    onClick={() => onStartTermExam(term)}
                    className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-600 hover:text-white whitespace-nowrap sm:text-sm"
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
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap sm:text-sm"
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
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Quy tắc & Ghép vần ({totalLessons})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setActiveTab("alphabet");
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                  activeTab === "alphabet"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Type className="h-4 w-4" />
                <span>29 Chữ cái · Âm ghép · 6 Thanh</span>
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
                        ? "border-emerald-600 bg-emerald-600 text-white"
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
                  Chưa thuộc ({totalLessons - masteredCount})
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
                placeholder="Tìm chuyên đề Tiếng Việt (ví dụ: c k q, gh ngh, ch tr, vần ai ay, viết hoa)..."
                aria-label="Tìm chuyên đề Tiếng Việt"
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-10 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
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

      {/* TAB 1: SPELLING RULES & RHYME LESSONS */}
      {activeTab === "lessons" && (
        <section aria-label="Danh sách chuyên đề Tiếng Việt Lớp 1" className="space-y-4">
          {filteredLessons.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-base font-bold text-slate-700">
                Không tìm thấy chuyên đề phù hợp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setSemester("all");
                  setOnlyUnlearned(false);
                  setSearchQuery("");
                }}
                className="btn-tactile mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-700"
              >
                Hiện lại tất cả chuyên đề
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredLessons.map((lesson) => (
                <VietnameseLessonCard
                  key={lesson.id}
                  lesson={lesson}
                  isMastered={masteredSet.has(lesson.id)}
                  slowMode={slowMode}
                  selectedAnswer={quickAnswers[lesson.id]}
                  onToggleMastered={() => toggleMastered(lesson.id)}
                  onSelectAnswer={(idx) => handleSelectQuickOption(lesson.id, idx)}
                  onResetAnswer={() => handleClearQuickOption(lesson.id)}
                  onStartExercise={() => onStartLessonExercise(lesson.id, lesson.title)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: 29 LETTERS, DIGRAPHS, 6 TONES */}
      {activeTab === "alphabet" && (
        <div className="space-y-6">
          {/* 29 Alphabet Letters */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Bảng 29 chữ cái Tiếng Việt
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  Bấm vào từng chữ cái để nghe phát âm chuẩn và xem từ khóa minh họa.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: `Tất cả (${GRADE1_VIETNAMESE_ALPHABET.length})` },
                    { id: "vowel", label: `Nguyên âm (${vowelCount})` },
                    { id: "consonant", label: `Phụ âm (${consonantCount})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setLetterKind(item.id);
                    }}
                    className={`min-h-9 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                      letterKind === item.id
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Letter Spotlight */}
            <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-white text-3xl font-black text-emerald-700 sm:h-20 sm:w-20 sm:text-4xl">
                  {selectedLetter.uppercase} {selectedLetter.letter}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-700">
                    {selectedLetter.kind === "vowel" ? "Nguyên âm" : "Phụ âm"}
                  </p>
                  <div className="flex items-center gap-2 text-xl font-black text-slate-900 sm:text-2xl">
                    <span aria-hidden="true">{selectedLetter.emoji}</span>
                    <span>{selectedLetter.exampleWord}</span>
                  </div>
                </div>
              </div>

              <SpeakIconButton
                text={selectedLetter.speakText}
                lang="vi"
                slow={slowMode}
                label={`Nghe đọc chữ ${selectedLetter.letter}`}
              />
            </div>

            {/* Letter Grid */}
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
              {filteredLetters.map((tile) => {
                const isSelected = selectedLetter.letter === tile.letter;
                const isVowel = tile.kind === "vowel";
                return (
                  <button
                    key={tile.letter}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onPlayClickSound?.();
                      setSelectedLetter(tile);
                      void speakVietnamese(tile.speakText);
                    }}
                    className={`btn-tactile flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-colors ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : isVowel
                        ? "border-amber-200 bg-amber-50/80 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50"
                        : "border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50"
                    }`}
                  >
                    <span className="text-lg font-black sm:text-xl">
                      {tile.uppercase} {tile.letter}
                    </span>
                    <span
                      className={`mt-0.5 text-[11px] font-semibold ${
                        isSelected ? "text-emerald-100" : "text-slate-500"
                      }`}
                    >
                      {tile.emoji}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 11 Common Digraphs */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                11 Âm ghép thông dụng
              </h2>
              <p className="text-sm font-medium text-slate-600">
                Bấm vào từng âm ghép để nghe phát âm và ghi nhớ cách kết hợp chữ cái.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {GRADE1_VIETNAMESE_DIGRAPHS.map((item) => {
                const isSelected = activeDigraph === item.sound;
                return (
                  <button
                    key={item.sound}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onPlayClickSound?.();
                      setActiveDigraph(item.sound);
                      void speakVietnamese(`${item.sound}, ${item.example}`);
                    }}
                    className={`btn-tactile flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40"
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg font-black text-emerald-800">
                      {item.sound}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-sm font-extrabold text-slate-900">
                        <span aria-hidden="true">{item.emoji}</span>
                        <span className="truncate">{item.example}</span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">
                        {item.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6 Vietnamese Tones */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                6 Thanh điệu trong Tiếng Việt
              </h2>
              <p className="text-sm font-medium text-slate-600">
                Bấm vào từng thẻ dấu thanh để nghe sự khác biệt cao độ khi ghép vào tiếng mẫu.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {GRADE1_VIETNAMESE_TONES.map((tone) => {
                const isSelected = activeTone === tone.sample;
                return (
                  <button
                    key={tone.sample}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onPlayClickSound?.();
                      setActiveTone(tone.sample);
                      void speakVietnamese(tone.speakText);
                    }}
                    className={`btn-tactile flex flex-col items-center rounded-2xl border p-4 text-center transition-colors ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50/60 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50"
                    }`}
                  >
                    <span className="text-3xl font-black">{tone.sample}</span>
                    <span
                      className={`mt-1.5 text-xs font-extrabold ${
                        isSelected ? "text-white" : "text-emerald-700"
                      }`}
                    >
                      {tone.name}
                    </span>
                    <span
                      className={`mt-0.5 text-xs font-medium ${
                        isSelected ? "text-emerald-100" : "text-slate-500"
                      }`}
                    >
                      {tone.meaningHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

interface VietnameseLessonCardProps {
  lesson: VietnameseLessonEntry;
  isMastered: boolean;
  slowMode: boolean;
  selectedAnswer: number | undefined;
  onToggleMastered: () => void;
  onSelectAnswer: (idx: number) => void;
  onResetAnswer: () => void;
  onStartExercise: () => void;
}

function VietnameseLessonCard({
  lesson,
  isMastered,
  slowMode,
  selectedAnswer,
  onToggleMastered,
  onSelectAnswer,
  onResetAnswer,
  onStartExercise,
}: VietnameseLessonCardProps) {
  const hasAnswered = typeof selectedAnswer === "number";
  const isCorrect = hasAnswered && selectedAnswer === lesson.quickCheck.answer;
  const semesterLabel = lesson.semester === "hk1" ? "Học kì 1" : "Học kì 2";

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-colors sm:p-6 ${
        isMastered ? "border-emerald-300 bg-emerald-50/15" : "border-slate-200"
      }`}
    >
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl"
              aria-hidden="true"
            >
              {lesson.emoji}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-bold text-emerald-700">
                {semesterLabel} · {lesson.categoryTitle}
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
            label={`Nghe giảng chuyên đề ${lesson.title}`}
          />
        </div>

        {/* Rule */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm font-semibold leading-relaxed text-slate-800">
          {lesson.rule}
        </div>

        {/* Examples with individual audio buttons */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-500">
            Ví dụ luyện đọc (bấm loa để nghe từng nhóm từ)
          </div>
          <div className="space-y-2">
            {lesson.examples.map((ex, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900">
                    {ex.word}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700">
                    {ex.note}
                  </div>
                </div>
                <SpeakIconButton
                  text={ex.word}
                  lang="vi"
                  size="sm"
                  slow={slowMode}
                  label={`Nghe đọc ví dụ ${ex.word}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Memory Tip */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm">
          <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
            <Lightbulb className="h-4 w-4 shrink-0" />
            <span>Mẹo ghi nhớ</span>
          </div>
          <p className="mt-1 font-medium text-slate-700">{lesson.tip}</p>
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
                className="text-xs font-bold text-emerald-700 hover:underline"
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
                "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50";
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
          className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap sm:text-sm"
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Làm bài tập</span>
        </button>

        <button
          type="button"
          onClick={onToggleMastered}
          aria-pressed={isMastered}
          className={`btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
            isMastered
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{isMastered ? "Đã thuộc chuyên đề này" : "Đánh dấu đã thuộc"}</span>
        </button>
      </div>
    </article>
  );
}
