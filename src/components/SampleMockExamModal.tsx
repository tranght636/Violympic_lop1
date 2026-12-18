import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  buildSampleMockQuestionsFromBank,
  cloneQuestionItem,
  QUESTIONS_PER_EXAM,
  SampleMockExam,
  SampleMockSubject,
  shuffleArray,
  SUBJECT_META,
} from "../data/defaultQuestions";
import { Question, QuestionBank } from "../types/quiz";

interface SampleMockExamModalProps {
  isOpen: boolean;
  initialSubject: SampleMockSubject;
  editingExam?: SampleMockExam | null;
  existingExams: SampleMockExam[];
  questionBank: QuestionBank;
  onClose: () => void;
  onSaveExam: (exam: SampleMockExam, openAfterSave: boolean) => void;
  onPlayClickSound?: () => void;
}

function getDefaultNewTitle(
  subject: SampleMockSubject,
  existingExams: SampleMockExam[]
): string {
  const count = existingExams.filter((item) => item.subject === subject).length;
  return `Đề Mẫu Chuẩn ${count + 1}`;
}

export function SampleMockExamModal({
  isOpen,
  initialSubject,
  editingExam,
  existingExams,
  questionBank,
  onClose,
  onSaveExam,
  onPlayClickSound,
}: SampleMockExamModalProps) {
  const [subject, setSubject] = useState<SampleMockSubject>(initialSubject);
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [cloneSourceId, setCloneSourceId] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftQuestion, setDraftQuestion] = useState<Question | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQText, setNewQText] = useState("");
  const [newVisual, setNewVisual] = useState("");
  const [newOptions, setNewOptions] = useState<[string, string, string, string]>([
    "",
    "",
    "",
    "",
  ]);
  const [newAnswer, setNewAnswer] = useState<number>(0);
  const [newExplanation, setNewExplanation] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const subjectExams = useMemo(
    () => existingExams.filter((item) => item.subject === subject),
    [existingExams, subject]
  );

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setEditingIndex(null);
    setDraftQuestion(null);
    setShowAddForm(false);
    setNewQText("");
    setNewVisual("");
    setNewOptions(["", "", "", ""]);
    setNewAnswer(0);
    setNewExplanation("");

    if (editingExam) {
      setSubject(editingExam.subject);
      setTitle(editingExam.title);
      setQuestions(editingExam.questions.map(cloneQuestionItem));
      setCloneSourceId("");
    } else {
      const targetSub = initialSubject;
      setSubject(targetSub);
      setTitle(getDefaultNewTitle(targetSub, existingExams));
      setQuestions(buildSampleMockQuestionsFromBank(questionBank, targetSub, QUESTIONS_PER_EXAM));
      setCloneSourceId("");
    }
  }, [isOpen, initialSubject, editingExam]);

  if (!isOpen) return null;

  function handleChangeSubject(nextSub: SampleMockSubject) {
    if (editingExam) return;
    onPlayClickSound?.();
    setSubject(nextSub);
    setTitle(getDefaultNewTitle(nextSub, existingExams));
    setQuestions(buildSampleMockQuestionsFromBank(questionBank, nextSub, QUESTIONS_PER_EXAM));
    setEditingIndex(null);
    setDraftQuestion(null);
    setCloneSourceId("");
    setErrorMsg(null);
  }

  function handleRandom30FromBank() {
    onPlayClickSound?.();
    const generated = buildSampleMockQuestionsFromBank(questionBank, subject, QUESTIONS_PER_EXAM);
    setQuestions(generated);
    setEditingIndex(null);
    setDraftQuestion(null);
    setErrorMsg(null);
  }

  function handlePadTo30() {
    onPlayClickSound?.();
    const needed = QUESTIONS_PER_EXAM - questions.length;
    if (needed <= 0) return;
    const existingSet = new Set(questions.map((q) => q.q));
    const unused = shuffleArray(questionBank[subject]).filter((q) => !existingSet.has(q.q));
    const fallback = shuffleArray(questionBank[subject]);
    const pool = [...unused, ...fallback];
    if (pool.length === 0) return;

    const additions: Question[] = [];
    for (let i = 0; i < needed; i++) {
      additions.push(cloneQuestionItem(pool[i % pool.length]));
    }
    setQuestions((prev) => [...prev, ...additions]);
    setErrorMsg(null);
  }

  function handleApplyCloneSource() {
    if (!cloneSourceId) return;
    const found = existingExams.find((item) => item.id === cloneSourceId);
    if (!found) return;
    onPlayClickSound?.();
    setQuestions(found.questions.map(cloneQuestionItem));
    setEditingIndex(null);
    setDraftQuestion(null);
    setErrorMsg(null);
  }

  function handleSwapQuestion(idx: number) {
    onPlayClickSound?.();
    const pool = questionBank[subject];
    if (!pool || pool.length === 0) return;
    const currentText = questions[idx]?.q;
    const existingSet = new Set(questions.map((q) => q.q));
    const unused = shuffleArray(pool).filter((q) => !existingSet.has(q.q));
    const candidates =
      unused.length > 0
        ? unused
        : shuffleArray(pool).filter((q) => q.q !== currentText);
    const replacement = candidates[0] ?? pool[0];
    setQuestions((prev) =>
      prev.map((item, i) => (i === idx ? cloneQuestionItem(replacement) : item))
    );
    if (editingIndex === idx) {
      setEditingIndex(null);
      setDraftQuestion(null);
    }
  }

  function handleDeleteQuestionAt(idx: number) {
    if (questions.length <= 1) {
      setErrorMsg("Đề thi cần giữ lại ít nhất 1 câu hỏi.");
      return;
    }
    onPlayClickSound?.();
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
    if (editingIndex === idx) {
      setEditingIndex(null);
      setDraftQuestion(null);
    } else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }
    setErrorMsg(null);
  }

  function handleStartEditQuestion(idx: number) {
    onPlayClickSound?.();
    if (editingIndex === idx) {
      setEditingIndex(null);
      setDraftQuestion(null);
      return;
    }
    setEditingIndex(idx);
    setDraftQuestion(cloneQuestionItem(questions[idx]));
  }

  function handleSaveInlineQuestion() {
    if (editingIndex === null || !draftQuestion) return;
    if (!draftQuestion.q.trim()) {
      setErrorMsg("Nội dung câu hỏi không được để trống.");
      return;
    }
    onPlayClickSound?.();
    const cleaned: Question = {
      ...draftQuestion,
      q: draftQuestion.q.trim(),
      visual: draftQuestion.visual?.trim() || undefined,
      explanation: draftQuestion.explanation.trim(),
      options: draftQuestion.options.map((opt) => opt.trim()) as [
        string,
        string,
        string,
        string,
      ],
    };
    setQuestions((prev) => prev.map((item, i) => (i === editingIndex ? cleaned : item)));
    setEditingIndex(null);
    setDraftQuestion(null);
    setErrorMsg(null);
  }

  function handleAddNewQuestion() {
    if (!newQText.trim()) {
      setErrorMsg("Vui lòng nhập nội dung câu hỏi mới.");
      return;
    }
    if (newOptions.some((opt) => !opt.trim())) {
      setErrorMsg("Vui lòng nhập đủ 4 đáp án A, B, C, D cho câu hỏi mới.");
      return;
    }
    onPlayClickSound?.();
    const created: Question = {
      q: newQText.trim(),
      visual: newVisual.trim() || undefined,
      questionType: "choice",
      options: newOptions.map((o) => o.trim()) as [string, string, string, string],
      answer: newAnswer,
      explanation:
        newExplanation.trim() ||
        `Đáp án đúng là ${newOptions[newAnswer].trim()}.`,
    };
    setQuestions((prev) => [...prev, created]);
    setNewQText("");
    setNewVisual("");
    setNewOptions(["", "", "", ""]);
    setNewAnswer(0);
    setNewExplanation("");
    setShowAddForm(false);
    setErrorMsg(null);
  }

  function handleSubmit(openAfterSave: boolean) {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg("Vui lòng nhập tên cho đề thi mẫu.");
      return;
    }
    if (questions.length === 0) {
      setErrorMsg("Đề thi cần có ít nhất 1 câu hỏi.");
      return;
    }
    onPlayClickSound?.();
    const exam: SampleMockExam = {
      id:
        editingExam?.id ??
        `custom-sample-${subject}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subject,
      title: cleanTitle,
      questions: questions.map(cloneQuestionItem),
      isBuiltin: editingExam?.isBuiltin ?? false,
      createdAt: editingExam?.createdAt ?? new Date().toISOString(),
    };
    onSaveExam(exam, openAfterSave);
  }

  const isComplete30 = questions.length === QUESTIONS_PER_EXAM;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-mock-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="sample-mock-modal-title"
              className="text-base font-black text-slate-900 sm:text-lg"
            >
              {editingExam
                ? `Sửa đề mẫu chuẩn · ${SUBJECT_META[subject].title}`
                : "Tạo đề thi thử mẫu chuẩn (30 câu)"}
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Chọn ngẫu nhiên 30 câu từ kho, sao chép từ đề sẵn có hoặc tự soạn từng câu hỏi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onPlayClickSound?.();
              onClose();
            }}
            aria-label="Đóng trình tạo đề mẫu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {/* Subject & Title */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-slate-600">
                Môn thi Violympic
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["math", "vietnamese"] as SampleMockSubject[]).map((sub) => {
                  const active = subject === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      disabled={Boolean(editingExam)}
                      onClick={() => handleChangeSubject(sub)}
                      className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                        active
                          ? sub === "math"
                            ? "border-sky-600 bg-sky-600 text-white"
                            : "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      } disabled:cursor-not-allowed disabled:opacity-80`}
                    >
                      {SUBJECT_META[sub].title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="sample-exam-title-input"
                className="mb-1.5 block text-xs font-extrabold text-slate-600"
              >
                Tên đề thi mẫu
              </label>
              <input
                id="sample-exam-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Đề Mẫu Chuẩn 2"
                className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Preset / Quick Actions Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRandom30FromBank}
                className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-extrabold text-sky-700 hover:bg-sky-50"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Chọn ngẫu nhiên 30 câu từ kho</span>
              </button>

              {questions.length < QUESTIONS_PER_EXAM && (
                <button
                  type="button"
                  onClick={handlePadTo30}
                  className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Tự động bù đủ 30 câu</span>
                </button>
              )}

              {subjectExams.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    value={cloneSourceId}
                    onChange={(e) => setCloneSourceId(e.target.value)}
                    aria-label="Chọn đề mẫu để sao chép"
                    className="min-h-9 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700"
                  >
                    <option value="">-- Sao chép từ đề mẫu --</option>
                    {subjectExams.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.questions.length} câu)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!cloneSourceId}
                    onClick={handleApplyCloneSource}
                    className="btn-tactile inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Chép</span>
                  </button>
                </div>
              )}
            </div>

            <div
              className={`rounded-xl border px-3 py-1 text-xs font-black tabular-nums ${
                isComplete30
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {questions.length} / {QUESTIONS_PER_EXAM} câu
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Question List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Danh sách câu hỏi trong đề ({questions.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  setShowAddForm((prev) => !prev);
                }}
                className="btn-tactile inline-flex min-h-8 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showAddForm ? "Đóng form thêm câu" : "Thêm câu hỏi mới"}</span>
              </button>
            </div>

            {showAddForm && (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="text-xs font-black text-emerald-800">
                  Thêm câu hỏi trắc nghiệm mới vào cuối đề
                </div>
                <textarea
                  rows={2}
                  value={newQText}
                  onChange={(e) => setNewQText(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={newVisual}
                  onChange={(e) => setNewVisual(e.target.value)}
                  placeholder="Minh họa / gợi ý hiển thị (không bắt buộc, ví dụ: 🍎🍎 + 🍎 = ?)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {newOptions.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="new-sample-q-answer"
                        checked={newAnswer === optIdx}
                        onChange={() => setNewAnswer(optIdx)}
                        title={`Đáp án ${String.fromCharCode(65 + optIdx)}`}
                        className="h-4 w-4 accent-emerald-600"
                      />
                      <span className="text-xs font-black text-slate-600">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...newOptions] as [string, string, string, string];
                          next[optIdx] = e.target.value;
                          setNewOptions(next);
                        }}
                        placeholder={`Đáp án ${String.fromCharCode(65 + optIdx)}`}
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <input
                  type="text"
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Giải thích đáp án (không bắt buộc)..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNewQuestion}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Thêm vào đề</span>
                  </button>
                </div>
              </div>
            )}

            <div className="max-h-[44vh] space-y-2 overflow-y-auto pr-1">
              {questions.map((item, idx) => {
                const isEditing = editingIndex === idx && draftQuestion !== null;
                const typeLabel =
                  item.questionType === "essay"
                    ? "Tự luận"
                    : item.questionType === "arrange"
                    ? "Sắp xếp"
                    : item.questionType === "fill"
                    ? "Điền từ"
                    : "Trắc nghiệm";

                return (
                  <div
                    key={`${idx}-${item.q.slice(0, 24)}`}
                    className="rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-black text-slate-700 tabular-nums">
                            Câu {idx + 1}
                          </span>
                          <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                            {typeLabel}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 sm:text-sm">{item.q}</p>
                        {item.questionType !== "essay" && item.questionType !== "arrange" && (
                          <p className="text-[11px] font-medium text-slate-500">
                            Đáp án đúng:{" "}
                            <span className="font-bold text-emerald-700">
                              {item.options[item.answer] ?? ""}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditQuestion(idx)}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>{isEditing ? "Đóng" : "Sửa"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwapQuestion(idx)}
                          title="Đổi câu hỏi ngẫu nhiên khác từ kho"
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Đổi câu</span>
                        </button>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestionAt(idx)}
                            title="Xóa câu hỏi này khỏi đề"
                            className="inline-flex min-h-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && draftQuestion && (
                      <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-500">
                            Nội dung câu hỏi
                          </label>
                          <textarea
                            rows={2}
                            value={draftQuestion.q}
                            onChange={(e) =>
                              setDraftQuestion({ ...draftQuestion, q: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                          />
                        </div>

                        {draftQuestion.questionType !== "essay" &&
                          draftQuestion.questionType !== "arrange" && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {draftQuestion.options.map((opt, optIdx) => (
                                <div key={optIdx} className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`edit-sample-ans-${idx}`}
                                    checked={draftQuestion.answer === optIdx}
                                    onChange={() =>
                                      setDraftQuestion({ ...draftQuestion, answer: optIdx })
                                    }
                                    className="h-4 w-4 accent-sky-600"
                                  />
                                  <span className="text-xs font-black text-slate-600">
                                    {String.fromCharCode(65 + optIdx)}.
                                  </span>
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => {
                                      const nextOpts = [...draftQuestion.options] as [
                                        string,
                                        string,
                                        string,
                                        string,
                                      ];
                                      nextOpts[optIdx] = e.target.value;
                                      setDraftQuestion({ ...draftQuestion, options: nextOpts });
                                    }}
                                    className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-500">
                            Giải thích đáp án
                          </label>
                          <input
                            type="text"
                            value={draftQuestion.explanation}
                            onChange={(e) =>
                              setDraftQuestion({
                                ...draftQuestion,
                                explanation: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-sky-500 focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingIndex(null);
                              setDraftQuestion(null);
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveInlineQuestion}
                            className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-sky-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Cập nhật câu này</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-slate-50/90 px-4 py-3.5 sm:px-6">
          <div className="text-xs font-medium text-slate-500">
            {!isComplete30 &&
              `Gợi ý: Bạn có thể bấm "Tự động bù đủ 30 câu" để đủ chuẩn ${QUESTIONS_PER_EXAM} câu.`}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onPlayClickSound?.();
                onClose();
              }}
              className="btn-tactile min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:text-sm"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="btn-tactile min-h-10 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-extrabold text-sky-700 hover:bg-sky-100 sm:text-sm"
            >
              Lưu đề
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 sm:text-sm"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Lưu &amp; Thi ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
