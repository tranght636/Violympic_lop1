import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageSquareText,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";
import {
  ENGLISH_GRADE1_SENTENCE_ENTRIES,
  EnglishSentenceEntry,
} from "../data/englishSentencePack";
import { shuffleArray } from "../data/defaultQuestions";
import { fetchTtsAudioDataUrl } from "../utils/ttsClient";

const STORAGE_KEY_SENTENCE_MASTERED = "olympic_lop1_sentence_mastered_v1";

type SemesterFilter = "all" | "hk1" | "hk2";
type StudyMode = "cards" | "flashcard";

interface SentenceReviewScreenProps {
  onBackHome: () => void;
  onSwitchToVocab: () => void;
  onStartSentenceQuiz: (entries: EnglishSentenceEntry[]) => void;
  onPlayClickSound?: () => void;
}

function loadMasteredSentences(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SENTENCE_MASTERED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function saveMasteredSentences(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SENTENCE_MASTERED, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors.
  }
}

export function SentenceReviewScreen({
  onBackHome,
  onSwitchToVocab,
  onStartSentenceQuiz,
  onPlayClickSound,
}: SentenceReviewScreenProps) {
  const [semester, setSemester] = useState<SemesterFilter>("all");
  const [selectedUnits, setSelectedUnits] = useState<number[]>([]);
  const [unitPickerOpen, setUnitPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [studyMode, setStudyMode] = useState<StudyMode>("cards");
  const [isMixedMode, setIsMixedMode] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const [masteredList, setMasteredList] = useState<string[]>(() =>
    loadMasteredSentences()
  );
  const masteredSet = useMemo(() => new Set(masteredList), [masteredList]);

  const [mixedCardsOrder, setMixedCardsOrder] = useState<EnglishSentenceEntry[]>(
    ENGLISH_GRADE1_SENTENCE_ENTRIES
  );
  const [flashOrder, setFlashOrder] = useState<EnglishSentenceEntry[]>(
    ENGLISH_GRADE1_SENTENCE_ENTRIES
  );
  const [flashIndex, setFlashIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Audio state
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const slowModeRef = useRef(slowMode);
  slowModeRef.current = slowMode;

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingKey(null);
    setLoadingKey(null);
  }

  function applyAudioRate(audio: HTMLAudioElement, rate: number) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    audio.preservesPitch = true;
  }

  function playViaElement(src: string, key: string, rate: number) {
    const audio = new Audio(src);
    applyAudioRate(audio, rate);
    audioRef.current = audio;
    audio.onloadedmetadata = () => {
      applyAudioRate(audio, slowModeRef.current ? 0.58 : 1.0);
    };
    audio.onplay = () => {
      audio.playbackRate = slowModeRef.current ? 0.58 : 1.0;
    };
    audio.onended = () => {
      audioRef.current = null;
      setPlayingKey(null);
    };
    audio.onerror = () => {
      audioRef.current = null;
      setPlayingKey(null);
    };
    setLoadingKey(null);
    setPlayingKey(key);
    audio.play().catch(() => {
      audioRef.current = null;
      setPlayingKey(null);
    });
  }

  function playViaSpeech(text: string, key: string, rate: number): boolean {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const enVoice = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      if (enVoice) utter.voice = enVoice;
      utter.onend = () => {
        utteranceRef.current = null;
        setPlayingKey(null);
      };
      utter.onerror = () => {
        utteranceRef.current = null;
        setPlayingKey(null);
      };
      utteranceRef.current = utter;
      setLoadingKey(null);
      setPlayingKey(key);
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      utteranceRef.current = null;
      return false;
    }
  }

  async function handleSpeak(text: string, key: string) {
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();

    setLoadingKey(key);
    const audioDataUrl = await fetchTtsAudioDataUrl(text, "en");
    const activeSlow = slowModeRef.current;
    if (audioDataUrl) {
      playViaElement(audioDataUrl, key, activeSlow ? 0.58 : 1.0);
      return;
    }

    const started = playViaSpeech(text, key, activeSlow ? 0.55 : 1.0);
    if (!started) {
      setLoadingKey(null);
      setPlayingKey(null);
    }
  }

  const availableUnits = useMemo(() => {
    const unitMap = new Map<
      number,
      { unit: number; unitTitle: string; count: number }
    >();
    for (const entry of ENGLISH_GRADE1_SENTENCE_ENTRIES) {
      if (semester === "hk1" && entry.unit > 8) continue;
      if (semester === "hk2" && entry.unit < 9) continue;
      const existing = unitMap.get(entry.unit);
      if (existing) {
        existing.count += 1;
      } else {
        unitMap.set(entry.unit, {
          unit: entry.unit,
          unitTitle: entry.unitTitle,
          count: 1,
        });
      }
    }
    return Array.from(unitMap.values()).sort((a, b) => a.unit - b.unit);
  }, [semester]);

  const selectedUnitSet = useMemo(() => new Set(selectedUnits), [selectedUnits]);

  function toggleUnitSelection(unitNum: number) {
    onPlayClickSound?.();
    setSelectedUnits((prev) => {
      if (prev.includes(unitNum)) {
        return prev.filter((u) => u !== unitNum);
      }
      return [...prev, unitNum].sort((a, b) => a - b);
    });
  }

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ENGLISH_GRADE1_SENTENCE_ENTRIES.filter((entry) => {
      if (semester === "hk1" && entry.unit > 8) return false;
      if (semester === "hk2" && entry.unit < 9) return false;
      if (selectedUnitSet.size > 0 && !selectedUnitSet.has(entry.unit))
        return false;
      if (onlyUnmastered && masteredSet.has(entry.id)) return false;
      if (query) {
        const matchPattern = entry.pattern.toLowerCase().includes(query);
        const matchSentence = entry.sentence.toLowerCase().includes(query);
        const matchMeaning =
          entry.meaningVi.toLowerCase().includes(query) ||
          entry.patternVi.toLowerCase().includes(query);
        const matchUnit = `unit ${entry.unit}`.includes(query);
        if (!matchPattern && !matchSentence && !matchMeaning && !matchUnit)
          return false;
      }
      return true;
    });
  }, [semester, selectedUnitSet, onlyUnmastered, searchQuery, masteredSet]);

  useEffect(() => {
    const nextOrder = isMixedMode
      ? shuffleArray(filteredEntries)
      : filteredEntries;
    setMixedCardsOrder(nextOrder);
    setFlashOrder(nextOrder);
    setFlashIndex(0);
    setIsCardFlipped(false);
  }, [filteredEntries, isMixedMode]);

  function toggleMastered(id: string) {
    onPlayClickSound?.();
    setMasteredList((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveMasteredSentences(next);
      return next;
    });
  }

  function handleResetProgress() {
    onPlayClickSound?.();
    setMasteredList([]);
    saveMasteredSentences([]);
  }

  function handleReshuffleAll() {
    onPlayClickSound?.();
    const shuffled = shuffleArray(filteredEntries);
    setMixedCardsOrder(shuffled);
    setFlashOrder(shuffled);
    setFlashIndex(0);
    setIsCardFlipped(false);
  }

  function handleStartMixedReview() {
    onPlayClickSound?.();
    setIsMixedMode(true);
    setUnitPickerOpen(false);
    const shuffled = shuffleArray(filteredEntries);
    setMixedCardsOrder(shuffled);
    setFlashOrder(shuffled);
    setFlashIndex(0);
    setIsCardFlipped(false);
  }

  const totalCount = ENGLISH_GRADE1_SENTENCE_ENTRIES.length;
  const masteredCount = ENGLISH_GRADE1_SENTENCE_ENTRIES.filter((e) =>
    masteredSet.has(e.id)
  ).length;
  const progressPercent = Math.round((masteredCount / totalCount) * 100);

  const groupedByUnit = useMemo(() => {
    const groups: Array<{
      unit: number;
      unitTitle: string;
      items: EnglishSentenceEntry[];
    }> = [];
    for (const entry of filteredEntries) {
      let group = groups.find((g) => g.unit === entry.unit);
      if (!group) {
        group = { unit: entry.unit, unitTitle: entry.unitTitle, items: [] };
        groups.push(group);
      }
      group.items.push(entry);
    }
    return groups;
  }, [filteredEntries]);

  const currentFlashCard = flashOrder[flashIndex] ?? null;

  function renderSpeakIconButton(text: string, key: string, label: string, size: "sm" | "md" = "sm") {
    const isSpeaking = playingKey === key;
    const isLoading = loadingKey === key;
    const dim = size === "md" ? "h-10 w-10 sm:h-11 sm:w-11" : "h-8 w-8";
    const iconDim = size === "md" ? "h-5 w-5" : "h-4 w-4";

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSpeak(text, key);
        }}
        aria-label={label}
        title={label}
        className={`btn-tactile inline-flex shrink-0 items-center justify-center rounded-full border transition-colors ${dim} ${
          isSpeaking
            ? "border-rose-600 bg-rose-600 text-white"
            : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white"
        }`}
      >
        {isLoading ? (
          <Loader2 className={`${iconDim} animate-spin`} />
        ) : isSpeaking ? (
          <Square className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Volume2 className={iconDim} />
        )}
      </button>
    );
  }

  function renderSentenceCard(entry: EnglishSentenceEntry, showUnitTag: boolean) {
    const isMastered = masteredSet.has(entry.id);
    const mainKey = `sent-main-${entry.id}`;
    const isMainSpeaking = playingKey === mainKey;
    const isMainLoading = loadingKey === mainKey;

    return (
      <article
        key={entry.id}
        className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors sm:p-5 ${
          isMastered
            ? "border-emerald-200 bg-emerald-50/40"
            : "border-slate-200 bg-slate-50/40 hover:border-teal-300 hover:bg-white"
        }`}
      >
        <div className="space-y-3">
          {/* Card Top Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-3xl leading-none sm:text-4xl" aria-hidden="true">
                {entry.emoji}
              </span>
              <div className="min-w-0">
                {showUnitTag && (
                  <span className="block text-[11px] font-extrabold text-teal-700">
                    Unit {entry.unit} · {entry.unitTitle}
                  </span>
                )}
                <div className="text-xs font-extrabold text-teal-800 sm:text-sm">
                  Mẫu câu: <span className="font-black text-slate-900">{entry.pattern}</span>
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  {entry.patternVi}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleMastered(entry.id)}
              aria-label={
                isMastered
                  ? `Bỏ đánh dấu đã thuộc ${entry.sentence}`
                  : `Đánh dấu đã thuộc ${entry.sentence}`
              }
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                isMastered
                  ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isMastered ? "Đã thuộc" : "Thuộc"}</span>
            </button>
          </div>

          {/* Primary Example Sentence with Inline Audio Button */}
          <div className="rounded-xl border border-teal-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-base font-black text-slate-900 sm:text-lg">
                {entry.sentence}
              </p>
              {renderSpeakIconButton(
                entry.sentence,
                mainKey,
                `Nghe đọc câu ${entry.sentence}`
              )}
            </div>
            <p className="mt-1 text-xs font-extrabold text-sky-800 sm:text-sm">
              {entry.meaningVi}
            </p>
          </div>

          {/* Usage Tip */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-xs font-medium text-amber-950">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{entry.usageTip}</span>
          </div>

          {/* Extra Variants with Speaker Button Next to Each */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold tracking-wide text-slate-500 uppercase">
              Câu mở rộng cùng mẫu:
            </div>
            {entry.variants.map((variant, vIdx) => {
              const vKey = `sent-var-${entry.id}-${vIdx}`;
              return (
                <div
                  key={vIdx}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 sm:text-sm">
                      <span aria-hidden="true">{variant.emoji}</span>
                      <span className="break-words">{variant.sentence}</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 sm:text-xs">
                      {variant.meaningVi}
                    </div>
                  </div>
                  {renderSpeakIconButton(
                    variant.sentence,
                    vKey,
                    `Nghe đọc câu ${variant.sentence}`
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Button */}
        <div className="mt-4 border-t border-slate-200/70 pt-3">
          <button
            type="button"
            onClick={() => handleSpeak(entry.sentence, mainKey)}
            className={`btn-tactile inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
              isMainSpeaking
                ? "bg-rose-600 text-white"
                : "bg-teal-600 text-white hover:bg-teal-700"
            }`}
          >
            {isMainLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isMainSpeaking ? (
              <Square className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            <span>{isMainSpeaking ? "Dừng đọc" : "Nghe lại câu mẫu"}</span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 sm:space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackHome();
            }}
            className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 sm:flex-initial"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại chọn môn</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAudio();
              onSwitchToVocab();
            }}
            className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0 sm:flex-initial sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>Sang Ôn Từ Vựng</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 select-none sm:text-sm">
            <input
              type="checkbox"
              checked={slowMode}
              onChange={(e) => {
                const nextSlow = e.target.checked;
                slowModeRef.current = nextSlow;
                setSlowMode(nextSlow);
                if (audioRef.current) {
                  applyAudioRate(audioRef.current, nextSlow ? 0.58 : 1.0);
                }
              }}
              className="h-4 w-4 rounded accent-teal-600"
            />
            <span>Đọc chậm dễ nghe</span>
          </label>

          <button
            type="button"
            disabled={filteredEntries.length === 0}
            onClick={() => {
              stopAudio();
              onStartSentenceQuiz(filteredEntries);
            }}
            className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-teal-700 disabled:opacity-50 whitespace-nowrap shrink-0 sm:flex-initial"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Làm bài ôn {filteredEntries.length} mẫu câu (Trộn lẫn)</span>
          </button>
        </div>
      </div>

      {/* Header & Progress Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-teal-700 sm:text-sm">
              Tiếng Anh 1 · Global Success · 32 Mẫu Câu Giao Tiếp Trọng Tâm
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Ôn Tập Mẫu Câu Tiếng Anh Lớp 1
            </h1>
            <p className="text-sm font-medium text-slate-600 sm:text-base">
              Học cấu trúc câu theo Unit, nghe phát âm từng câu ví dụ, lật thẻ ghi nhớ và thực hành ghép câu hoàn chỉnh.
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 lg:w-72">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-teal-950 sm:text-sm">
              <span>Tiến độ thuộc mẫu câu</span>
              <span className="tabular-nums">
                {masteredCount}/{totalCount} câu ({progressPercent}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-teal-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            {masteredCount > 0 && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Đặt lại đánh dấu đã thuộc</span>
              </button>
            )}
          </div>
        </div>

        {/* Controls Bar */}
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Semester Filter */}
            <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 lg:inline-flex lg:w-auto">
              <button
                type="button"
                onClick={() => setSemester("all")}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                  semester === "all"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tất cả (32)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSemester("hk1");
                  setSelectedUnits((prev) => prev.filter((u) => u <= 8));
                }}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                  semester === "hk1"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Học kì 1 (16)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSemester("hk2");
                  setSelectedUnits((prev) => prev.filter((u) => u >= 9));
                }}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                  semester === "hk2"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Học kì 2 (16)
              </button>
            </div>

            {/* Study Mode + Mix Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:flex-initial lg:inline-flex">
                <button
                  type="button"
                  onClick={() => setStudyMode("cards")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                    studyMode === "cards"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <MessageSquareText className="h-4 w-4" />
                  <span>Danh sách mẫu câu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudyMode("flashcard")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                    studyMode === "flashcard"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Thẻ lật ghép câu</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setIsMixedMode((prev) => !prev);
                }}
                aria-pressed={isMixedMode}
                className={`btn-tactile inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                  isMixedMode
                    ? "border-teal-500 bg-teal-100 text-teal-950"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                }`}
              >
                <Shuffle className="h-4 w-4" />
                <span>{isMixedMode ? "Đang trộn tổng hợp" : "Trộn tổng hợp"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mẫu câu, ví dụ hoặc nghĩa tiếng Việt..."
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setUnitPickerOpen((open) => !open);
                }}
                aria-expanded={unitPickerOpen}
                className={`btn-tactile flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3.5 text-sm font-bold transition-colors ${
                  unitPickerOpen || selectedUnits.length > 0
                    ? "border-teal-400 bg-teal-50 text-teal-950"
                    : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-300 hover:bg-white"
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <ListChecks className="h-4 w-4 shrink-0 text-teal-700" />
                  <span className="truncate">
                    {selectedUnits.length === 0
                      ? `Chọn Unit ôn tập (Tất cả ${availableUnits.length})`
                      : selectedUnits.length <= 4
                      ? `Unit đã chọn: ${selectedUnits.join(", ")}`
                      : `Đã chọn ${selectedUnits.length} Unit (${selectedUnits.slice(0, 3).join(", ")}...)`}
                  </span>
                </span>
                {unitPickerOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-teal-700" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                )}
              </button>
            </div>

            <div className="sm:col-span-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-700 select-none sm:text-sm">
                <input
                  type="checkbox"
                  checked={onlyUnmastered}
                  onChange={(e) => setOnlyUnmastered(e.target.checked)}
                  className="h-4 w-4 rounded accent-teal-600"
                />
                <span>Chỉ hiện câu chưa thuộc</span>
              </label>
            </div>
          </div>

          {/* Active Multi-Unit Summary */}
          {selectedUnits.length > 0 && !unitPickerOpen && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-2 text-xs font-bold text-teal-950 sm:text-sm">
              <span>
                Đang chọn {selectedUnits.length} Unit:{" "}
                <strong className="font-black">Unit {selectedUnits.join(", ")}</strong> (
                {filteredEntries.length} mẫu câu{isMixedMode ? " · đã trộn lẫn" : ""})
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartMixedReview}
                  className="inline-flex items-center gap-1 font-extrabold text-teal-900 hover:underline"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>{isMixedMode ? "Trộn lại mẫu câu" : "Trộn ôn tổng hợp"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUnitPickerOpen(true)}
                  className="text-teal-800 hover:underline"
                >
                  Đổi Unit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPlayClickSound?.();
                    setSelectedUnits([]);
                  }}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Xem tất cả</span>
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Multi-Unit Selection Panel */}
          {unitPickerOpen && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-3.5 sm:p-4">
              <div className="mb-3 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Chọn các Unit muốn ôn tập mẫu câu (chọn được nhiều Unit cùng lúc)
                  </h2>
                  <p className="text-xs font-medium text-slate-600">
                    {selectedUnits.length === 0
                      ? "Hiện đang chọn tất cả các Unit. Bấm vào từng Unit bên dưới để chọn riêng (ví dụ: Unit 1, 3, 5, 7)."
                      : `Đã chọn ${selectedUnits.length} Unit: Unit ${selectedUnits.join(", ")} · ${filteredEntries.length} mẫu câu`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setSelectedUnits([]);
                    }}
                    className="btn-tactile rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Tất cả Unit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setSelectedUnits(
                        availableUnits.filter((u) => u.unit % 2 === 1).map((u) => u.unit)
                      );
                    }}
                    className="btn-tactile rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Unit lẻ (1, 3, 5...)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setSelectedUnits(
                        availableUnits.filter((u) => u.unit % 2 === 0).map((u) => u.unit)
                      );
                    }}
                    className="btn-tactile rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Unit chẵn (2, 4, 6...)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      setUnitPickerOpen(false);
                    }}
                    className="btn-tactile rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    disabled={filteredEntries.length === 0}
                    onClick={handleStartMixedReview}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>Ôn tập tổng hợp ({filteredEntries.length} câu)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {availableUnits.map((u) => {
                  const isSelected = selectedUnitSet.has(u.unit);
                  return (
                    <button
                      key={u.unit}
                      type="button"
                      onClick={() => toggleUnitSelection(u.unit)}
                      aria-pressed={isSelected}
                      className={`btn-tactile flex items-start gap-2 rounded-xl border p-2.5 text-left transition-colors ${
                        isSelected
                          ? "border-teal-500 bg-teal-100/80 text-teal-950"
                          : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isSelected
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-1 text-xs font-extrabold">
                          <span>Unit {u.unit}</span>
                          <span className="font-semibold text-slate-500">{u.count} mẫu</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-500">
                          {u.unitTitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Content Area */}
      {filteredEntries.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-teal-500" />
          <h2 className="text-lg font-extrabold text-slate-900">
            Không tìm thấy mẫu câu phù hợp
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Hãy thử xóa từ khóa tìm kiếm hoặc bỏ lọc &quot;Chỉ hiện câu chưa thuộc&quot; nhé.
          </p>
        </section>
      ) : studyMode === "flashcard" && currentFlashCard ? (
        <section className="mx-auto max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 sm:text-sm">
            <span className="tabular-nums">
              Thẻ {flashIndex + 1} / {flashOrder.length} · Unit {currentFlashCard.unit}:{" "}
              {currentFlashCard.unitTitle}
            </span>
            <button
              type="button"
              onClick={handleReshuffleAll}
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Xáo trộn thẻ</span>
            </button>
          </div>

          <div
            onClick={() => setIsCardFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsCardFlipped((f) => !f);
              }
            }}
            aria-label="Lật thẻ mẫu câu"
            className={`cursor-pointer rounded-3xl border-2 p-6 text-center shadow-sm transition-colors sm:p-10 ${
              isCardFlipped
                ? "border-emerald-300 bg-emerald-50/40"
                : "border-teal-200 bg-white hover:border-teal-300"
            }`}
          >
            <div className="mb-3 text-6xl sm:text-7xl" aria-hidden="true">
              {currentFlashCard.emoji}
            </div>

            <div className="text-xs font-extrabold text-teal-700 sm:text-sm">
              Mẫu câu: {currentFlashCard.pattern}
            </div>

            <div className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              {currentFlashCard.meaningVi}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpeak(
                    currentFlashCard.sentence,
                    `flash-sent-${currentFlashCard.id}`
                  );
                }}
                className="btn-tactile inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-teal-700 whitespace-nowrap"
              >
                {loadingKey === `flash-sent-${currentFlashCard.id}` ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : playingKey === `flash-sent-${currentFlashCard.id}` ? (
                  <Square className="h-4 w-4 fill-current" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                <span>Nghe câu tiếng Anh</span>
              </button>
            </div>

            {isCardFlipped ? (
              <div className="mt-6 space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xl font-black text-emerald-700 sm:text-2xl">
                    {currentFlashCard.sentence}
                  </div>
                  {renderSpeakIconButton(
                    currentFlashCard.sentence,
                    `flash-sent-${currentFlashCard.id}`,
                    `Nghe đọc câu ${currentFlashCard.sentence}`,
                    "md"
                  )}
                </div>
                <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                  💡 {currentFlashCard.usageTip}
                </p>
              </div>
            ) : (
              <div className="mt-6 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 sm:text-sm">
                <Eye className="h-4 w-4" />
                <span>Bé thử nói bằng tiếng Anh rồi chạm để xem đáp án nhé</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={flashIndex === 0}
              onClick={() => {
                setFlashIndex((i) => Math.max(0, i - 1));
                setIsCardFlipped(false);
              }}
              className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:flex-initial"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Câu trước</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMastered(currentFlashCard.id)}
              className={`btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-extrabold sm:flex-initial ${
                masteredSet.has(currentFlashCard.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Check className="h-4 w-4" />
              <span>
                {masteredSet.has(currentFlashCard.id)
                  ? "Đã thuộc mẫu câu"
                  : "Đánh dấu đã thuộc"}
              </span>
            </button>

            <button
              type="button"
              disabled={flashIndex >= flashOrder.length - 1}
              onClick={() => {
                setFlashIndex((i) => Math.min(flashOrder.length - 1, i + 1));
                setIsCardFlipped(false);
              }}
              className="btn-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-teal-700 disabled:opacity-40 sm:flex-initial"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      ) : isMixedMode ? (
        <section className="rounded-2xl border border-teal-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6">
          <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-extrabold text-teal-700 sm:text-sm">
                Ôn tập tổng hợp · Trộn ngẫu nhiên mẫu câu
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                {selectedUnits.length > 0
                  ? `Tổng hợp Unit ${selectedUnits.join(", ")} (${mixedCardsOrder.length} mẫu câu)`
                  : `Tổng hợp ${mixedCardsOrder.length} mẫu câu đang chọn`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReshuffleAll}
                className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Trộn lại thứ tự</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  onStartSentenceQuiz(mixedCardsOrder);
                }}
                className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700 whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Làm bài kiểm tra {mixedCardsOrder.length} mẫu câu</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {mixedCardsOrder.map((entry) => renderSentenceCard(entry, true))}
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {groupedByUnit.map((group) => (
            <section
              key={group.unit}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-extrabold text-teal-700 sm:text-sm">
                    {group.unit <= 8 ? "Học kì 1" : "Học kì 2"} · Unit {group.unit}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {group.unitTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    onStartSentenceQuiz(group.items);
                  }}
                  className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-extrabold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Ôn Unit {group.unit} ({group.items.length} mẫu)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map((entry) => renderSentenceCard(entry, false))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
