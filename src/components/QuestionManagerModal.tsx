import { ChangeEvent, ClipboardEvent, DragEvent, useRef, useState } from "react";
import {
  Check,
  ClipboardPaste,
  Copy,
  Eye,
  FileUp,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  buildEssaySpecFromLines,
  CORE_SUBJECTS,
  scrambleWordLetters,
  shuffleArray,
  SUBJECT_META,
} from "../data/defaultQuestions";
import { CoreSubjectId, EssaySpec, Question, QuestionBank, QuestionType } from "../types/quiz";
import {
  formatQuestionAsJson,
  getSampleImportQuestionsText,
  parseImportedQuestions,
} from "../utils/importQuestions";
import { getAuthHeaders } from "../utils/authSession";
import { QuestionAudioPlayer } from "./QuestionAudioPlayer";
import { QuestionExamPreviewModal } from "./QuestionExamPreviewModal";
import { QuestionIllustration } from "./QuestionIllustration";

export interface DirectQuestionEditTarget {
  subject: CoreSubjectId;
  mode?: "edit" | "add";
  question: Question | null;
  bankIndex: number | null;
  requestId: number;
}

interface QuestionManagerModalProps {
  isOpen: boolean;
  initialSubject: CoreSubjectId;
  questionBank: QuestionBank;
  directEditTarget?: DirectQuestionEditTarget | null;
  onSaveDirectEdit?: (question: Question) => void;
  onClose: () => void;
  onSaveQuestion: (subject: CoreSubjectId, question: Question, editIndex: number | null) => void;
  onImportQuestions: (subject: CoreSubjectId, questions: Question[]) => void;
  onDeleteQuestion: (subject: CoreSubjectId, index: number) => void;
  onResetDefault: () => void;
  onNotifyMinimumError: () => void;
  onPlaySelectSound: () => void;
}

const OPTION_LABELS = ["A", "B", "C", "D"];

export function QuestionManagerModal({
  isOpen,
  initialSubject,
  questionBank,
  directEditTarget,
  onSaveDirectEdit,
  onClose,
  onSaveQuestion,
  onImportQuestions,
  onDeleteQuestion,
  onResetDefault,
  onNotifyMinimumError,
  onPlaySelectSound,
}: QuestionManagerModalProps) {
  const [activeSubject, setActiveSubject] = useState<CoreSubjectId>(initialSubject);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  // Bulk Import State
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");

  const [questionType, setQuestionType] = useState<QuestionType>("choice");
  const [targetWord, setTargetWord] = useState("");
  const [scrambledLettersText, setScrambledLettersText] = useState("");
  const [fillWord, setFillWord] = useState("");
  const [fillPattern, setFillPattern] = useState("");
  const [fillHint, setFillHint] = useState("");
  const [essayRows, setEssayRows] = useState<Array<{ prompt: string; answersText: string }>>([
    { prompt: "9 - 6 = [?]", answersText: "3" },
  ]);
  const [qText, setQText] = useState("");
  const [visualText, setVisualText] = useState("");
  const [questionImage, setQuestionImage] = useState("");
  const [imagePasteNote, setImagePasteNote] = useState("");
  const [audioText, setAudioText] = useState("");
  const [audioLang, setAudioLang] = useState<"vi" | "en">("vi");
  const [audioUrl, setAudioUrl] = useState("");
  const [options, setOptions] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [answerIdx, setAnswerIdx] = useState(0);
  const [explanationText, setExplanationText] = useState("");
  const [formError, setFormError] = useState("");
  const [previewTarget, setPreviewTarget] = useState<{
    question: Question;
    index: number | null;
    source: "list" | "form";
  } | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyResetTimerRef = useRef<number | null>(null);
  const questionImageInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Gemini Auto-Generate State
  const [showGeminiPanel, setShowGeminiPanel] = useState(false);
  const [geminiPrompt, setGeminiPrompt] = useState("");
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string | null>(null);
  const [uploadedImageMime, setUploadedImageMime] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState("");
  const [geminiError, setGeminiError] = useState("");

  function populateFormFromQuestion(item: Question | null, subjectForLang: CoreSubjectId) {
    setIsImportOpen(false);
    setImportSuccess("");
    setFormError("");
    setImagePasteNote("");
    setGeminiStatus("");
    setGeminiError("");

    if (item) {
      const itemType: QuestionType =
        item.questionType === "essay" && item.essaySpec
          ? "essay"
          : item.questionType === "arrange" && item.targetWord
          ? "arrange"
          : item.questionType === "fill" || Boolean(item.fillPattern)
          ? "fill"
          : "choice";
      setQuestionType(itemType);
      setTargetWord(item.targetWord || "");
      const isPhraseArrange =
        Boolean(item.targetWord?.includes(" ")) ||
        (item.scrambledLetters?.some((t) => t.trim().length > 1) ?? false);
      setScrambledLettersText(
        item.scrambledLetters && item.scrambledLetters.length > 0
          ? item.scrambledLetters.join(isPhraseArrange ? " / " : ", ")
          : ""
      );
      setFillWord(item.fillWord || "");
      setFillPattern(item.fillPattern || "");
      const hintMatch = item.q.match(/\(([^)]+)\)\s*$/);
      setFillHint(hintMatch ? hintMatch[1] : "");

      if (item.essaySpec) {
        const mappedRows = item.essaySpec.items.map((eItem) => {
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
        setEssayRows(mappedRows.length > 0 ? mappedRows : [{ prompt: "9 - 6 = [?]", answersText: "3" }]);
      } else {
        setEssayRows([{ prompt: "9 - 6 = [?]", answersText: "3" }]);
      }

      setQText(item.q);
      setVisualText(item.visual || "");
      setQuestionImage(item.image || "");
      setAudioText(item.audioText || "");
      setAudioLang(item.audioLang || (subjectForLang === "english" ? "en" : "vi"));
      setAudioUrl(item.audioUrl || "");
      setOptions([
        item.options[0] || "",
        item.options[1] || "",
        item.options[2] || "",
        item.options[3] || "",
      ]);
      setAnswerIdx(item.answer ?? 0);
      setExplanationText(item.explanation || "");
    } else {
      setQuestionType("choice");
      setTargetWord("");
      setScrambledLettersText("");
      setFillWord("");
      setFillPattern("");
      setFillHint("");
      setEssayRows([{ prompt: "9 - 6 = [?]", answersText: "3" }]);
      setQText("");
      setVisualText("");
      setQuestionImage("");
      setAudioText("");
      setAudioLang(subjectForLang === "english" ? "en" : "vi");
      setAudioUrl("");
      setOptions(["", "", "", ""]);
      setAnswerIdx(0);
      setExplanationText("");
    }
  }

  // Sync initialSubject or directEditTarget when modal opens
  const [prevOpen, setPrevOpen] = useState(false);
  const [prevDirectRequestId, setPrevDirectRequestId] = useState<number | null>(null);

  if (isOpen && directEditTarget && (!prevOpen || prevDirectRequestId !== directEditTarget.requestId)) {
    setPrevOpen(true);
    setPrevDirectRequestId(directEditTarget.requestId);
    setActiveSubject(directEditTarget.subject);
    setEditIndex(directEditTarget.bankIndex);
    populateFormFromQuestion(directEditTarget.question, directEditTarget.subject);
    setIsFormOpen(true);
    setPreviewTarget(null);
    setShowGeminiPanel(false);
  } else if (isOpen && !prevOpen) {
    setPrevOpen(true);
    setPrevDirectRequestId(null);
    setActiveSubject(initialSubject);
    setIsFormOpen(false);
    setIsImportOpen(false);
    setPreviewTarget(null);
    setImportError("");
    setImportSuccess("");
    setShowGeminiPanel(false);
  } else if (!isOpen && prevOpen) {
    setPrevOpen(false);
    setPrevDirectRequestId(null);
  }

  if (!isOpen) return null;

  const isDirectEditMode = Boolean(directEditTarget);
  const isDirectAddMode = Boolean(
    directEditTarget && (directEditTarget.mode === "add" || !directEditTarget.question)
  );
  const questions = questionBank[activeSubject] || [];

  function switchTab(subject: CoreSubjectId) {
    setActiveSubject(subject);
    setImportError("");
    setImportSuccess("");
    setCopiedIndex(null);
    closeForm();
  }

  async function handleCopyQuestion(question: Question, index: number) {
    const serialized = formatQuestionAsJson(question);
    let copied = false;

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(serialized);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = serialized;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      onPlaySelectSound();
      setCopiedIndex(index);
      if (copyResetTimerRef.current) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    }
  }

  function openImportPanel() {
    setIsFormOpen(false);
    setShowGeminiPanel(false);
    setImportError("");
    setImportSuccess("");
    setIsImportOpen((prev) => !prev);
  }

  function handleImportFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = typeof e.target?.result === "string" ? e.target.result : "";
      setImportText(content);
      setImportError("");
      setImportSuccess("");
    };
    reader.readAsText(file, "UTF-8");
    event.target.value = "";
  }

  function handleFillSampleImport() {
    setImportText(getSampleImportQuestionsText(activeSubject));
    setImportError("");
    setImportSuccess("");
  }

  function handleExecuteImport() {
    const { questions: parsedQuestions, error } = parseImportedQuestions(importText);
    if (error) {
      setImportError(error);
      setImportSuccess("");
      return;
    }

    onImportQuestions(activeSubject, parsedQuestions);
    onPlaySelectSound();
    setImportError("");
    setImportText("");
    setImportSuccess(
      `Đã thêm thành công ${parsedQuestions.length} câu hỏi vào môn ${SUBJECT_META[activeSubject].title}!`
    );
  }

  function openForm(index: number | null) {
    setEditIndex(index);
    const targetItem = index !== null && questions[index] ? questions[index] : null;
    populateFormFromQuestion(targetItem, activeSubject);
    setIsFormOpen(true);
    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function handleQuestionAudioUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = typeof e.target?.result === "string" ? e.target.result : "";
      if (dataUrl) {
        setAudioUrl(dataUrl);
        onPlaySelectSound();
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function processQuestionImageBlob(blob: Blob, noteText: string) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawDataUrl = typeof e.target?.result === "string" ? e.target.result : "";
      if (!rawDataUrl) return;

      const img = new Image();
      img.onload = () => {
        const maxWidth = 900;
        const maxHeight = 700;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const mime = blob.type === "image/png" ? "image/png" : "image/jpeg";
          const compressed = canvas.toDataURL(mime, 0.85);
          setQuestionImage(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        } else {
          setQuestionImage(rawDataUrl);
        }
        setImagePasteNote(noteText);
        onPlaySelectSound();
      };
      img.onerror = () => {
        setQuestionImage(rawDataUrl);
        setImagePasteNote(noteText);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(blob);
  }

  function handleQuestionImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    processQuestionImageBlob(file, "Đã tải ảnh lên thành công.");
    event.target.value = "";
  }

  function handleQuestionImagePaste(event: ClipboardEvent<HTMLElement>) {
    const items = event.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            event.preventDefault();
            processQuestionImageBlob(blob, "Đã dán hình ảnh từ bộ nhớ tạm.");
            return;
          }
        }
      }
    }

    const files = event.clipboardData?.files;
    if (files && files.length > 0 && files[0].type.startsWith("image/")) {
      event.preventDefault();
      processQuestionImageBlob(files[0], "Đã dán hình ảnh từ bộ nhớ tạm.");
    }
  }

  function handleQuestionImageDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      processQuestionImageBlob(file, "Đã thêm hình ảnh bằng kéo thả.");
    }
  }

  async function handleReadClipboardButton() {
    setImagePasteNote("");
    try {
      if (navigator.clipboard && typeof navigator.clipboard.read === "function") {
        const clipboardItems = await navigator.clipboard.read();
        for (const item of clipboardItems) {
          const imageType = item.types.find((t) => t.startsWith("image/"));
          if (imageType) {
            const blob = await item.getType(imageType);
            processQuestionImageBlob(blob, "Đã dán hình ảnh từ bộ nhớ tạm.");
            return;
          }
        }
        setImagePasteNote("Không tìm thấy hình ảnh trong bộ nhớ tạm. Hãy copy ảnh trước rồi thử lại.");
        return;
      }
    } catch {
      // Clipboard API may require focus + Ctrl+V inside embedded frames
    }
    questionImageInputRef.current?.focus();
    setImagePasteNote("Hãy nhấn Ctrl+V (hoặc Cmd+V) vào ô nhập đường dẫn để dán ảnh đang copy.");
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditIndex(null);
    setShowGeminiPanel(false);
    clearUploadedImage();
    if (isDirectEditMode) {
      onClose();
    }
  }

  function buildDistractorLetters(correctLetter: string): [string, string, string] {
    const clean = correctLetter.trim().toUpperCase();
    const vowels = ["A", "E", "I", "O", "U"];
    const pool = vowels.includes(clean)
      ? ["A", "E", "I", "O", "U", "Y"]
      : ["B", "C", "D", "G", "H", "K", "L", "M", "N", "P", "R", "S", "T"];
    const candidates = pool.filter((ch) => ch !== clean);
    // Shuffle deterministically-enough with Math.random for variety
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    return [shuffled[0] || "A", shuffled[1] || "E", shuffled[2] || "O"];
  }

  function applyFillBlankAt(wordInput: string, blankIdx: number, hintInput: string) {
    const letters = wordInput.replace(/\s+/g, "").toUpperCase().split("");
    if (letters.length === 0 || blankIdx < 0 || blankIdx >= letters.length) return;

    const missingLetter = letters[blankIdx];
    const pattern = letters.map((ch, idx) => (idx === blankIdx ? "_" : ch)).join(" ");
    const cleanHint = hintInput.trim();
    const hintSuffix = cleanHint ? ` (${cleanHint})` : "";

    setFillPattern(pattern);
    setQText(`Điền chữ cái còn thiếu: ${pattern}${hintSuffix}`);
    setVisualText((prev) => {
      const firstToken = prev.trim().split(/\s+/)[0] ?? "";
      const hasLeadingEmoji = Boolean(firstToken && !/^[A-Za-z0-9_]+$/.test(firstToken));
      return hasLeadingEmoji ? `${firstToken} ${pattern}` : pattern;
    });

    const distractors = buildDistractorLetters(missingLetter);
    const nextOptions: [string, string, string, string] = ["", "", "", ""];
    let dIdx = 0;
    for (let i = 0; i < 4; i++) {
      if (i === answerIdx) {
        nextOptions[i] = missingLetter;
      } else {
        nextOptions[i] = distractors[dIdx++] ?? "X";
      }
    }
    setOptions(nextOptions);
    setExplanationText(
      activeSubject === "english"
        ? `Từ tiếng Anh${cleanHint ? ` của ${cleanHint.toLowerCase()}` : ""} là '${letters.join("")}'. Chữ cái còn thiếu là chữ ${missingLetter}.`
        : `Từ đầy đủ là '${letters.join("")}'. Chữ cái còn thiếu là chữ ${missingLetter}.`
    );
  }

  function clearUploadedImage() {
    setUploadedImagePreview(null);
    setUploadedImageBase64(null);
    setUploadedImageMime(null);
    setUploadedImageName("");
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = typeof e.target?.result === "string" ? e.target.result : "";
      const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
      if (matches) {
        setUploadedImageMime(matches[1]);
        setUploadedImageBase64(matches[2]);
        setUploadedImagePreview(dataUrl);
        setUploadedImageName(file.name);
        setGeminiError("");
        setGeminiStatus("");
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleGenerateWithGemini() {
    setIsGenerating(true);
    setGeminiError("");
    setFormError("");
    setGeminiStatus(
      uploadedImageBase64
        ? "Đang đọc hình ảnh và trích xuất câu hỏi..."
        : "Đang sáng tạo câu hỏi Violympic lớp 1..."
    );

    try {
      const response = await fetch("/api/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          subject: activeSubject,
          promptTopic: geminiPrompt.trim(),
          imageBase64: uploadedImageBase64,
          imageMimeType: uploadedImageMime,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Lỗi kết nối (${response.status})`);
      }

      setQuestionType("choice");
      setTargetWord("");
      setScrambledLettersText("");
      setFillWord("");
      setFillPattern("");
      setFillHint("");
      setEssayRows([{ prompt: "9 - 6 = [?]", answersText: "3" }]);
      setQText(data.q || "");
      setVisualText(data.visual || "");
      setAudioText(data.audioText || "");
      if (data.audioLang === "en" || data.audioLang === "vi") {
        setAudioLang(data.audioLang);
      }
      if (Array.isArray(data.options) && data.options.length === 4) {
        setOptions([data.options[0], data.options[1], data.options[2], data.options[3]]);
      }
      setAnswerIdx(
        typeof data.answer === "number" && data.answer >= 0 && data.answer <= 3 ? data.answer : 0
      );
      setExplanationText(data.explanation || "");
      onPlaySelectSound();
      setGeminiStatus("Đã điền xong. Ba mẹ kiểm tra lại rồi bấm Lưu câu hỏi nhé.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Không thể tạo tự động lúc này. Vui lòng thử lại hoặc nhập thủ công.";
      setGeminiStatus("");
      setGeminiError(message);
    } finally {
      setIsGenerating(false);
    }
  }

  function commitSavedQuestion(savedQuestion: Question) {
    if (directEditTarget && onSaveDirectEdit) {
      onSaveDirectEdit(savedQuestion);
    } else {
      onSaveQuestion(activeSubject, savedQuestion, editIndex);
    }
    onPlaySelectSound();
    closeForm();
  }

  function handleSave() {
    const cleanQ = qText.trim();
    const existingItem =
      directEditTarget?.question ?? (editIndex !== null ? questions[editIndex] : undefined);
    const cleanImage = questionImage.trim();
    const keepCrop =
      cleanImage && existingItem?.image === cleanImage ? existingItem.imageCrop : undefined;
    const cleanAudioText = audioText.trim();
    const cleanAudioUrl = audioUrl.trim();

    if (questionType === "arrange") {
      const rawTarget = targetWord.trim().replace(/\s+/g, " ");
      const isPhraseArrange =
        rawTarget.includes(" ") ||
        (/[,;|/]/.test(scrambledLettersText) &&
          scrambledLettersText.split(/[,;|/]+/).some((t) => t.trim().length > 1));

      if (isPhraseArrange) {
        const parsedTokens = scrambledLettersText
          .split(/[,;|/]+/)
          .map((t) => t.trim())
          .filter(Boolean);
        const fallbackTokens = rawTarget.split(/\s+/).filter(Boolean);
        const baseTokens = parsedTokens.length >= 2 ? parsedTokens : fallbackTokens;

        if (!cleanQ || !rawTarget || baseTokens.length < 2) {
          setFormError("Vui lòng nhập nội dung câu hỏi và câu cần sắp xếp (ít nhất 2 từ/cụm từ).");
          return;
        }

        const finalScrambled =
          parsedTokens.length >= 2 ? parsedTokens : shuffleArray(fallbackTokens);

        commitSavedQuestion({
          q: cleanQ,
          questionType: "arrange",
          targetWord: rawTarget,
          scrambledLetters: finalScrambled,
          visual: visualText.trim() || undefined,
          image: cleanImage || undefined,
          imageCrop: keepCrop,
          audioText: cleanAudioText || undefined,
          audioLang: cleanAudioText ? audioLang : undefined,
          audioUrl: cleanAudioUrl || undefined,
          options: [rawTarget, rawTarget, rawTarget, rawTarget],
          answer: 0,
          explanation: explanationText.trim() || `Câu sắp xếp đúng là: ${rawTarget}`,
        });
        return;
      }

      const cleanTarget = targetWord.replace(/\s+/g, "").toUpperCase();
      if (!cleanQ || cleanTarget.length < 2) {
        setFormError("Vui lòng nhập nội dung câu hỏi và từ cần sắp xếp (ít nhất 2 chữ cái).");
        return;
      }

      const parsedLetters = scrambledLettersText
        .split(/[\s,;]+/)
        .map((ch) => ch.trim().toUpperCase())
        .filter(Boolean);
      const finalScrambled =
        parsedLetters.length >= cleanTarget.length
          ? parsedLetters
          : scrambleWordLetters(cleanTarget);

      commitSavedQuestion({
        q: cleanQ,
        questionType: "arrange",
        targetWord: cleanTarget,
        scrambledLetters: finalScrambled,
        visual: visualText.trim() || undefined,
        image: cleanImage || undefined,
        imageCrop: keepCrop,
        audioText: cleanAudioText || undefined,
        audioLang: cleanAudioText ? audioLang : undefined,
        audioUrl: cleanAudioUrl || undefined,
        options: [cleanTarget, cleanTarget, cleanTarget, cleanTarget],
        answer: 0,
        explanation:
          explanationText.trim() ||
          `Từ đúng là ${cleanTarget}.`,
      });
      return;
    }

    if (questionType === "essay") {
      const builtSpec = buildEssaySpecFromLines(essayRows);
      if (!cleanQ || !builtSpec) {
        setFormError("Vui lòng nhập nội dung câu hỏi và ít nhất 1 dòng tự luận kèm đáp án.");
        return;
      }

      let finalSpec: EssaySpec = builtSpec;
      const prevSpec = existingItem?.essaySpec;
      if (
        prevSpec &&
        prevSpec.items.length === builtSpec.items.length &&
        prevSpec.acceptedAnswers.length === builtSpec.acceptedAnswers.length
      ) {
        finalSpec = {
          layout: prevSpec.layout,
          items: builtSpec.items.map((bItem, iIdx) => ({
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

      commitSavedQuestion({
        q: cleanQ,
        questionType: "essay",
        essaySpec: finalSpec,
        diagramId: existingItem?.diagramId,
        visual: visualText.trim() || undefined,
        image: cleanImage || undefined,
        imageCrop: keepCrop,
        audioText: cleanAudioText || undefined,
        audioLang: cleanAudioText ? audioLang : undefined,
        audioUrl: cleanAudioUrl || undefined,
        options: [
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
        ],
        answer: 0,
        explanation:
          explanationText.trim() || `Đáp án đúng là: ${finalSpec.displayAnswer}.`,
      });
      return;
    }

    const cleanOpts = options.map((opt) => opt.trim()) as [string, string, string, string];
    if (!cleanQ || cleanOpts.some((opt) => !opt)) {
      setFormError("Vui lòng nhập đầy đủ nội dung câu hỏi và cả 4 đáp án A, B, C, D.");
      return;
    }

    commitSavedQuestion({
      q: cleanQ,
      questionType: questionType === "fill" ? "fill" : "choice",
      fillWord:
        questionType === "fill" && fillWord.trim()
          ? fillWord.replace(/\s+/g, "").toUpperCase()
          : undefined,
      fillPattern:
        questionType === "fill" && fillPattern.trim() ? fillPattern.trim() : undefined,
      diagramId: existingItem?.diagramId,
      visual: visualText.trim() || undefined,
      image: cleanImage || undefined,
      imageCrop: keepCrop,
      audioText: cleanAudioText || undefined,
      audioLang: cleanAudioText ? audioLang : undefined,
      audioUrl: cleanAudioUrl || undefined,
      options: cleanOpts,
      answer: answerIdx,
      explanation:
        explanationText.trim() || "Hãy tính toán và quan sát thật kỹ nhé bé!",
    });
  }

  function handleDelete(idx: number) {
    if (questions.length <= 10) {
      onNotifyMinimumError();
      return;
    }
    onDeleteQuestion(activeSubject, idx);
  }

  function buildDraftQuestionForPreview(): Question {
    const existingItem =
      directEditTarget?.question ?? (editIndex !== null ? questions[editIndex] : undefined);
    const cleanQ = qText.trim() || "(Chưa nhập nội dung câu hỏi)";
    const cleanImage = questionImage.trim();
    const keepCrop =
      cleanImage && existingItem?.image === cleanImage ? existingItem.imageCrop : undefined;
    const cleanAudioText = audioText.trim();
    const cleanAudioUrl = audioUrl.trim();

    if (questionType === "arrange") {
      const rawTarget = targetWord.trim().replace(/\s+/g, " ") || "CAKE";
      const isPhraseArrange =
        rawTarget.includes(" ") ||
        (/[,;|/]/.test(scrambledLettersText) &&
          scrambledLettersText.split(/[,;|/]+/).some((t) => t.trim().length > 1));

      if (isPhraseArrange) {
        const parsedTokens = scrambledLettersText
          .split(/[,;|/]+/)
          .map((t) => t.trim())
          .filter(Boolean);
        const tokens = parsedTokens.length >= 2 ? parsedTokens : shuffleArray(rawTarget.split(/\s+/));
        return {
          q: cleanQ,
          questionType: "arrange",
          targetWord: rawTarget,
          scrambledLetters: tokens,
          visual: visualText.trim() || undefined,
          image: cleanImage || undefined,
          imageCrop: keepCrop,
          audioText: cleanAudioText || undefined,
          audioLang: cleanAudioText ? audioLang : undefined,
          audioUrl: cleanAudioUrl || undefined,
          options: [rawTarget, rawTarget, rawTarget, rawTarget],
          answer: 0,
          explanation: explanationText.trim() || `Câu sắp xếp đúng là: ${rawTarget}`,
        };
      }

      const cleanTarget = rawTarget.replace(/\s+/g, "").toUpperCase();
      const parsedLetters = scrambledLettersText
        .split(/[\s,;]+/)
        .map((ch) => ch.trim().toUpperCase())
        .filter(Boolean);
      const finalScrambled =
        parsedLetters.length >= cleanTarget.length
          ? parsedLetters
          : scrambleWordLetters(cleanTarget);

      return {
        q: cleanQ,
        questionType: "arrange",
        targetWord: cleanTarget,
        scrambledLetters: finalScrambled,
        visual: visualText.trim() || undefined,
        image: cleanImage || undefined,
        imageCrop: keepCrop,
        audioText: cleanAudioText || undefined,
        audioLang: cleanAudioText ? audioLang : undefined,
        audioUrl: cleanAudioUrl || undefined,
        options: [cleanTarget, cleanTarget, cleanTarget, cleanTarget],
        answer: 0,
        explanation: explanationText.trim() || `Từ đúng là ${cleanTarget}.`,
      };
    }

    if (questionType === "essay") {
      const builtSpec = buildEssaySpecFromLines(essayRows) ?? {
        layout: "list",
        items: [{ parts: [{ type: "text", text: "Chưa có dòng tự luận" }] }],
        acceptedAnswers: [],
        displayAnswer: "",
      };
      const prevSpec = existingItem?.essaySpec;
      const finalSpec: EssaySpec =
        prevSpec &&
        prevSpec.items.length === builtSpec.items.length &&
        prevSpec.acceptedAnswers.length === builtSpec.acceptedAnswers.length
          ? {
              layout: prevSpec.layout,
              items: builtSpec.items.map((bItem, iIdx) => ({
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
            }
          : builtSpec;

      return {
        q: cleanQ,
        questionType: "essay",
        essaySpec: finalSpec,
        diagramId: existingItem?.diagramId,
        visual: visualText.trim() || undefined,
        image: cleanImage || undefined,
        imageCrop: keepCrop,
        audioText: cleanAudioText || undefined,
        audioLang: cleanAudioText ? audioLang : undefined,
        audioUrl: cleanAudioUrl || undefined,
        options: [
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
          finalSpec.displayAnswer,
        ],
        answer: 0,
        explanation:
          explanationText.trim() || `Đáp án đúng là: ${finalSpec.displayAnswer}.`,
      };
    }

    const previewOpts = options.map((opt, idx) => opt.trim() || `Đáp án ${OPTION_LABELS[idx]}`) as [
      string,
      string,
      string,
      string,
    ];
    return {
      q: cleanQ,
      questionType: questionType === "fill" ? "fill" : "choice",
      fillWord:
        questionType === "fill" && fillWord.trim()
          ? fillWord.replace(/\s+/g, "").toUpperCase()
          : undefined,
      fillPattern:
        questionType === "fill" && fillPattern.trim() ? fillPattern.trim() : undefined,
      diagramId: existingItem?.diagramId,
      visual: visualText.trim() || undefined,
      image: cleanImage || undefined,
      imageCrop: keepCrop,
      audioText: cleanAudioText || undefined,
      audioLang: cleanAudioText ? audioLang : undefined,
      audioUrl: cleanAudioUrl || undefined,
      options: previewOpts,
      answer: answerIdx,
      explanation: explanationText.trim() || "Hãy tính toán và quan sát thật kỹ nhé bé!",
    };
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-modal-title"
    >
      <div className="flex h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h3 id="manager-modal-title" className="text-base font-extrabold text-slate-900 sm:text-xl">
              {isDirectAddMode
                ? "Thêm câu hỏi vào bài thi"
                : isDirectEditMode
                ? "Chỉnh sửa câu hỏi đang thi"
                : "Soạn và chỉnh sửa kho câu hỏi"}
            </h3>
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              {isDirectAddMode
                ? "Soạn câu hỏi mới để chèn ngay vào bài thi hiện tại và lưu vào kho câu hỏi."
                : isDirectEditMode
                ? "Cập nhật nội dung, hình ảnh hoặc đáp án và lưu lại ngay vào bài thi."
                : "Thêm câu hỏi mới bằng tay, tạo tự động hoặc quét từ ảnh đề bài."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng quản lý câu hỏi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Subject Tabs & Actions */}
        {!isDirectEditMode && (
          <div className="flex flex-col gap-2.5 border-b border-slate-200 bg-white px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3.5">
            <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto">
              {CORE_SUBJECTS.map((subId) => {
                const meta = SUBJECT_META[subId];
                const isActive = subId === activeSubject;
                return (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => switchTab(subId)}
                    className={`rounded-lg px-2 py-2 text-center text-xs font-bold transition-colors whitespace-nowrap shrink-0 sm:px-3 sm:py-1.5 sm:text-sm ${
                      isActive
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {meta.icon} {meta.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onResetDefault}
                className="btn-tactile inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Khôi phục đề gốc</span>
              </button>
              <button
                type="button"
                onClick={openImportPanel}
                className={`btn-tactile inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm ${
                  isImportOpen
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100"
                }`}
              >
                <Upload className="h-4 w-4" />
                <span>Import câu hỏi</span>
              </button>
              <button
                type="button"
                onClick={() => openForm(null)}
                className="btn-tactile col-span-2 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 sm:col-span-1 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm câu hỏi</span>
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          className="flex-1 space-y-3.5 overflow-y-auto bg-slate-50/60 p-3.5 sm:space-y-4 sm:p-6"
        >
          {importSuccess && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
              <span>{importSuccess}</span>
              <button
                type="button"
                onClick={() => setImportSuccess("")}
                className="text-xs font-extrabold text-emerald-700 hover:underline whitespace-nowrap"
              >
                Đóng
              </button>
            </div>
          )}

          {isImportOpen && (
            <div className="space-y-3.5 rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:space-y-4 sm:p-5">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h4 className="text-base font-extrabold text-slate-900 sm:text-lg">
                    Import nhiều câu hỏi vào môn {SUBJECT_META[activeSubject].title}
                  </h4>
                  <p className="text-xs font-medium text-slate-600 sm:text-sm">
                    Dán danh sách câu hỏi dạng JSON hoặc JS object (hỗ trợ trắc nghiệm, hình ảnh, bài nghe, điền chữ, sắp xếp chữ/câu và tự luận <code className="font-mono text-sky-700">essaySpec</code>) rồi bấm Import.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFillSampleImport}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    Điền dữ liệu mẫu ({SUBJECT_META[activeSubject].shortTitle})
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 whitespace-nowrap">
                    <FileUp className="h-3.5 w-3.5" />
                    <span>Chọn file .json / .txt</span>
                    <input
                      type="file"
                      accept=".json,.txt,application/json,text/plain"
                      onChange={handleImportFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <textarea
                rows={10}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportError("");
                }}
                placeholder={`{\n  q: "Bé hãy đếm xem có tất cả bao nhiêu quả táo ở dưới đây?",\n  visual: "🍎 🍎 🍎 🍎 🍎   🍎 🍎 🍎",\n  options: ["7 quả táo", "8 quả táo", "9 quả táo", "6 quả táo"],\n  answer: 1,\n  explanation: "Bên trái có 5 quả táo, bên phải có 3 quả táo. Ta lấy 5 + 3 = 8 quả táo."\n},`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none sm:text-sm"
              />

              {importError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 sm:text-sm">
                  {importError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsImportOpen(false);
                    setImportError("");
                  }}
                  className="btn-tactile min-h-10 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 sm:w-auto"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={handleExecuteImport}
                  className="btn-tactile inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap sm:w-auto"
                >
                  <Upload className="h-4 w-4" />
                  <span>Import vào kho câu hỏi</span>
                </button>
              </div>
            </div>
          )}

          {isFormOpen && (
            <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-extrabold text-slate-900 sm:text-lg">
                  {isDirectAddMode
                    ? "Thêm câu hỏi mới vào bài thi"
                    : isDirectEditMode
                    ? "Chỉnh sửa nhanh câu hỏi"
                    : editIndex !== null
                    ? `Chỉnh sửa câu hỏi số ${editIndex + 1}`
                    : "Thêm câu hỏi mới"}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setShowGeminiPanel((prev) => !prev);
                    setGeminiError("");
                    setGeminiStatus("");
                  }}
                  className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Tự động tạo từ Gemini</span>
                </button>
              </div>

              {/* Gemini Assistant Panel */}
              {showGeminiPanel && (
                <div className="mb-5 space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-indigo-900 sm:text-sm">
                      Trợ lý tạo đề: Nhập chủ đề hoặc gửi ảnh đề bài
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGeminiPanel(false)}
                      className="text-xs font-bold text-slate-600 hover:text-slate-900"
                    >
                      Đóng
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-indigo-900">
                        Chủ đề hoặc yêu cầu (không bắt buộc nếu có ảnh)
                      </label>
                      <input
                        type="text"
                        value={geminiPrompt}
                        onChange={(e) => setGeminiPrompt(e.target.value)}
                        placeholder="Ví dụ: Cộng trừ phạm vi 20, đếm hình tam giác..."
                        className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-indigo-900">
                        Tải ảnh đề bài để trích xuất tự động
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-white px-3 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50">
                        <ImagePlus className="h-4 w-4" />
                        <span>Chọn ảnh đề bài</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {uploadedImagePreview && (
                    <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-white p-2.5">
                      <img
                        src={uploadedImagePreview}
                        alt="Ảnh đề bài đã tải lên"
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-800">
                          {uploadedImageName}
                        </p>
                        <p className="text-xs font-semibold text-emerald-700">
                          Ảnh đã sẵn sàng để phân tích
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearUploadedImage}
                        className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="text-xs font-bold">
                      {geminiStatus && <span className="text-indigo-800">{geminiStatus}</span>}
                      {geminiError && <span className="text-rose-700">{geminiError}</span>}
                    </div>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={handleGenerateWithGemini}
                      className="btn-tactile ml-auto inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0 sm:text-sm"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Đang tạo...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>Tạo và điền vào biểu mẫu</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Question Form Fields */}
              <div className="space-y-3.5">
                <div>
                  <span className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm">
                    Dạng câu hỏi
                  </span>
                  <div className="grid w-full grid-cols-1 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionType("choice");
                        setFormError("");
                      }}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-center sm:text-sm ${
                        questionType === "choice"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Trắc nghiệm (A, B, C, D)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionType("fill");
                        setFormError("");
                        if (!qText.trim()) {
                          setQText("Điền chữ cái còn thiếu: ");
                        }
                      }}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-center sm:text-sm ${
                        questionType === "fill"
                          ? "bg-white text-sky-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Điền chữ vào chỗ trống
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionType("arrange");
                        setFormError("");
                        if (!qText.trim()) {
                          setQText("Sắp xếp các chữ cái sau thành từ tiếng Anh đúng:");
                        }
                      }}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-center sm:text-sm ${
                        questionType === "arrange"
                          ? "bg-white text-amber-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Sắp xếp chữ / câu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionType("essay");
                        setFormError("");
                        if (!qText.trim()) {
                          setQText("Tự luận. Điền số hoặc dấu thích hợp vào ô trống:");
                        }
                      }}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-center sm:text-sm ${
                        questionType === "essay"
                          ? "bg-white text-emerald-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Tự luận (Điền đáp án)
                    </button>
                  </div>
                </div>

                {questionType === "fill" && (
                  <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-sky-950 sm:text-sm">
                          Từ đầy đủ (bấm chữ cái bên dưới để tạo chỗ trống _)
                        </label>
                        <input
                          type="text"
                          value={fillWord}
                          onChange={(e) => setFillWord(e.target.value.toUpperCase())}
                          placeholder="Ví dụ: BANANA"
                          className="w-full rounded-xl border border-sky-200 bg-white p-2.5 text-sm font-black tracking-widest text-slate-900 uppercase focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-sky-950 sm:text-sm">
                          Nghĩa tiếng Việt / gợi ý (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={fillHint}
                          onChange={(e) => setFillHint(e.target.value)}
                          placeholder="Ví dụ: Quả chuối"
                          className="w-full rounded-xl border border-sky-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {fillWord.replace(/\s+/g, "").length >= 2 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-sky-900">
                          Chạm vào 1 chữ cái để ẩn thành dấu _ :
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {fillWord
                            .replace(/\s+/g, "")
                            .toUpperCase()
                            .split("")
                            .map((ch, idx) => {
                              const patternTokens = fillPattern.trim().split(/\s+/);
                              const isBlank = patternTokens[idx] === "_";
                              return (
                                <button
                                  key={`pick-blank-${idx}`}
                                  type="button"
                                  onClick={() => applyFillBlankAt(fillWord, idx, fillHint)}
                                  className={`btn-tactile flex h-10 min-w-10 items-center justify-center rounded-xl border-2 px-2.5 text-sm font-black transition-colors ${
                                    isBlank
                                      ? "border-sky-600 bg-sky-600 text-white"
                                      : "border-sky-200 bg-white text-slate-900 hover:border-sky-400"
                                  }`}
                                >
                                  {isBlank ? "_" : ch}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-sky-950 sm:text-sm">
                          Mẫu từ có chỗ trống (hiển thị ô chữ)
                        </label>
                        <input
                          type="text"
                          value={fillPattern}
                          onChange={(e) => setFillPattern(e.target.value.toUpperCase())}
                          placeholder="Ví dụ: B _ N A N A"
                          className="w-full rounded-xl border border-sky-200 bg-white p-2.5 text-sm font-black tracking-widest text-slate-900 focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => {
                            const currentCorrect =
                              options[answerIdx]?.trim() ||
                              fillWord.replace(/\s+/g, "").slice(0, 1) ||
                              "A";
                            const distractors = buildDistractorLetters(currentCorrect);
                            const nextOpts: [string, string, string, string] = ["", "", "", ""];
                            let dIdx = 0;
                            for (let i = 0; i < 4; i++) {
                              nextOpts[i] =
                                i === answerIdx
                                  ? currentCorrect.toUpperCase()
                                  : distractors[dIdx++];
                            }
                            setOptions(nextOpts);
                          }}
                          className="btn-tactile min-h-10 w-full rounded-xl border border-sky-300 bg-white px-4 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100 sm:text-sm"
                        >
                          Tạo 3 đáp án nhiễu tự động
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                    Nội dung câu hỏi *
                  </label>
                  <textarea
                    rows={2}
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder={
                      questionType === "arrange"
                        ? "Ví dụ: Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Cái bánh kem):"
                        : questionType === "fill"
                        ? "Ví dụ: Điền chữ cái còn thiếu: B _ N A N A (Quả chuối)"
                        : "Ví dụ: Kết quả của phép tính 5 + 4 là bao nhiêu?"
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                    Hình minh họa hoặc biểu tượng gợi ý (không bắt buộc)
                  </label>
                  <input
                    type="text"
                    value={visualText}
                    onChange={(e) => setVisualText(e.target.value)}
                    placeholder="Ví dụ: 🍎🍎🍎🍎🍎 ➕ 🍎🍎🍎🍎 = ❓"
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div
                  className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-3.5"
                  onPaste={handleQuestionImagePaste}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleQuestionImageDrop}
                >
                  <label className="block text-xs font-bold text-slate-700 sm:text-sm">
                    Ảnh minh họa kèm câu hỏi (tải ảnh lên, dán ảnh Ctrl+V hoặc dán đường dẫn)
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      ref={questionImageInputRef}
                      type="text"
                      value={questionImage.startsWith("data:image/") ? "" : questionImage}
                      onChange={(e) => {
                        setQuestionImage(e.target.value);
                        setImagePasteNote("");
                      }}
                      onPaste={handleQuestionImagePaste}
                      placeholder={
                        questionImage.startsWith("data:image/")
                          ? "Đã gắn ảnh tải lên / dán từ bộ nhớ tạm (có thể Ctrl+V ảnh khác)"
                          : "Nhấn vào đây rồi Ctrl+V để dán ảnh, hoặc dán đường dẫn..."
                      }
                      className="flex-1 rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleReadClipboardButton}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap shrink-0 sm:text-sm"
                    >
                      <ClipboardPaste className="h-4 w-4" />
                      <span>Dán ảnh</span>
                    </button>
                    <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 whitespace-nowrap shrink-0 sm:text-sm">
                      <ImagePlus className="h-4 w-4" />
                      <span>Tải ảnh lên</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQuestionImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {imagePasteNote && (
                    <p className="text-xs font-bold text-sky-700">{imagePasteNote}</p>
                  )}
                  {questionImage.trim() && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                      <QuestionIllustration
                        image={questionImage.trim()}
                        imageCrop={
                          (directEditTarget?.question?.image === questionImage.trim()
                            ? directEditTarget.question?.imageCrop
                            : undefined) ??
                          (editIndex !== null && questions[editIndex]?.image === questionImage.trim()
                            ? questions[editIndex]?.imageCrop
                            : undefined)
                        }
                        alt="Xem trước ảnh câu hỏi"
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionImage("");
                          setImagePasteNote("");
                        }}
                        className="ml-auto rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>

                {/* Listening Audio Config */}
                <div className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/50 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-800 sm:text-sm">
                      Âm thanh câu hỏi nghe (dùng cho Tiếng Việt / Tiếng Anh)
                    </label>
                    <select
                      value={audioLang}
                      onChange={(e) => setAudioLang(e.target.value === "en" ? "en" : "vi")}
                      className="rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none"
                    >
                      <option value="vi">Giọng đọc Tiếng Việt</option>
                      <option value="en">Giọng đọc Tiếng Anh</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={audioText}
                      onChange={(e) => setAudioText(e.target.value)}
                      placeholder={
                        audioLang === "en"
                          ? "Nhập câu tiếng Anh cần đọc, VD: It is a yellow duck."
                          : "Nhập câu tiếng Việt cần đọc cho bé nghe..."
                      }
                      className="flex-1 rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                    <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 whitespace-nowrap shrink-0 sm:text-sm">
                      <Upload className="h-4 w-4" />
                      <span>Tải file âm thanh</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleQuestionAudioUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {audioUrl && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-emerald-700">
                      <span>Đã đính kèm tệp âm thanh riêng</span>
                      <button
                        type="button"
                        onClick={() => setAudioUrl("")}
                        className="text-rose-700 hover:underline"
                      >
                        Xóa file âm thanh
                      </button>
                    </div>
                  )}

                  {(audioText.trim() || audioUrl.trim()) && (
                    <QuestionAudioPlayer
                      audioText={audioText}
                      audioLang={audioLang}
                      audioUrl={audioUrl}
                      compact
                    />
                  )}
                </div>

                {questionType === "essay" ? (
                  <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-emerald-950 sm:text-sm">
                          Các dòng bài tập tự luận (dùng <code className="font-mono text-sky-700">[?]</code> làm ô trống cần điền)
                        </p>
                        <p className="text-xs font-medium text-slate-600">
                          Ví dụ: <code className="font-mono">9 - 6 = [?]</code> · nhiều đáp án đúng cách nhau bằng dấu phẩy (VD: <code className="font-mono">2, 3, 4</code>)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEssayRows((prev) => [...prev, { prompt: "", answersText: "" }])
                        }
                        className="btn-tactile inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Thêm dòng</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {essayRows.map((row, rIdx) => (
                        <div
                          key={`essay-row-${rIdx}`}
                          className="grid grid-cols-1 gap-2 rounded-xl border border-emerald-200 bg-white p-2.5 sm:grid-cols-12 sm:items-center"
                        >
                          <div className="sm:col-span-7">
                            <input
                              type="text"
                              value={row.prompt}
                              onChange={(e) => {
                                const next = [...essayRows];
                                next[rIdx] = { ...next[rIdx], prompt: e.target.value };
                                setEssayRows(next);
                              }}
                              placeholder="Ví dụ: 4 - 0 < [?] + 3 < 10 - 2"
                              className="w-full rounded-lg border border-slate-200 bg-slate-50/60 p-2 text-xs font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              value={row.answersText}
                              onChange={(e) => {
                                const next = [...essayRows];
                                next[rIdx] = { ...next[rIdx], answersText: e.target.value };
                                setEssayRows(next);
                              }}
                              placeholder="Đáp án đúng (VD: 2, 3, 4)"
                              className="w-full rounded-lg border border-emerald-200 bg-emerald-50/40 p-2 text-xs font-extrabold text-emerald-900 focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm"
                            />
                          </div>
                          <div className="flex justify-end sm:col-span-1">
                            {essayRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEssayRows((prev) => prev.filter((_, i) => i !== rIdx))
                                }
                                aria-label="Xóa dòng"
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                        Lời giải thích cho bé
                      </label>
                      <input
                        type="text"
                        value={explanationText}
                        onChange={(e) => setExplanationText(e.target.value)}
                        placeholder="Ví dụ: 9 - 6 = 3; 4 + 4 + 2 = 10..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : questionType === "arrange" ? (
                  <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-amber-950 sm:text-sm">
                          Từ hoặc câu đúng *
                        </label>
                        <input
                          type="text"
                          value={targetWord}
                          onChange={(e) => setTargetWord(e.target.value)}
                          placeholder="Ví dụ: CAKE hoặc Cô giáo dạy chúng em..."
                          className={`w-full rounded-xl border border-amber-300 bg-white p-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none ${
                            targetWord.includes(" ") ? "" : "font-black tracking-widest uppercase"
                          }`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <label className="text-xs font-bold text-amber-950 sm:text-sm">
                            Thẻ chữ cái / cụm từ (cách nhau bằng / hoặc ,)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const raw = targetWord.trim();
                              if (!raw) return;
                              if (raw.includes(" ")) {
                                const existing = scrambledLettersText
                                  .split(/[,;|/]+/)
                                  .map((t) => t.trim())
                                  .filter(Boolean);
                                const tokens =
                                  existing.length >= 2 ? existing : raw.split(/\s+/).filter(Boolean);
                                setScrambledLettersText(shuffleArray(tokens).join(" / "));
                              } else {
                                setScrambledLettersText(
                                  scrambleWordLetters(raw.toUpperCase()).join(", ")
                                );
                              }
                            }}
                            className="text-xs font-extrabold text-sky-700 hover:underline whitespace-nowrap"
                          >
                            Xáo ngẫu nhiên
                          </button>
                        </div>
                        <input
                          type="text"
                          value={scrambledLettersText}
                          onChange={(e) => setScrambledLettersText(e.target.value)}
                          placeholder="Ví dụ: K, A, E, C hoặc dạy / nhiều / Cô giáo"
                          className="w-full rounded-xl border border-amber-200 bg-white p-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                        Lời giải thích cho bé
                      </label>
                      <input
                        type="text"
                        value={explanationText}
                        onChange={(e) => setExplanationText(e.target.value)}
                        placeholder="Ví dụ: Câu sắp xếp đúng là: Cô giáo dạy chúng em nhiều điều hay."
                        className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {OPTION_LABELS.map((label, idx) => (
                        <div key={label}>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Đáp án {label} *
                          </label>
                          <input
                            type="text"
                            value={options[idx]}
                            onChange={(e) => {
                              const next = [...options] as [string, string, string, string];
                              next[idx] = e.target.value;
                              setOptions(next);
                            }}
                            placeholder={`Nhập đáp án ${label}`}
                            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                          Đáp án đúng *
                        </label>
                        <select
                          value={answerIdx}
                          onChange={(e) => setAnswerIdx(Number(e.target.value))}
                          className="w-full rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-sm font-extrabold text-emerald-900 focus:outline-none"
                        >
                          <option value={0}>Đáp án A</option>
                          <option value={1}>Đáp án B</option>
                          <option value={2}>Đáp án C</option>
                          <option value={3}>Đáp án D</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm">
                          Lời giải thích cho bé
                        </label>
                        <input
                          type="text"
                          value={explanationText}
                          onChange={(e) => setExplanationText(e.target.value)}
                          placeholder="Ví dụ: Ta lấy 5 + 4 = 9"
                          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                {formError && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 sm:text-sm">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewTarget({
                        question: buildDraftQuestionForPreview(),
                        index: editIndex,
                        source: "form",
                      })
                    }
                    className="btn-tactile inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap sm:w-auto"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Xem trước trên đề thi</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeForm}
                      className="btn-tactile min-h-10 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 sm:flex-initial"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="btn-tactile min-h-10 flex-1 rounded-xl bg-sky-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-sky-700 sm:flex-initial"
                    >
                      Lưu câu hỏi
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Questions List */}
          {!isDirectEditMode && (
            questions.length === 0 ? (
              <div className="py-10 text-center text-sm font-bold text-slate-500">
                Chưa có câu hỏi nào trong môn này. Hãy bấm &quot;Thêm câu hỏi&quot; để bắt đầu.
              </div>
            ) : (
              <div className="space-y-3">
                {questions.map((item, idx) => (
                  <div
                    key={`${activeSubject}-${idx}`}
                    className={`rounded-2xl border bg-white p-3.5 shadow-xs transition-colors sm:p-4 ${
                      isFormOpen && editIndex === idx
                        ? "border-amber-400 ring-2 ring-amber-200"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-700 tabular-nums">
                          <span>Câu {idx + 1}</span>
                          {item.questionType === "arrange" && item.targetWord && (
                            <span className="text-amber-700">
                              · {item.targetWord.includes(" ") ? "Sắp xếp câu" : "Sắp xếp chữ cái"}
                            </span>
                          )}
                          {(item.questionType === "fill" || item.fillPattern) && (
                            <span className="text-sky-700">· Điền chữ vào chỗ trống</span>
                          )}
                          {item.questionType === "essay" && item.essaySpec && (
                            <span className="text-emerald-700">· Tự luận</span>
                          )}
                        </div>
                        <p className="break-words text-sm font-extrabold text-slate-900 sm:text-base">{item.q}</p>
                        {(item.audioText || item.audioUrl) && (
                          <div>
                            <QuestionAudioPlayer
                              audioText={item.audioText}
                              audioLang={item.audioLang ?? (activeSubject === "english" ? "en" : "vi")}
                              audioUrl={item.audioUrl}
                              showTranscript
                              compact
                            />
                          </div>
                        )}
                        {(item.image || item.diagramId) && (
                          <div>
                            <QuestionIllustration
                              image={item.image}
                              imageCrop={item.imageCrop}
                              diagramId={item.diagramId}
                              alt={item.q}
                              compact
                            />
                          </div>
                        )}
                        {item.visual && (
                          <div className="inline-block max-w-full overflow-x-auto break-words rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-base sm:text-lg">
                            {item.visual}
                          </div>
                        )}
                        {item.questionType === "essay" && item.essaySpec ? (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap gap-1.5">
                              {item.essaySpec.items.map((eItem, eIdx) => (
                                <span
                                  key={eIdx}
                                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700"
                                >
                                  {eItem.label ? `${eItem.label} ` : ""}
                                  {eItem.parts
                                    .map((p) => (p.type === "text" ? p.text : "□"))
                                    .join(" ")}
                                </span>
                              ))}
                            </div>
                            <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800 sm:text-sm">
                              <span className="break-words">Đáp án: {item.essaySpec.displayAnswer}</span>
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            </div>
                          </div>
                        ) : item.questionType === "arrange" && item.targetWord ? (
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-800 sm:text-sm">
                              <span className="min-w-0 break-words">
                                {item.targetWord.includes(" ") ? "Câu đúng:" : "Từ đúng:"}{" "}
                                {item.targetWord}
                              </span>
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            </div>
                            <div className="break-words rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 sm:text-sm">
                              {item.targetWord.includes(" ") ? "Thẻ từ:" : "Thẻ chữ:"}{" "}
                              {(item.scrambledLetters ?? item.targetWord.split("")).join(" · ")}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {item.options.map((opt, oIdx) => {
                              const isCorrect = oIdx === item.answer;
                              return (
                                <div
                                  key={oIdx}
                                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm ${
                                    isCorrect
                                      ? "border border-emerald-200 bg-emerald-50 font-extrabold text-emerald-800"
                                      : "bg-slate-50 font-medium text-slate-600"
                                  }`}
                                >
                                  <span className="min-w-0 break-words">
                                    {OPTION_LABELS[oIdx]}. {opt}
                                  </span>
                                  {isCorrect && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 sm:flex sm:shrink-0 sm:flex-col">
                        <button
                          type="button"
                          onClick={() => openForm(idx)}
                          className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 whitespace-nowrap sm:justify-start sm:px-3"
                        >
                          <Pencil className="h-3.5 w-3.5 shrink-0" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(idx)}
                          className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 whitespace-nowrap sm:justify-start sm:px-3"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Xóa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewTarget({ question: item, index: idx, source: "list" })}
                          className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100 whitespace-nowrap sm:justify-start sm:px-3"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          <span>Xem</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyQuestion(item, idx)}
                          title="Sao chép câu hỏi dạng JSON"
                          className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:justify-start sm:px-3 ${
                            copiedIndex === idx
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                              <span>Đã copy</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 shrink-0" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      <QuestionExamPreviewModal
        isOpen={previewTarget !== null}
        question={previewTarget?.question ?? null}
        questionNumber={(previewTarget?.index ?? 0) + 1}
        subject={activeSubject}
        onClose={() => setPreviewTarget(null)}
        onEditQuestion={
          !isDirectEditMode && previewTarget && previewTarget.source === "list" && previewTarget.index !== null
            ? () => openForm(previewTarget.index)
            : undefined
        }
      />
    </div>
  );
}
