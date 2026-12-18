import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CopyPlus,
  Dices,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { EXAM_TERM_META, EXAM_TERM_ORDER } from "../data/curriculumQuizPack";
import {
  clonePaperExamAsTemplate,
  getAllPaperExams,
  isBuiltinPaperExamId,
  PaperChainTask,
  PaperDiagramId,
  PaperEssayTask,
  PaperExamDefinition,
  PaperFillGridTask,
  PaperFruitColor,
  PaperMatchingTask,
  PaperMcqItem,
  PaperPictureCompareTask,
  PaperPictureCountTask,
  PaperPictureEquationTask,
  PaperTomatoColorTask,
  PictureEquationSubject,
} from "../data/paperExams";
import { CoreSubjectId, ExamTerm, ImageCrop } from "../types/quiz";
import { QuestionIllustration } from "./QuestionIllustration";

interface PaperExamComposerModalProps {
  isOpen: boolean;
  initialMode: "library" | "new" | "clone" | "edit";
  initialSubject: Exclude<CoreSubjectId, "english">;
  initialSourceExam?: PaperExamDefinition;
  customExams: PaperExamDefinition[];
  onClose: () => void;
  onSaveExam: (exam: PaperExamDefinition, isEditingExisting: boolean, openAfterSave: boolean) => void;
  onOpenExam: (exam: PaperExamDefinition) => void;
  onDeleteExam: (exam: PaperExamDefinition) => void;
  onResetBuiltinExam?: (examId: string) => void;
  onPlayClickSound?: () => void;
}

const DIAGRAM_OPTIONS: Array<{ value: "" | PaperDiagramId; label: string }> = [
  { value: "", label: "Không có hình vẽ" },
  { value: "triangle-count-9", label: "Hình đếm tam giác (9 hình)" },
  { value: "triangle-count-5", label: "Hình đếm tam giác (5 hình)" },
  { value: "triangle-count-3", label: "Hình đếm tam giác (3 hình)" },
  { value: "house-geometry", label: "Hình ngôi nhà tam giác" },
  { value: "clock-9", label: "Đồng hồ chỉ 9 giờ" },
  { value: "ruler-pencil", label: "Thước đo bút chì (8 cm)" },
];

const FRUIT_SUBJECT_OPTIONS: Array<{ value: PictureEquationSubject; label: string }> = [
  { value: "fish", label: "Con cá" },
  { value: "strawberry", label: "Quả dâu tây" },
  { value: "apple", label: "Quả táo" },
  { value: "flower", label: "Bông hoa" },
  { value: "star", label: "Ngôi sao" },
];

function evaluateSimpleExpr(expr: string): number | null {
  const clean = expr.trim().replace(/\s+/g, "");
  if (/^\d+$/.test(clean)) return Number(clean);
  const addMatch = clean.match(/^(\d+)\+(\d+)$/);
  if (addMatch) return Number(addMatch[1]) + Number(addMatch[2]);
  const subMatch = clean.match(/^(\d+)-(\d+)$/);
  if (subMatch) return Number(subMatch[1]) - Number(subMatch[2]);
  return null;
}

function recomputeFruitStats(task: PaperTomatoColorTask): PaperTomatoColorTask {
  const vals = task.tomatoes.map((t) => t.value);
  const minValue = vals.length > 0 ? Math.min(...vals) : 0;
  const maxValue = vals.length > 0 ? Math.max(...vals) : 0;

  let equalValue = task.equalValue;
  if (task.equalColor !== null) {
    const counts = new Map<number, number>();
    for (const v of vals) {
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    const repeated = Array.from(counts.entries()).find(([, c]) => c >= 2);
    equalValue = repeated ? repeated[0] : equalValue;
  }

  const shapeLabel = task.fruitShape === "lemon" ? "quả chanh" : "quả cà chua";
  const minColor = task.minColor ?? "green";
  const maxColor = task.maxColor ?? "red";
  const colorLabel = (c: PaperFruitColor) =>
    c === "green"
      ? "màu xanh"
      : c === "red"
      ? "màu đỏ"
      : c === "yellow"
      ? "màu vàng"
      : "màu cam";

  const promptHtmlParts: PaperTomatoColorTask["promptHtmlParts"] = [
    { text: "Tô " },
    { text: colorLabel(minColor), color: minColor },
    { text: ` vào ${shapeLabel} có kết quả nhỏ nhất, tô ` },
    { text: colorLabel(maxColor), color: maxColor },
    { text: ` vào ${shapeLabel} có kết quả lớn nhất` },
  ];
  if (task.equalColor !== null && typeof equalValue === "number") {
    const eqColor = task.equalColor ?? "orange";
    promptHtmlParts.push(
      { text: ". Tô " },
      { text: colorLabel(eqColor), color: eqColor },
      { text: ` vào 2 ${shapeLabel} có kết quả giống nhau` }
    );
  }

  return {
    ...task,
    minValue,
    maxValue,
    equalValue: task.equalColor === null ? undefined : equalValue,
    promptHtmlParts,
  };
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randomizeMathVariant(draft: PaperExamDefinition): PaperExamDefinition {
  const next: PaperExamDefinition = JSON.parse(JSON.stringify(draft));
  const maxRange = next.term === "gk2" || next.term === "ck2" ? 50 : 10;

  next.mcqItems = next.mcqItems.map((item, idx) => {
    if (item.diagramId) return item;

    if (idx === 0 && /chẵn/i.test(item.prompt)) {
      const evens = [2, 4, 6, 8];
      const odds = [1, 3, 5, 7, 9];
      const evenPick = evens[randInt(0, evens.length - 1)];
      const oddPicks = shuffleArr(odds).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...oddPicks];
      opts.splice(ansIdx, 0, evenPick);
      return {
        ...item,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `Số chẵn là ${evenPick} (chia hết cho 2).`,
      };
    }

    if (idx === 1 && /lẻ/i.test(item.prompt)) {
      const evens = [0, 2, 4, 6, 8, 10];
      const odds = [1, 3, 5, 7, 9];
      const oddPick = odds[randInt(0, odds.length - 1)];
      const evenPicks = shuffleArr(evens).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...evenPicks];
      opts.splice(ansIdx, 0, oddPick);
      return {
        ...item,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `Số lẻ là ${oddPick}.`,
      };
    }

    if (/lớn hơn\s+\d+\s+và\s+nhỏ hơn\s+\d+/i.test(item.prompt)) {
      const mid = randInt(2, 8);
      const low = mid - 1;
      const high = mid + 1;
      const wrongPool = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== mid)).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...wrongPool];
      opts.splice(ansIdx, 0, mid);
      return {
        ...item,
        prompt: `Trong các số dưới đây, số nào là số lớn hơn ${low} và nhỏ hơn ${high}`,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `Số vừa lớn hơn ${low} vừa nhỏ hơn ${high} là ${mid}.`,
      };
    }

    if (/>.*>/.test(item.prompt)) {
      const mid = randInt(2, 8);
      const high = mid + 1;
      const low = mid - 1;
      const wrongPool = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== mid)).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...wrongPool];
      opts.splice(ansIdx, 0, mid);
      return {
        ...item,
        prompt: `Điền số thích hợp vào chỗ chấm  ${high} > ........ > ${low}`,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `Số vừa bé hơn ${high} vừa lớn hơn ${low} là ${mid}.`,
      };
    }

    if (/<.*</.test(item.prompt)) {
      const mid = randInt(2, 8);
      const low = mid - 1;
      const high = mid + 1;
      const wrongPool = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== mid)).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...wrongPool];
      opts.splice(ansIdx, 0, mid);
      return {
        ...item,
        prompt: `Điền số thích hợp vào chỗ chấm:  ${low} < ............. < ${high}`,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `Số vừa lớn hơn ${low} vừa bé hơn ${high} là ${mid}.`,
      };
    }

    if (/bé đến lớn|lớn đến bé/.test(item.prompt)) {
      const nums = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5);
      const asc = [...nums].sort((a, b) => a - b).join(", ");
      const desc = [...nums].sort((a, b) => b - a).join(", ");
      const mixed = [...nums].join(", ");
      const wantDesc = /lớn đến bé/.test(item.prompt);
      const correctStr = wantDesc ? desc : asc;
      const otherStr = wantDesc ? asc : desc;
      const rawOpts = shuffleArr([correctStr, otherStr, mixed]);
      const ansIdx = rawOpts.indexOf(correctStr);
      return {
        ...item,
        prompt: `Các số: ${nums.join(", ")} được xếp theo thứ tự từ ${
          wantDesc ? "lớn đến bé" : "bé đến lớn"
        } là:`,
        options: rawOpts,
        answer: ansIdx,
        explanation: `Thứ tự đúng: ${correctStr}.`,
      };
    }

    if (/=/.test(item.prompt) && /-/.test(item.prompt)) {
      const target = randInt(2, 6);
      const a1 = randInt(target + 1, 10);
      const b1 = a1 - target;
      const a2 = randInt(target + 1, 10);
      const b2 = a2 - target;
      const wrong = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== b2)).slice(0, 3);
      const ansIdx = randInt(0, 3);
      const opts = [...wrong];
      opts.splice(ansIdx, 0, b2);
      return {
        ...item,
        prompt: `Số cần điền vào phép tính  ${a1} - ${b1} = ${a2} - ..........  là:`,
        options: opts.map(String),
        answer: ansIdx,
        explanation: `${a1} - ${b1} = ${target}, nên ${a2} - ${b2} = ${target}.`,
      };
    }

    return item;
  });

  next.essayTasks = next.essayTasks.map((task) => {
    if (task.kind === "chain") {
      let cur = randInt(3, maxRange === 10 ? 8 : 30);
      const startValue = cur;
      const steps = task.steps.map((_, idx) => {
        const goUp = idx % 2 === 0 ? cur < maxRange - 2 : cur <= 2;
        const delta = goUp
          ? randInt(1, Math.min(maxRange === 10 ? 5 : 20, maxRange - cur))
          : randInt(1, Math.min(maxRange === 10 ? 6 : 20, cur));
        cur = goUp ? cur + delta : cur - delta;
        return {
          operatorLabel: `${goUp ? "+" : "-"} ${delta}`,
          expected: String(cur),
        };
      });
      return {
        ...task,
        startValue,
        steps,
        explanation: steps.map((s) => `${s.operatorLabel} → ${s.expected}`).join("; "),
      };
    }

    if (task.kind === "fill-grid") {
      const updatedRows = task.rows.map((row) => {
        const textPart = row.parts[0];
        if (textPart?.type === "text" && row.parts.length === 2 && row.parts[1].type === "blank") {
          const a = randInt(4, maxRange === 10 ? 10 : 50);
          const b = randInt(1, Math.min(a, maxRange === 10 ? 5 : 25));
          const mid = a - b;
          const isThreeTerm = /\+.*-|-\s*\d+\s*[-+]/.test(textPart.text);
          if (isThreeTerm) {
            const c = randInt(1, Math.min(5, maxRange - mid));
            const useAdd = Math.random() > 0.45 && mid + c <= maxRange;
            const finalVal = useAdd ? mid + c : Math.max(0, mid - (mid >= c ? c : mid));
            const finalC = useAdd ? c : mid >= c ? c : mid;
            const exprText = `${a} - ${b} ${useAdd ? "+" : "-"} ${finalC} =`;
            return {
              ...row,
              parts: [
                { type: "text" as const, text: exprText },
                {
                  ...row.parts[1],
                  accepted: [String(finalVal)],
                  displayAnswer: String(finalVal),
                },
              ],
            };
          }
          const addMode = Math.random() > 0.5 && a + b <= maxRange;
          const res = addMode ? a + b : a - b;
          return {
            ...row,
            parts: [
              { type: "text" as const, text: `${a} ${addMode ? "+" : "-"} ${b} =` },
              {
                ...row.parts[1],
                accepted: [String(res)],
                displayAnswer: String(res),
              },
            ],
          };
        }
        return row;
      });
      return {
        ...task,
        rows: updatedRows,
        explanation: "Học sinh thực hiện tính nhẩm từ trái sang phải.",
      };
    }

    if (task.kind === "tomato-color") {
      const hasExpr = task.tomatoes.some((t) => /[+-]/.test(t.expr));
      if (!hasExpr) {
        const picked = shuffleArr([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, task.tomatoes.length);
        const tomatoes = task.tomatoes.map((t, i) => ({
          ...t,
          expr: String(picked[i]),
          value: picked[i],
        }));
        return recomputeFruitStats({ ...task, tomatoes });
      }
      const uniqueTargets = shuffleArr([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const equalVal = uniqueTargets[0];
      const vals = [equalVal, equalVal, ...uniqueTargets.slice(1, task.tomatoes.length - 1)];
      const shuffledVals = shuffleArr(vals);
      const tomatoes = task.tomatoes.map((t, i) => {
        const v = shuffledVals[i];
        const useAdd = v >= 2 && Math.random() > 0.45;
        let expr = String(v);
        if (useAdd) {
          const a = randInt(1, v - 1);
          expr = `${a} + ${v - a}`;
        } else {
          const b = randInt(1, Math.max(1, 10 - v));
          expr = `${v + b} - ${b}`;
        }
        return { ...t, expr, value: v };
      });
      return recomputeFruitStats({ ...task, tomatoes });
    }

    if (task.kind === "picture-compare") {
      const panels = task.panels.map((p) => {
        const left = randInt(1, 5);
        let right = randInt(1, 5);
        if (left === right) right = left === 5 ? 3 : left + 1;
        const sign: ">" | "<" = left > right ? ">" : "<";
        return {
          ...p,
          leftCount: left,
          rightCount: right,
          expectedLeft: String(left),
          expectedSign: sign,
          expectedRight: String(right),
        };
      });
      return {
        ...task,
        panels,
        explanation: panels
          .map((p) => `${p.expectedLeft} ${p.expectedSign} ${p.expectedRight}`)
          .join("; "),
      };
    }

    if (task.kind === "picture-equation") {
      const panels = task.panels.map((p) => {
        if (p.mode === "subtract") {
          const total = randInt(5, 9);
          const crossed = randInt(1, total - 1);
          return {
            ...p,
            totalOrLeft: total,
            crossedOrRight: crossed,
            expectedA: String(total),
            expectedOp: "-" as const,
            expectedB: String(crossed),
            expectedResult: String(total - crossed),
          };
        }
        const left = randInt(2, 5);
        const right = randInt(1, 5);
        return {
          ...p,
          totalOrLeft: left,
          crossedOrRight: right,
          expectedA: String(left),
          expectedOp: "+" as const,
          expectedB: String(right),
          expectedResult: String(left + right),
        };
      });
      return {
        ...task,
        panels,
        explanation: panels
          .map((p) => `${p.expectedA} ${p.expectedOp} ${p.expectedB} = ${p.expectedResult}`)
          .join("; "),
      };
    }

    return task;
  });

  return next;
}

export function PaperExamComposerModal({
  isOpen,
  initialMode,
  initialSubject,
  initialSourceExam,
  customExams,
  onClose,
  onSaveExam,
  onOpenExam,
  onDeleteExam,
  onResetBuiltinExam,
  onPlayClickSound,
}: PaperExamComposerModalProps) {
  const allExams = useMemo(() => getAllPaperExams(customExams), [customExams]);
  const overriddenIds = useMemo(
    () => new Set(customExams.filter((e) => isBuiltinPaperExamId(e.id)).map((e) => e.id)),
    [customExams]
  );

  const [tab, setTab] = useState<"library" | "editor">("library");
  const [filterSubject, setFilterSubject] = useState<"all" | "math" | "vietnamese">("all");
  const [filterTerm, setFilterTerm] = useState<"all" | ExamTerm>("all");

  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [templateId, setTemplateId] = useState<string>("");
  const [draft, setDraft] = useState<PaperExamDefinition | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isTemplatePickerOpen, setIsTemplatePickerOpen] = useState(false);

  function handlePickTemplateMcq(item: PaperMcqItem) {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev) return prev;
      const nextNum = prev.mcqItems.length + prev.essayTasks.length + 1;
      const newItem: PaperMcqItem = {
        ...item,
        id: `mcq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        numberLabel: `Bài ${nextNum}`,
      };
      return { ...prev, mcqItems: [...prev.mcqItems, newItem] };
    });
  }

  function handlePickTemplateEssay(task: PaperEssayTask) {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev) return prev;
      const nextNum = prev.mcqItems.length + prev.essayTasks.length + 1;
      const newTask: PaperEssayTask = {
        ...task,
        id: `essay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        numberLabel: `Bài ${nextNum}`,
      } as PaperEssayTask;
      return { ...prev, essayTasks: [...prev.essayTasks, newTask] };
    });
  }

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    setFilterSubject(initialSubject);
    setFilterTerm("all");

    const defaultSource =
      initialSourceExam ??
      allExams.find((e) => e.subject === initialSubject) ??
      allExams[0];

    if (initialMode === "library") {
      setTab("library");
      setIsEditingExisting(false);
      if (defaultSource) {
        setTemplateId(defaultSource.id);
        setDraft(
          clonePaperExamAsTemplate(
            defaultSource,
            customExams.filter((e) => e.subject === defaultSource.subject).length
          )
        );
      }
    } else if (initialMode === "edit" && initialSourceExam) {
      setTab("editor");
      setIsEditingExisting(true);
      setTemplateId(initialSourceExam.id);
      setDraft(JSON.parse(JSON.stringify(initialSourceExam)));
    } else {
      setTab("editor");
      setIsEditingExisting(false);
      if (defaultSource) {
        setTemplateId(defaultSource.id);
        setDraft(
          clonePaperExamAsTemplate(
            defaultSource,
            customExams.filter((e) => e.subject === defaultSource.subject).length
          )
        );
      }
    }
  }, [isOpen, initialMode, initialSubject, initialSourceExam, allExams, customExams]);

  if (!isOpen) return null;

  const filteredLibrary = allExams.filter((exam) => {
    if (filterSubject !== "all" && exam.subject !== filterSubject) return false;
    if (filterTerm !== "all" && exam.term !== filterTerm) return false;
    return true;
  });

  const totalDraftPoints = draft
    ? draft.mcqItems.reduce((s, i) => s + i.points, 0) +
      draft.essayTasks.reduce((s, t) => s + t.points, 0)
    : 0;

  function handleStartCloneFrom(source: PaperExamDefinition) {
    onPlayClickSound?.();
    setIsEditingExisting(false);
    setTemplateId(source.id);
    setDraft(
      clonePaperExamAsTemplate(
        source,
        customExams.filter((e) => e.subject === source.subject).length
      )
    );
    setErrorMsg("");
    setTab("editor");
  }

  function handleStartEditExisting(source: PaperExamDefinition) {
    onPlayClickSound?.();
    setIsEditingExisting(true);
    setTemplateId(source.id);
    setDraft(JSON.parse(JSON.stringify(source)));
    setErrorMsg("");
    setTab("editor");
  }

  function handleApplyTemplateSelect(selectedId: string) {
    setTemplateId(selectedId);
    const found = allExams.find((e) => e.id === selectedId);
    if (!found) return;
    onPlayClickSound?.();
    setIsEditingExisting(false);
    setDraft(
      clonePaperExamAsTemplate(
        found,
        customExams.filter((e) => e.subject === found.subject).length
      )
    );
    setErrorMsg("");
  }

  function updateMcqItem(index: number, patch: Partial<PaperMcqItem>) {
    setDraft((prev) => {
      if (!prev) return prev;
      const items = [...prev.mcqItems];
      items[index] = { ...items[index], ...patch };
      return { ...prev, mcqItems: items };
    });
  }

  function addMcqItem() {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev) return prev;
      const nextNum = prev.mcqItems.length + 1;
      const newItem: PaperMcqItem = {
        id: `mcq-${Date.now()}-${nextNum}`,
        numberLabel: `Bài ${nextNum}`,
        prompt:
          prev.subject === "math"
            ? "Điền số thích hợp vào chỗ chấm: 5 + 3 = ........"
            : "Chọn từ viết đúng chính tả:",
        points: 1,
        options:
          prev.subject === "math"
            ? ["6", "7", "8", "9"]
            : ["con cá", "kon cá", "con ká", "côn cá"],
        answer: prev.subject === "math" ? 2 : 0,
        explanation: "Kiểm tra kỹ trước khi khoanh đáp án nhé.",
      };
      return { ...prev, mcqItems: [...prev.mcqItems, newItem] };
    });
  }

  function removeMcqItem(idx: number) {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev || prev.mcqItems.length <= 1) return prev;
      const items = prev.mcqItems.filter((_, i) => i !== idx);
      return { ...prev, mcqItems: items };
    });
  }

  function updateEssayTask(index: number, nextTask: PaperEssayTask) {
    setDraft((prev) => {
      if (!prev) return prev;
      const tasks = [...prev.essayTasks];
      tasks[index] = nextTask;
      return { ...prev, essayTasks: tasks };
    });
  }

  function addEssayTask(kind: PaperEssayTask["kind"]) {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev) return prev;
      const num = prev.mcqItems.length + prev.essayTasks.length + 1;
      const baseId = `essay-${Date.now()}-${num}`;
      let created: PaperEssayTask;

      if (kind === "chain") {
        created = {
          kind: "chain",
          id: baseId,
          numberLabel: `Bài ${num}`,
          prompt: "Điền số thích hợp vào chỗ chấm",
          points: 2,
          startValue: 5,
          steps: [
            { operatorLabel: "+ 3", expected: "8" },
            { operatorLabel: "- 4", expected: "4" },
            { operatorLabel: "+ 5", expected: "9" },
            { operatorLabel: "- 2", expected: "7" },
          ],
          explanation: "5 + 3 = 8; 8 - 4 = 4; 4 + 5 = 9; 9 - 2 = 7.",
        };
      } else if (kind === "tomato-color") {
        created = recomputeFruitStats({
          kind: "tomato-color",
          id: baseId,
          numberLabel: `Bài ${num}`,
          fruitShape: "lemon",
          promptHtmlParts: [],
          points: 1.5,
          tomatoes: [
            { id: "f1", expr: "3", value: 3 },
            { id: "f2", expr: "9", value: 9 },
            { id: "f3", expr: "2", value: 2 },
            { id: "f4", expr: "1", value: 1 },
            { id: "f5", expr: "6", value: 6 },
            { id: "f6", expr: "7", value: 7 },
          ],
          minColor: "green",
          maxColor: "yellow",
          equalColor: null,
          minValue: 1,
          maxValue: 9,
          explanation: "Số nhỏ nhất là 1 tô màu xanh; số lớn nhất là 9 tô màu vàng.",
        });
      } else if (kind === "picture-compare") {
        created = {
          kind: "picture-compare",
          id: baseId,
          numberLabel: `Bài ${num}`,
          prompt: "Nhìn hình, điền số và dấu (>, <, = ) thích hợp vào ô trống",
          points: 1.5,
          panels: [
            {
              id: "p1",
              label: "Hình 1",
              leftCount: 2,
              rightCount: 4,
              leftEmoji: "🍦",
              rightEmoji: "🍦",
              divider: "|",
              expectedLeft: "2",
              expectedSign: "<",
              expectedRight: "4",
            },
            {
              id: "p2",
              label: "Hình 2",
              leftCount: 5,
              rightCount: 3,
              leftEmoji: "🍧",
              rightEmoji: "🍧",
              divider: "/",
              expectedLeft: "5",
              expectedSign: ">",
              expectedRight: "3",
            },
          ],
          explanation: "Hình 1: 2 < 4. Hình 2: 5 > 3.",
        };
      } else if (kind === "picture-equation") {
        created = {
          kind: "picture-equation",
          id: baseId,
          numberLabel: `Bài ${num}`,
          prompt: "Viết phép tính thích hợp vào chỗ trống",
          points: 1.5,
          panels: [
            {
              id: "pe1",
              label: "Hình 1",
              subject: "fish",
              mode: "subtract",
              totalOrLeft: 7,
              crossedOrRight: 2,
              expectedA: "7",
              expectedOp: "-",
              expectedB: "2",
              expectedResult: "5",
            },
            {
              id: "pe2",
              label: "Hình 2",
              subject: "apple",
              mode: "add",
              totalOrLeft: 3,
              crossedOrRight: 4,
              expectedA: "3",
              expectedOp: "+",
              expectedB: "4",
              expectedResult: "7",
            },
          ],
          explanation: "Hình 1: 7 - 2 = 5. Hình 2: 3 + 4 = 7.",
        };
      } else {
        created = {
          kind: "fill-grid",
          id: baseId,
          numberLabel: `Bài ${num}`,
          prompt: "Điền số thích hợp vào chỗ chấm",
          points: 2,
          columns: 3,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "8 - 3 =" },
                { type: "blank", blankId: "a", accepted: ["5"], displayAnswer: "5", width: "sm" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "4 + 5 =" },
                { type: "blank", blankId: "b", accepted: ["9"], displayAnswer: "9", width: "sm" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "10 - 6 =" },
                { type: "blank", blankId: "c", accepted: ["4"], displayAnswer: "4", width: "sm" },
              ],
            },
          ],
          explanation: "8 - 3 = 5; 4 + 5 = 9; 10 - 6 = 4.",
        };
      }

      return { ...prev, essayTasks: [...prev.essayTasks, created] };
    });
  }

  function removeEssayTask(idx: number) {
    onPlayClickSound?.();
    setDraft((prev) => {
      if (!prev || prev.essayTasks.length <= 1) return prev;
      return {
        ...prev,
        essayTasks: prev.essayTasks.filter((_, i) => i !== idx),
      };
    });
  }

  function validateAndSave(openAfterSave: boolean) {
    if (!draft) return;
    if (!draft.examHeading.trim() || !draft.subjectSubtitle.trim()) {
      setErrorMsg("Vui lòng nhập đầy đủ tiêu đề kỳ thi và tên đề.");
      return;
    }
    if (draft.mcqItems.some((m) => !m.prompt.trim() || m.options.some((o) => !o.trim()))) {
      setErrorMsg("Vui lòng điền đầy đủ nội dung câu hỏi và các đáp án ở phần Trắc nghiệm.");
      return;
    }

    const keepAsBuiltinOverride = isEditingExisting && isBuiltinPaperExamId(draft.id);
    const cleaned: PaperExamDefinition = {
      ...draft,
      examHeading: draft.examHeading.trim(),
      subjectSubtitle: draft.subjectSubtitle.trim(),
      isCustom: !keepAsBuiltinOverride,
      createdAt: draft.createdAt ?? new Date().toISOString(),
    };
    onSaveExam(cleaned, isEditingExisting, openAfterSave);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paper-composer-title"
    >
      <div className="flex h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h3
              id="paper-composer-title"
              className="text-base font-extrabold text-slate-900 sm:text-xl"
            >
              Kho đề thi giấy &amp; Soạn đề tương tự
            </h3>
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              Chọn đề có sẵn để làm, hoặc nhân bản từ bất kỳ đề mẫu nào để soạn thêm đề mới.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ quản lý đề thi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                onPlayClickSound?.();
                setTab("library");
              }}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                tab === "library"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Danh sách đề ({allExams.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlayClickSound?.();
                setTab("editor");
              }}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                tab === "editor"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Plus className="h-4 w-4" />
              <span>{isEditingExisting ? "Đang sửa đề" : "Soạn đề mới / Tương tự"}</span>
            </button>
          </div>

          {tab === "library" && (
            <button
              type="button"
              onClick={() => {
                const base =
                  allExams.find((e) => e.subject === initialSubject) ?? allExams[0];
                if (base) handleStartCloneFrom(base);
              }}
              className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm đề mới</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/60 p-4 sm:p-6">
          {/* TAB 1: EXAM LIBRARY */}
          {tab === "library" && (
            <div className="space-y-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tất cả môn" },
                      { id: "math", label: "Toán Lớp 1" },
                      { id: "vietnamese", label: "Tiếng Việt Lớp 1" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFilterSubject(opt.id)}
                      className={`min-h-8 rounded-lg border px-3 py-1 text-xs font-bold whitespace-nowrap ${
                        filterSubject === opt.id
                          ? "border-sky-600 bg-sky-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterTerm("all")}
                    className={`min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                      filterTerm === "all"
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Mọi kỳ
                  </button>
                  {EXAM_TERM_ORDER.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFilterTerm(t)}
                      className={`min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                        filterTerm === t
                          ? "border-slate-800 bg-slate-800 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {EXAM_TERM_META[t].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* List */}
              <div className="space-y-2.5">
                {filteredLibrary.map((exam) => {
                  const isOverridden = overriddenIds.has(exam.id);
                  return (
                    <div
                      key={exam.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
                          <span className={exam.subject === "math" ? "text-sky-700" : "text-emerald-700"}>
                            {exam.subject === "math" ? "Toán Lớp 1" : "Tiếng Việt Lớp 1"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{EXAM_TERM_META[exam.term].label}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {exam.isCustom
                              ? "Đề tự soạn"
                              : isOverridden
                              ? "Đề gốc (đã chỉnh sửa)"
                              : "Đề mẫu sẵn có"}
                          </span>
                        </div>
                        <h4 className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                          {exam.examHeading} — {exam.subjectSubtitle}
                        </h4>
                        <p className="text-xs font-medium text-slate-500">
                          {exam.mcqItems.length} bài trắc nghiệm · {exam.essayTasks.length} bài tự luận
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditExisting(exam)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Sửa đề</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartCloneFrom(exam)}
                          className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap"
                        >
                          <CopyPlus className="h-3.5 w-3.5" />
                          <span>Soạn đề tương tự</span>
                        </button>

                        {!exam.isCustom && isOverridden && onResetBuiltinExam && (
                          <button
                            type="button"
                            onClick={() => onResetBuiltinExam(exam.id)}
                            title="Khôi phục đề về nội dung mặc định ban đầu"
                            className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Khôi phục gốc</span>
                          </button>
                        )}

                        {exam.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteExam(exam)}
                            aria-label={`Xóa ${exam.subjectSubtitle}`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenExam(exam)}
                          className="btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Mở đề làm bài</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: EDITOR */}
          {tab === "editor" && draft && (
            <div className="space-y-5">
              {/* Template Cloning & Auto-Variation Bar */}
              {!isEditingExisting && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1 space-y-1">
                    <label
                      htmlFor="template-exam-select"
                      className="block text-xs font-extrabold text-sky-900 sm:text-sm"
                    >
                      Chọn đề mẫu để soạn đề có cấu trúc tương tự:
                    </label>
                    <select
                      id="template-exam-select"
                      value={templateId}
                      onChange={(e) => handleApplyTemplateSelect(e.target.value)}
                      className="min-h-10 w-full rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-800 focus:border-sky-600 focus:outline-none"
                    >
                      {allExams.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.subject === "math" ? "Toán" : "Tiếng Việt"} ·{" "}
                          {EXAM_TERM_META[ex.term].label} · {ex.subjectSubtitle}
                        </option>
                      ))}
                    </select>
                  </div>

                  {draft.subject === "math" && (
                    <button
                      type="button"
                      onClick={() => {
                        onPlayClickSound?.();
                        setDraft((prev) => (prev ? randomizeMathVariant(prev) : prev));
                      }}
                      className="btn-tactile inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 sm:self-end sm:text-sm"
                    >
                      <Dices className="h-4 w-4" />
                      <span>Đổi số ngẫu nhiên tương tự</span>
                    </button>
                  )}
                </div>
              )}

              {/* Exam Metadata Card */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    Thông tin chung của đề thi
                  </h4>
                  <span className="text-xs font-extrabold text-sky-700 tabular-nums sm:text-sm">
                    Tổng điểm đề: {totalDraftPoints} / 10 điểm
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">Môn học</label>
                    <select
                      value={draft.subject}
                      onChange={(e) => {
                        const subj = e.target.value as "math" | "vietnamese";
                        setDraft({ ...draft, subject: subj });
                      }}
                      className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800"
                    >
                      <option value="math">Toán Lớp 1</option>
                      <option value="vietnamese">Tiếng Việt Lớp 1</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">Học kỳ</label>
                    <select
                      value={draft.term}
                      onChange={(e) => {
                        const term = e.target.value as ExamTerm;
                        const headingMap: Record<ExamTerm, string> = {
                          gk1: "KIỂM TRA GIỮA KÌ 1",
                          ck1: "KIỂM TRA CUỐI HỌC KÌ 1",
                          gk2: "KIỂM TRA GIỮA HỌC KÌ 2",
                          ck2: "KIỂM TRA CUỐI NĂM HỌC",
                        };
                        setDraft({
                          ...draft,
                          term,
                          examHeading: headingMap[term],
                        });
                      }}
                      className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800"
                    >
                      {EXAM_TERM_ORDER.map((t) => (
                        <option key={t} value={t}>
                          {EXAM_TERM_META[t].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Tiêu đề kỳ kiểm tra
                    </label>
                    <input
                      type="text"
                      value={draft.examHeading}
                      onChange={(e) => setDraft({ ...draft, examHeading: e.target.value })}
                      className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Tên môn &amp; Số đề
                    </label>
                    <input
                      type="text"
                      value={draft.subjectSubtitle}
                      onChange={(e) => setDraft({ ...draft, subjectSubtitle: e.target.value })}
                      placeholder="Ví dụ: MÔN: TOÁN - Đề 8"
                      className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-rose-700"
                    />
                  </div>
                </div>
              </section>

              {/* Section I: MCQ Editor */}
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-rose-700 sm:text-base">
                    I. Trắc nghiệm ({draft.mcqItems.length} bài)
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsTemplatePickerOpen(true)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                    >
                      <span>📥 Thêm từ kho mẫu</span>
                    </button>
                    <button
                      type="button"
                      onClick={addMcqItem}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Thêm bài trắc nghiệm</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {draft.mcqItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.numberLabel}
                            onChange={(e) => updateMcqItem(idx, { numberLabel: e.target.value })}
                            className="h-8 w-20 rounded-lg border border-slate-300 bg-white px-2 text-xs font-extrabold text-slate-900"
                          />
                          <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                            <span>Điểm:</span>
                            <input
                              type="number"
                              step="0.25"
                              min="0.25"
                              max="5"
                              value={item.points}
                              onChange={(e) =>
                                updateMcqItem(idx, { points: Number(e.target.value) || 1 })
                              }
                              className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-xs font-bold"
                            />
                          </label>
                          <select
                            value={item.diagramId ?? ""}
                            onChange={(e) =>
                              updateMcqItem(idx, {
                                diagramId: e.target.value
                                  ? (e.target.value as PaperDiagramId)
                                  : undefined,
                              })
                            }
                            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700"
                          >
                            {DIAGRAM_OPTIONS.map((d) => (
                              <option key={d.value} value={d.value}>
                                {d.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {draft.mcqItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMcqItem(idx)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Xóa</span>
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={item.prompt}
                        onChange={(e) => updateMcqItem(idx, { prompt: e.target.value })}
                        placeholder="Nội dung câu hỏi..."
                        className="min-h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900"
                      />

                      <ImageAttachmentBox
                        image={item.image}
                        imageCrop={item.imageCrop}
                        onChangeImage={(img) => updateMcqItem(idx, { image: img, imageCrop: undefined })}
                      />

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {item.options.map((opt, optIdx) => (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 ${
                              item.answer === optIdx
                                ? "border-emerald-500 bg-emerald-50"
                                : "border-slate-200 bg-white"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`ans-${item.id}`}
                              checked={item.answer === optIdx}
                              onChange={() => updateMcqItem(idx, { answer: optIdx })}
                              aria-label={`Chọn đáp án ${String.fromCharCode(65 + optIdx)} đúng`}
                            />
                            <span className="text-xs font-black text-slate-700">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...item.options];
                                nextOpts[optIdx] = e.target.value;
                                updateMcqItem(idx, { options: nextOpts });
                              }}
                              className="min-w-0 flex-1 bg-transparent text-xs font-bold text-slate-900 focus:outline-none sm:text-sm"
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={item.explanation}
                        onChange={(e) => updateMcqItem(idx, { explanation: e.target.value })}
                        placeholder="Giải thích đáp án..."
                        className="min-h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Section II: Essay Editor */}
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-rose-700 sm:text-base">
                    II. Tự luận ({draft.essayTasks.length} bài)
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => addEssayTask("fill-grid")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      + Điền số / Tính
                    </button>
                    <button
                      type="button"
                      onClick={() => addEssayTask("chain")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      + Chuỗi ô vàng
                    </button>
                    <button
                      type="button"
                      onClick={() => addEssayTask("tomato-color")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      + Tô màu quả
                    </button>
                    <button
                      type="button"
                      onClick={() => addEssayTask("picture-equation")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      + Viết phép tính 5 ô
                    </button>
                    <button
                      type="button"
                      onClick={() => addEssayTask("picture-compare")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      + So sánh hình
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {draft.essayTasks.map((task, tIdx) => (
                    <EssayTaskEditorCard
                      key={task.id}
                      task={task}
                      canRemove={draft.essayTasks.length > 1}
                      onUpdate={(updated) => updateEssayTask(tIdx, updated)}
                      onRemove={() => removeEssayTask(tIdx)}
                    />
                  ))}
                </div>
              </section>

              {errorMsg && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 sm:text-sm">
                  {errorMsg}
                </p>
              )}

              <QuestionTemplatePickerModal
                isOpen={isTemplatePickerOpen}
                allExams={allExams}
                onClose={() => setIsTemplatePickerOpen(false)}
                onPickMcq={handlePickTemplateMcq}
                onPickEssay={handlePickTemplateEssay}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Đóng
          </button>
          {tab === "editor" && draft && (
            <>
              <button
                type="button"
                onClick={() => validateAndSave(false)}
                className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-600 bg-white px-4 py-2 text-sm font-extrabold text-sky-700 hover:bg-sky-50 whitespace-nowrap"
              >
                <Save className="h-4 w-4" />
                <span>Lưu vào kho đề</span>
              </button>
              <button
                type="button"
                onClick={() => validateAndSave(true)}
                className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                <span>Lưu &amp; Mở làm bài ngay</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EssayTaskEditorCard({
  task,
  canRemove,
  onUpdate,
  onRemove,
}: {
  task: PaperEssayTask;
  canRemove: boolean;
  onUpdate: (next: PaperEssayTask) => void;
  onRemove: () => void;
}) {
  const kindLabelMap: Record<PaperEssayTask["kind"], string> = {
    chain: "Chuỗi phép tính ô vàng",
    "tomato-color": "Tô màu quả (Cà chua / Chanh)",
    "picture-compare": "Nhìn hình điền số & dấu >, <, =",
    "picture-equation": "Nhìn hình viết phép tính 5 ô",
    "picture-count": "Nhìn hình đếm số lượng",
    matching: "Nối hình tương ứng",
    "fill-grid": "Điền số / Tính nhẩm / Điền chữ",
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={task.numberLabel}
            onChange={(e) => onUpdate({ ...task, numberLabel: e.target.value })}
            className="h-8 w-20 rounded-lg border border-slate-300 bg-white px-2 text-xs font-extrabold text-slate-900"
          />
          <span className="text-xs font-bold text-sky-700">{kindLabelMap[task.kind]}</span>
          <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
            <span>Điểm:</span>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="5"
              value={task.points}
              onChange={(e) => onUpdate({ ...task, points: Number(e.target.value) || 1.5 })}
              className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-xs font-bold"
            />
          </label>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa bài</span>
          </button>
        )}
      </div>

      {/* Prompt */}
      {task.kind !== "tomato-color" && (
        <input
          type="text"
          value={task.prompt}
          onChange={(e) => onUpdate({ ...task, prompt: e.target.value })}
          placeholder="Đề bài..."
          className="min-h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900"
        />
      )}

      <ImageAttachmentBox
        image={task.image}
        imageCrop={task.imageCrop}
        onChangeImage={(img) => onUpdate({ ...task, image: img, imageCrop: undefined })}
      />

      {/* Specific Editor per Task Kind */}
      {task.kind === "chain" && <ChainTaskEditor task={task} onUpdate={onUpdate} />}
      {task.kind === "fill-grid" && <FillGridTaskEditor task={task} onUpdate={onUpdate} />}
      {task.kind === "tomato-color" && <FruitColorTaskEditor task={task} onUpdate={onUpdate} />}
      {task.kind === "picture-compare" && (
        <PictureCompareTaskEditor task={task} onUpdate={onUpdate} />
      )}
      {task.kind === "picture-equation" && (
        <PictureEquationTaskEditor task={task} onUpdate={onUpdate} />
      )}
      {task.kind === "picture-count" && (
        <PictureCountTaskEditor task={task} onUpdate={onUpdate} />
      )}
      {task.kind === "matching" && (
        <MatchingTaskEditor task={task} onUpdate={onUpdate} />
      )}

      <input
        type="text"
        value={task.explanation}
        onChange={(e) => onUpdate({ ...task, explanation: e.target.value })}
        placeholder="Lời giải / Gợi ý chấm bài..."
        className="min-h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
      />
    </div>
  );
}

function ChainTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperChainTask;
  onUpdate: (next: PaperChainTask) => void;
}) {
  if (task.subChains && task.subChains.length > 0) {
    return (
      <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-2.5">
        {task.subChains.map((sub, subIdx) => (
          <div key={sub.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2">
            <label className="flex flex-col text-[11px] font-bold text-slate-500">
              <span>Nhánh {subIdx + 1} · Số đầu</span>
              <input
                type="number"
                value={sub.startValue}
                onChange={(e) => {
                  const subChains = [...(task.subChains ?? [])];
                  subChains[subIdx] = { ...sub, startValue: Number(e.target.value) || 0 };
                  onUpdate({ ...task, subChains });
                }}
                className="mt-0.5 h-8 w-14 rounded-lg border border-amber-300 bg-amber-50 text-center text-sm font-black"
              />
            </label>
            {sub.steps.map((step, idx) => (
              <div key={idx} className="flex items-end gap-1.5">
                <label className="flex flex-col text-[11px] font-bold text-slate-500">
                  <span>Phép {idx + 1}</span>
                  <input
                    type="text"
                    value={step.operatorLabel}
                    onChange={(e) => {
                      const subChains = [...(task.subChains ?? [])];
                      const steps = [...sub.steps];
                      steps[idx] = { ...steps[idx], operatorLabel: e.target.value };
                      subChains[subIdx] = { ...sub, steps };
                      onUpdate({ ...task, subChains });
                    }}
                    className="mt-0.5 h-8 w-14 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold"
                  />
                </label>
                <label className="flex flex-col text-[11px] font-bold text-slate-500">
                  <span>Kết quả</span>
                  <input
                    type="text"
                    value={step.expected}
                    onChange={(e) => {
                      const subChains = [...(task.subChains ?? [])];
                      const steps = [...sub.steps];
                      steps[idx] = { ...steps[idx], expected: e.target.value };
                      subChains[subIdx] = { ...sub, steps };
                      onUpdate({ ...task, subChains });
                    }}
                    className="mt-0.5 h-8 w-14 rounded-lg border border-emerald-300 bg-emerald-50 text-center text-sm font-black"
                  />
                </label>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
      <label className="flex flex-col text-[11px] font-bold text-slate-500">
        <span>Số đầu</span>
        <input
          type="number"
          value={task.startValue}
          onChange={(e) => onUpdate({ ...task, startValue: Number(e.target.value) || 0 })}
          className="mt-0.5 h-8 w-14 rounded-lg border border-amber-300 bg-amber-50 text-center text-sm font-black"
        />
      </label>

      {task.steps.map((step, idx) => (
        <div key={idx} className="flex items-end gap-1.5">
          <label className="flex flex-col text-[11px] font-bold text-slate-500">
            <span>Phép {idx + 1}</span>
            <input
              type="text"
              value={step.operatorLabel}
              onChange={(e) => {
                const steps = [...task.steps];
                steps[idx] = { ...steps[idx], operatorLabel: e.target.value };
                onUpdate({ ...task, steps });
              }}
              className="mt-0.5 h-8 w-14 rounded-lg border border-slate-300 bg-white text-center text-xs font-bold"
            />
          </label>
          <label className="flex flex-col text-[11px] font-bold text-slate-500">
            <span>Kết quả</span>
            <input
              type="text"
              value={step.expected}
              onChange={(e) => {
                const steps = [...task.steps];
                steps[idx] = { ...steps[idx], expected: e.target.value };
                onUpdate({ ...task, steps });
              }}
              className="mt-0.5 h-8 w-14 rounded-lg border border-emerald-300 bg-emerald-50 text-center text-sm font-black"
            />
          </label>
        </div>
      ))}
    </div>
  );
}

function FillGridTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperFillGridTask;
  onUpdate: (next: PaperFillGridTask) => void;
}) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
          <span>Số cột hiển thị:</span>
          <select
            value={task.columns ?? 2}
            onChange={(e) =>
              onUpdate({ ...task, columns: Number(e.target.value) as 1 | 2 | 3 })
            }
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
          >
            <option value={1}>1 cột</option>
            <option value={2}>2 cột</option>
            <option value={3}>3 cột</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            const nextId = `r-${Date.now()}`;
            onUpdate({
              ...task,
              rows: [
                ...task.rows,
                {
                  id: nextId,
                  parts: [
                    { type: "text", text: "5 + 2 =" },
                    { type: "blank", blankId: nextId, accepted: ["7"], displayAnswer: "7", width: "sm" },
                  ],
                },
              ],
            });
          }}
          className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800 hover:bg-sky-100"
        >
          + Thêm ý
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {task.rows.map((row, rIdx) => (
          <div
            key={row.id}
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5"
          >
            {row.parts.map((part, pIdx) =>
              part.type === "text" ? (
                <input
                  key={`${row.id}-t-${pIdx}`}
                  type="text"
                  value={part.text}
                  onChange={(e) => {
                    const rows = [...task.rows];
                    const parts = [...row.parts];
                    parts[pIdx] = { ...part, text: e.target.value };
                    rows[rIdx] = { ...row, parts };
                    onUpdate({ ...task, rows });
                  }}
                  placeholder="Vế câu / chữ"
                  className="h-8 min-w-20 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-bold"
                />
              ) : (
                <input
                  key={`${row.id}-b-${part.blankId}`}
                  type="text"
                  value={part.displayAnswer}
                  onChange={(e) => {
                    const ans = e.target.value;
                    const rows = [...task.rows];
                    const parts = [...row.parts];
                    const trimmed = ans.trim();
                    const prevOtherAccepted = part.accepted.filter(
                      (a) => a.trim().toLowerCase() !== part.displayAnswer.trim().toLowerCase()
                    );
                    parts[pIdx] = {
                      ...part,
                      displayAnswer: ans,
                      accepted: trimmed ? [trimmed, ...prevOtherAccepted] : prevOtherAccepted,
                    };
                    rows[rIdx] = { ...row, parts };
                    onUpdate({ ...task, rows });
                  }}
                  placeholder="Đáp án"
                  title="Đáp án đúng cho ô trống"
                  className="h-8 w-20 rounded border border-emerald-300 bg-emerald-50 px-2 text-center text-xs font-black"
                />
              )
            )}
            {task.rows.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onUpdate({ ...task, rows: task.rows.filter((_, idx) => idx !== rIdx) })
                }
                aria-label="Xóa dòng"
                className="text-rose-600 hover:text-rose-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FruitColorTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperTomatoColorTask;
  onUpdate: (next: PaperTomatoColorTask) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
        <label className="inline-flex items-center gap-1.5">
          <span>Hình quả:</span>
          <select
            value={task.fruitShape ?? "tomato"}
            onChange={(e) =>
              onUpdate(
                recomputeFruitStats({
                  ...task,
                  fruitShape: e.target.value as "tomato" | "lemon",
                })
              )
            }
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
          >
            <option value="tomato">Quả cà chua</option>
            <option value="lemon">Quả chanh</option>
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5">
          <span>Màu nhỏ nhất:</span>
          <select
            value={task.minColor ?? "green"}
            onChange={(e) =>
              onUpdate(
                recomputeFruitStats({
                  ...task,
                  minColor: e.target.value as PaperFruitColor,
                })
              )
            }
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
          >
            <option value="green">Màu xanh</option>
            <option value="red">Màu đỏ</option>
            <option value="yellow">Màu vàng</option>
            <option value="orange">Màu cam</option>
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5">
          <span>Màu lớn nhất:</span>
          <select
            value={task.maxColor ?? "red"}
            onChange={(e) =>
              onUpdate(
                recomputeFruitStats({
                  ...task,
                  maxColor: e.target.value as PaperFruitColor,
                })
              )
            }
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
          >
            <option value="red">Màu đỏ</option>
            <option value="yellow">Màu vàng</option>
            <option value="green">Màu xanh</option>
            <option value="orange">Màu cam</option>
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5">
          <span>2 quả bằng nhau:</span>
          <select
            value={task.equalColor === null ? "none" : task.equalColor ?? "orange"}
            onChange={(e) => {
              const v = e.target.value;
              onUpdate(
                recomputeFruitStats({
                  ...task,
                  equalColor: v === "none" ? null : (v as PaperFruitColor),
                })
              );
            }}
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
          >
            <option value="none">Không dùng</option>
            <option value="orange">Màu cam</option>
            <option value="yellow">Màu vàng</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
        {task.tomatoes.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center"
          >
            <input
              type="text"
              value={item.expr}
              onChange={(e) => {
                const expr = e.target.value;
                const evaluated = evaluateSimpleExpr(expr);
                const tomatoes = [...task.tomatoes];
                tomatoes[idx] = {
                  ...item,
                  expr,
                  value: evaluated !== null ? evaluated : item.value,
                };
                onUpdate(recomputeFruitStats({ ...task, tomatoes }));
              }}
              className="h-8 w-full rounded border border-slate-300 bg-white text-center text-xs font-black"
            />
            <div className="mt-1 text-[11px] font-bold text-slate-500">
              Giá trị: {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PictureCompareTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperPictureCompareTask;
  onUpdate: (next: PaperPictureCompareTask) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {task.panels.map((p, idx) => (
        <div
          key={p.id}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-bold"
        >
          <span>{p.label}:</span>
          <label className="inline-flex items-center gap-1">
            <span>Trái</span>
            <input
              type="number"
              min="1"
              max="9"
              value={p.leftCount}
              onChange={(e) => {
                const left = Math.max(1, Math.min(9, Number(e.target.value) || 1));
                const sign: ">" | "<" | "=" =
                  left > p.rightCount ? ">" : left < p.rightCount ? "<" : "=";
                const panels = [...task.panels];
                panels[idx] = {
                  ...p,
                  leftCount: left,
                  expectedLeft: String(left),
                  expectedSign: sign,
                };
                onUpdate({ ...task, panels });
              }}
              className="h-8 w-12 rounded border border-slate-300 text-center"
            />
          </label>
          <span>{p.expectedSign}</span>
          <label className="inline-flex items-center gap-1">
            <span>Phải</span>
            <input
              type="number"
              min="1"
              max="9"
              value={p.rightCount}
              onChange={(e) => {
                const right = Math.max(1, Math.min(9, Number(e.target.value) || 1));
                const sign: ">" | "<" | "=" =
                  p.leftCount > right ? ">" : p.leftCount < right ? "<" : "=";
                const panels = [...task.panels];
                panels[idx] = {
                  ...p,
                  rightCount: right,
                  expectedRight: String(right),
                  expectedSign: sign,
                };
                onUpdate({ ...task, panels });
              }}
              className="h-8 w-12 rounded border border-slate-300 text-center"
            />
          </label>
        </div>
      ))}
    </div>
  );
}

function PictureEquationTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperPictureEquationTask;
  onUpdate: (next: PaperPictureEquationTask) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {task.panels.map((p, idx) => {
        const updatePanel = (patch: Partial<typeof p>) => {
          const merged = { ...p, ...patch };
          const totalOrLeft = Math.max(1, Math.min(10, merged.totalOrLeft));
          const crossedOrRight =
            merged.mode === "subtract"
              ? Math.max(1, Math.min(totalOrLeft - 1, merged.crossedOrRight))
              : Math.max(1, Math.min(6, merged.crossedOrRight));
          const res =
            merged.mode === "subtract"
              ? totalOrLeft - crossedOrRight
              : totalOrLeft + crossedOrRight;
          const panels = [...task.panels];
          panels[idx] = {
            ...merged,
            totalOrLeft,
            crossedOrRight,
            expectedA: String(totalOrLeft),
            expectedOp: merged.mode === "subtract" ? "-" : "+",
            expectedB: String(crossedOrRight),
            expectedResult: String(res),
          };
          onUpdate({ ...task, panels });
        };

        return (
          <div
            key={p.id}
            className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-bold"
          >
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={p.subject}
                onChange={(e) =>
                  updatePanel({ subject: e.target.value as PictureEquationSubject })
                }
                className="h-8 rounded border border-slate-300 px-2"
              >
                {FRUIT_SUBJECT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={p.mode}
                onChange={(e) =>
                  updatePanel({ mode: e.target.value as "subtract" | "add" })
                }
                className="h-8 rounded border border-slate-300 px-2"
              >
                <option value="subtract">Trừ (gạch bớt)</option>
                <option value="add">Cộng (hai nhóm)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1">
                <span>{p.mode === "subtract" ? "Tổng số:" : "Nhóm trái:"}</span>
                <input
                  type="number"
                  min="2"
                  max="10"
                  value={p.totalOrLeft}
                  onChange={(e) => updatePanel({ totalOrLeft: Number(e.target.value) || 2 })}
                  className="h-8 w-12 rounded border border-slate-300 text-center"
                />
              </label>

              <label className="inline-flex items-center gap-1">
                <span>{p.mode === "subtract" ? "Gạch bớt:" : "Nhóm phải:"}</span>
                <input
                  type="number"
                  min="1"
                  max="9"
                  value={p.crossedOrRight}
                  onChange={(e) => updatePanel({ crossedOrRight: Number(e.target.value) || 1 })}
                  className="h-8 w-12 rounded border border-slate-300 text-center"
                />
              </label>

              <span className="text-emerald-700">
                → {p.expectedA} {p.expectedOp} {p.expectedB} = {p.expectedResult}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PictureCountTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperPictureCountTask;
  onUpdate: (next: PaperPictureCountTask) => void;
}) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-xs font-bold text-slate-700">Các nhóm đếm hình ảnh:</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {task.groups.map((group: PaperPictureCountTask["groups"][number], idx: number) => (
          <div key={group.id} className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2">
            <input
              type="text"
              value={group.label}
              onChange={(e) => {
                const groups = [...task.groups];
                groups[idx] = { ...groups[idx], label: e.target.value };
                onUpdate({ ...task, groups });
              }}
              className="h-8 flex-1 rounded border border-slate-300 px-2 text-xs font-semibold"
              placeholder="Nhãn nhóm..."
            />
            <select
              value={group.subject}
              onChange={(e) => {
                const groups = [...task.groups];
                groups[idx] = { ...groups[idx], subject: e.target.value as any };
                onUpdate({ ...task, groups });
              }}
              className="h-8 rounded border border-slate-300 px-2 text-xs"
            >
              <option value="apple">Táo</option>
              <option value="banana">Chuối</option>
              <option value="orange">Cam</option>
              <option value="carrot">Cà rốt</option>
            </select>
            <input
              type="number"
              min="1"
              max="10"
              value={group.count}
              onChange={(e) => {
                const groups = [...task.groups];
                groups[idx] = { ...groups[idx], count: Number(e.target.value) || 1 };
                onUpdate({ ...task, groups });
              }}
              className="h-8 w-14 rounded border border-slate-300 text-center text-xs font-bold"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function MatchingTaskEditor({
  task,
  onUpdate,
}: {
  task: PaperMatchingTask;
  onUpdate: (next: PaperMatchingTask) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-slate-700">Hàng trên &amp; đáp án nối đúng:</div>
          {task.topItems.map((top, idx) => (
            <div key={top.id} className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 p-1.5">
              <input
                type="text"
                value={top.label}
                onChange={(e) => {
                  const topItems = [...task.topItems];
                  topItems[idx] = { ...top, label: e.target.value };
                  onUpdate({ ...task, topItems });
                }}
                className="h-8 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-bold"
              />
              <select
                value={top.acceptedTargetIds[0] ?? ""}
                onChange={(e) => {
                  const topItems = [...task.topItems];
                  topItems[idx] = {
                    ...top,
                    acceptedTargetIds: e.target.value ? [e.target.value] : [],
                  };
                  onUpdate({ ...task, topItems });
                }}
                className="h-8 rounded border border-emerald-300 bg-emerald-50 px-2 text-xs font-bold text-emerald-900"
              >
                {task.bottomItems.map((b) => (
                  <option key={b.id} value={b.id}>
                    Nối → {b.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-slate-700">Hàng dưới (nhãn đáp án):</div>
          {task.bottomItems.map((b, idx) => (
            <div key={b.id} className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 p-1.5">
              <span className="text-[11px] font-bold text-slate-500">Ô {idx + 1}:</span>
              <input
                type="text"
                value={b.label}
                onChange={(e) => {
                  const bottomItems = [...task.bottomItems];
                  bottomItems[idx] = { ...b, label: e.target.value };
                  onUpdate({ ...task, bottomItems });
                }}
                className="h-8 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-bold"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function processImageFile(
  blob: Blob,
  onResult: (dataUrl: string) => void
) {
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
        onResult(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } else {
        onResult(rawDataUrl);
      }
    };
    img.onerror = () => {
      onResult(rawDataUrl);
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(blob);
}

function ImageAttachmentBox({
  image,
  imageCrop,
  onChangeImage,
}: {
  image?: string;
  imageCrop?: ImageCrop;
  onChangeImage: (img?: string) => void;
}) {
  const [pasteNote, setPasteNote] = useState("");

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            processImageFile(blob, (url) => {
              onChangeImage(url);
              setPasteNote("Đã dán hình ảnh từ bộ nhớ tạm thành công!");
            });
            return;
          }
        }
      }
    }
  }

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file, (url) => {
      onChangeImage(url);
      setPasteNote("Đã tải ảnh lên thành công!");
    });
    e.target.value = "";
  }

  return (
    <div
      onPaste={handlePaste}
      className="space-y-2 rounded-lg border border-dashed border-slate-300 bg-white p-2.5 text-xs focus-visible:outline-2 focus-visible:outline-sky-600"
      tabIndex={0}
      title="Click vào đây rồi nhấn Ctrl+V để dán ảnh từ clipboard"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-slate-700">Hình minh họa (Copy &amp; Dán / Tải lên):</span>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer rounded border border-sky-300 bg-sky-50 px-2.5 py-1 font-extrabold text-sky-800 hover:bg-sky-100">
            <span>Chọn file ảnh...</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => onChangeImage(undefined)}
              className="rounded border border-rose-200 bg-rose-50 px-2 py-1 font-bold text-rose-700 hover:bg-rose-100"
            >
              Xóa ảnh
            </button>
          )}
        </div>
      </div>

      {pasteNote && <p className="font-semibold text-emerald-700">{pasteNote}</p>}

      {image ? (
        <div className="relative overflow-hidden rounded-md border border-slate-200 bg-slate-900/5 p-2">
          <QuestionIllustration image={image} imageCrop={imageCrop} alt="Hình minh họa" />
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 italic">
          Mẹo: Click vào khung này rồi nhấn <strong className="font-bold text-slate-700">Ctrl + V</strong> để dán trực tiếp ảnh đề thi từ clipboard vào câu hỏi.
        </p>
      )}
    </div>
  );
}

function QuestionTemplatePickerModal({
  isOpen,
  allExams,
  onClose,
  onPickMcq,
  onPickEssay,
}: {
  isOpen: boolean;
  allExams: PaperExamDefinition[];
  onClose: () => void;
  onPickMcq: (item: PaperMcqItem) => void;
  onPickEssay: (task: PaperEssayTask) => void;
}) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<"all" | "math" | "vietnamese">("all");

  if (!isOpen) return null;

  const allTemplates: Array<{
    type: "mcq" | "essay";
    examTitle: string;
    subject: string;
    item: PaperMcqItem | PaperEssayTask;
  }> = [];

  for (const ex of allExams) {
    const title = `${ex.examHeading} - ${ex.subjectSubtitle}`;
    for (const m of ex.mcqItems) {
      allTemplates.push({ type: "mcq", examTitle: title, subject: ex.subject, item: m });
    }
    for (const t of ex.essayTasks) {
      allTemplates.push({ type: "essay", examTitle: title, subject: ex.subject, item: t });
    }
  }

  const filtered = allTemplates.filter((t) => {
    if (subjectFilter !== "all" && t.subject !== subjectFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const prompt = ("prompt" in t.item ? t.item.prompt : JSON.stringify(t.item)).toLowerCase();
      const label = t.item.numberLabel.toLowerCase();
      const exam = t.examTitle.toLowerCase();
      if (!prompt.includes(q) && !label.includes(q) && !exam.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-black text-slate-900 sm:text-lg">
            📥 Thêm câu hỏi từ kho mẫu (Tách mẫu câu đề thi)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo nội dung, số bài, đề thi..."
            className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900"
          />
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as any)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700"
          >
            <option value="all">Tất cả môn</option>
            <option value="math">Môn Toán</option>
            <option value="vietnamese">Môn Tiếng Việt</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm font-semibold text-slate-500">
              Không tìm thấy mẫu câu hỏi phù hợp.
            </p>
          ) : (
            filtered.map((t, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-all hover:border-sky-300 hover:shadow-sm"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-black uppercase text-sky-800">
                      {t.type === "mcq" ? "Trắc nghiệm" : "Tự luận"}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">{t.examTitle}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    <span className="font-extrabold text-sky-700">{t.item.numberLabel}:</span>{" "}
                    {"prompt" in t.item ? t.item.prompt : (t.item as any).promptHtmlParts?.[0]?.text || t.item.kind}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (t.type === "mcq") {
                      onPickMcq(JSON.parse(JSON.stringify(t.item)));
                    } else {
                      onPickEssay(JSON.parse(JSON.stringify(t.item)));
                    }
                    onClose();
                  }}
                  className="btn-tactile inline-flex h-9 items-center gap-1 rounded-xl bg-sky-600 px-4 text-xs font-extrabold text-white hover:bg-sky-700 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm vào đề</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

