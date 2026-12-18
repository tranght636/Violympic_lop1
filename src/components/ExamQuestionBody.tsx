import { ReactNode, useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Gauge, Plus, RotateCcw, Save, SlidersHorizontal, Trash2, X } from "lucide-react";
import {
  buildEssaySpecFromLines,
  parseEssayAnswers,
  scrambleWordLetters,
  shuffleArray,
} from "../data/defaultQuestions";
import { EssaySpec, Question, SubjectId, UserAnswer } from "../types/quiz";
import {
  getEssayWordChoicesAudio,
  getQuestionWordAudio,
  isEnglishSpeakableText,
} from "../utils/englishAudioHelper";
import { QuestionAudioPlayer } from "./QuestionAudioPlayer";
import { QuestionIllustration } from "./QuestionIllustration";
import { SpeakIconButton } from "./SpeakIconButton";

interface ExamQuestionBodyProps {
  question: Question;
  questionNumber: number;
  subject: SubjectId;
  userAnswer: UserAnswer;
  placedTileIndices: number[];
  onPlacedTileIndicesChange: (nextIndices: number[]) => void;
  onAnswerChange: (answer: UserAnswer, shouldAutoAdvance?: boolean) => void;
  headerRightSlot?: ReactNode;
  slowMode?: boolean;
  onSlowModeChange?: (value: boolean) => void;
  isEditingInline?: boolean;
  onUpdateQuestion?: (updatedQuestion: Question) => void;
  onCloseInlineEdit?: () => void;
  onOpenFullEditor?: () => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"];
const OPTION_BADGE_COLORS = [
  "bg-rose-600 text-white",
  "bg-sky-600 text-white",
  "bg-amber-600 text-white",
  "bg-emerald-600 text-white",
];

export function ExamQuestionBody({
  question,
  questionNumber,
  subject,
  userAnswer,
  placedTileIndices,
  onPlacedTileIndicesChange,
  onAnswerChange,
  headerRightSlot,
  slowMode: controlledSlowMode,
  onSlowModeChange,
  isEditingInline = false,
  onUpdateQuestion,
  onCloseInlineEdit,
  onOpenFullEditor,
}: ExamQuestionBodyProps) {
  const [internalSlowMode, setInternalSlowMode] = useState(false);
  const slowMode =
    controlledSlowMode !== undefined ? controlledSlowMode : internalSlowMode;

  const [draftQ, setDraftQ] = useState("");
  const [draftVisual, setDraftVisual] = useState("");
  const [draftOptions, setDraftOptions] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [draftAnswer, setDraftAnswer] = useState(0);
  const [draftEssayRows, setDraftEssayRows] = useState<Array<{ prompt: string; answersText: string }>>([]);
  const [draftTargetWord, setDraftTargetWord] = useState("");
  const [draftScrambledText, setDraftScrambledText] = useState("");
  const [draftExplanation, setDraftExplanation] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [savedRowKey, setSavedRowKey] = useState<string | null>(null);
  const savedRowTimerRef = useRef<number | null>(null);
  const [prevEditSyncKey, setPrevEditSyncKey] = useState<string>("");

  function extractEssayRowsFromQuestion(item: Question): Array<{ prompt: string; answersText: string }> {
    if (!item.essaySpec) return [{ prompt: "9 - 6 = [?]", answersText: "3" }];
    const mapped = item.essaySpec.items.map((eItem) => {
      const prefix = eItem.label ? `${eItem.label} ` : "";
      const promptStr =
        prefix +
        eItem.parts
          .map((p) => (p.type === "text" ? p.text ?? "" : "[?]"))
          .join(" ")
          .trim();
      const blankIndices = eItem.parts
        .filter((p) => p.type === "blank")
        .map((p) => p.blankIndex ?? 0);
      const answersStr = blankIndices
        .map((bIdx) => (item.essaySpec?.acceptedAnswers[bIdx] ?? []).join(", "))
        .join(" | ");
      return { prompt: promptStr, answersText: answersStr };
    });
    return mapped.length > 0 ? mapped : [{ prompt: "9 - 6 = [?]", answersText: "3" }];
  }

  const currentSyncKey = `${isEditingInline ? "edit" : "view"}-${questionNumber}`;
  if (isEditingInline && prevEditSyncKey !== currentSyncKey) {
    setPrevEditSyncKey(currentSyncKey);
    setDraftQ(question.q);
    setDraftVisual(question.visual || "");
    setDraftOptions([
      question.options[0] || "",
      question.options[1] || "",
      question.options[2] || "",
      question.options[3] || "",
    ]);
    setDraftAnswer(question.answer ?? 0);
    setDraftEssayRows(extractEssayRowsFromQuestion(question));
    setDraftTargetWord(question.targetWord || "");
    const isPhrase =
      Boolean(question.targetWord?.includes(" ")) ||
      (question.scrambledLetters?.some((t) => t.trim().length > 1) ?? false);
    setDraftScrambledText(
      question.scrambledLetters && question.scrambledLetters.length > 0
        ? question.scrambledLetters.join(isPhrase ? " / " : ", ")
        : ""
    );
    setDraftExplanation(question.explanation || "");
    setInlineError("");
    setSavedRowKey(null);
  } else if (!isEditingInline && prevEditSyncKey !== "") {
    setPrevEditSyncKey("");
  }

  useEffect(() => {
    return () => {
      if (savedRowTimerRef.current !== null) {
        window.clearTimeout(savedRowTimerRef.current);
      }
    };
  }, []);

  function markRowSaved(key: string) {
    setInlineError("");
    setSavedRowKey(key);
    if (savedRowTimerRef.current !== null) {
      window.clearTimeout(savedRowTimerRef.current);
    }
    savedRowTimerRef.current = window.setTimeout(() => {
      setSavedRowKey((prev) => (prev === key ? null : prev));
    }, 1800);
  }

  function mergeEssaySpecPreservingLayout(
    builtSpec: EssaySpec,
    prevSpec?: EssaySpec
  ): EssaySpec {
    if (
      prevSpec &&
      prevSpec.items.length === builtSpec.items.length &&
      prevSpec.acceptedAnswers.length === builtSpec.acceptedAnswers.length
    ) {
      return {
        layout: prevSpec.layout,
        items: builtSpec.items.map((bItem, iIdx) => ({
          label: prevSpec.items[iIdx]?.label,
          parts: bItem.parts.map((part, pIdx) => {
            const prevPart = prevSpec.items[iIdx]?.parts[pIdx];
            if (part.type === "blank" && prevPart?.choices) {
              return { ...part, choices: prevPart.choices };
            }
            return part;
          }),
        })),
        acceptedAnswers: builtSpec.acceptedAnswers,
        validExpressions: prevSpec.validExpressions,
        displayAnswer: prevSpec.validExpressions
          ? prevSpec.displayAnswer
          : builtSpec.displayAnswer,
      };
    }
    return builtSpec;
  }

  function handleSaveQuestionLine() {
    if (!onUpdateQuestion) return;
    const cleanQ = draftQ.trim();
    if (!cleanQ) {
      setInlineError("Nội dung câu hỏi không được để trống.");
      return;
    }
    onUpdateQuestion({ ...question, q: cleanQ });
    markRowSaved("q");
  }

  function handleSaveVisualLine() {
    if (!onUpdateQuestion) return;
    onUpdateQuestion({ ...question, visual: draftVisual.trim() || undefined });
    markRowSaved("visual");
  }

  function handleSaveOptionLine(optIdx: number, answerOverride?: number) {
    if (!onUpdateQuestion) return;
    const cleanVal = draftOptions[optIdx]?.trim() ?? "";
    if (!cleanVal) {
      setInlineError(`Đáp án ${OPTION_LABELS[optIdx]} không được để trống.`);
      return;
    }
    const nextOptions = [...question.options] as [string, string, string, string];
    nextOptions[optIdx] = cleanVal;
    const nextAnswer = answerOverride !== undefined ? answerOverride : draftAnswer;
    onUpdateQuestion({
      ...question,
      options: nextOptions,
      answer: nextAnswer,
    });
    markRowSaved(`opt-${optIdx}`);
  }

  function handleSaveEssayLine(rowIdx: number) {
    if (!onUpdateQuestion) return;
    const builtSpec = buildEssaySpecFromLines(draftEssayRows);
    if (!builtSpec) {
      setInlineError(`Dòng ${rowIdx + 1} cần có nội dung và đáp án hợp lệ.`);
      return;
    }
    const finalSpec = mergeEssaySpecPreservingLayout(builtSpec, question.essaySpec);
    onUpdateQuestion({
      ...question,
      essaySpec: finalSpec,
      options: [
        finalSpec.displayAnswer,
        finalSpec.displayAnswer,
        finalSpec.displayAnswer,
        finalSpec.displayAnswer,
      ],
    });
    markRowSaved(`essay-${rowIdx}`);
  }

  function handleSaveArrangeRow(part: "target" | "tiles") {
    if (!onUpdateQuestion) return;
    const rawTarget = draftTargetWord.trim().replace(/\s+/g, " ");
    const isPhrase =
      rawTarget.includes(" ") ||
      (/[,;|/]/.test(draftScrambledText) &&
        draftScrambledText.split(/[,;|/]+/).some((t) => t.trim().length > 1));

    if (isPhrase) {
      const parsedTokens = draftScrambledText
        .split(/[,;|/]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const fallbackTokens = rawTarget.split(/\s+/).filter(Boolean);
      const baseTokens = parsedTokens.length >= 2 ? parsedTokens : fallbackTokens;
      if (!rawTarget || baseTokens.length < 2) {
        setInlineError("Vui lòng nhập câu đúng và ít nhất 2 từ/cụm từ.");
        return;
      }
      onUpdateQuestion({
        ...question,
        targetWord: rawTarget,
        scrambledLetters: parsedTokens.length >= 2 ? parsedTokens : shuffleArray(fallbackTokens),
        options: [rawTarget, rawTarget, rawTarget, rawTarget],
      });
      markRowSaved(`arrange-${part}`);
      return;
    }

    const cleanTarget = draftTargetWord.replace(/\s+/g, "").toUpperCase();
    if (cleanTarget.length < 2) {
      setInlineError("Từ đúng cần có ít nhất 2 chữ cái.");
      return;
    }
    const parsedLetters = draftScrambledText
      .split(/[\s,;]+/)
      .map((ch) => ch.trim().toUpperCase())
      .filter(Boolean);
    onUpdateQuestion({
      ...question,
      targetWord: cleanTarget,
      scrambledLetters:
        parsedLetters.length >= cleanTarget.length
          ? parsedLetters
          : scrambleWordLetters(cleanTarget),
      options: [cleanTarget, cleanTarget, cleanTarget, cleanTarget],
    });
    markRowSaved(`arrange-${part}`);
  }

  function handleSaveExplanationLine() {
    if (!onUpdateQuestion) return;
    onUpdateQuestion({
      ...question,
      explanation: draftExplanation.trim() || "Hãy tính toán và quan sát thật kỹ nhé bé!",
    });
    markRowSaved("explanation");
  }

  function handleSaveAllAndDone() {
    if (!onUpdateQuestion) {
      onCloseInlineEdit?.();
      return;
    }
    const cleanQ = draftQ.trim();
    if (!cleanQ) {
      setInlineError("Nội dung câu hỏi không được để trống.");
      return;
    }

    const baseUpdated: Question = {
      ...question,
      q: cleanQ,
      visual: draftVisual.trim() || undefined,
      explanation:
        draftExplanation.trim() ||
        question.explanation ||
        "Hãy tính toán và quan sát thật kỹ nhé bé!",
    };

    if (question.questionType === "essay" && question.essaySpec) {
      const builtSpec = buildEssaySpecFromLines(draftEssayRows);
      if (!builtSpec) {
        setInlineError("Vui lòng nhập ít nhất 1 dòng tự luận kèm đáp án.");
        return;
      }
      const finalSpec = mergeEssaySpecPreservingLayout(builtSpec, question.essaySpec);
      onUpdateQuestion({
        ...baseUpdated,
        essaySpec: finalSpec,
        options: [
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
        ],
      });
      onCloseInlineEdit?.();
      return;
    }

    if (question.questionType === "arrange" && question.targetWord) {
      const rawTarget = draftTargetWord.trim().replace(/\s+/g, " ");
      const isPhrase =
        rawTarget.includes(" ") ||
        (/[,;|/]/.test(draftScrambledText) &&
          draftScrambledText.split(/[,;|/]+/).some((t) => t.trim().length > 1));
      if (isPhrase) {
        const parsedTokens = draftScrambledText
          .split(/[,;|/]+/)
          .map((t) => t.trim())
          .filter(Boolean);
        const fallbackTokens = rawTarget.split(/\s+/).filter(Boolean);
        const baseTokens = parsedTokens.length >= 2 ? parsedTokens : fallbackTokens;
        if (!rawTarget || baseTokens.length < 2) {
          setInlineError("Vui lòng nhập câu cần sắp xếp (ít nhất 2 từ/cụm từ).");
          return;
        }
        onUpdateQuestion({
          ...baseUpdated,
          targetWord: rawTarget,
          scrambledLetters: parsedTokens.length >= 2 ? parsedTokens : shuffleArray(fallbackTokens),
          options: [rawTarget, rawTarget, rawTarget, rawTarget],
        });
      } else {
        const cleanTarget = draftTargetWord.replace(/\s+/g, "").toUpperCase();
        if (cleanTarget.length < 2) {
          setInlineError("Từ cần sắp xếp phải có ít nhất 2 chữ cái.");
          return;
        }
        const parsedLetters = draftScrambledText
          .split(/[\s,;]+/)
          .map((ch) => ch.trim().toUpperCase())
          .filter(Boolean);
        onUpdateQuestion({
          ...baseUpdated,
          targetWord: cleanTarget,
          scrambledLetters:
            parsedLetters.length >= cleanTarget.length
              ? parsedLetters
              : scrambleWordLetters(cleanTarget),
          options: [cleanTarget, cleanTarget, cleanTarget, cleanTarget],
        });
      }
      onCloseInlineEdit?.();
      return;
    }

    const cleanOpts = draftOptions.map((o) => o.trim()) as [string, string, string, string];
    if (cleanOpts.some((o) => !o)) {
      setInlineError("Vui lòng nhập đầy đủ cả 4 đáp án A, B, C, D.");
      return;
    }
    onUpdateQuestion({
      ...baseUpdated,
      options: cleanOpts,
      answer: draftAnswer,
    });
    onCloseInlineEdit?.();
  }

  function handleSetSlowMode(next: boolean) {
    if (controlledSlowMode === undefined) {
      setInternalSlowMode(next);
    }
    onSlowModeChange?.(next);
  }
  const isArrangeQuestion =
    question.questionType === "arrange" && Boolean(question.targetWord);
  const isEssayQuestion =
    question.questionType === "essay" && Boolean(question.essaySpec);

  const rawTargetWord = (question.targetWord ?? "").trim();
  const isPhraseArrange =
    isArrangeQuestion &&
    (rawTargetWord.includes(" ") ||
      (question.scrambledLetters?.some((token) => token.trim().length > 1) ?? false));
  const targetWord = isPhraseArrange
    ? rawTargetWord.replace(/\s+/g, " ")
    : rawTargetWord.toUpperCase();
  const scrambledLetters =
    question.scrambledLetters && question.scrambledLetters.length > 0
      ? question.scrambledLetters
      : isPhraseArrange
      ? targetWord.split(/\s+/)
      : targetWord.split("");
  const arrangeSlotCount = isPhraseArrange ? scrambledLetters.length : targetWord.length;
  const arrangeSeparator = isPhraseArrange ? " " : "";
  const placedWord = placedTileIndices
    .map((tileIdx) => scrambledLetters[tileIdx] ?? "")
    .join(arrangeSeparator);

  const essaySpec = question.essaySpec;
  const essayValues = essaySpec
    ? parseEssayAnswers(userAnswer, essaySpec.acceptedAnswers.length)
    : [];

  const hasCurrentAnswer = isArrangeQuestion
    ? isPhraseArrange
      ? placedTileIndices.length === arrangeSlotCount && arrangeSlotCount > 0
      : placedWord.length === targetWord.length && targetWord.length > 0
    : isEssayQuestion
    ? essayValues.length > 0 && essayValues.every((v) => v.length > 0)
    : userAnswer !== null && userAnswer !== "";

  function handleEssayBlankChange(blankIndex: number, rawValue: string) {
    if (!essaySpec) return;
    const next = [...essayValues];
    next[blankIndex] = rawValue;
    const hasAny = next.some((v) => v.trim().length > 0);
    onAnswerChange(hasAny ? JSON.stringify(next) : null, false);
  }

  function handleResetEssay() {
    onAnswerChange(null, false);
  }

  function updatePlacedIndices(nextIndices: number[]) {
    onPlacedTileIndicesChange(nextIndices);
    const nextWord = nextIndices
      .map((tileIdx) => scrambledLetters[tileIdx] ?? "")
      .join(arrangeSeparator);
    const isComplete = isPhraseArrange
      ? nextIndices.length === arrangeSlotCount && arrangeSlotCount > 0
      : nextWord.length === targetWord.length && targetWord.length > 0;
    onAnswerChange(nextWord.length > 0 ? nextWord : null, isComplete);
  }

  function handlePickTile(tileIdx: number) {
    if (placedTileIndices.includes(tileIdx)) return;
    if (placedTileIndices.length >= arrangeSlotCount) return;
    updatePlacedIndices([...placedTileIndices, tileIdx]);
  }

  function handleRemoveSlot(slotPosition: number) {
    if (slotPosition < 0 || slotPosition >= placedTileIndices.length) return;
    const next = placedTileIndices.filter((_, i) => i !== slotPosition);
    updatePlacedIndices(next);
  }

  function handleResetArrange() {
    if (placedTileIndices.length === 0) return;
    updatePlacedIndices([]);
  }

  const isCompactVisualEmoji =
    isArrangeQuestion && (question.visual?.trim().length ?? 0) <= 6;

  const wordAudio = getQuestionWordAudio(question, subject);
  const essayAudioWords = getEssayWordChoicesAudio(question, subject);
  const hasInlineDiagramEssay =
    !isEditingInline &&
    isEssayQuestion &&
    Boolean(essaySpec) &&
    ((question.diagramId === "olympic-arrow-9-4-1" &&
      (essaySpec?.acceptedAnswers.length ?? 0) >= 2) ||
      (question.diagramId === "olympic-arrow-plus2-8" &&
        (essaySpec?.acceptedAnswers.length ?? 0) >= 1));

  return (
    <section
      className={`rounded-2xl border bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8 ${
        isEditingInline ? "border-amber-400 ring-2 ring-amber-200/80" : "border-slate-200"
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-sky-700 sm:gap-2 sm:text-sm">
          <span>Câu hỏi số {questionNumber}</span>
          {isEditingInline ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700">Đang sửa trực tiếp từng dòng</span>
            </>
          ) : (
            hasCurrentAnswer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {isArrangeQuestion
                    ? isPhraseArrange
                      ? "Đã xếp xong câu"
                      : "Đã xếp xong từ"
                    : isEssayQuestion
                    ? "Đã điền đủ ô trống"
                    : "Đã chọn đáp án"}
                </span>
              </>
            )
          )}
        </div>

        {headerRightSlot}
      </div>

      {isEditingInline && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5">
          <p className="text-xs font-bold text-amber-950 sm:text-sm">
            Sửa trực tiếp trên từng dòng rồi bấm <strong>Lưu</strong> ngay ở dòng đó, hoặc lưu tất cả.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenFullEditor && (
              <button
                type="button"
                onClick={onOpenFullEditor}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Sửa nâng cao / Ảnh</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setInlineError("");
                onCloseInlineEdit?.();
              }}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              <span>Đóng</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAllAndDone}
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Lưu tất cả &amp; Xong</span>
            </button>
          </div>
        </div>
      )}

      {isEditingInline && inlineError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 sm:text-sm"
        >
          {inlineError}
        </div>
      )}

      {isEditingInline ? (
        <div className="mb-4 space-y-1.5 sm:mb-5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-extrabold text-slate-600">Dòng câu hỏi</label>
            {savedRowKey === "q" && (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                <Check className="h-3.5 w-3.5" /> Đã lưu dòng câu hỏi
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <textarea
              rows={2}
              value={draftQ}
              onChange={(e) => setDraftQ(e.target.value)}
              placeholder="Nhập nội dung câu hỏi..."
              className="flex-1 rounded-xl border-2 border-sky-200 bg-sky-50/30 p-3 text-base font-extrabold text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none sm:text-lg"
            />
            <button
              type="button"
              onClick={handleSaveQuestionLine}
              className="btn-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>Lưu</span>
            </button>
          </div>
        </div>
      ) : (
        <h2 className="mb-4 break-words text-lg font-extrabold leading-snug text-slate-900 sm:mb-5 sm:text-2xl">
          {question.q}
        </h2>
      )}

      {(question.audioText || question.audioUrl) ? (
        <div className="mb-5 sm:mb-6">
          <QuestionAudioPlayer
            audioText={question.audioText}
            audioLang={question.audioLang ?? (subject === "english" ? "en" : "vi")}
            audioUrl={question.audioUrl}
            showTranscript={false}
            slowMode={slowMode}
            onSlowModeChange={handleSetSlowMode}
          />
        </div>
      ) : wordAudio ? (
        <div className="mb-5 sm:mb-6">
          <QuestionAudioPlayer
            audioText={wordAudio.text}
            audioLang="en"
            labelText={wordAudio.badgeLabel}
            showTranscript={false}
            compact
            slowMode={slowMode}
            onSlowModeChange={handleSetSlowMode}
          />
        </div>
      ) : null}

      {essayAudioWords.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/60 p-3 sm:mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-sky-900 sm:text-sm">
              Nghe phát âm các từ:
            </span>
            {essayAudioWords.map((wordItem) => (
              <div
                key={wordItem}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white py-1 pr-1 pl-3 text-xs font-extrabold text-slate-900 sm:text-sm"
              >
                <span>{wordItem}</span>
                <SpeakIconButton
                  text={wordItem}
                  lang="en"
                  size="sm"
                  slow={slowMode}
                  label={`Nghe đọc ${wordItem}`}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSetSlowMode(!slowMode)}
            aria-pressed={slowMode}
            className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
              slowMode
                ? "border-amber-500 bg-amber-100 text-amber-950"
                : "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
            }`}
          >
            {slowMode ? (
              <Check className="h-3.5 w-3.5 text-amber-800" />
            ) : (
              <Gauge className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span>{slowMode ? "Đang bật: Nghe chậm" : "Nghe chậm"}</span>
          </button>
        </div>
      )}

      {(question.image || question.diagramId) && (
        <div className="mb-5 flex justify-center sm:mb-6">
          <QuestionIllustration
            image={question.image}
            imageCrop={question.imageCrop}
            diagramId={question.diagramId}
            alt={question.q}
            interactiveEssayValues={hasInlineDiagramEssay ? essayValues : undefined}
            onInteractiveEssayChange={hasInlineDiagramEssay ? handleEssayBlankChange : undefined}
          />
        </div>
      )}

      {isEditingInline ? (
        <div className="mb-5 space-y-1.5 sm:mb-6">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-extrabold text-slate-600">
              Dòng minh họa chữ / biểu tượng (để trống nếu không cần)
            </label>
            {savedRowKey === "visual" && (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                <Check className="h-3.5 w-3.5" /> Đã lưu dòng minh họa
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={draftVisual}
              onChange={(e) => setDraftVisual(e.target.value)}
              placeholder="Ví dụ: 🍎🍎🍎 ➕ 🍎🍎 = ❓"
              className="h-11 flex-1 rounded-xl border-2 border-amber-200 bg-amber-50/40 px-3 text-base font-bold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none sm:text-lg"
            />
            <button
              type="button"
              onClick={handleSaveVisualLine}
              className="btn-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>Lưu</span>
            </button>
          </div>
        </div>
      ) : (
        question.visual && (
          <div
            className={`mb-5 overflow-x-auto break-words rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-center leading-relaxed tracking-wide sm:mb-6 sm:p-5 ${
              isCompactVisualEmoji ? "text-4xl sm:text-6xl" : "text-xl sm:text-4xl"
            }`}
          >
            {question.visual}
          </div>
        )
      )}

      {question.questionType === "fill" && question.fillPattern && (
        <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:mb-6 sm:p-5">
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
            {question.fillPattern
              .trim()
              .split(/\s+/)
              .map((token, idx) => {
                const isBlank = token.includes("_");
                const selectedLetter =
                  typeof userAnswer === "number" ? question.options[userAnswer] : null;
                if (isBlank) {
                  return (
                    <div
                      key={`fill-${questionNumber}-${idx}`}
                      className={`flex h-11 min-w-9 items-center justify-center rounded-xl border-2 px-1.5 text-xl font-black transition-colors sm:h-14 sm:min-w-14 sm:px-2 sm:text-3xl ${
                        selectedLetter
                          ? "border-sky-600 bg-sky-50 text-sky-700 shadow-xs"
                          : "border-dashed border-sky-400 bg-white text-sky-500"
                      }`}
                    >
                      {selectedLetter || "?"}
                    </div>
                  );
                }
                return (
                  <div
                    key={`fill-${questionNumber}-${idx}`}
                    className="flex h-11 min-w-9 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 px-1.5 text-xl font-black text-amber-950 shadow-xs sm:h-14 sm:min-w-12 sm:px-2 sm:text-3xl"
                  >
                    {token}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Answer Area: Inline Edit OR Essay OR Letter/Phrase Arrangement OR Multiple Choice */}
      {isEditingInline ? (
        <div className="space-y-4">
          {isEssayQuestion ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-600">
                  Từng dòng bài tập tự luận (dùng [?] làm ô trống · nhiều đáp án đúng cách nhau dấu phẩy)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraftEssayRows((prev) => [...prev, { prompt: "", answersText: "" }])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm dòng</span>
                </button>
              </div>

              {draftEssayRows.map((row, rIdx) => (
                <div
                  key={`inline-essay-${questionNumber}-${rIdx}`}
                  className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={row.prompt}
                      onChange={(e) => {
                        const next = [...draftEssayRows];
                        next[rIdx] = { ...next[rIdx], prompt: e.target.value };
                        setDraftEssayRows(next);
                      }}
                      placeholder="Nội dung dòng, VD: 9 - 6 = [?]"
                      className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:border-sky-600 focus:outline-none sm:text-base"
                    />
                    <input
                      type="text"
                      value={row.answersText}
                      onChange={(e) => {
                        const next = [...draftEssayRows];
                        next[rIdx] = { ...next[rIdx], answersText: e.target.value };
                        setDraftEssayRows(next);
                      }}
                      placeholder="Đáp án đúng, VD: 3"
                      className="h-11 w-full rounded-xl border border-emerald-300 bg-emerald-50/50 px-3 text-sm font-extrabold text-emerald-900 focus:border-emerald-600 focus:bg-white focus:outline-none sm:w-44 sm:text-base"
                    />
                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      {draftEssayRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftEssayRows((prev) => prev.filter((_, i) => i !== rIdx))
                          }
                          aria-label={`Xóa dòng ${rIdx + 1}`}
                          className="flex h-11 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSaveEssayLine(rIdx)}
                        className="btn-tactile inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap sm:text-sm"
                      >
                        <Save className="h-4 w-4" />
                        <span>Lưu</span>
                      </button>
                    </div>
                  </div>
                  {savedRowKey === `essay-${rIdx}` && (
                    <p className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Đã lưu dòng {rIdx + 1}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : isArrangeQuestion ? (
            <div className="space-y-3">
              <div className="space-y-1.5 rounded-2xl border border-amber-200 bg-amber-50/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold text-amber-950">Dòng từ / câu đúng</label>
                  {savedRowKey === "arrange-target" && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Đã lưu
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={draftTargetWord}
                    onChange={(e) => setDraftTargetWord(e.target.value)}
                    className="h-11 flex-1 rounded-xl border border-amber-300 bg-white px-3 text-sm font-extrabold text-slate-900 focus:border-amber-500 focus:outline-none sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveArrangeRow("target")}
                    className="btn-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap sm:text-sm"
                  >
                    <Save className="h-4 w-4" />
                    <span>Lưu</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold text-slate-700">
                    Dòng thẻ chữ / cụm từ (cách nhau bằng dấu / hoặc ,)
                  </label>
                  {savedRowKey === "arrange-tiles" && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Đã lưu
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={draftScrambledText}
                    onChange={(e) => setDraftScrambledText(e.target.value)}
                    className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:border-sky-600 focus:outline-none sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveArrangeRow("tiles")}
                    className="btn-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap sm:text-sm"
                  >
                    <Save className="h-4 w-4" />
                    <span>Lưu</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-slate-600">
                Từng dòng đáp án (bấm vào chữ cái A/B/C/D để chọn đáp án đúng, sửa chữ rồi bấm Lưu ở dòng đó)
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {OPTION_LABELS.map((label, idx) => {
                  const isCorrectOpt = draftAnswer === idx;
                  return (
                    <div
                      key={`inline-opt-${questionNumber}-${idx}`}
                      className={`space-y-1.5 rounded-2xl border-2 p-2.5 transition-colors ${
                        isCorrectOpt
                          ? "border-emerald-400 bg-emerald-50/60"
                          : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDraftAnswer(idx);
                            handleSaveOptionLine(idx, idx);
                          }}
                          title={`Chọn ${label} làm đáp án đúng`}
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition-all ${
                            isCorrectOpt
                              ? "bg-emerald-600 text-white ring-2 ring-emerald-300"
                              : OPTION_BADGE_COLORS[idx]
                          }`}
                        >
                          {label}
                        </button>
                        <input
                          type="text"
                          value={draftOptions[idx]}
                          onChange={(e) => {
                            const next = [...draftOptions] as [string, string, string, string];
                            next[idx] = e.target.value;
                            setDraftOptions(next);
                          }}
                          placeholder={`Nhập đáp án ${label}`}
                          className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:border-sky-600 focus:outline-none sm:text-base"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveOptionLine(idx)}
                          className="btn-tactile inline-flex h-10 items-center gap-1 rounded-xl bg-sky-600 px-3 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Lưu</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between px-1 text-[11px] font-bold">
                        <span className={isCorrectOpt ? "text-emerald-700" : "text-slate-400"}>
                          {isCorrectOpt ? "✓ Đáp án đúng" : "Bấm chữ cái để đặt làm đáp án đúng"}
                        </span>
                        {savedRowKey === `opt-${idx}` && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-700">
                            <Check className="h-3 w-3" /> Đã lưu
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Inline Explanation Line */}
          <div className="space-y-1.5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-slate-600">Dòng giải thích</label>
              {savedRowKey === "explanation" && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                  <Check className="h-3.5 w-3.5" /> Đã lưu giải thích
                </span>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={draftExplanation}
                onChange={(e) => setDraftExplanation(e.target.value)}
                placeholder="Nhập lời giải thích cho bé..."
                className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveExplanationLine}
                className="btn-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
              >
                <Save className="h-4 w-4" />
                <span>Lưu</span>
              </button>
            </div>
          </div>
        </div>
      ) : isEssayQuestion && essaySpec ? (
        <div className="space-y-4">
          {!hasInlineDiagramEssay && (
            <div
              className={
                essaySpec.layout === "grid"
                  ? "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5"
                  : essaySpec.layout === "row"
                  ? "flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3.5 sm:gap-3 sm:p-5"
                  : "space-y-2.5 sm:space-y-3"
              }
            >
              {essaySpec.items.map((item, itemIdx) => {
              const isRowLayout = essaySpec.layout === "row";
              return (
                <div
                  key={`essay-item-${questionNumber}-${itemIdx}`}
                  className={
                    isRowLayout
                      ? "flex flex-wrap items-center justify-center gap-2 sm:gap-3"
                      : "flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-3 sm:gap-2.5 sm:px-4 sm:py-3.5"
                  }
                >
                  {item.label && (
                    <span className="text-sm font-black text-sky-700 sm:text-base">{item.label}</span>
                  )}
                  {item.parts.map((part, pIdx) => {
                    if (part.type === "text") {
                      return (
                        <span
                          key={`part-${itemIdx}-${pIdx}`}
                          className="text-base font-extrabold text-slate-900 tabular-nums sm:text-xl"
                        >
                          {part.text}
                        </span>
                      );
                    }

                    const bIdx = part.blankIndex ?? 0;
                    const val = essayValues[bIdx] ?? "";

                    if (part.choices && part.choices.length > 0) {
                      const hasLongChoices = part.choices.some((c) => c.length > 4);
                      return (
                        <div
                          key={`part-${itemIdx}-${pIdx}`}
                          className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-xl border border-rose-200 bg-white p-1.5 shadow-xs"
                        >
                          {part.choices.map((choice) => {
                            const isActive = val === choice;
                            return (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => handleEssayBlankChange(bIdx, choice)}
                                className={`btn-tactile flex items-center justify-center rounded-lg transition-colors ${
                                  hasLongChoices
                                    ? "min-h-10 px-3 py-1.5 text-left text-sm font-bold sm:text-base"
                                    : "min-h-10 min-w-10 px-2.5 text-base font-black"
                                } ${
                                  isActive
                                    ? "bg-sky-600 text-white shadow-xs"
                                    : "bg-slate-50 text-slate-700 hover:bg-sky-50 hover:text-sky-700"
                                }`}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>
                      );
                    }

                    return (
                      <input
                        key={`part-${itemIdx}-${pIdx}`}
                        type="text"
                        value={val}
                        onChange={(e) => handleEssayBlankChange(bIdx, e.target.value)}
                        placeholder={part.placeholder ?? "?"}
                        aria-label={`Ô điền đáp án ${bIdx + 1}`}
                        className={`h-11 rounded-xl border-2 bg-white px-2 text-center text-base font-black text-slate-900 tabular-nums transition-colors focus:border-sky-600 focus:outline-none sm:h-12 sm:text-lg ${
                          val.trim()
                            ? "border-sky-500 bg-sky-50/40"
                            : "border-sky-300"
                        } ${part.width === "md" ? "w-24 sm:w-28" : "w-14 sm:w-16"}`}
                      />
                    );
                  })}
                </div>
              );
            })}
            </div>
          )}

          {essayValues.some((v) => v.length > 0) && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleResetEssay}
                className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Xóa điền lại</span>
              </button>
            </div>
          )}
        </div>
      ) : isArrangeQuestion ? (
        <div className="space-y-5 sm:space-y-6">
          {/* Target Answer Slots */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-6">
            <p className="mb-3 text-center text-xs font-bold text-slate-500 sm:text-sm">
              {isPhraseArrange
                ? "Ô ghép câu của bé (chạm vào từ đã xếp để gỡ ra)"
                : "Ô ghép từ của bé (chạm vào chữ đã xếp để gỡ ra)"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {Array.from({ length: arrangeSlotCount }).map((_, slotIdx) => {
                const tileIdx = placedTileIndices[slotIdx];
                const letter = tileIdx !== undefined ? scrambledLetters[tileIdx] : "";
                const isNextSlot = slotIdx === placedTileIndices.length;

                if (letter) {
                  return (
                    <button
                      key={`slot-${questionNumber}-${slotIdx}`}
                      type="button"
                      onClick={() => handleRemoveSlot(slotIdx)}
                      aria-label={`Bỏ ${letter} ở vị trí ${slotIdx + 1}`}
                      className={`btn-tactile flex items-center justify-center rounded-xl border-2 border-amber-400 bg-amber-50 text-amber-950 shadow-sm transition-colors hover:border-rose-400 hover:bg-rose-50 hover:text-rose-800 sm:rounded-2xl ${
                        isPhraseArrange
                          ? "min-h-11 px-3 py-1.5 text-sm font-extrabold sm:min-h-13 sm:px-4 sm:py-2 sm:text-lg"
                          : "h-12 w-11 text-xl font-black sm:h-16 sm:w-16 sm:text-3xl"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                }

                return (
                  <div
                    key={`slot-${questionNumber}-${slotIdx}`}
                    aria-hidden="true"
                    className={`flex items-center justify-center rounded-xl border-2 border-dashed font-black sm:rounded-2xl ${
                      isPhraseArrange
                        ? "min-h-11 min-w-16 px-2.5 text-sm sm:min-h-13 sm:min-w-24 sm:px-3 sm:text-lg"
                        : "h-12 w-11 text-lg sm:h-16 sm:w-16 sm:text-2xl"
                    } ${
                      isNextSlot
                        ? "border-sky-400 bg-sky-50 text-sky-600"
                        : "border-slate-300 bg-white text-slate-300"
                    }`}
                  >
                    {isNextSlot ? "?" : ""}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scrambled Letter / Phrase Tiles */}
          <div className="space-y-3">
            <p className="text-center text-xs font-bold text-slate-600 sm:text-sm">
              {isPhraseArrange
                ? "Bấm vào các thẻ từ ngữ bên dưới theo đúng thứ tự:"
                : "Bấm vào các thẻ chữ cái bên dưới theo đúng thứ tự:"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5">
              {scrambledLetters.map((letter, tileIdx) => {
                const isUsed = placedTileIndices.includes(tileIdx);
                return (
                  <button
                    key={`tile-${questionNumber}-${tileIdx}`}
                    type="button"
                    disabled={isUsed}
                    onClick={() => handlePickTile(tileIdx)}
                    aria-label={`Chọn ${letter}`}
                    className={`btn-tactile flex items-center justify-center rounded-xl border-2 transition-all sm:rounded-2xl ${
                      isPhraseArrange
                        ? "min-h-11 px-3 py-1.5 text-sm font-extrabold sm:min-h-13 sm:px-5 sm:py-2 sm:text-lg"
                        : "h-12 w-11 text-xl font-black sm:h-16 sm:w-16 sm:text-3xl"
                    } ${
                      isUsed
                        ? "cursor-default border-slate-200 bg-slate-100 text-slate-300 opacity-40"
                        : "border-amber-300 bg-amber-100/90 text-amber-950 shadow-sm hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-sky-600"
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset Arrange Helper */}
          {placedTileIndices.length > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleResetArrange}
                className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Xếp lại từ đầu</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {subject === "english" &&
            question.questionType !== "fill" &&
            !question.audioText &&
            !question.audioUrl &&
            !wordAudio &&
            question.options.some((opt) => isEnglishSpeakableText(opt)) && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 sm:text-sm">
                <span>Bấm biểu tượng loa ở từng đáp án để nghe phát âm</span>
                <button
                  type="button"
                  onClick={() => handleSetSlowMode(!slowMode)}
                  aria-pressed={slowMode}
                  className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                    slowMode
                      ? "border-amber-500 bg-amber-100 text-amber-950"
                      : "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
                  }`}
                >
                  {slowMode ? (
                    <Check className="h-3.5 w-3.5 text-amber-800" />
                  ) : (
                    <Gauge className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  <span>{slowMode ? "Đang bật: Nghe chậm" : "Nghe chậm"}</span>
                </button>
              </div>
            )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            {question.options.map((optText, idx) => {
              const isSelected = userAnswer === idx;
              const canSpeakOption =
                subject === "english" &&
                question.questionType !== "fill" &&
                isEnglishSpeakableText(optText);

              if (canSpeakOption) {
                return (
                  <div
                    key={`${questionNumber}-${idx}`}
                    className={`flex min-h-14 w-full items-center gap-2 rounded-2xl border-2 p-1.5 transition-colors sm:min-h-16 sm:p-2 ${
                      isSelected
                        ? "border-sky-600 bg-sky-50 ring-2 ring-sky-200"
                        : "border-slate-200 bg-slate-50/60 hover:border-sky-300 hover:bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onAnswerChange(idx, true)}
                      className="btn-tactile flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 text-left focus-visible:outline-2 focus-visible:outline-sky-600 sm:gap-3.5 sm:p-2"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black sm:h-11 sm:w-11 sm:text-lg ${OPTION_BADGE_COLORS[idx]}`}
                      >
                        {OPTION_LABELS[idx]}
                      </span>
                      <span className="min-w-0 flex-1 break-words text-base font-bold leading-snug text-slate-900 sm:text-lg">
                        {optText}
                      </span>
                    </button>
                    <SpeakIconButton
                      text={optText}
                      lang="en"
                      slow={slowMode}
                      label={`Nghe đọc ${optText}`}
                    />
                  </div>
                );
              }

              return (
                <button
                  key={`${questionNumber}-${idx}`}
                  type="button"
                  onClick={() => onAnswerChange(idx, true)}
                  className={`btn-tactile flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 sm:min-h-16 sm:gap-3.5 sm:p-4 ${
                    isSelected
                      ? "border-sky-600 bg-sky-50 ring-2 ring-sky-200"
                      : "border-slate-200 bg-slate-50/60 hover:border-sky-300 hover:bg-white"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black sm:h-11 sm:w-11 sm:text-lg ${OPTION_BADGE_COLORS[idx]}`}
                  >
                    {OPTION_LABELS[idx]}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-base font-bold leading-snug text-slate-900 sm:text-lg">
                    {optText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
