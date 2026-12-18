import { useCallback, useEffect, useRef, useState } from "react";
import { LogOut, Volume2, VolumeX } from "lucide-react";
import { ConfirmModal } from "./components/ConfirmModal";
import { HistoryScreen } from "./components/HistoryScreen";
import { HomeScreen } from "./components/HomeScreen";
import { LoginScreen } from "./components/LoginScreen";
import { MathLearnScreen } from "./components/MathLearnScreen";
import { PaperExamComposerModal } from "./components/PaperExamComposerModal";
import { PaperExamResultPayload, PaperExamScreen } from "./components/PaperExamScreen";
import {
  DirectQuestionEditTarget,
  QuestionManagerModal,
} from "./components/QuestionManagerModal";
import { QuizScreen } from "./components/QuizScreen";
import { ResultScreen } from "./components/ResultScreen";
import { SampleMockExamModal } from "./components/SampleMockExamModal";
import { SentenceReviewScreen } from "./components/SentenceReviewScreen";
import { VietnameseLearnScreen } from "./components/VietnameseLearnScreen";
import { VocabReviewScreen } from "./components/VocabReviewScreen";
import {
  cloneDefaultBank,
  CORE_SUBJECTS,
  EXAM_DURATION_SECONDS,
  generateExamQuestions,
  generateLessonExerciseQuestions,
  generateSentenceQuizQuestions,
  generateTermExamQuestions,
  generateVocabQuizQuestions,
  getMedalForScore,
  isQuestionAnswerCorrect,
  loadExamHistory,
  loadQuestionBank,
  loadSampleMockExams,
  prepareExamQuestion,
  resetCustomLessonExercises,
  resetOlympicSampleMathQuestions,
  resetSampleMockExams,
  SampleMockExam,
  SampleMockSubject,
  saveCustomLessonExercise,
  saveExamHistory,
  saveQuestionBank,
  saveSampleMockExams,
  SUBJECT_META,
} from "./data/defaultQuestions";
import { EXAM_TERM_META } from "./data/curriculumQuizPack";
import {
  clearPaperExamLastScores,
  getAllPaperExams,
  getBuiltinPaperExamById,
  getPaperExamsBySubjectTerm,
  isBuiltinPaperExamId,
  loadCustomPaperExams,
  loadPaperExamLastScores,
  PaperExamDefinition,
  PaperLastScoreEntry,
  saveCustomPaperExams,
  savePaperExamLastScores,
} from "./data/paperExams";
import {
  ENGLISH_GRADE1_SENTENCE_ENTRIES,
  EnglishSentenceEntry,
} from "./data/englishSentencePack";
import { ENGLISH_GRADE1_VOCAB_ENTRIES, EnglishVocabEntry } from "./data/englishVocabPack";
import {
  CoreSubjectId,
  ExamHistoryEntry,
  ExamTerm,
  Question,
  QuestionBank,
  SubjectId,
  UserAnswer,
} from "./types/quiz";
import { AuthUser } from "./types/auth";
import { playSound } from "./utils/sound";
import { setInMemoryAuthToken } from "./utils/authSession";
import { loadHardVocabWords, saveHardVocabWords } from "./utils/hardVocabStorage";

type ScreenMode =
  | "home"
  | "vocab"
  | "sentences"
  | "mathLearn"
  | "vietnameseLearn"
  | "paperExam"
  | "quiz"
  | "result"
  | "history";

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmTone?: "primary" | "danger";
  onConfirm: () => void;
}

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const isAdmin = authUser?.role === "admin";

  const [screen, setScreen] = useState<ScreenMode>("home");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [questionBank, setQuestionBank] = useState<QuestionBank>(() => loadQuestionBank());
  const [history, setHistory] = useState<ExamHistoryEntry[]>(() => loadExamHistory());

  // Quiz state
  const [quizSessionId, setQuizSessionId] = useState(0);
  const [currentSubject, setCurrentSubject] = useState<SubjectId>("math");
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(EXAM_DURATION_SECONDS);
  const [timeUsedSeconds, setTimeUsedSeconds] = useState(0);
  const [autoNext, setAutoNext] = useState(true);
  const [activeVocabWords, setActiveVocabWords] = useState<string[] | null>(null);
  const [activeVocabCoverAll, setActiveVocabCoverAll] = useState(false);
  const [activeSentenceIds, setActiveSentenceIds] = useState<string[] | null>(null);
  const [activeSentenceCoverAll, setActiveSentenceCoverAll] = useState(false);
  const [activeLessonExercise, setActiveLessonExercise] = useState<{
    lessonId: string;
    title: string;
    subject: CoreSubjectId;
  } | null>(null);
  const [activeTermExam, setActiveTermExam] = useState<{
    subject: SubjectId;
    term: ExamTerm;
  } | null>(null);
  const [activePaperExam, setActivePaperExam] = useState<PaperExamDefinition | null>(null);
  const [paperReturnScreen, setPaperReturnScreen] = useState<
    "home" | "mathLearn" | "vietnameseLearn"
  >("home");
  const [activeQuizTitle, setActiveQuizTitle] = useState<string | null>(null);
  const [activeSampleExamId, setActiveSampleExamId] = useState<string | null>(null);
  const [hasModifiedActiveQuiz, setHasModifiedActiveQuiz] = useState(false);
  const [hardVocabWords, setHardVocabWords] = useState<string[]>(() => loadHardVocabWords());
  const [vocabInitialOnlyHard, setVocabInitialOnlyHard] = useState(false);

  // Manager & live question edit modal state
  const [managerOpen, setManagerOpen] = useState(false);
  const [managerSubject, setManagerSubject] = useState<CoreSubjectId>("math");
  const [liveEditTarget, setLiveEditTarget] = useState<DirectQuestionEditTarget | null>(null);
  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const liveEditRequestIdRef = useRef(0);

  // Sample 30-question mock exams (Toán Violympic & Tiếng Việt Violympic)
  const [sampleMockExams, setSampleMockExams] = useState<SampleMockExam[]>(() =>
    loadSampleMockExams(questionBank)
  );
  const [sampleComposer, setSampleComposer] = useState<{
    isOpen: boolean;
    subject: SampleMockSubject;
    editingExam?: SampleMockExam | null;
  }>({
    isOpen: false,
    subject: "math",
    editingExam: null,
  });

  // Custom paper exam bank & composer modal state
  const [customPaperExams, setCustomPaperExams] = useState<PaperExamDefinition[]>(() =>
    loadCustomPaperExams()
  );
  const [paperLastScores, setPaperLastScores] = useState<Record<string, PaperLastScoreEntry>>(() =>
    loadPaperExamLastScores()
  );
  const [paperComposer, setPaperComposer] = useState<{
    isOpen: boolean;
    mode: "library" | "new" | "clone" | "edit";
    subject: "math" | "vietnamese";
    sourceExam?: PaperExamDefinition;
  }>({
    isOpen: false,
    mode: "library",
    subject: "math",
  });

  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState<ModalState>({
    isOpen: false,
    title: "",
    message: "",
    cancelLabel: "Đóng",
    confirmLabel: "Đồng ý",
    onConfirm: () => {},
  });

  const autoNextTimerRef = useRef<number | null>(null);
  const timeRemainingRef = useRef(timeRemaining);
  timeRemainingRef.current = timeRemaining;
  const activeQuizTitleRef = useRef<string | null>(activeQuizTitle);
  activeQuizTitleRef.current = activeQuizTitle;
  const quizQuestionsRef = useRef<Question[]>(quizQuestions);
  quizQuestionsRef.current = quizQuestions;

  const finalizeQuiz = useCallback(
    (questionsToGrade: Question[], answersToGrade: UserAnswer[], subject: SubjectId) => {
      if (autoNextTimerRef.current !== null) {
        window.clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
      }

      const elapsed = Math.max(0, EXAM_DURATION_SECONDS - timeRemainingRef.current);
      const score = questionsToGrade.reduce(
        (acc, q, idx) => (isQuestionAnswerCorrect(q, answersToGrade[idx]) ? acc + 1 : acc),
        0
      );
      const medal = getMedalForScore(score, questionsToGrade.length).tier;

      const entry: ExamHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        subject,
        label: activeQuizTitleRef.current ?? undefined,
        score,
        total: questionsToGrade.length,
        timeUsedSeconds: elapsed,
        medal,
        completedAt: new Date().toISOString(),
      };

      setTimeUsedSeconds(elapsed);
      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 30);
        saveExamHistory(updated);
        return updated;
      });

      playSound("fanfare", soundEnabled);
      setScreen("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [soundEnabled]
  );

  // Countdown timer effect while on quiz screen (pauses while editing a question)
  useEffect(() => {
    if (screen !== "quiz" || managerOpen || isInlineEditing) return;

    const interval = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [screen, managerOpen, isInlineEditing]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (screen === "quiz" && timeRemaining === 0 && quizQuestions.length > 0) {
      finalizeQuiz(quizQuestions, userAnswers, currentSubject);
    }
  }, [screen, timeRemaining, quizQuestions, userAnswers, currentSubject, finalizeQuiz]);

  function startQuiz(subject: SubjectId) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    setActiveVocabWords(null);
    setActiveVocabCoverAll(false);
    setActiveSentenceIds(null);
    setActiveSentenceCoverAll(false);
    setActiveLessonExercise(null);
    setActiveTermExam(null);
    setActiveQuizTitle(null);
    setActiveSampleExamId(null);
    setHasModifiedActiveQuiz(false);
    const generated = generateExamQuestions(questionBank, subject);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject(subject);
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startSampleMockExam(exam: SampleMockExam) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    setActiveVocabWords(null);
    setActiveVocabCoverAll(false);
    setActiveSentenceIds(null);
    setActiveSentenceCoverAll(false);
    setActiveLessonExercise(null);
    setActiveTermExam(null);
    setActiveSampleExamId(exam.id);
    setHasModifiedActiveQuiz(false);
    setActiveQuizTitle(
      `${SUBJECT_META[exam.subject].title} · ${exam.title} (${exam.questions.length} Câu - 30 Phút)`
    );
    const generated = exam.questions.map(prepareExamQuestion);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject(exam.subject);
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenSampleExamComposer(
    subject: SampleMockSubject,
    editingExam?: SampleMockExam
  ) {
    if (!isAdmin) return;
    playSound("click", soundEnabled);
    setSampleComposer({
      isOpen: true,
      subject,
      editingExam: editingExam ?? null,
    });
  }

  function handleSaveSampleMockExam(exam: SampleMockExam, openAfterSave: boolean) {
    setSampleMockExams((prev) => {
      const exists = prev.some((item) => item.id === exam.id);
      const next = exists
        ? prev.map((item) => (item.id === exam.id ? exam : item))
        : [...prev, exam];
      saveSampleMockExams(next);
      return next;
    });
    setSampleComposer((prev) => ({ ...prev, isOpen: false, editingExam: null }));
    if (openAfterSave) {
      startSampleMockExam(exam);
    }
  }

  function handleDeleteSampleMockExam(exam: SampleMockExam) {
    if (!isAdmin || exam.isBuiltin) return;
    playSound("click", soundEnabled);
    setConfirmModal({
      isOpen: true,
      title: `Xóa "${exam.title}"?`,
      message: `Đề thi thử mẫu chuẩn môn ${SUBJECT_META[exam.subject].title} này sẽ bị xóa khỏi danh sách.`,
      cancelLabel: "Giữ lại",
      confirmLabel: "Xóa đề",
      confirmTone: "danger",
      onConfirm: () => {
        setSampleMockExams((prev) => {
          const next = prev.filter((item) => item.id !== exam.id);
          saveSampleMockExams(next);
          return next;
        });
        if (activeSampleExamId === exam.id) {
          setActiveSampleExamId(null);
        }
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function getResolvedPaperLastScores(): Record<string, PaperLastScoreEntry> {
    const resolved: Record<string, PaperLastScoreEntry> = { ...paperLastScores };
    for (const candidate of getAllPaperExams(customPaperExams)) {
      if (!resolved[candidate.id]) {
        const candidateLabel = `${candidate.examHeading} · ${candidate.subjectSubtitle}`;
        const matched = history.find((h) => h.label === candidateLabel);
        if (matched) {
          resolved[candidate.id] = {
            score: matched.score,
            total: matched.total,
            completedAt: matched.completedAt,
          };
        }
      }
    }
    return resolved;
  }

  function startTermExam(
    subject: SubjectId,
    term: ExamTerm,
    returnTo: "home" | "mathLearn" | "vietnameseLearn" = "home"
  ) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    if (subject === "math" || subject === "vietnamese") {
      const candidates = getPaperExamsBySubjectTerm(customPaperExams, subject, term);
      if (candidates.length > 0) {
        const lastScores = getResolvedPaperLastScores();
        const ordered = candidates
          .map((candidate, originalIdx) => ({
            candidate,
            originalIdx,
            entry: lastScores[candidate.id],
          }))
          .sort((a, b) => {
            const aDone = a.entry !== undefined;
            const bDone = b.entry !== undefined;
            if (!aDone && bDone) return -1;
            if (aDone && !bDone) return 1;
            if (aDone && bDone) {
              const diff = (a.entry?.score ?? 0) - (b.entry?.score ?? 0);
              if (diff !== 0) return diff;
            }
            return a.originalIdx - b.originalIdx;
          });
        setActivePaperExam(ordered[0].candidate);
        setPaperReturnScreen(returnTo);
        setScreen("paperExam");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }

    setActiveVocabWords(null);
    setActiveVocabCoverAll(false);
    setActiveSentenceIds(null);
    setActiveSentenceCoverAll(false);
    setActiveLessonExercise(null);
    setActiveSampleExamId(null);
    setHasModifiedActiveQuiz(false);
    setActiveTermExam({ subject, term });
    const termSubjectLabel =
      subject === "english" ? "Tiếng Anh Lớp 1" : SUBJECT_META[subject].title;
    setActiveQuizTitle(`${termSubjectLabel} · Đề ${EXAM_TERM_META[term].label}`);
    const generated = generateTermExamQuestions(questionBank, subject, term);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject(subject);
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCompletePaperExam(result: PaperExamResultPayload) {
    if (!activePaperExam) return;
    const entry: ExamHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subject: activePaperExam.subject,
      label: result.label,
      score: result.score,
      total: result.total,
      timeUsedSeconds: result.timeUsedSeconds,
      medal: getMedalForScore(result.score, result.total).tier,
      completedAt: new Date().toISOString(),
    };

    const targetExamId = result.examId || activePaperExam.id;
    setPaperLastScores((prev) => {
      const next = {
        ...prev,
        [targetExamId]: {
          score: result.score,
          total: result.total,
          completedAt: entry.completedAt,
        },
      };
      savePaperExamLastScores(next);
      return next;
    });

    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 30);
      saveExamHistory(updated);
      return updated;
    });
    playSound("fanfare", soundEnabled);
  }

  function handleOpenPaperComposer(
    mode: "library" | "new" | "clone" | "edit",
    subject: "math" | "vietnamese",
    sourceExam?: PaperExamDefinition
  ) {
    if (!isAdmin) return;
    playSound("click", soundEnabled);
    setPaperComposer({
      isOpen: true,
      mode,
      subject,
      sourceExam,
    });
  }

  function handleSaveCustomPaperExam(
    exam: PaperExamDefinition,
    isEditingExisting: boolean,
    openAfterSave: boolean
  ) {
    const normalized: PaperExamDefinition = {
      ...exam,
      isCustom: !(isEditingExisting && isBuiltinPaperExamId(exam.id)),
    };
    setCustomPaperExams((prev) => {
      const next = isEditingExisting
        ? prev.some((item) => item.id === normalized.id)
          ? prev.map((item) => (item.id === normalized.id ? normalized : item))
          : [...prev, normalized]
        : [...prev, normalized];
      saveCustomPaperExams(next);
      return next;
    });
    setPaperComposer((prev) => ({ ...prev, isOpen: false }));
    if (openAfterSave) {
      setActivePaperExam(normalized);
      if (screen !== "mathLearn" && screen !== "vietnameseLearn" && screen !== "paperExam") {
        setPaperReturnScreen("home");
      }
      setScreen("paperExam");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (activePaperExam?.id === normalized.id) {
      setActivePaperExam(normalized);
    }
  }

  function handleUpdatePaperExamInPlace(updatedExam: PaperExamDefinition) {
    if (!isAdmin) return;
    playSound("select", soundEnabled);
    const normalized: PaperExamDefinition = {
      ...updatedExam,
      isCustom: !isBuiltinPaperExamId(updatedExam.id),
    };
    setCustomPaperExams((prev) => {
      const next = prev.some((item) => item.id === normalized.id)
        ? prev.map((item) => (item.id === normalized.id ? normalized : item))
        : [...prev, normalized];
      saveCustomPaperExams(next);
      return next;
    });
    if (activePaperExam?.id === normalized.id) {
      setActivePaperExam(normalized);
    }
  }

  function handleResetBuiltinPaperExam(examId: string) {
    if (!isAdmin || !isBuiltinPaperExamId(examId)) return;
    const original = getBuiltinPaperExamById(examId);
    if (!original) return;
    setConfirmModal({
      isOpen: true,
      title: `Khôi phục đề gốc "${original.subjectSubtitle}"?`,
      message: "Các chỉnh sửa trên đề này sẽ được hoàn tác về nội dung gốc ban đầu.",
      cancelLabel: "Giữ lại",
      confirmLabel: "Khôi phục gốc",
      confirmTone: "danger",
      onConfirm: () => {
        const nextCustom = customPaperExams.filter((item) => item.id !== examId);
        setCustomPaperExams(nextCustom);
        saveCustomPaperExams(nextCustom);
        if (activePaperExam?.id === examId) {
          setActivePaperExam(original);
        }
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function handleRequestDeleteCustomPaperExam(exam: PaperExamDefinition) {
    setConfirmModal({
      isOpen: true,
      title: `Xóa "${exam.subjectSubtitle}"?`,
      message: "Đề tự soạn này sẽ bị xóa khỏi kho đề trên thiết bị của bạn.",
      cancelLabel: "Giữ lại",
      confirmLabel: "Xóa đề",
      confirmTone: "danger",
      onConfirm: () => {
        const nextCustom = customPaperExams.filter((item) => item.id !== exam.id);
        setCustomPaperExams(nextCustom);
        saveCustomPaperExams(nextCustom);
        if (activePaperExam?.id === exam.id) {
          const remaining = getPaperExamsBySubjectTerm(nextCustom, exam.subject, exam.term);
          if (remaining.length > 0) {
            setActivePaperExam(remaining[0]);
          } else {
            setActivePaperExam(null);
            if (screen === "paperExam") {
              setScreen(paperReturnScreen);
            }
          }
        }
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function startLessonExercise(
    subject: CoreSubjectId,
    lessonId: string,
    lessonTitle: string
  ) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    setActiveVocabWords(null);
    setActiveVocabCoverAll(false);
    setActiveSentenceIds(null);
    setActiveSentenceCoverAll(false);
    setActiveTermExam(null);
    setActiveSampleExamId(null);
    setHasModifiedActiveQuiz(false);
    setActiveLessonExercise({ lessonId, title: lessonTitle, subject });
    setActiveQuizTitle(`Bài tập: ${lessonTitle}`);
    const generated = generateLessonExerciseQuestions(lessonId);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject(subject);
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startVocabQuiz(entries: EnglishVocabEntry[], coverAllWords = true) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    const words = entries.map((e) => e.word);
    setActiveSentenceIds(null);
    setActiveSentenceCoverAll(false);
    setActiveLessonExercise(null);
    setActiveTermExam(null);
    setActiveSampleExamId(null);
    setHasModifiedActiveQuiz(false);
    setActiveQuizTitle("Tiếng Anh · Ôn tập từ vựng");
    setActiveVocabWords(words);
    setActiveVocabCoverAll(coverAllWords);
    const generated = generateVocabQuizQuestions(questionBank, words, coverAllWords);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject("english");
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startSentenceQuiz(entries: EnglishSentenceEntry[], coverAll = true) {
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    setActiveVocabWords(null);
    setActiveVocabCoverAll(false);
    setActiveLessonExercise(null);
    setActiveTermExam(null);
    setActiveSampleExamId(null);
    setHasModifiedActiveQuiz(false);
    setActiveQuizTitle("Tiếng Anh · Ôn tập mẫu câu");
    setActiveSentenceIds(entries.map((e) => e.id));
    setActiveSentenceCoverAll(coverAll);
    const generated = generateSentenceQuizQuestions(entries, coverAll);
    setQuizSessionId((id) => id + 1);
    setCurrentSubject("english");
    setQuizQuestions(generated);
    setUserAnswers(new Array(generated.length).fill(null));
    setCurrentIndex(0);
    setTimeRemaining(EXAM_DURATION_SECONDS);
    setScreen("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateSafely(targetScreen: ScreenMode, afterConfirm?: () => void) {
    if (screen === "quiz") {
      setConfirmModal({
        isOpen: true,
        title: "Rời khỏi bài thi?",
        message: "Bài làm hiện tại chưa được nộp. Bé có chắc chắn muốn rời khỏi bài thi không?",
        cancelLabel: "Ở lại làm bài",
        confirmLabel: "Rời khỏi bài",
        confirmTone: "danger",
        onConfirm: () => {
          setConfirmModal((m) => ({ ...m, isOpen: false }));
          playSound("click", soundEnabled);
          setScreen(targetScreen);
          afterConfirm?.();
        },
      });
      return;
    }
    playSound("click", soundEnabled);
    setScreen(targetScreen);
    afterConfirm?.();
  }

  function handleAnswerChange(answer: UserAnswer, shouldAutoAdvance = true) {
    playSound("select", soundEnabled);
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentIndex] = answer;
    setUserAnswers(updatedAnswers);

    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    if (shouldAutoAdvance && autoNext && currentIndex < quizQuestions.length - 1) {
      const targetIndex = currentIndex + 1;
      const delay = quizQuestions[currentIndex]?.questionType === "arrange" ? 700 : 450;
      autoNextTimerRef.current = window.setTimeout(() => {
        setCurrentIndex(targetIndex);
      }, delay);
    }
  }

  function handleRequestSubmit() {
    playSound("click", soundEnabled);
    const unanswered = userAnswers.filter((a) => a === null || a === "").length;

    if (unanswered > 0) {
      setConfirmModal({
        isOpen: true,
        title: "Vẫn còn câu chưa làm",
        message: `Bé còn ${unanswered} câu chưa hoàn thành. Bé muốn nộp bài luôn hay quay lại làm tiếp?`,
        cancelLabel: "Quay lại làm tiếp",
        confirmLabel: "Nộp bài luôn",
        confirmTone: "primary",
        onConfirm: () => {
          setConfirmModal((m) => ({ ...m, isOpen: false }));
          finalizeQuiz(quizQuestions, userAnswers, currentSubject);
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: "Nộp bài thi nhé",
        message: `Bé đã hoàn thành tất cả ${quizQuestions.length} câu hỏi rồi. Mình cùng xem kết quả nhé!`,
        cancelLabel: "Xem lại đã",
        confirmLabel: "Nộp bài ngay",
        confirmTone: "primary",
        onConfirm: () => {
          setConfirmModal((m) => ({ ...m, isOpen: false }));
          finalizeQuiz(quizQuestions, userAnswers, currentSubject);
        },
      });
    }
  }

  function handleToggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playSound("click", true);
    }
  }

  function handleToggleHardVocabWord(word: string) {
    const key = word.trim().toLowerCase();
    if (!key) return;
    setHardVocabWords((prev) => {
      const exists = prev.includes(key);
      const next = exists ? prev.filter((item) => item !== key) : [...prev, key];
      saveHardVocabWords(next);
      return next;
    });
  }

  function handleClearHardVocabWords() {
    setHardVocabWords([]);
    saveHardVocabWords([]);
  }

  function handleLoginSuccess(token: string, user: AuthUser) {
    playSound("click", soundEnabled);
    setInMemoryAuthToken(token);
    setAuthToken(token);
    setAuthUser(user);
    setScreen("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function performLogout() {
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    setInMemoryAuthToken(null);
    setAuthToken(null);
    setAuthUser(null);
    setManagerOpen(false);
    setLiveEditTarget(null);
    setPaperComposer((prev) => ({ ...prev, isOpen: false }));
    setSampleComposer((prev) => ({ ...prev, isOpen: false, editingExam: null }));
    setActiveSampleExamId(null);
    setActivePaperExam(null);
    setQuizQuestions([]);
    setUserAnswers([]);
    setCurrentIndex(0);
    setScreen("home");
  }

  function handleRequestLogout() {
    playSound("click", soundEnabled);
    if (screen === "quiz") {
      setConfirmModal({
        isOpen: true,
        title: "Đăng xuất khỏi tài khoản?",
        message: "Bài thi hiện tại chưa được nộp. Bạn có chắc muốn rời khỏi bài thi và đăng xuất không?",
        cancelLabel: "Ở lại",
        confirmLabel: "Đăng xuất",
        confirmTone: "danger",
        onConfirm: () => {
          setConfirmModal((m) => ({ ...m, isOpen: false }));
          performLogout();
        },
      });
      return;
    }
    performLogout();
  }

  function handleOpenManager(subject: CoreSubjectId) {
    if (!isAdmin) return;
    playSound("click", soundEnabled);
    setLiveEditTarget(null);
    setManagerSubject(subject);
    setManagerOpen(true);
  }

  function handleOpenLiveQuestionEdit() {
    if (!isAdmin) return;
    const currentQ = quizQuestions[currentIndex];
    if (!currentQ) return;

    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    let targetSubject: CoreSubjectId = currentSubject === "mixed" ? "math" : currentSubject;
    if (currentSubject === "mixed") {
      const matched = CORE_SUBJECTS.find((sub) =>
        questionBank[sub].some((item) => item.q === currentQ.q)
      );
      if (matched) {
        targetSubject = matched;
      }
    }
    const bankIdx = questionBank[targetSubject].findIndex((item) => item.q === currentQ.q);
    liveEditRequestIdRef.current += 1;
    setLiveEditTarget({
      subject: targetSubject,
      mode: "edit",
      question: currentQ,
      bankIndex: bankIdx >= 0 ? bankIdx : null,
      requestId: liveEditRequestIdRef.current,
    });
    setManagerSubject(targetSubject);
    setManagerOpen(true);
  }

  function handleOpenLiveQuestionAdd() {
    if (!isAdmin) return;
    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    const currentQ = quizQuestions[currentIndex];
    let targetSubject: CoreSubjectId = currentSubject === "mixed" ? "math" : currentSubject;
    if (currentSubject === "mixed" && currentQ) {
      const matched = CORE_SUBJECTS.find((sub) =>
        questionBank[sub].some((item) => item.q === currentQ.q)
      );
      if (matched) {
        targetSubject = matched;
      }
    }
    liveEditRequestIdRef.current += 1;
    setIsInlineEditing(false);
    setLiveEditTarget({
      subject: targetSubject,
      mode: "add",
      question: null,
      bankIndex: null,
      requestId: liveEditRequestIdRef.current,
    });
    setManagerSubject(targetSubject);
    setManagerOpen(true);
  }

  function handleRequestDeleteCurrentExamQuestion() {
    if (!isAdmin) return;
    if (quizQuestions.length <= 1) {
      setConfirmModal({
        isOpen: true,
        title: "Không thể xóa thêm",
        message: "Bài thi cần giữ lại ít nhất 1 câu hỏi.",
        cancelLabel: "Đóng",
        confirmLabel: "Đã hiểu",
        confirmTone: "primary",
        onConfirm: () => setConfirmModal((m) => ({ ...m, isOpen: false })),
      });
      return;
    }

    const deleteIndex = currentIndex;
    const targetQ = quizQuestions[deleteIndex];
    if (!targetQ) return;

    playSound("click", soundEnabled);
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    setConfirmModal({
      isOpen: true,
      title: `Xóa câu hỏi số ${deleteIndex + 1}?`,
      message: "Câu hỏi này sẽ được xóa khỏi bài thi đang làm (và khỏi kho câu hỏi nếu phù hợp).",
      cancelLabel: "Giữ lại",
      confirmLabel: "Xóa câu hỏi",
      confirmTone: "danger",
      onConfirm: () => {
        const currentList = quizQuestionsRef.current;
        const nextQuizQuestions = currentList.filter((_, idx) => idx !== deleteIndex);
        quizQuestionsRef.current = nextQuizQuestions;
        setQuizQuestions(nextQuizQuestions);
        setUserAnswers((prev) => prev.filter((_, idx) => idx !== deleteIndex));
        setCurrentIndex((prevIdx) => {
          const nextLength = Math.max(1, nextQuizQuestions.length);
          return Math.min(prevIdx, nextLength - 1);
        });
        setHasModifiedActiveQuiz(true);
        setIsInlineEditing(false);

        if (activeSampleExamId) {
          setSampleMockExams((prev) => {
            const next = prev.map((item) =>
              item.id === activeSampleExamId
                ? { ...item, questions: nextQuizQuestions }
                : item
            );
            saveSampleMockExams(next);
            return next;
          });
        }
        if (activeLessonExercise) {
          saveCustomLessonExercise(activeLessonExercise.lessonId, nextQuizQuestions);
        }

        const candidateSubjects: CoreSubjectId[] =
          currentSubject === "mixed" ? CORE_SUBJECTS : [currentSubject];
        for (const sub of candidateSubjects) {
          const bankIdx = questionBank[sub].findIndex((item) => item.q === targetQ.q);
          if (bankIdx >= 0 && questionBank[sub].length > 10) {
            setQuestionBank((prev) => {
              if (prev[sub].length <= 10) return prev;
              const nextList = prev[sub].filter((_, i) => i !== bankIdx);
              const nextBank = { ...prev, [sub]: nextList };
              saveQuestionBank(nextBank);
              return nextBank;
            });
            break;
          }
        }

        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function applyUpdatedQuestionToExamAndBank(
    updatedQuestion: Question,
    preferredTarget?: DirectQuestionEditTarget | null
  ) {
    const currentList = quizQuestionsRef.current;
    const prevQuestion = currentList[currentIndex];
    const prevAnswer = userAnswers[currentIndex];
    const typeChanged =
      (prevQuestion?.questionType ?? "choice") !== (updatedQuestion.questionType ?? "choice");

    const nextQuizQuestions = currentList.map((q, idx) =>
      idx === currentIndex ? updatedQuestion : q
    );
    quizQuestionsRef.current = nextQuizQuestions;
    setQuizQuestions(nextQuizQuestions);
    setHasModifiedActiveQuiz(true);

    if (activeSampleExamId) {
      setSampleMockExams((prev) => {
        const next = prev.map((item) =>
          item.id === activeSampleExamId
            ? { ...item, questions: nextQuizQuestions }
            : item
        );
        saveSampleMockExams(next);
        return next;
      });
    }
    if (activeLessonExercise) {
      saveCustomLessonExercise(activeLessonExercise.lessonId, nextQuizQuestions);
    }

    if (
      typeChanged ||
      (updatedQuestion.questionType === "choice" &&
        typeof prevAnswer === "number" &&
        (prevAnswer < 0 || prevAnswer >= updatedQuestion.options.length))
    ) {
      setUserAnswers((prev) => prev.map((ans, idx) => (idx === currentIndex ? null : ans)));
    }

    if (preferredTarget && preferredTarget.bankIndex !== null && preferredTarget.bankIndex >= 0) {
      const targetSub = preferredTarget.subject;
      const targetIdx = preferredTarget.bankIndex;
      setQuestionBank((prev) => {
        const list = [...prev[targetSub]];
        if (targetIdx < list.length) {
          list[targetIdx] = updatedQuestion;
          const nextBank = { ...prev, [targetSub]: list };
          saveQuestionBank(nextBank);
          return nextBank;
        }
        return prev;
      });
      return;
    }

    if (prevQuestion) {
      const candidateSubjects: CoreSubjectId[] =
        currentSubject === "mixed" ? CORE_SUBJECTS : [currentSubject];
      for (const sub of candidateSubjects) {
        const idx = questionBank[sub].findIndex((item) => item.q === prevQuestion.q);
        if (idx >= 0) {
          setQuestionBank((prev) => {
            const list = [...prev[sub]];
            if (idx < list.length) {
              list[idx] = updatedQuestion;
              const nextBank = { ...prev, [sub]: list };
              saveQuestionBank(nextBank);
              return nextBank;
            }
            return prev;
          });
          break;
        }
      }
    }
  }

  function handleSaveLiveEditedQuestion(savedQuestion: Question) {
    if (liveEditTarget?.mode === "add" || liveEditTarget?.question === null) {
      const currentList = quizQuestionsRef.current;
      const insertIdx =
        currentList.length === 0
          ? 0
          : Math.min(currentIndex + 1, currentList.length);
      const nextQuizQuestions = [
        ...currentList.slice(0, insertIdx),
        savedQuestion,
        ...currentList.slice(insertIdx),
      ];
      quizQuestionsRef.current = nextQuizQuestions;
      setQuizQuestions(nextQuizQuestions);
      setUserAnswers((prev) => [
        ...prev.slice(0, insertIdx),
        null,
        ...prev.slice(insertIdx),
      ]);
      setCurrentIndex(insertIdx);
      setHasModifiedActiveQuiz(true);

      if (activeSampleExamId) {
        setSampleMockExams((prev) => {
          const next = prev.map((item) =>
            item.id === activeSampleExamId
              ? { ...item, questions: nextQuizQuestions }
              : item
          );
          saveSampleMockExams(next);
          return next;
        });
      }
      if (activeLessonExercise) {
        saveCustomLessonExercise(activeLessonExercise.lessonId, nextQuizQuestions);
      }

      const targetSub =
        liveEditTarget?.subject ?? (currentSubject === "mixed" ? "math" : currentSubject);
      setQuestionBank((prev) => {
        const nextBank = {
          ...prev,
          [targetSub]: [savedQuestion, ...prev[targetSub]],
        };
        saveQuestionBank(nextBank);
        return nextBank;
      });
    } else {
      applyUpdatedQuestionToExamAndBank(savedQuestion, liveEditTarget);
    }
    setManagerOpen(false);
    setLiveEditTarget(null);
  }

  function handleUpdateCurrentQuestionInPlace(updatedQuestion: Question) {
    if (!isAdmin) return;
    playSound("select", soundEnabled);
    applyUpdatedQuestionToExamAndBank(updatedQuestion);
  }

  function handleSaveQuestion(
    subject: CoreSubjectId,
    question: Question,
    editIndex: number | null
  ) {
    const prevItem =
      editIndex !== null && editIndex >= 0 && editIndex < questionBank[subject].length
        ? questionBank[subject][editIndex]
        : null;

    setQuestionBank((prev) => {
      const list = [...prev[subject]];
      if (editIndex !== null && editIndex >= 0 && editIndex < list.length) {
        list[editIndex] = question;
      } else {
        list.unshift(question);
      }
      const nextBank = { ...prev, [subject]: list };
      saveQuestionBank(nextBank);
      return nextBank;
    });

    if ((subject === "math" || subject === "vietnamese") && prevItem) {
      setSampleMockExams((prev) => {
        let updatedAny = false;
        const next = prev.map((exam) => {
          if (exam.subject !== subject) return exam;
          const idx = exam.questions.findIndex((item) => item.q === prevItem.q);
          if (idx < 0) return exam;
          updatedAny = true;
          return {
            ...exam,
            questions: exam.questions.map((item, i) => (i === idx ? question : item)),
          };
        });
        if (updatedAny) {
          saveSampleMockExams(next);
          return next;
        }
        return prev;
      });
    }
  }

  function handleImportQuestions(subject: CoreSubjectId, imported: Question[]) {
    if (imported.length === 0) return;
    setQuestionBank((prev) => {
      const nextBank = {
        ...prev,
        [subject]: [...imported, ...prev[subject]],
      };
      saveQuestionBank(nextBank);
      return nextBank;
    });
  }

  function handleDeleteQuestion(subject: CoreSubjectId, index: number) {
    const targetToRemove = questionBank[subject]?.[index];
    setConfirmModal({
      isOpen: true,
      title: "Xóa câu hỏi này?",
      message: `Bạn có chắc chắn muốn xóa câu hỏi số ${index + 1} không?`,
      cancelLabel: "Giữ lại",
      confirmLabel: "Xóa câu hỏi",
      confirmTone: "danger",
      onConfirm: () => {
        setQuestionBank((prev) => {
          const list = [...prev[subject]];
          list.splice(index, 1);
          const nextBank = { ...prev, [subject]: list };
          saveQuestionBank(nextBank);
          return nextBank;
        });
        if ((subject === "math" || subject === "vietnamese") && targetToRemove) {
          setSampleMockExams((prev) => {
            let updatedAny = false;
            const next = prev.map((exam) => {
              if (exam.subject !== subject || exam.questions.length <= 1) return exam;
              const filtered = exam.questions.filter((item) => item.q !== targetToRemove.q);
              if (filtered.length !== exam.questions.length && filtered.length > 0) {
                updatedAny = true;
                return { ...exam, questions: filtered };
              }
              return exam;
            });
            if (updatedAny) {
              saveSampleMockExams(next);
              return next;
            }
            return prev;
          });
        }
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function handleResetDefaultBank() {
    setConfirmModal({
      isOpen: true,
      title: "Khôi phục đề gốc?",
      message:
        "Tất cả các câu hỏi bạn đã thêm hoặc chỉnh sửa sẽ quay về bộ đề mặc định ban đầu.",
      cancelLabel: "Hủy",
      confirmLabel: "Khôi phục",
      confirmTone: "danger",
      onConfirm: () => {
        const fresh = cloneDefaultBank();
        setQuestionBank(fresh);
        saveQuestionBank(fresh);
        resetOlympicSampleMathQuestions();
        resetSampleMockExams();
        setSampleMockExams(loadSampleMockExams(fresh));
        resetCustomLessonExercises();
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  function handleMinimumQuestionsNotice() {
    setConfirmModal({
      isOpen: true,
      title: "Không thể xóa thêm",
      message: "Mỗi môn cần có tối thiểu 30 câu hỏi để tạo thành một đề thi hoàn chỉnh.",
      cancelLabel: "Đóng",
      confirmLabel: "Đã hiểu",
      confirmTone: "primary",
      onConfirm: () => setConfirmModal((m) => ({ ...m, isOpen: false })),
    });
  }

  function handleRequestClearHistory() {
    setConfirmModal({
      isOpen: true,
      title: "Xóa toàn bộ bảng thành tích?",
      message: "Các kết quả luyện tập đã lưu trên thiết bị này sẽ bị xóa vĩnh viễn.",
      cancelLabel: "Giữ lại",
      confirmLabel: "Xóa lịch sử",
      confirmTone: "danger",
      onConfirm: () => {
        setHistory([]);
        saveExamHistory([]);
        setPaperLastScores({});
        clearPaperExamLastScores();
        setConfirmModal((m) => ({ ...m, isOpen: false }));
      },
    });
  }

  if (!authToken || !authUser) {
    return (
      <>
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          message={confirmModal.message}
          cancelLabel={confirmModal.cancelLabel}
          confirmLabel={confirmModal.confirmLabel}
          confirmTone={confirmModal.confirmTone}
          onCancel={() => {
            playSound("click", soundEnabled);
            setConfirmModal((m) => ({ ...m, isOpen: false }));
          }}
          onConfirm={confirmModal.onConfirm}
        />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f8fc] text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-6 sm:px-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateSafely("home")}
            className="text-base font-black tracking-tight text-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:text-xl"
          >
            Violympic Lớp 1
          </button>

          {/* Zone 2: Clean Single-line Nav Links (Desktop & Tablet >= sm) */}
          <nav className="hidden sm:flex items-center gap-6 lg:gap-8" aria-label="Điều hướng chính">
            <button
              type="button"
              onClick={() => navigateSafely("home")}
              className={`text-sm font-bold whitespace-nowrap shrink-0 transition-colors hover:text-sky-700 ${
                screen === "home" ? "text-sky-700 underline underline-offset-4" : "text-slate-600"
              }`}
            >
              Chọn môn
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  navigateSafely(screen === "quiz" ? "home" : screen, () =>
                    handleOpenManager("math")
                  )
                }
                className="text-sm font-bold text-slate-600 whitespace-nowrap shrink-0 transition-colors hover:text-sky-700"
              >
                Kho câu hỏi
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateSafely("history")}
              className={`text-sm font-bold whitespace-nowrap shrink-0 transition-colors hover:text-sky-700 ${
                screen === "history"
                  ? "text-sky-700 underline underline-offset-4"
                  : "text-slate-600"
              }`}
            >
              Thành tích
            </button>
          </nav>

          {/* Zone 3: Account Badge, Sound & Logout */}
          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2.5">
            <div
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-extrabold whitespace-nowrap sm:min-h-10 sm:px-3 ${
                isAdmin
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-sky-200 bg-sky-50 text-sky-800"
              }`}
              title={isAdmin ? "Tài khoản phụ huynh (toàn quyền chỉnh sửa)" : "Tài khoản học sinh (vào làm bài thi)"}
            >
              <span>{authUser.displayName}</span>
              <span className="hidden text-[11px] font-bold opacity-80 md:inline">
                · {isAdmin ? "Phụ huynh" : "Học sinh"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
              className="btn-tactile inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 sm:min-h-10 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-sky-600" />
                  <span className="hidden lg:inline">Âm thanh: Bật</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" />
                  <span className="hidden lg:inline">Âm thanh: Tắt</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRequestLogout}
              aria-label="Đăng xuất"
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 whitespace-nowrap shrink-0 sm:min-h-10 sm:px-3 sm:py-2 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Tabs (< sm, keeps sticky bar <= 93px total) */}
        <nav
          className={`grid border-t border-slate-100 sm:hidden ${
            isAdmin ? "grid-cols-3" : "grid-cols-2"
          }`}
          aria-label="Điều hướng di động"
        >
          <button
            type="button"
            onClick={() => navigateSafely("home")}
            className={`min-h-10 px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
              screen === "home"
                ? "border-b-2 border-sky-600 bg-sky-50/70 text-sky-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Chọn môn
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() =>
                navigateSafely(screen === "quiz" ? "home" : screen, () =>
                  handleOpenManager("math")
                )
              }
              className="min-h-10 border-x border-slate-100 px-2 text-xs font-extrabold text-slate-600 whitespace-nowrap transition-colors hover:bg-slate-50"
            >
              Kho câu hỏi
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateSafely("history")}
            className={`min-h-10 px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
              !isAdmin ? "border-l border-slate-100" : ""
            } ${
              screen === "history"
                ? "border-b-2 border-sky-600 bg-sky-50/70 text-sky-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Thành tích
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-3 py-4 sm:px-6 sm:py-8">
        {screen === "home" && (
          <HomeScreen
            isAdmin={isAdmin}
            questionBank={questionBank}
            history={history}
            sampleMockExams={sampleMockExams}
            onStartQuiz={startQuiz}
            onStartSampleMockExam={startSampleMockExam}
            onOpenSampleExamComposer={isAdmin ? handleOpenSampleExamComposer : undefined}
            onDeleteSampleMockExam={isAdmin ? handleDeleteSampleMockExam : undefined}
            onStartTermQuiz={(subject, term) => startTermExam(subject, term, "home")}
            onOpenManager={handleOpenManager}
            onOpenHistory={() => {
              playSound("click", soundEnabled);
              setScreen("history");
            }}
            onOpenVocab={() => {
              playSound("click", soundEnabled);
              setVocabInitialOnlyHard(false);
              setScreen("vocab");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartVocabQuiz={() => startVocabQuiz(ENGLISH_GRADE1_VOCAB_ENTRIES, false)}
            onOpenSentences={() => {
              playSound("click", soundEnabled);
              setScreen("sentences");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartSentenceQuiz={() =>
              startSentenceQuiz(ENGLISH_GRADE1_SENTENCE_ENTRIES, false)
            }
            onOpenMathLearn={() => {
              playSound("click", soundEnabled);
              setScreen("mathLearn");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenVietnameseLearn={() => {
              playSound("click", soundEnabled);
              setScreen("vietnameseLearn");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            hardVocabCount={hardVocabWords.length}
            onOpenHardVocab={() => {
              playSound("click", soundEnabled);
              setVocabInitialOnlyHard(true);
              setScreen("vocab");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            customPaperExams={customPaperExams}
            onOpenPaperComposer={
              isAdmin ? (subject) => handleOpenPaperComposer("library", subject) : undefined
            }
          />
        )}

        {screen === "vocab" && (
          <VocabReviewScreen
            onBackHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
            onSwitchToSentences={() => {
              playSound("click", soundEnabled);
              setScreen("sentences");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartVocabQuiz={(entries) => startVocabQuiz(entries, true)}
            onStartEnglishTermExam={(term) => startTermExam("english", term)}
            onPlayClickSound={() => playSound("click", soundEnabled)}
            hardWords={hardVocabWords}
            onToggleHardWord={handleToggleHardVocabWord}
            onClearHardWords={handleClearHardVocabWords}
            initialOnlyHard={vocabInitialOnlyHard}
            onConsumeInitialOnlyHard={() => setVocabInitialOnlyHard(false)}
          />
        )}

        {screen === "sentences" && (
          <SentenceReviewScreen
            onBackHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
            onSwitchToVocab={() => {
              playSound("click", soundEnabled);
              setScreen("vocab");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartSentenceQuiz={(entries) => startSentenceQuiz(entries, true)}
            onPlayClickSound={() => playSound("click", soundEnabled)}
          />
        )}

        {screen === "mathLearn" && (
          <MathLearnScreen
            onBackHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
            onSwitchToVietnamese={() => {
              playSound("click", soundEnabled);
              setScreen("vietnameseLearn");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartMathQuiz={() => startQuiz("math")}
            onStartLessonExercise={(lessonId, lessonTitle) =>
              startLessonExercise("math", lessonId, lessonTitle)
            }
            onStartTermExam={(term) => startTermExam("math", term, "mathLearn")}
            customPaperExams={customPaperExams}
            onOpenPaperComposer={
              isAdmin ? () => handleOpenPaperComposer("library", "math") : undefined
            }
            onPlayClickSound={() => playSound("click", soundEnabled)}
          />
        )}

        {screen === "vietnameseLearn" && (
          <VietnameseLearnScreen
            onBackHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
            onSwitchToMath={() => {
              playSound("click", soundEnabled);
              setScreen("mathLearn");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartVietnameseQuiz={() => startQuiz("vietnamese")}
            onStartLessonExercise={(lessonId, lessonTitle) =>
              startLessonExercise("vietnamese", lessonId, lessonTitle)
            }
            onStartTermExam={(term) => startTermExam("vietnamese", term, "vietnameseLearn")}
            customPaperExams={customPaperExams}
            onOpenPaperComposer={
              isAdmin ? () => handleOpenPaperComposer("library", "vietnamese") : undefined
            }
            onPlayClickSound={() => playSound("click", soundEnabled)}
          />
        )}

        {screen === "paperExam" && activePaperExam && (
          <PaperExamScreen
            exam={activePaperExam}
            examsInTerm={getPaperExamsBySubjectTerm(
              customPaperExams,
              activePaperExam.subject,
              activePaperExam.term
            )}
            lastScoresByExamId={getResolvedPaperLastScores()}
            canEditExam={isAdmin}
            hasCustomOverride={
              isBuiltinPaperExamId(activePaperExam.id) &&
              customPaperExams.some((item) => item.id === activePaperExam.id)
            }
            onSelectExam={(nextExam) => setActivePaperExam(nextExam)}
            onOpenComposer={
              isAdmin
                ? (mode, targetExam) =>
                    handleOpenPaperComposer(
                      mode,
                      (targetExam ?? activePaperExam).subject,
                      targetExam ?? activePaperExam
                    )
                : undefined
            }
            onUpdateExam={isAdmin ? handleUpdatePaperExamInPlace : undefined}
            onResetBuiltinExam={isAdmin ? handleResetBuiltinPaperExam : undefined}
            onDeleteCustomExam={isAdmin ? handleRequestDeleteCustomPaperExam : undefined}
            onBack={() => {
              setScreen(paperReturnScreen);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onCompletePaperExam={handleCompletePaperExam}
            onPlayClickSound={() => playSound("click", soundEnabled)}
            onPlaySelectSound={() => playSound("select", soundEnabled)}
          />
        )}

        {screen === "quiz" && (
          <QuizScreen
            subject={currentSubject}
            quizTitle={activeQuizTitle ?? undefined}
            quizSessionId={quizSessionId}
            questions={quizQuestions}
            userAnswers={userAnswers}
            currentIndex={currentIndex}
            timeRemaining={timeRemaining}
            autoNext={autoNext}
            onToggleAutoNext={setAutoNext}
            onJumpToQuestion={(idx) => {
              if (autoNextTimerRef.current !== null) {
                window.clearTimeout(autoNextTimerRef.current);
                autoNextTimerRef.current = null;
              }
              playSound("click", soundEnabled);
              setCurrentIndex(idx);
            }}
            onAnswerChange={handleAnswerChange}
            onPrev={() => {
              if (currentIndex > 0) {
                if (autoNextTimerRef.current !== null) {
                  window.clearTimeout(autoNextTimerRef.current);
                  autoNextTimerRef.current = null;
                }
                playSound("click", soundEnabled);
                setCurrentIndex((i) => i - 1);
              }
            }}
            onNext={() => {
              if (currentIndex < quizQuestions.length - 1) {
                if (autoNextTimerRef.current !== null) {
                  window.clearTimeout(autoNextTimerRef.current);
                  autoNextTimerRef.current = null;
                }
                playSound("click", soundEnabled);
                setCurrentIndex((i) => i + 1);
              }
            }}
            onRequestSubmit={handleRequestSubmit}
            canEditQuestion={isAdmin}
            onEditCurrentQuestion={handleOpenLiveQuestionEdit}
            onUpdateCurrentQuestion={handleUpdateCurrentQuestionInPlace}
            onAddQuestion={handleOpenLiveQuestionAdd}
            onDeleteCurrentQuestion={handleRequestDeleteCurrentExamQuestion}
            onInlineEditingChange={setIsInlineEditing}
            canFreeNavigate={isAdmin}
            canPreviewAnswer={isAdmin}
          />
        )}

        {screen === "result" && (
          <ResultScreen
            subject={currentSubject}
            quizTitle={activeQuizTitle ?? undefined}
            retryLabel={activeLessonExercise ? "Làm lại bài tập" : undefined}
            questions={quizQuestions}
            userAnswers={userAnswers}
            timeUsedSeconds={timeUsedSeconds}
            onRetry={() => {
              if (activeSampleExamId) {
                const matchedSample = sampleMockExams.find(
                  (item) => item.id === activeSampleExamId
                );
                if (matchedSample) {
                  startSampleMockExam(matchedSample);
                } else {
                  startQuiz(currentSubject);
                }
              } else if (activeLessonExercise) {
                startLessonExercise(
                  activeLessonExercise.subject,
                  activeLessonExercise.lessonId,
                  activeLessonExercise.title
                );
              } else if (hasModifiedActiveQuiz && quizQuestions.length > 0) {
                playSound("click", soundEnabled);
                if (autoNextTimerRef.current !== null) {
                  window.clearTimeout(autoNextTimerRef.current);
                  autoNextTimerRef.current = null;
                }
                const reprepared = quizQuestions.map(prepareExamQuestion);
                setQuizSessionId((id) => id + 1);
                setQuizQuestions(reprepared);
                setUserAnswers(new Array(reprepared.length).fill(null));
                setCurrentIndex(0);
                setTimeRemaining(EXAM_DURATION_SECONDS);
                setScreen("quiz");
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else if (activeTermExam) {
                startTermExam(activeTermExam.subject, activeTermExam.term);
              } else if (activeSentenceIds && activeSentenceIds.length > 0) {
                const matchedSentences = ENGLISH_GRADE1_SENTENCE_ENTRIES.filter((e) =>
                  activeSentenceIds.includes(e.id)
                );
                startSentenceQuiz(
                  matchedSentences.length > 0
                    ? matchedSentences
                    : ENGLISH_GRADE1_SENTENCE_ENTRIES,
                  activeSentenceCoverAll
                );
              } else if (activeVocabWords && activeVocabWords.length > 0) {
                const matchedEntries = ENGLISH_GRADE1_VOCAB_ENTRIES.filter((e) =>
                  activeVocabWords.includes(e.word)
                );
                startVocabQuiz(
                  matchedEntries.length > 0 ? matchedEntries : ENGLISH_GRADE1_VOCAB_ENTRIES,
                  activeVocabCoverAll
                );
              } else {
                startQuiz(currentSubject);
              }
            }}
            onGoHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
          />
        )}

        {screen === "history" && (
          <HistoryScreen
            history={history}
            canClearHistory={isAdmin}
            onBackHome={() => {
              playSound("click", soundEnabled);
              setScreen("home");
            }}
            onRequestClearHistory={handleRequestClearHistory}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center text-xs font-semibold text-slate-500">
        Violympic Lớp 1 · Sân chơi rèn luyện tư duy Toán, Tiếng Việt và Tiếng Anh
      </footer>

      {/* Modals */}
      {isAdmin && (
        <QuestionManagerModal
          isOpen={managerOpen}
          initialSubject={managerSubject}
          questionBank={questionBank}
          directEditTarget={liveEditTarget}
          onSaveDirectEdit={handleSaveLiveEditedQuestion}
          onClose={() => {
            playSound("click", soundEnabled);
            setManagerOpen(false);
            setLiveEditTarget(null);
          }}
          onSaveQuestion={handleSaveQuestion}
          onImportQuestions={handleImportQuestions}
          onDeleteQuestion={handleDeleteQuestion}
          onResetDefault={handleResetDefaultBank}
          onNotifyMinimumError={handleMinimumQuestionsNotice}
          onPlaySelectSound={() => playSound("select", soundEnabled)}
        />
      )}

      {isAdmin && (
        <PaperExamComposerModal
          isOpen={paperComposer.isOpen}
          initialMode={paperComposer.mode}
          initialSubject={paperComposer.subject}
          initialSourceExam={paperComposer.sourceExam}
          customExams={customPaperExams}
          onClose={() => {
            playSound("click", soundEnabled);
            setPaperComposer((prev) => ({ ...prev, isOpen: false }));
          }}
          onSaveExam={handleSaveCustomPaperExam}
          onOpenExam={(exam) => {
            playSound("click", soundEnabled);
            setPaperComposer((prev) => ({ ...prev, isOpen: false }));
            setActivePaperExam(exam);
            if (screen !== "mathLearn" && screen !== "vietnameseLearn" && screen !== "paperExam") {
              setPaperReturnScreen("home");
            } else if (screen === "mathLearn" || screen === "vietnameseLearn") {
              setPaperReturnScreen(screen);
            }
            setScreen("paperExam");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onDeleteExam={handleRequestDeleteCustomPaperExam}
          onResetBuiltinExam={handleResetBuiltinPaperExam}
          onPlayClickSound={() => playSound("click", soundEnabled)}
        />
      )}

      {isAdmin && (
        <SampleMockExamModal
          isOpen={sampleComposer.isOpen}
          initialSubject={sampleComposer.subject}
          editingExam={sampleComposer.editingExam}
          existingExams={sampleMockExams}
          questionBank={questionBank}
          onClose={() => {
            playSound("click", soundEnabled);
            setSampleComposer((prev) => ({ ...prev, isOpen: false, editingExam: null }));
          }}
          onSaveExam={handleSaveSampleMockExam}
          onPlayClickSound={() => playSound("click", soundEnabled)}
        />
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        cancelLabel={confirmModal.cancelLabel}
        confirmLabel={confirmModal.confirmLabel}
        confirmTone={confirmModal.confirmTone}
        onCancel={() => {
          playSound("click", soundEnabled);
          setConfirmModal((m) => ({ ...m, isOpen: false }));
        }}
        onConfirm={confirmModal.onConfirm}
      />
    </div>
  );
}
