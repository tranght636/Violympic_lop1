import { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CopyPlus,
  Eraser,
  FileCheck2,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { formatDuration, getMedalForScore } from "../data/defaultQuestions";
import {
  PaperChainTask,
  PaperDiagramId,
  PaperEssayTask,
  PaperExamDefinition,
  PaperFillGridTask,
  PaperFruitColor,
  PaperLastScoreEntry,
  PaperMatchingTask,
  PaperMcqItem,
  PaperPictureCompareTask,
  PaperPictureCountTask,
  PaperPictureEquationTask,
  PaperTomatoColorTask,
  PictureEquationSubject,
} from "../data/paperExams";
import { QuestionIllustration } from "./QuestionIllustration";
import { SpeakIconButton } from "./SpeakIconButton";

export interface PaperExamResultPayload {
  examId?: string;
  score: number;
  total: number;
  timeUsedSeconds: number;
  label: string;
}

interface PaperExamScreenProps {
  exam: PaperExamDefinition;
  examsInTerm?: PaperExamDefinition[];
  lastScoresByExamId?: Record<string, PaperLastScoreEntry>;
  canEditExam?: boolean;
  hasCustomOverride?: boolean;
  onSelectExam?: (exam: PaperExamDefinition) => void;
  onOpenComposer?: (mode: "new" | "clone" | "edit", exam?: PaperExamDefinition) => void;
  onUpdateExam?: (updatedExam: PaperExamDefinition) => void;
  onResetBuiltinExam?: (examId: string) => void;
  onDeleteCustomExam?: (exam: PaperExamDefinition) => void;
  onBack: () => void;
  onCompletePaperExam: (result: PaperExamResultPayload) => void;
  onPlayClickSound?: () => void;
  onPlaySelectSound?: () => void;
}

interface CompareValue {
  left: string;
  sign: "" | ">" | "<" | "=";
  right: string;
}

interface EquationValue {
  a: string;
  op: "" | "+" | "-";
  b: string;
  result: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

const COLOR_META: Record<
  PaperFruitColor,
  {
    label: string;
    fillHex: string;
    dotClass: string;
    activeClass: string;
    idleClass: string;
    textClass: string;
  }
> = {
  green: {
    label: "Màu xanh",
    fillHex: "#4ADE80",
    dotClass: "bg-emerald-400",
    activeClass: "border-emerald-700 bg-emerald-500 text-white shadow-xs",
    idleClass: "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50",
    textClass: "text-emerald-600",
  },
  red: {
    label: "Màu đỏ",
    fillHex: "#F87171",
    dotClass: "bg-rose-400",
    activeClass: "border-rose-700 bg-rose-500 text-white shadow-xs",
    idleClass: "border-rose-200 bg-white text-rose-800 hover:bg-rose-50",
    textClass: "text-rose-600",
  },
  orange: {
    label: "Màu cam",
    fillHex: "#FB923C",
    dotClass: "bg-amber-400",
    activeClass: "border-amber-700 bg-amber-500 text-white shadow-xs",
    idleClass: "border-amber-200 bg-white text-amber-900 hover:bg-amber-50",
    textClass: "text-amber-500",
  },
  yellow: {
    label: "Màu vàng",
    fillHex: "#FDE047",
    dotClass: "bg-yellow-300",
    activeClass: "border-yellow-700 bg-yellow-400 text-slate-950 shadow-xs",
    idleClass: "border-yellow-300 bg-white text-yellow-800 hover:bg-yellow-50",
    textClass: "text-amber-500",
  },
};

function normalizeNumericOrText(val: string): string {
  return val.trim().replace(/\s+/g, " ").toLowerCase();
}

function formatVietnameseScore(score: number): string {
  const rounded = Math.round(score * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(".", ",");
}

function getShortExamTabLabel(exam: PaperExamDefinition): string {
  const parts = exam.subjectSubtitle.split("-");
  if (parts.length > 1) {
    return parts.slice(1).join("-").trim();
  }
  return exam.subjectSubtitle;
}

function evaluateSimpleMathExpr(expr: string): number | null {
  const trimmed = expr.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  const addMatch = trimmed.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (addMatch) return Number(addMatch[1]) + Number(addMatch[2]);
  const subMatch = trimmed.match(/^(\d+)\s*-\s*(\d+)$/);
  if (subMatch) return Number(subMatch[1]) - Number(subMatch[2]);
  return null;
}

function recomputeFruitTaskValues(task: PaperTomatoColorTask): PaperTomatoColorTask {
  const vals = task.tomatoes.map((t) => t.value);
  const minValue = vals.length > 0 ? Math.min(...vals) : 0;
  const maxValue = vals.length > 0 ? Math.max(...vals) : 0;
  const freq = new Map<number, number>();
  for (const v of vals) freq.set(v, (freq.get(v) ?? 0) + 1);
  let equalValue: number | undefined;
  for (const [v, count] of freq.entries()) {
    if (count >= 2) {
      equalValue = v;
      break;
    }
  }
  return {
    ...task,
    minValue,
    maxValue,
    equalValue: task.equalColor === null ? undefined : equalValue,
  };
}

function PaperInlineDiagram({
  diagramId,
  alt,
}: {
  diagramId: PaperDiagramId;
  alt: string;
}) {
  if (diagramId === "triangle-count-9" || diagramId === "house-geometry") {
    return <QuestionIllustration diagramId={diagramId} alt={alt} compact />;
  }

  if (diagramId === "triangle-count-5") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 175"
          width={240}
          height={175}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 175" }}
          className="block w-auto max-w-full max-h-36"
        >
          <g
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Outer quadrilateral L-T-R-B */}
            <polygon points="14,85.5 137,15 220,156 53,156" />
            {/* Main diagonal T-B */}
            <line x1="137" y1="15" x2="53" y2="156" />
            {/* Segment B-E (E on T-R) */}
            <line x1="53" y1="156" x2="178.5" y2="85.5" />
            {/* Segment P-M (P on T-B, M on B-E) */}
            <line x1="95" y1="85.5" x2="115.75" y2="120.75" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "triangle-count-3") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 210 165"
          width={210}
          height={165}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "210 / 165" }}
          className="block w-auto max-w-full max-h-36"
        >
          <g
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="105,16 18,148 192,148" />
            <line x1="18" y1="148" x2="148" y2="82" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "clock-9") {
    const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    return (
      <div className="inline-flex max-w-full rounded-2xl border border-slate-300 bg-white p-2.5 shadow-xs">
        <svg
          viewBox="0 0 180 180"
          width={150}
          height={150}
          role="img"
          aria-label={alt}
          className="block h-32 w-32 sm:h-36 sm:w-36"
        >
          <circle cx="90" cy="90" r="80" fill="#FFFDF7" stroke="#0F172A" strokeWidth="4" />
          <circle cx="90" cy="90" r="72" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
          {numbers.map((num, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x = 90 + Math.cos(angle) * 57;
            const y = 90 + Math.sin(angle) * 57;
            return (
              <text
                key={num}
                x={x}
                y={y + 5}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="14"
                fontWeight="800"
              >
                {num}
              </text>
            );
          })}
          <line
            x1="90"
            y1="90"
            x2="48"
            y2="90"
            stroke="#0F172A"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1="90"
            x2="90"
            y2="34"
            stroke="#DC2626"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="90" cy="90" r="5" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (diagramId === "ruler-pencil") {
    const ticks = Array.from({ length: 11 }, (_, idx) => idx);
    return (
      <div className="inline-flex max-w-full overflow-x-auto rounded-2xl border border-slate-300 bg-white p-3 shadow-xs">
        <svg
          viewBox="0 0 360 115"
          width={340}
          height={108}
          role="img"
          aria-label={alt}
          className="block h-auto w-72 sm:w-84"
        >
          <g>
            <rect x="28" y="20" width="16" height="22" rx="3" fill="#FDA4AF" stroke="#0F172A" strokeWidth="2" />
            <rect x="44" y="20" width="10" height="22" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
            <rect x="54" y="20" width="186" height="22" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
            <line x1="54" y1="27" x2="240" y2="27" stroke="#EAB308" strokeWidth="1.5" />
            <line x1="54" y1="35" x2="240" y2="35" stroke="#CA8A04" strokeWidth="1.5" />
            <polygon points="240,20 268,31 240,42" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="258,27 268,31 258,35" fill="#0F172A" />
          </g>
          <line x1="28" y1="42" x2="28" y2="60" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="268" y1="31" x2="268" y2="60" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="14" y="60" width="332" height="44" rx="4" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2.2" />
          {ticks.map((cm) => {
            const x = 28 + cm * 30;
            return (
              <g key={cm}>
                <line x1={x} y1="60" x2={x} y2="78" stroke="#0F172A" strokeWidth="2" />
                {cm < 10 && (
                  <line
                    x1={x + 15}
                    y1="60"
                    x2={x + 15}
                    y2="71"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                )}
                <text
                  x={x}
                  y="95"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="13"
                  fontWeight="800"
                >
                  {cm}
                </text>
              </g>
            );
          })}
          <text x="336" y="95" textAnchor="end" fill="#64748B" fontSize="11" fontWeight="800">
            cm
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === "triangle-rect-5") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 135"
          width={240}
          height={135}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 135" }}
          className="block w-auto max-w-full max-h-32"
        >
          <g
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="14" y="14" width="212" height="106" />
            <line x1="120" y1="14" x2="120" y2="120" />
            <line x1="14" y1="120" x2="120" y2="14" />
            <line x1="120" y1="14" x2="226" y2="120" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "rect-count-9") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 120"
          width={240}
          height={120}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 120" }}
          className="block w-auto max-w-full max-h-28"
        >
          <g fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round">
            <rect x="14" y="14" width="212" height="92" />
            <line x1="14" y1="60" x2="226" y2="60" />
            <line x1="158" y1="14" x2="158" y2="106" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "rect-count-6") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 110"
          width={240}
          height={110}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 110" }}
          className="block w-auto max-w-full max-h-28"
        >
          <g fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round">
            <rect x="16" y="16" width="208" height="78" />
            <line x1="85" y1="16" x2="85" y2="94" />
            <line x1="155" y1="16" x2="155" y2="94" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "grid-2x3-yellow") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 250 170"
          width={250}
          height={170}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "250 / 170" }}
          className="block w-auto max-w-full max-h-36"
        >
          <rect
            x="14"
            y="14"
            width="222"
            height="142"
            fill="#FDE047"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <line x1="88" y1="14" x2="88" y2="156" stroke="#0F172A" strokeWidth="2.4" />
          <line x1="162" y1="14" x2="162" y2="156" stroke="#0F172A" strokeWidth="2.4" />
          <line x1="14" y1="85" x2="236" y2="85" stroke="#0F172A" strokeWidth="2.4" />
        </svg>
      </div>
    );
  }

  if (diagramId === "cubes-6") {
    const drawCube = (
      x: number,
      y: number,
      front: string,
      top: string,
      side: string,
      key: string
    ) => {
      const s = 34;
      const dx = 14;
      const dy = -11;
      return (
        <g key={key} stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round">
          <polygon
            points={`${x},${y} ${x + dx},${y + dy} ${x + s + dx},${y + dy} ${x + s},${y}`}
            fill={top}
          />
          <polygon
            points={`${x + s},${y} ${x + s + dx},${y + dy} ${x + s + dx},${y + s + dy} ${x + s},${y + s}`}
            fill={side}
          />
          <rect x={x} y={y} width={s} height={s} fill={front} />
        </g>
      );
    };

    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 155 135"
          width={155}
          height={135}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "155 / 135" }}
          className="block w-auto max-w-full max-h-32"
        >
          {/* Back-right blue cube (depth 2) */}
          {drawCube(82, 56, "#0284C7", "#38BDF8", "#0369A1", "back-blue")}
          {/* Middle-back yellow cube (depth 1) */}
          {drawCube(68, 67, "#EAB308", "#FDE047", "#CA8A04", "mid-yellow")}
          {/* Center stack: bottom green, middle green, top blue */}
          {drawCube(52, 78, "#16A34A", "#4ADE80", "#15803D", "stack-g1")}
          {drawCube(52, 44, "#16A34A", "#4ADE80", "#15803D", "stack-g2")}
          {drawCube(52, 10, "#0284C7", "#38BDF8", "#0369A1", "stack-top-b")}
          {/* Front-left red cube */}
          {drawCube(18, 78, "#DC2626", "#F87171", "#B91C1C", "front-red")}
        </svg>
      </div>
    );
  }

  if (diagramId === "apple-eaten-6-2") {
    const drawWholeApple = (cx: number, cy: number, key: string) => (
      <g key={key} transform={`translate(${cx - 18}, ${cy - 18})`}>
        <path
          d="M18 9 C12 6, 4 10, 5 19 C6 28, 12 33, 18 30 C24 33, 30 28, 31 19 C32 10, 24 6, 18 9 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="1.5"
        />
        <path d="M18 9 C18 4, 20 2, 22 2" fill="none" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="22" cy="5" rx="4" ry="2" transform="rotate(-18 22 5)" fill="#22C55E" />
      </g>
    );

    const drawEatenApple = (cx: number, cy: number, key: string) => (
      <g key={key} transform={`translate(${cx - 18}, ${cy - 18})`}>
        <path
          d="M11 8 Q18 11 25 8 Q20 14 20 23 Q25 27 25 30 Q18 28 11 30 Q15 26 15 15 Q11 11 11 8 Z"
          fill="#FEF3C7"
          stroke="#991B1B"
          strokeWidth="1.4"
        />
        <path d="M11 8 Q18 10 25 8" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        <path d="M11 30 Q18 28 25 30" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 8 C18 4, 20 2, 22 2" fill="none" stroke="#78350F" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="22" cy="5" rx="3.5" ry="1.8" transform="rotate(-18 22 5)" fill="#22C55E" />
      </g>
    );

    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-300 bg-white p-2.5 shadow-xs">
        <svg
          viewBox="0 0 155 92"
          width={155}
          height={92}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "155 / 92" }}
          className="block w-auto max-w-full max-h-24"
        >
          {drawWholeApple(30, 26, "a1")}
          {drawWholeApple(76, 26, "a2")}
          {drawEatenApple(124, 26, "e1")}
          {drawWholeApple(30, 66, "a3")}
          {drawWholeApple(76, 66, "a4")}
          {drawEatenApple(124, 66, "e2")}
        </svg>
      </div>
    );
  }

  return null;
}

function IceCreamConeSvg({ variant }: { variant: "yellow" | "pink" }) {
  const scoopMain = variant === "yellow" ? "#FACC15" : "#F472B6";
  const scoopShade = variant === "yellow" ? "#EAB308" : "#DB2777";
  const scoopHighlight = variant === "yellow" ? "#FEF08A" : "#FBCFE8";

  return (
    <svg
      viewBox="0 0 48 64"
      width="38"
      height="50"
      aria-hidden="true"
      className="h-11 w-8 shrink-0 sm:h-13 sm:w-10"
    >
      <polygon
        points="11,28 37,28 24,60"
        fill="#EA9F43"
        stroke="#B45309"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="16" y1="35" x2="29" y2="47" stroke="#C2781A" strokeWidth="1.3" />
      <line x1="32" y1="35" x2="19" y2="47" stroke="#C2781A" strokeWidth="1.3" />
      <line x1="20" y1="28" x2="31" y2="40" stroke="#C2781A" strokeWidth="1.2" />
      <line x1="28" y1="28" x2="17" y2="40" stroke="#C2781A" strokeWidth="1.2" />
      <ellipse cx="24" cy="24" rx="14" ry="8" fill={scoopShade} />
      <circle cx="24" cy="18" r="11.5" fill={scoopMain} />
      <circle cx="24" cy="9" r="5" fill={scoopMain} />
      <circle cx="20" cy="15" r="3" fill={scoopHighlight} opacity="0.7" />
    </svg>
  );
}

function CompareFishSvg() {
  return (
    <svg viewBox="0 0 64 38" className="h-8 w-12 shrink-0 sm:h-9 sm:w-14" aria-hidden="true">
      <path
        d="M44 19 C36 6, 16 6, 8 19 C16 32, 36 32, 44 19 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="43,19 58,8 54,19 58,30"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M22 10 L28 4 L31 10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
      <circle cx="16" cy="17" r="2.2" fill="#0F172A" />
      <path d="M24 11 C27 16, 27 22, 24 27" fill="none" stroke="#0F172A" strokeWidth="1.5" />
      <path d="M31 13 C33 17, 33 21, 31 25" fill="none" stroke="#0F172A" strokeWidth="1.4" />
    </svg>
  );
}

function ComparePeachSvg() {
  return (
    <svg viewBox="0 0 50 50" className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" aria-hidden="true">
      <path
        d="M25 14 C16 11, 8 18, 9 29 C10 38, 18 45, 25 44 C32 45, 40 38, 41 29 C42 18, 34 11, 25 14 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M25 15 C25 22, 22 27, 19 31" fill="none" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M25 14 C25 9, 27 6, 30 5" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M27 11 C31 6, 39 7, 40 12 C36 16, 30 15, 27 11 Z"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderCompareGroup(count: number, emoji: string, coneVariant: "yellow" | "pink") {
  if (emoji === "🐟" || emoji === "fish") {
    const colsClass = count === 4 ? "grid grid-cols-2 gap-x-2 gap-y-1.5" : "flex flex-wrap items-center justify-center gap-1.5";
    return (
      <div className={colsClass}>
        {Array.from({ length: count }).map((_, i) => (
          <CompareFishSvg key={i} />
        ))}
      </div>
    );
  }

  if (emoji === "🍑" || emoji === "peach") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {Array.from({ length: count }).map((_, i) => (
          <ComparePeachSvg key={i} />
        ))}
      </div>
    );
  }

  if (emoji === "🍦" || emoji === "🍧") {
    if (count === 5) {
      return (
        <div className="flex flex-col items-center justify-center gap-0.5">
          <div className="flex items-center justify-center gap-1">
            {Array.from({ length: 2 }).map((_, i) => (
              <IceCreamConeSvg key={`top-${i}`} variant={coneVariant} />
            ))}
          </div>
          <div className="flex items-center justify-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <IceCreamConeSvg key={`bot-${i}`} variant={coneVariant} />
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap items-center justify-center gap-1">
        {Array.from({ length: count }).map((_, i) => (
          <IceCreamConeSvg key={i} variant={coneVariant} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 text-2xl sm:text-3xl">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} aria-hidden="true">
          {emoji}
        </span>
      ))}
    </div>
  );
}

function PictureEquationItemSvg({
  subject,
  crossed,
}: {
  subject: PictureEquationSubject;
  crossed?: boolean;
}) {
  return (
    <div className="relative inline-flex items-center justify-center">
      {subject === "fish" && (
        <svg viewBox="0 0 64 38" className="h-9 w-14 sm:h-10 sm:w-16" aria-hidden="true">
          <path
            d="M44 19 C36 6, 16 6, 8 19 C16 32, 36 32, 44 19 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="43,19 58,8 54,19 58,30"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 10 L28 4 L31 10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="16" cy="17" r="2.2" fill="#0F172A" />
          <path d="M24 11 C27 16, 27 22, 24 27" fill="none" stroke="#0F172A" strokeWidth="1.6" />
          <path d="M31 13 C33 17, 33 21, 31 25" fill="none" stroke="#0F172A" strokeWidth="1.4" />
        </svg>
      )}

      {subject === "strawberry" && (
        <svg viewBox="0 0 44 50" className="h-11 w-9 sm:h-12 sm:w-10" aria-hidden="true">
          <path
            d="M22 13 C10 13, 6 23, 9 32 C12 40, 18 46, 22 46 C26 46, 32 40, 35 32 C38 23, 34 13, 22 13 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <path
            d="M12 13 L17 9 L22 12 L27 9 L32 13 L26 16 L22 14 L18 16 Z"
            fill="#F1F5F9"
            stroke="#0F172A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="22" y1="5" x2="22" y2="11" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="22" r="1.2" fill="#0F172A" />
          <circle cx="22" cy="20" r="1.2" fill="#0F172A" />
          <circle cx="28" cy="22" r="1.2" fill="#0F172A" />
          <circle cx="18" cy="29" r="1.2" fill="#0F172A" />
          <circle cx="25" cy="29" r="1.2" fill="#0F172A" />
          <circle cx="22" cy="37" r="1.2" fill="#0F172A" />
        </svg>
      )}

      {subject === "apple" && (
        <svg viewBox="0 0 44 46" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden="true">
          <path
            d="M22 14 C15 10, 6 15, 7 26 C8 36, 15 42, 22 39 C29 42, 36 36, 37 26 C38 15, 29 10, 22 14 Z"
            fill="#FEE2E2"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <path d="M22 14 C22 8, 25 6, 27 5" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="27" cy="9" rx="4.5" ry="2.2" transform="rotate(-20 27 9)" fill="#DCFCE7" stroke="#0F172A" strokeWidth="1.4" />
        </svg>
      )}

      {subject === "flower" && (
        <svg viewBox="0 0 44 44" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden="true">
          <circle cx="22" cy="11" r="6" fill="#FCE7F3" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="32" cy="19" r="6" fill="#FCE7F3" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="28" cy="31" r="6" fill="#FCE7F3" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="16" cy="31" r="6" fill="#FCE7F3" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="12" cy="19" r="6" fill="#FCE7F3" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="22" cy="22" r="5.5" fill="#FDE047" stroke="#0F172A" strokeWidth="1.8" />
        </svg>
      )}

      {subject === "star" && (
        <svg viewBox="0 0 44 44" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden="true">
          <polygon
            points="22,4 27.5,15.5 40,17 31,26 33.5,38.5 22,32.5 10.5,38.5 13,26 4,17 16.5,15.5"
            fill="#FEF08A"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {subject === "duck" && (
        <svg viewBox="0 0 54 46" className="h-10 w-12 sm:h-11 sm:w-13" aria-hidden="true">
          {/* Duck body & tail */}
          <path
            d="M14 24 C10 24, 6 20, 6 17 C9 18, 12 18, 14 20 C16 14, 20 8, 28 8 C34 8, 38 12, 37 17 C36 20, 34 22, 35 25 C40 26, 44 30, 41 36 C38 41, 22 41, 15 37 C10 34, 10 27, 14 24 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Beak */}
          <path
            d="M37 14 L46 15 C47 16, 46 18, 44 18 L37 17 Z"
            fill="#FEF08A"
            stroke="#0F172A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Eye */}
          <circle cx="31" cy="14" r="1.8" fill="#0F172A" />
          {/* Wing */}
          <path
            d="M20 27 C24 25, 31 26, 33 31 C28 34, 22 33, 20 27 Z"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="1.6"
          />
        </svg>
      )}

      {crossed && (
        <svg
          viewBox="0 0 48 48"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <line
            x1="39"
            y1="6"
            x2="9"
            y2="42"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}

export function PaperExamScreen({
  exam,
  examsInTerm = [],
  lastScoresByExamId,
  canEditExam = false,
  hasCustomOverride = false,
  onSelectExam,
  onOpenComposer,
  onUpdateExam,
  onResetBuiltinExam,
  onDeleteCustomExam,
  onBack,
  onCompletePaperExam,
  onPlayClickSound,
  onPlaySelectSound,
}: PaperExamScreenProps) {
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("1A");
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number | null>>({});
  const [chainAnswers, setChainAnswers] = useState<Record<string, string[]>>({});
  const [tomatoColors, setTomatoColors] = useState<
    Record<string, Record<string, PaperFruitColor | null>>
  >({});
  const [activeBrushByTask, setActiveBrushByTask] = useState<
    Record<string, PaperFruitColor | "erase">
  >({});
  const [compareAnswers, setCompareAnswers] = useState<
    Record<string, Record<string, CompareValue>>
  >({});
  const [equationAnswers, setEquationAnswers] = useState<
    Record<string, Record<string, EquationValue>>
  >({});
  const [fillAnswers, setFillAnswers] = useState<Record<string, Record<string, string>>>({});
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, Record<string, string>>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startedAtRef = useRef<number>(Date.now());

  const [editingMcqId, setEditingMcqId] = useState<string | null>(null);
  const [mcqDraft, setMcqDraft] = useState<PaperMcqItem | null>(null);
  const [editingTaskTarget, setEditingTaskTarget] = useState<{
    section: "sectionI" | "essay";
    id: string;
  } | null>(null);
  const [taskDraft, setTaskDraft] = useState<PaperEssayTask | null>(null);
  const [inlineEditError, setInlineEditError] = useState("");

  const sortedExamsInTerm = useMemo(() => {
    return examsInTerm
      .map((candidate, originalIdx) => ({
        candidate,
        originalIdx,
        lastEntry: lastScoresByExamId?.[candidate.id],
      }))
      .sort((a, b) => {
        const aDone = a.lastEntry !== undefined;
        const bDone = b.lastEntry !== undefined;
        if (!aDone && bDone) return -1;
        if (aDone && !bDone) return 1;
        if (aDone && bDone) {
          const diff = (a.lastEntry?.score ?? 0) - (b.lastEntry?.score ?? 0);
          if (diff !== 0) return diff;
        }
        return a.originalIdx - b.originalIdx;
      })
      .map((item) => item.candidate);
  }, [examsInTerm, lastScoresByExamId]);

  useEffect(() => {
    setMcqAnswers({});
    setChainAnswers({});
    setTomatoColors({});
    setActiveBrushByTask({});
    setCompareAnswers({});
    setEquationAnswers({});
    setFillAnswers({});
    setMatchingAnswers({});
    setIsSubmitted(false);
    setElapsedSeconds(0);
    startedAtRef.current = Date.now();
    setEditingMcqId(null);
    setMcqDraft(null);
    setEditingTaskTarget(null);
    setTaskDraft(null);
    setInlineEditError("");
  }, [exam.id]);

  useEffect(() => {
    if (isSubmitted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isSubmitted, exam.id]);

  const gradeSummary = useMemo(() => {
    let earned = 0;
    const mcqResults: Record<string, boolean> = {};
    const essayResults: Record<
      string,
      {
        earned: number;
        max: number;
        isFull: boolean;
        details?: Record<string, boolean>;
      }
    > = {};

    for (const item of exam.mcqItems) {
      const picked = mcqAnswers[item.id];
      const accepted = item.acceptedAnswers ?? [item.answer];
      const correct = picked !== null && picked !== undefined && accepted.includes(picked);
      mcqResults[item.id] = correct;
      if (correct) earned += item.points;
    }

    const allTasks = [...(exam.sectionITasks ?? []), ...exam.essayTasks];
    for (const task of allTasks) {
      if (task.kind === "chain") {
        const vals = chainAnswers[task.id] ?? [];
        const perStep = task.steps.length > 0 ? task.points / task.steps.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        task.steps.forEach((step, idx) => {
          const ok = normalizeNumericOrText(vals[idx] ?? "") === normalizeNumericOrText(step.expected);
          details[`step-${idx}`] = ok;
          if (ok) taskEarned += perStep;
        });
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      } else if (task.kind === "tomato-color") {
        const colorMap = tomatoColors[task.id] ?? {};
        const minColor: PaperFruitColor = task.minColor ?? "green";
        const maxColor: PaperFruitColor = task.maxColor ?? "red";
        const hasEqualRule =
          task.equalColor !== null && typeof task.equalValue === "number";
        const equalColor: PaperFruitColor =
          task.equalColor ?? "orange";

        const minPicked = task.tomatoes
          .filter((t) => colorMap[t.id] === minColor)
          .map((t) => t.id);
        const maxPicked = task.tomatoes
          .filter((t) => colorMap[t.id] === maxColor)
          .map((t) => t.id);

        const expectedMinIds = task.tomatoes
          .filter((t) => t.value === task.minValue)
          .map((t) => t.id);
        const expectedMaxIds = task.tomatoes
          .filter((t) => t.value === task.maxValue)
          .map((t) => t.id);

        const minOk =
          minPicked.length === expectedMinIds.length &&
          minPicked.every((id) => expectedMinIds.includes(id));
        const maxOk =
          maxPicked.length === expectedMaxIds.length &&
          maxPicked.every((id) => expectedMaxIds.includes(id));

        let equalOk = true;
        if (hasEqualRule) {
          const equalPicked = task.tomatoes
            .filter((t) => colorMap[t.id] === equalColor)
            .map((t) => t.id);
          equalOk =
            equalPicked.length === 2 &&
            equalPicked.every((id) => {
              const item = task.tomatoes.find((t) => t.id === id);
              return item?.value === task.equalValue;
            });
        }

        const ruleCount = hasEqualRule ? 3 : 2;
        const partWeight = task.points / ruleCount;
        const taskEarned =
          (minOk ? partWeight : 0) +
          (maxOk ? partWeight : 0) +
          (hasEqualRule && equalOk ? partWeight : 0);

        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: minOk && maxOk && (!hasEqualRule || equalOk),
          details: {
            minOk,
            maxOk,
            ...(hasEqualRule ? { equalOk } : {}),
          },
        };
      } else if (task.kind === "picture-compare") {
        const panelMap = compareAnswers[task.id] ?? {};
        const perPanel = task.panels.length > 0 ? task.points / task.panels.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        for (const panel of task.panels) {
          const val = panelMap[panel.id] ?? { left: "", sign: "", right: "" };
          const ok =
            normalizeNumericOrText(val.left) === panel.expectedLeft &&
            val.sign === panel.expectedSign &&
            normalizeNumericOrText(val.right) === panel.expectedRight;
          details[panel.id] = ok;
          if (ok) taskEarned += perPanel;
        }
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      } else if (task.kind === "picture-equation") {
        const panelMap = equationAnswers[task.id] ?? {};
        const perPanel = task.panels.length > 0 ? task.points / task.panels.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        for (const panel of task.panels) {
          const val = panelMap[panel.id] ?? { a: "", op: "", b: "", result: "" };
          const a = normalizeNumericOrText(val.a);
          const b = normalizeNumericOrText(val.b);
          const res = normalizeNumericOrText(val.result);
          const opOk = val.op === panel.expectedOp;
          const numsOk =
            panel.mode === "add"
              ? (a === panel.expectedA && b === panel.expectedB) ||
                (a === panel.expectedB && b === panel.expectedA)
              : a === panel.expectedA && b === panel.expectedB;
          const ok = opOk && numsOk && res === panel.expectedResult;
          details[panel.id] = ok;
          if (ok) taskEarned += perPanel;
        }
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      } else if (task.kind === "picture-count") {
        const blankMap = fillAnswers[task.id] ?? {};
        const perGroup = task.groups.length > 0 ? task.points / task.groups.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        for (const g of task.groups) {
          const ok = normalizeNumericOrText(blankMap[g.id] ?? "") === String(g.count);
          details[g.id] = ok;
          if (ok) taskEarned += perGroup;
        }
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      } else if (task.kind === "matching") {
        const pairMap = matchingAnswers[task.id] ?? {};
        const perTop = task.topItems.length > 0 ? task.points / task.topItems.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        for (const topItem of task.topItems) {
          const chosenBottomId = pairMap[topItem.id];
          const ok = Boolean(chosenBottomId && topItem.acceptedTargetIds.includes(chosenBottomId));
          details[topItem.id] = ok;
          if (ok) taskEarned += perTop;
        }
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      } else if (task.kind === "fill-grid") {
        const blankMap = fillAnswers[task.id] ?? {};
        const blanks: Array<{ blankId: string; accepted: string[] }> = [];
        for (const row of task.rows) {
          for (const part of row.parts) {
            if (part.type === "blank") {
              blanks.push({ blankId: part.blankId, accepted: part.accepted });
            }
          }
        }
        const perBlank = blanks.length > 0 ? task.points / blanks.length : 0;
        let taskEarned = 0;
        const details: Record<string, boolean> = {};
        for (const b of blanks) {
          const userNorm = normalizeNumericOrText(blankMap[b.blankId] ?? "");
          const ok = b.accepted.some((acc) => normalizeNumericOrText(acc) === userNorm);
          details[b.blankId] = ok;
          if (ok) taskEarned += perBlank;
        }
        earned += taskEarned;
        essayResults[task.id] = {
          earned: taskEarned,
          max: task.points,
          isFull: Math.abs(taskEarned - task.points) < 0.001,
          details,
        };
      }
    }

    const totalScore = Math.round(earned * 4) / 4;
    return {
      totalScore,
      mcqResults,
      essayResults,
    };
  }, [
    exam,
    mcqAnswers,
    chainAnswers,
    tomatoColors,
    compareAnswers,
    equationAnswers,
    fillAnswers,
    matchingAnswers,
  ]);

  function handleSelectMcq(itemId: string, optionIdx: number) {
    if (isSubmitted) return;
    onPlaySelectSound?.();
    setMcqAnswers((prev) => ({ ...prev, [itemId]: optionIdx }));
  }

  function handleChainChange(taskId: string, stepCount: number, stepIdx: number, value: string) {
    if (isSubmitted) return;
    setChainAnswers((prev) => {
      const current = prev[taskId] ? [...prev[taskId]] : new Array(stepCount).fill("");
      current[stepIdx] = value;
      return { ...prev, [taskId]: current };
    });
  }

  function handleTomatoClick(task: PaperTomatoColorTask, tomatoId: string) {
    if (isSubmitted) return;
    onPlaySelectSound?.();
    const defaultBrush: PaperFruitColor = task.minColor ?? "green";
    const activeBrush = activeBrushByTask[task.id] ?? defaultBrush;
    setTomatoColors((prev) => {
      const taskMap = { ...(prev[task.id] ?? {}) };
      if (activeBrush === "erase") {
        taskMap[tomatoId] = null;
      } else {
        taskMap[tomatoId] = taskMap[tomatoId] === activeBrush ? null : activeBrush;
      }
      return { ...prev, [task.id]: taskMap };
    });
  }

  function handleCompareChange(
    taskId: string,
    panelId: string,
    field: keyof CompareValue,
    value: string
  ) {
    if (isSubmitted) return;
    if (field === "sign") {
      onPlaySelectSound?.();
    }
    setCompareAnswers((prev) => {
      const taskMap = { ...(prev[taskId] ?? {}) };
      const existing = taskMap[panelId] ?? { left: "", sign: "", right: "" };
      taskMap[panelId] = { ...existing, [field]: value };
      return { ...prev, [taskId]: taskMap };
    });
  }

  function handleEquationChange(
    taskId: string,
    panelId: string,
    field: keyof EquationValue,
    value: string
  ) {
    if (isSubmitted) return;
    if (field === "op") {
      onPlaySelectSound?.();
    }
    setEquationAnswers((prev) => {
      const taskMap = { ...(prev[taskId] ?? {}) };
      const existing = taskMap[panelId] ?? { a: "", op: "", b: "", result: "" };
      taskMap[panelId] = { ...existing, [field]: value };
      return { ...prev, [taskId]: taskMap };
    });
  }

  function handleFillChange(taskId: string, blankId: string, value: string, playAudio = false) {
    if (isSubmitted) return;
    if (playAudio) {
      onPlaySelectSound?.();
    }
    setFillAnswers((prev) => {
      const taskMap = { ...(prev[taskId] ?? {}) };
      taskMap[blankId] = value;
      return { ...prev, [taskId]: taskMap };
    });
  }

  function handleMatchingChange(taskId: string, topId: string, bottomId: string | null) {
    if (isSubmitted) return;
    onPlaySelectSound?.();
    setMatchingAnswers((prev) => {
      const taskMap = { ...(prev[taskId] ?? {}) };
      if (bottomId === null) {
        delete taskMap[topId];
      } else {
        taskMap[topId] = bottomId;
      }
      return { ...prev, [taskId]: taskMap };
    });
  }

  function handleSubmitPaper() {
    if (isSubmitted) return;
    const used = Math.max(1, Math.floor((Date.now() - startedAtRef.current) / 1000));
    setElapsedSeconds(used);
    setIsSubmitted(true);

    try {
      confetti({
        particleCount: gradeSummary.totalScore >= 8 ? 90 : 45,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti errors
    }

    onCompletePaperExam({
      examId: exam.id,
      score: gradeSummary.totalScore,
      total: 10,
      timeUsedSeconds: used,
      label: `${exam.examHeading} · ${exam.subjectSubtitle}`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleRetryPaper() {
    onPlayClickSound?.();
    setMcqAnswers({});
    setChainAnswers({});
    setTomatoColors({});
    setActiveBrushByTask({});
    setCompareAnswers({});
    setEquationAnswers({});
    setFillAnswers({});
    setMatchingAnswers({});
    setIsSubmitted(false);
    setElapsedSeconds(0);
    startedAtRef.current = Date.now();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEditMcqInline(item: PaperMcqItem) {
    if (!canEditExam || !onUpdateExam) return;
    onPlayClickSound?.();
    setEditingTaskTarget(null);
    setTaskDraft(null);
    setInlineEditError("");
    setEditingMcqId(item.id);
    setMcqDraft(JSON.parse(JSON.stringify(item)));
  }

  function saveMcqInline() {
    if (!mcqDraft || !onUpdateExam) return;
    if (!mcqDraft.prompt.trim() || mcqDraft.options.some((opt) => !opt.trim())) {
      setInlineEditError("Vui lòng nhập đầy đủ nội dung câu hỏi và các đáp án.");
      return;
    }
    const cleanedItem: PaperMcqItem = {
      ...mcqDraft,
      numberLabel: mcqDraft.numberLabel.trim() || "Bài",
      prompt: mcqDraft.prompt.trim(),
      options: mcqDraft.options.map((o) => o.trim()),
      acceptedAnswers: [mcqDraft.answer],
      explanation: mcqDraft.explanation.trim(),
    };
    const nextMcqItems = exam.mcqItems.map((item) =>
      item.id === cleanedItem.id ? cleanedItem : item
    );
    onUpdateExam({ ...exam, mcqItems: nextMcqItems });
    setEditingMcqId(null);
    setMcqDraft(null);
    setInlineEditError("");
  }

  function deleteMcqInline(itemId: string) {
    if (!canEditExam || !onUpdateExam || exam.mcqItems.length <= 1) return;
    onPlayClickSound?.();
    onUpdateExam({
      ...exam,
      mcqItems: exam.mcqItems.filter((item) => item.id !== itemId),
    });
    if (editingMcqId === itemId) {
      setEditingMcqId(null);
      setMcqDraft(null);
      setInlineEditError("");
    }
  }

  function addMcqInline() {
    if (!canEditExam || !onUpdateExam) return;
    onPlayClickSound?.();
    const nextNum = exam.mcqItems.length + 1;
    const newItem: PaperMcqItem = {
      id: `mcq-${Date.now()}-${nextNum}`,
      numberLabel: `Bài ${nextNum}`,
      prompt:
        exam.subject === "math"
          ? "Điền số thích hợp vào chỗ chấm: 5 + 3 = ........"
          : "Chọn từ viết đúng chính tả:",
      points: 1,
      options:
        exam.subject === "math"
          ? ["6", "7", "8", "9"]
          : ["con cá", "kon cá", "con ká", "côn cá"],
      answer: exam.subject === "math" ? 2 : 0,
      explanation: "Kiểm tra kỹ trước khi khoanh đáp án nhé.",
    };
    onUpdateExam({ ...exam, mcqItems: [...exam.mcqItems, newItem] });
    setEditingTaskTarget(null);
    setTaskDraft(null);
    setInlineEditError("");
    setEditingMcqId(newItem.id);
    setMcqDraft(JSON.parse(JSON.stringify(newItem)));
  }

  function startEditTaskInline(section: "sectionI" | "essay", task: PaperEssayTask) {
    if (!canEditExam || !onUpdateExam) return;
    onPlayClickSound?.();
    setEditingMcqId(null);
    setMcqDraft(null);
    setInlineEditError("");
    setEditingTaskTarget({ section, id: task.id });
    setTaskDraft(JSON.parse(JSON.stringify(task)));
  }

  function saveTaskInline() {
    if (!editingTaskTarget || !taskDraft || !onUpdateExam) return;
    if (editingTaskTarget.section === "sectionI") {
      const nextSectionI = (exam.sectionITasks ?? []).map((t) =>
        t.id === taskDraft.id ? (taskDraft as PaperPictureCountTask) : t
      );
      onUpdateExam({ ...exam, sectionITasks: nextSectionI });
    } else {
      const nextEssays = exam.essayTasks.map((t) => (t.id === taskDraft.id ? taskDraft : t));
      onUpdateExam({ ...exam, essayTasks: nextEssays });
    }
    setEditingTaskTarget(null);
    setTaskDraft(null);
    setInlineEditError("");
  }

  const medalInfo = getMedalForScore(gradeSummary.totalScore, 10);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => {
            onPlayClickSound?.();
            onBack();
          }}
          className="btn-tactile inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-700 tabular-nums sm:text-sm">
            <Clock className="h-4 w-4 text-sky-600" />
            <span>{formatDuration(elapsedSeconds)}</span>
          </div>

          {onOpenComposer && (
            <button
              type="button"
              onClick={() => {
                onPlayClickSound?.();
                onOpenComposer("clone", exam);
              }}
              className="btn-tactile inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <CopyPlus className="h-4 w-4" />
              <span>Soạn đề tương tự</span>
            </button>
          )}

          {isSubmitted ? (
            <button
              type="button"
              onClick={handleRetryPaper}
              className="btn-tactile inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại đề này</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitPaper}
              className="btn-tactile inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>Nộp bài &amp; Chấm điểm</span>
            </button>
          )}
        </div>
      </div>

      {/* Exam Switcher & Custom Exam Toolbar */}
      {(examsInTerm.length > 0 || onOpenComposer) && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="shrink-0 text-xs font-extrabold text-slate-500 sm:text-sm">
              Chọn đề:
            </span>
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pt-2.5 pr-2 pb-1.5 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400">
              {sortedExamsInTerm.map((candidate) => {
                const active = candidate.id === exam.id;
                const lastEntry = lastScoresByExamId?.[candidate.id];
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => {
                      onPlayClickSound?.();
                      onSelectExam?.(candidate);
                    }}
                    className={`relative min-h-9 shrink-0 rounded-lg border px-3 py-1 text-xs font-extrabold transition-colors whitespace-nowrap sm:text-sm ${
                      active
                        ? "border-sky-600 bg-sky-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50"
                    }`}
                  >
                    {lastEntry !== undefined && (
                      <span
                        className="pointer-events-none absolute -top-2 -right-1.5 rounded-full border border-rose-300 bg-white px-1.5 py-0.5 text-[10px] leading-none font-black text-rose-600 shadow-xs tabular-nums"
                        title={`Điểm làm lần cuối: ${formatVietnameseScore(lastEntry.score)}/${lastEntry.total}`}
                      >
                        {formatVietnameseScore(lastEntry.score)}
                      </span>
                    )}
                    {getShortExamTabLabel(candidate)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canEditExam && onOpenComposer && (
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  onOpenComposer("edit", exam);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Sửa đề này</span>
              </button>
            )}
            {canEditExam && !exam.isCustom && hasCustomOverride && onResetBuiltinExam && (
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  onResetBuiltinExam(exam.id);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Khôi phục gốc</span>
              </button>
            )}
            {!exam.isCustom && onOpenComposer && (
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  onOpenComposer("clone", exam);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <CopyPlus className="h-3.5 w-3.5" />
                <span>Sao chép &amp; sửa đề</span>
              </button>
            )}
            {exam.isCustom && onDeleteCustomExam && (
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  onDeleteCustomExam(exam);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa</span>
              </button>
            )}
            {onOpenComposer && (
              <button
                type="button"
                onClick={() => {
                  onPlayClickSound?.();
                  onOpenComposer("new", exam);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm đề mới</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Post-submit Result Summary Banner */}
      {isSubmitted && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/80 p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="text-4xl" aria-hidden="true">
                {medalInfo.emoji}
              </span>
              <div>
                <h2 className="text-lg font-black text-slate-900 sm:text-xl">
                  {medalInfo.title} · Điểm số: {formatVietnameseScore(gradeSummary.totalScore)}/10
                </h2>
                <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                  {medalInfo.subtitle} Xem nhận xét và đáp án ngay trên tờ đề thi bên dưới nhé.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRetryPaper}
              className="btn-tactile inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại</span>
            </button>
          </div>
        </section>
      )}

      {/* Authentic Printed Paper Exam Sheet */}
      <article className="rounded-lg border-2 border-slate-400 bg-white px-4 py-5 shadow-md sm:px-9 sm:py-8">
        {/* Paper Header */}
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm font-bold text-slate-900 sm:text-base">
              <label className="inline-flex min-w-48 flex-1 items-baseline gap-1.5">
                <span className="shrink-0">Họ và tên:</span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="........................................"
                  aria-label="Họ và tên học sinh"
                  className="w-full min-w-32 border-b border-dotted border-slate-600 bg-transparent px-1 py-0.5 font-semibold text-sky-800 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                />
              </label>

              <label className="inline-flex items-baseline gap-1.5">
                <span className="shrink-0">Lớp:</span>
                <input
                  type="text"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="......."
                  aria-label="Lớp"
                  className="w-20 border-b border-dotted border-slate-600 bg-transparent px-1 py-0.5 text-center font-semibold text-sky-800 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                />
              </label>
            </div>

            <div className="pt-1 text-center">
              <h1 className="text-lg font-black uppercase tracking-wide text-slate-950 sm:text-2xl">
                {exam.examHeading}
              </h1>
              <p className="mt-0.5 text-base font-black uppercase tracking-wide text-rose-700 sm:text-xl">
                {exam.subjectSubtitle}
              </p>
            </div>
          </div>

          <div className="flex h-22 w-22 shrink-0 flex-col items-center justify-between border-2 border-slate-800 bg-white p-1.5 sm:h-28 sm:w-28 sm:p-2">
            <span className="text-xs font-bold text-slate-900 sm:text-base">Điểm</span>
            <div className="flex flex-1 items-center justify-center">
              {isSubmitted ? (
                <span className="text-2xl font-black text-rose-600 tabular-nums sm:text-4xl">
                  {formatVietnameseScore(gradeSummary.totalScore)}
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-300" aria-hidden="true">
                  / 10
                </span>
              )}
            </div>
          </div>
        </header>

        {/* SECTION I: TRẮC NGHIỆM */}
        <section className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-black text-rose-700 sm:text-lg">{exam.sectionITitle}</h2>
            {canEditExam && onUpdateExam && (
              <button
                type="button"
                onClick={addMcqInline}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm câu trắc nghiệm</span>
              </button>
            )}
          </div>

          {exam.sectionITasks && exam.sectionITasks.length > 0 && (
            <div className="space-y-5">
              {exam.sectionITasks.map((task) => {
                const taskResult = gradeSummary.essayResults[task.id];
                const isEditingThis =
                  editingTaskTarget?.section === "sectionI" &&
                  editingTaskTarget.id === task.id &&
                  taskDraft !== null;

                return (
                  <div
                    key={task.id}
                    className={`rounded-lg transition-colors ${
                      isSubmitted
                        ? taskResult?.isFull
                          ? "bg-emerald-50/40 p-3 ring-1 ring-emerald-200"
                          : "bg-amber-50/35 p-3 ring-1 ring-amber-200"
                        : ""
                    }`}
                  >
                    {isEditingThis ? (
                      <InlinePaperTaskEditor
                        task={taskDraft}
                        errorMsg={inlineEditError}
                        onChange={setTaskDraft}
                        onSave={saveTaskInline}
                        onCancel={() => {
                          setEditingTaskTarget(null);
                          setTaskDraft(null);
                          setInlineEditError("");
                        }}
                        onOpenFullComposer={
                          onOpenComposer ? () => onOpenComposer("edit", exam) : undefined
                        }
                      />
                    ) : (
                      <>
                        {canEditExam && onUpdateExam && (
                          <div className="mb-1.5 flex justify-end">
                            <button
                              type="button"
                              onClick={() => startEditTaskInline("sectionI", task)}
                              className="inline-flex min-h-7 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Sửa câu hỏi</span>
                            </button>
                          </div>
                        )}
                        {task.kind === "picture-count" && (
                          <PictureCountTaskView
                            task={task}
                            blankMap={fillAnswers[task.id] ?? {}}
                            isSubmitted={isSubmitted}
                            result={taskResult}
                            onChange={(groupId, val) => handleFillChange(task.id, groupId, val)}
                          />
                        )}
                      </>
                    )}
                    {isSubmitted && !isEditingThis && (
                      <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-semibold text-amber-950 sm:text-sm">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{task.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-4">
            {exam.mcqItems.map((item) => {
              const chosenIdx = mcqAnswers[item.id] ?? null;
              const isCorrect = gradeSummary.mcqResults[item.id];
              const hasDiagram = Boolean(item.diagramId);
              const acceptedSet = item.acceptedAnswers ?? [item.answer];
              const isEditingThis = editingMcqId === item.id && mcqDraft !== null;

              if (isEditingThis && mcqDraft) {
                return (
                  <InlinePaperMcqEditor
                    key={item.id}
                    item={mcqDraft}
                    canDelete={exam.mcqItems.length > 1}
                    errorMsg={inlineEditError}
                    onChange={setMcqDraft}
                    onSave={saveMcqInline}
                    onDelete={() => deleteMcqInline(item.id)}
                    onCancel={() => {
                      setEditingMcqId(null);
                      setMcqDraft(null);
                      setInlineEditError("");
                    }}
                  />
                );
              }

              return (
                <div
                  key={item.id}
                  className={`rounded-lg transition-colors ${
                    isSubmitted
                      ? isCorrect
                        ? "bg-emerald-50/45 p-3 ring-1 ring-emerald-200"
                        : "bg-rose-50/45 p-3 ring-1 ring-rose-200"
                      : ""
                  }`}
                >
                  <div
                    className={
                      hasDiagram
                        ? "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                        : "space-y-2"
                    }
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2 text-sm leading-snug text-slate-950 sm:text-base">
                        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                          <p className="font-semibold">
                            <strong className="font-extrabold">{item.numberLabel}:</strong>{" "}
                            {item.prompt}
                          </p>
                          {item.image && (
                            <div className="mt-2 max-w-md overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
                              <QuestionIllustration image={item.image} imageCrop={item.imageCrop} alt={`${item.numberLabel}: ${item.prompt}`} />
                            </div>
                          )}
                          {item.audioText && (
                            <SpeakIconButton
                              text={item.audioText}
                              lang="vi"
                              size="sm"
                              label={`Nghe đọc ${item.audioText}`}
                            />
                          )}
                          {isSubmitted && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap ${
                                isCorrect ? "text-emerald-700" : "text-rose-700"
                              }`}
                            >
                              {isCorrect ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>+{formatVietnameseScore(item.points)} điểm</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4" />
                                  <span>0 điểm</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        {canEditExam && onUpdateExam && (
                          <button
                            type="button"
                            onClick={() => startEditMcqInline(item)}
                            className="inline-flex min-h-7 shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Sửa câu hỏi</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pl-2 sm:gap-x-10 sm:pl-5">
                        {item.options.map((opt, optIdx) => {
                          const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
                          const isSelected = chosenIdx === optIdx;
                          const isTrueAnswer = acceptedSet.includes(optIdx);

                          let circleClass =
                            "border-transparent text-slate-900 group-hover:border-sky-400 group-hover:bg-sky-50";
                          let textClass = "text-slate-900";

                          if (!isSubmitted && isSelected) {
                            circleClass = "border-sky-600 bg-sky-50 text-sky-700 ring-2 ring-sky-500/40";
                            textClass = "text-sky-800 font-extrabold";
                          } else if (isSubmitted) {
                            if (isTrueAnswer) {
                              circleClass = "border-emerald-600 bg-emerald-100 text-emerald-800 ring-2 ring-emerald-400/50";
                              textClass = "text-emerald-800 font-extrabold";
                            } else if (isSelected && !isTrueAnswer) {
                              circleClass = "border-rose-600 bg-rose-100 text-rose-800 ring-2 ring-rose-400/50";
                              textClass = "text-rose-800 line-through";
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={isSubmitted}
                              onClick={() => handleSelectMcq(item.id, optIdx)}
                              aria-pressed={isSelected}
                              className="group inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 disabled:cursor-default sm:text-base"
                            >
                              <span
                                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-extrabold transition-all ${circleClass}`}
                              >
                                {letter}
                              </span>
                              <span className={textClass}>. {opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {item.diagramId && (
                      <div className="shrink-0 pl-2 sm:pl-0">
                        <PaperInlineDiagram
                          diagramId={item.diagramId}
                          alt={`${item.numberLabel}: ${item.prompt}`}
                        />
                      </div>
                    )}
                  </div>

                  {isSubmitted && (
                    <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-950 sm:text-sm">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{item.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION II: TỰ LUẬN */}
        <section className="mt-7 space-y-5 border-t border-slate-200 pt-5">
          <h2 className="text-base font-black text-rose-700 sm:text-lg">{exam.sectionIITitle}</h2>

          <div className="space-y-6">
            {exam.essayTasks.map((task: PaperEssayTask) => {
              const taskResult = gradeSummary.essayResults[task.id];
              const isEditingThis =
                editingTaskTarget?.section === "essay" &&
                editingTaskTarget.id === task.id &&
                taskDraft !== null;

              return (
                <div
                  key={task.id}
                  className={`rounded-lg transition-colors ${
                    isSubmitted
                      ? taskResult?.isFull
                        ? "bg-emerald-50/40 p-3 ring-1 ring-emerald-200"
                        : "bg-amber-50/35 p-3 ring-1 ring-amber-200"
                      : ""
                  }`}
                >
                  {isEditingThis ? (
                    <InlinePaperTaskEditor
                      task={taskDraft}
                      errorMsg={inlineEditError}
                      onChange={setTaskDraft}
                      onSave={saveTaskInline}
                      onCancel={() => {
                        setEditingTaskTarget(null);
                        setTaskDraft(null);
                        setInlineEditError("");
                      }}
                      onOpenFullComposer={
                        onOpenComposer ? () => onOpenComposer("edit", exam) : undefined
                      }
                    />
                  ) : (
                    <>
                      {canEditExam && onUpdateExam && (
                        <div className="mb-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => startEditTaskInline("essay", task)}
                            className="inline-flex min-h-7 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Sửa câu hỏi</span>
                          </button>
                        </div>
                      )}

                      {task.kind === "chain" && (
                        <ChainTaskView
                          task={task}
                          values={chainAnswers[task.id] ?? []}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onChange={(idx, val) =>
                            handleChainChange(task.id, task.steps.length, idx, val)
                          }
                        />
                      )}

                      {task.kind === "tomato-color" && (
                        <FruitColorTaskView
                          task={task}
                          colorMap={tomatoColors[task.id] ?? {}}
                          activeBrush={activeBrushByTask[task.id] ?? (task.minColor ?? "green")}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onSelectBrush={(brush) => {
                            onPlayClickSound?.();
                            setActiveBrushByTask((prev) => ({ ...prev, [task.id]: brush }));
                          }}
                          onClickItem={(itemId) => handleTomatoClick(task, itemId)}
                        />
                      )}

                      {task.kind === "picture-compare" && (
                        <PictureCompareTaskView
                          task={task}
                          panelMap={compareAnswers[task.id] ?? {}}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onChange={(panelId, field, value) =>
                            handleCompareChange(task.id, panelId, field, value)
                          }
                        />
                      )}

                      {task.kind === "picture-equation" && (
                        <PictureEquationTaskView
                          task={task}
                          panelMap={equationAnswers[task.id] ?? {}}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onChange={(panelId, field, value) =>
                            handleEquationChange(task.id, panelId, field, value)
                          }
                        />
                      )}

                      {task.kind === "picture-count" && (
                        <PictureCountTaskView
                          task={task}
                          blankMap={fillAnswers[task.id] ?? {}}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onChange={(groupId, val) => handleFillChange(task.id, groupId, val)}
                        />
                      )}

                      {task.kind === "matching" && (
                        <MatchingTaskView
                          task={task}
                          pairMap={matchingAnswers[task.id] ?? {}}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onPairChange={(topId, bottomId) =>
                            handleMatchingChange(task.id, topId, bottomId)
                          }
                        />
                      )}

                      {task.kind === "fill-grid" && (
                        <FillGridTaskView
                          task={task}
                          blankMap={fillAnswers[task.id] ?? {}}
                          isSubmitted={isSubmitted}
                          result={taskResult}
                          onChange={(blankId, val, playAudio) =>
                            handleFillChange(task.id, blankId, val, playAudio)
                          }
                        />
                      )}
                    </>
                  )}

                  {isSubmitted && !isEditingThis && (
                    <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-semibold text-amber-950 sm:text-sm">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{task.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Submit / Retry Bar */}
        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
          <p className="text-xs font-semibold text-slate-500 sm:text-sm">
            Bé làm bài xong hãy kiểm tra lại một lượt rồi bấm nộp bài để chấm điểm nhé.
          </p>
          {isSubmitted ? (
            <button
              type="button"
              onClick={handleRetryPaper}
              className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-sky-700 whitespace-nowrap shrink-0 sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại đề này</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitPaper}
              className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0 sm:w-auto"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>Nộp bài &amp; Chấm điểm</span>
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}

/* ========================================================================== */
/* Subcomponents for Paper Essay Tasks                                         */
/* ========================================================================== */

interface TaskResultSummary {
  earned: number;
  max: number;
  isFull: boolean;
  details?: Record<string, boolean>;
}

function TaskPointsBadge({
  isSubmitted,
  result,
}: {
  isSubmitted: boolean;
  result?: TaskResultSummary;
}) {
  if (!isSubmitted || !result) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap ${
        result.isFull
          ? "text-emerald-700"
          : result.earned > 0
          ? "text-amber-700"
          : "text-rose-700"
      }`}
    >
      {result.isFull ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <XCircle className="h-4 w-4" />
      )}
      <span>
        +{formatVietnameseScore(result.earned)}/{formatVietnameseScore(result.max)} điểm
      </span>
    </span>
  );
}

function ChainTaskView({
  task,
  values,
  isSubmitted,
  result,
  onChange,
}: {
  task: PaperChainTask;
  values: string[];
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onChange: (idx: number, val: string) => void;
}) {
  if (task.subChains && task.subChains.length > 0) {
    let flatOffset = 0;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
          <p className="font-semibold text-slate-950">
            <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
          </p>
          <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
        </div>
        {task.image && (
          <div className="mt-2 max-w-md overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
            <QuestionIllustration image={task.image} imageCrop={task.imageCrop} alt={`${task.numberLabel}: ${task.prompt}`} />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {task.subChains.map((sub) => {
            const baseIdx = flatOffset;
            flatOffset += sub.steps.length;
            return (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-3 sm:flex-nowrap"
              >
                {/* Triangle start node */}
                <div className="relative flex h-16 w-18 shrink-0 items-end justify-center pb-2">
                  <svg viewBox="0 0 80 70" className="absolute inset-0 h-full w-full" aria-hidden="true">
                    <polygon
                      points="40,4 76,66 4,66"
                      fill="#FDE047"
                      stroke="#0F172A"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="relative z-10 text-lg font-black text-slate-900 tabular-nums">
                    {sub.startValue}
                  </span>
                </div>

                {sub.steps.map((step, sIdx) => {
                  const globalIdx = baseIdx + sIdx;
                  const val = values[globalIdx] ?? "";
                  const isStepOk = result?.details?.[`step-${globalIdx}`];
                  const fillColor = isSubmitted
                    ? isStepOk
                      ? "bg-emerald-100 border-emerald-700"
                      : "bg-rose-100 border-rose-700"
                    : "bg-amber-300/85 border-slate-800";

                  return (
                    <div key={sIdx} className="flex items-center">
                      <div className="flex w-12 flex-col items-center sm:w-14">
                        <span className="mb-1 text-xs font-extrabold text-slate-900 tabular-nums sm:text-sm">
                          {step.operatorLabel}
                        </span>
                        <div className="flex w-full items-center">
                          <div className="h-0.5 flex-1 bg-slate-800" />
                          <span className="-ml-1 text-xs font-black text-slate-800">›</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={isSubmitted}
                          value={val}
                          onChange={(e) => onChange(globalIdx, e.target.value)}
                          aria-label={`${task.numberLabel} ô (${step.operatorLabel})`}
                          placeholder="?"
                          className={`h-14 w-14 border-2 text-center text-lg font-black text-sky-900 placeholder:text-slate-600/50 focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                            step.shape === "circle" ? "rounded-full" : "rounded-md"
                          } ${fillColor}`}
                        />
                        {isSubmitted && !isStepOk && (
                          <span className="mt-1 text-xs font-extrabold text-emerald-700 tabular-nums">
                            Đúng: {step.expected}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full items-center justify-start gap-0 sm:justify-between">
          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border-2 border-slate-800 bg-amber-200/85 text-lg font-black text-slate-900 tabular-nums sm:h-14 sm:w-22 sm:text-xl">
            {task.startValue}
          </div>

          {task.steps.map((step, idx) => {
            const val = values[idx] ?? "";
            const isStepOk = result?.details?.[`step-${idx}`];
            let boxStyle = "border-slate-800 bg-amber-200/85";
            if (isSubmitted) {
              boxStyle = isStepOk
                ? "border-emerald-700 bg-emerald-100"
                : "border-rose-700 bg-rose-100";
            }

            return (
              <div key={idx} className="flex shrink-0 items-center">
                <div className="relative flex w-12 flex-col items-center sm:w-20">
                  <span className="-mt-6 mb-1 text-xs font-extrabold text-slate-900 tabular-nums sm:text-base">
                    {step.operatorLabel}
                  </span>
                  <div className="h-0.5 w-full bg-slate-800" />
                </div>

                <div className="flex flex-col items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val}
                    onChange={(e) => onChange(idx, e.target.value)}
                    aria-label={`${task.numberLabel} ô số ${idx + 1} (${step.operatorLabel})`}
                    placeholder="?"
                    className={`h-12 w-16 rounded-lg border-2 text-center text-lg font-black text-sky-900 placeholder:text-slate-500/50 focus:outline-none focus:ring-2 focus:ring-sky-500 sm:h-14 sm:w-22 sm:text-xl ${boxStyle}`}
                  />
                  {isSubmitted && !isStepOk && (
                    <span className="mt-1 text-xs font-extrabold text-emerald-700 tabular-nums">
                      Đúng: {step.expected}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FruitColorTaskView({
  task,
  colorMap,
  activeBrush,
  isSubmitted,
  result,
  onSelectBrush,
  onClickItem,
}: {
  task: PaperTomatoColorTask;
  colorMap: Record<string, PaperFruitColor | null>;
  activeBrush: PaperFruitColor | "erase";
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onSelectBrush: (brush: PaperFruitColor | "erase") => void;
  onClickItem: (itemId: string) => void;
}) {
  const shape = task.fruitShape ?? "tomato";
  const minColor: PaperFruitColor = task.minColor ?? "green";
  const maxColor: PaperFruitColor = task.maxColor ?? "red";
  const hasEqualRule = task.equalColor !== null && typeof task.equalValue === "number";
  const equalColor: PaperFruitColor = task.equalColor ?? "orange";

  const availableColors: PaperFruitColor[] = Array.from(
    new Set(hasEqualRule ? [minColor, maxColor, equalColor] : [minColor, maxColor])
  );

  const gridColsClass =
    task.tomatoes.length <= 6
      ? "grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-2"
      : "grid grid-cols-3 gap-2 sm:grid-cols-7 sm:gap-2";

      const fruitNoun =
        shape === "lemon" ? "quả chanh" : shape === "apple" ? "quả táo" : "quả cà chua";
      const fruitLabel =
        shape === "lemon" ? "Quả chanh" : shape === "apple" ? "Quả táo" : "Quả cà chua";

      return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm leading-relaxed sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong>{" "}
          {task.promptHtmlParts.map((part, idx) => {
            if (part.color) {
              return (
                <span key={idx} className={`font-extrabold ${COLOR_META[part.color].textClass}`}>
                  {part.text}
                </span>
              );
            }
            return <span key={idx}>{part.text}</span>;
          })}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      {/* Color Brush Palette */}
      {!isSubmitted && (
        <div
          className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
          role="group"
          aria-label={`Chọn bút màu để tô ${fruitNoun}`}
        >
          <span className="text-xs font-extrabold text-slate-600 sm:text-sm">
            Chọn bút màu rồi bấm vào {fruitNoun}:
          </span>
          {availableColors.map((colorKey) => {
            const meta = COLOR_META[colorKey];
            const active = activeBrush === colorKey;
            return (
              <button
                key={colorKey}
                type="button"
                onClick={() => onSelectBrush(colorKey)}
                aria-pressed={active}
                className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-extrabold whitespace-nowrap transition-all sm:text-sm ${
                  active ? meta.activeClass : meta.idleClass
                }`}
              >
                <span className={`h-3 w-3 rounded-full border border-black/20 ${meta.dotClass}`} />
                <span>{meta.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectBrush("erase")}
            aria-pressed={activeBrush === "erase"}
            className={`btn-tactile inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-extrabold whitespace-nowrap transition-all sm:text-sm ${
              activeBrush === "erase"
                ? "border-slate-800 bg-slate-800 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Tẩy màu</span>
          </button>
        </div>
      )}

      {/* Clickable Fruit SVGs */}
      <div className={gridColsClass}>
        {task.tomatoes.map((item) => {
          const picked = colorMap[item.id] ?? null;
          const bodyFill = picked ? COLOR_META[picked].fillHex : "#FFFFFF";
          return (
            <button
              key={item.id}
              type="button"
              disabled={isSubmitted}
              onClick={() => onClickItem(item.id)}
              aria-label={`${fruitLabel} ${item.expr}${
                picked ? `, đã tô ${COLOR_META[picked].label}` : ""
              }`}
              className="group flex flex-col items-center justify-center rounded-xl p-1 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-sky-600 disabled:hover:scale-100"
            >
              {shape === "lemon" ? (
                <svg viewBox="0 0 100 104" className="h-22 w-22 sm:h-24 sm:w-24">
                  {/* Lemon top stem & leaf */}
                  <path
                    d="M54,19 L54,9"
                    stroke="#0F172A"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M54,14 C60,7 69,7 71,13 C67,18 59,18 54,14 Z"
                    fill="#DCFCE7"
                    stroke="#0F172A"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Lemon body tilted oval with tip */}
                  <path
                    d="M54,20 C73,20 82,36 78,56 C75,72 64,86 48,92 C43,94 37,92 34,88 C20,79 16,60 22,42 C27,26 40,20 54,20 Z"
                    fill={bodyFill}
                    stroke="#0F172A"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <text
                    x="50"
                    y="61"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="21"
                    fontWeight="800"
                  >
                    {item.expr}
                  </text>
                </svg>
              ) : shape === "apple" ? (
                <svg viewBox="0 0 100 104" className="h-22 w-22 sm:h-24 sm:w-24">
                  <path
                    d="M50,26 C35,19 15,28 16,52 C17,76 34,93 50,86 C66,93 83,76 84,52 C85,28 65,19 50,26 Z"
                    fill={bodyFill}
                    stroke="#0F172A"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <path d="M50,26 C50,15 54,9 59,7" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
                  <path
                    d="M52,18 C61,9 74,11 76,18 C69,24 58,23 52,18 Z"
                    fill="#DCFCE7"
                    stroke="#0F172A"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <text
                    x="50"
                    y="61"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="21"
                    fontWeight="800"
                  >
                    {item.expr}
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 100 96" className="h-20 w-22 sm:h-22 sm:w-24">
                  <ellipse
                    cx="50"
                    cy="58"
                    rx="43"
                    ry="32"
                    fill={bodyFill}
                    stroke="#0F172A"
                    strokeWidth="3"
                  />
                  <path
                    d="M34,27 L44,20 L40,9 L50,18 L53,5 L57,18 L66,10 L60,21 L68,27 L56,27 L50,33 L44,27 Z"
                    fill="#DCFCE7"
                    stroke="#0F172A"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <text
                    x="50"
                    y="64"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="18"
                    fontWeight="800"
                  >
                    {item.expr}
                  </text>
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {isSubmitted && result?.details && (
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold sm:text-sm">
          <span className={result.details.minOk ? "text-emerald-700" : "text-rose-700"}>
            • Nhỏ nhất ({COLOR_META[minColor].label.toLowerCase()}):{" "}
            {result.details.minOk ? "Đúng" : "Chưa đúng"}
          </span>
          <span className={result.details.maxOk ? "text-emerald-700" : "text-rose-700"}>
            • Lớn nhất ({COLOR_META[maxColor].label.toLowerCase()}):{" "}
            {result.details.maxOk ? "Đúng" : "Chưa đúng"}
          </span>
          {hasEqualRule && (
            <span className={result.details.equalOk ? "text-emerald-700" : "text-rose-700"}>
              • 2 quả giống nhau ({COLOR_META[equalColor].label.toLowerCase()}):{" "}
              {result.details.equalOk ? "Đúng" : "Chưa đúng"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function PictureCompareTaskView({
  task,
  panelMap,
  isSubmitted,
  result,
  onChange,
}: {
  task: PaperPictureCompareTask;
  panelMap: Record<string, CompareValue>;
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onChange: (panelId: string, field: keyof CompareValue, value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {task.panels.map((panel, pIdx) => {
          const val = panelMap[panel.id] ?? { left: "", sign: "", right: "" };
          const isOk = result?.details?.[panel.id];
          const variant: "yellow" | "pink" = pIdx === 0 ? "yellow" : "pink";

          return (
            <div key={panel.id} className="space-y-2.5">
              <div className="relative flex min-h-28 items-center justify-between border-2 border-slate-700 bg-white px-3 py-2.5">
                <div className="flex flex-1 items-center justify-center pr-2">
                  {renderCompareGroup(panel.leftCount, panel.leftEmoji, variant)}
                </div>

                {panel.divider === "/" ? (
                  <div className="h-24 w-0.5 rotate-18 bg-slate-700" aria-hidden="true" />
                ) : (
                  <div className="h-24 w-0.5 bg-slate-700" aria-hidden="true" />
                )}

                <div className="flex flex-1 items-center justify-center pl-2">
                  {renderCompareGroup(panel.rightCount, panel.rightEmoji, variant)}
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div
                  className={`grid w-full max-w-xs grid-cols-3 border-2 divide-x-2 ${
                    isSubmitted
                      ? isOk
                        ? "border-emerald-700 divide-emerald-700 bg-emerald-50/40"
                        : "border-rose-700 divide-rose-700 bg-rose-50/40"
                      : "border-slate-800 divide-slate-800 bg-white"
                  }`}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val.left}
                    onChange={(e) => onChange(panel.id, "left", e.target.value)}
                    aria-label={`${panel.label} - Số bên trái`}
                    placeholder="Số"
                    className="h-12 w-full bg-transparent text-center text-lg font-black text-sky-900 placeholder:text-xs placeholder:font-semibold placeholder:text-slate-400 focus:bg-sky-50 focus:outline-none"
                  />

                  <div className="flex h-12 items-center justify-center bg-slate-50/60">
                    <span className="text-xl font-black text-rose-700">
                      {val.sign || "?"}
                    </span>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val.right}
                    onChange={(e) => onChange(panel.id, "right", e.target.value)}
                    aria-label={`${panel.label} - Số bên phải`}
                    placeholder="Số"
                    className="h-12 w-full bg-transparent text-center text-lg font-black text-sky-900 placeholder:text-xs placeholder:font-semibold placeholder:text-slate-400 focus:bg-sky-50 focus:outline-none"
                  />
                </div>

                {!isSubmitted && (
                  <div
                    className="inline-flex items-center gap-1.5"
                    role="group"
                    aria-label={`Chọn dấu so sánh cho ${panel.label}`}
                  >
                    <span className="text-xs font-bold text-slate-500">Chọn dấu:</span>
                    {(["<", "=", ">"] as const).map((signOpt) => (
                      <button
                        key={signOpt}
                        type="button"
                        onClick={() => onChange(panel.id, "sign", signOpt)}
                        aria-pressed={val.sign === signOpt}
                        className={`btn-tactile h-8 w-9 rounded-lg border text-sm font-black transition-colors ${
                          val.sign === signOpt
                            ? "border-sky-700 bg-sky-600 text-white"
                            : "border-slate-300 bg-white text-slate-800 hover:bg-sky-50"
                        }`}
                      >
                        {signOpt}
                      </button>
                    ))}
                  </div>
                )}

                {isSubmitted && !isOk && (
                  <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                    Đáp án đúng: {panel.expectedLeft} {panel.expectedSign} {panel.expectedRight}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PictureEquationTaskView({
  task,
  panelMap,
  isSubmitted,
  result,
  onChange,
}: {
  task: PaperPictureEquationTask;
  panelMap: Record<string, EquationValue>;
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onChange: (panelId: string, field: keyof EquationValue, value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {task.panels.map((panel) => {
          const val = panelMap[panel.id] ?? { a: "", op: "", b: "", result: "" };
          const isOk = result?.details?.[panel.id];

          return (
            <div key={panel.id} className="space-y-2.5">
              {/* Illustrated picture frame */}
              <div className="flex min-h-28 items-center justify-center border-2 border-slate-700 bg-white px-3 py-3">
                {panel.mode === "subtract" ? (
                  <div
                    className={
                      panel.totalOrLeft > 6
                        ? "grid grid-cols-4 gap-x-2.5 gap-y-2"
                        : "flex flex-wrap items-center justify-center gap-2"
                    }
                  >
                    {Array.from({ length: panel.totalOrLeft }).map((_, idx) => {
                      const isCrossed = idx >= panel.totalOrLeft - panel.crossedOrRight;
                      return (
                        <PictureEquationItemSvg
                          key={idx}
                          subject={panel.subject}
                          crossed={isCrossed}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
                      {Array.from({ length: panel.totalOrLeft }).map((_, idx) => (
                        <PictureEquationItemSvg key={`l-${idx}`} subject={panel.subject} />
                      ))}
                    </div>
                    <div className="h-20 w-0.5 bg-slate-700" aria-hidden="true" />
                    <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
                      {Array.from({ length: panel.crossedOrRight }).map((_, idx) => (
                        <PictureEquationItemSvg key={`r-${idx}`} subject={panel.subject} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 5-cell equation strip matching printed worksheet */}
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`grid w-full max-w-xs grid-cols-5 border-2 divide-x-2 ${
                    isSubmitted
                      ? isOk
                        ? "border-emerald-700 divide-emerald-700 bg-emerald-50/40"
                        : "border-rose-700 divide-rose-700 bg-rose-50/40"
                      : "border-slate-800 divide-slate-800 bg-white"
                  }`}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val.a}
                    onChange={(e) => onChange(panel.id, "a", e.target.value)}
                    aria-label={`${panel.label} - Số thứ nhất`}
                    placeholder="?"
                    className="h-12 w-full bg-transparent text-center text-lg font-black text-sky-900 placeholder:text-slate-400 focus:bg-sky-50 focus:outline-none"
                  />

                  <div className="flex h-12 items-center justify-center bg-slate-50/60">
                    <span className="text-xl font-black text-rose-700">
                      {val.op || "?"}
                    </span>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val.b}
                    onChange={(e) => onChange(panel.id, "b", e.target.value)}
                    aria-label={`${panel.label} - Số thứ hai`}
                    placeholder="?"
                    className="h-12 w-full bg-transparent text-center text-lg font-black text-sky-900 placeholder:text-slate-400 focus:bg-sky-50 focus:outline-none"
                  />

                  <div className="flex h-12 items-center justify-center bg-slate-50/60">
                    <span className="text-xl font-black text-slate-900">=</span>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitted}
                    value={val.result}
                    onChange={(e) => onChange(panel.id, "result", e.target.value)}
                    aria-label={`${panel.label} - Kết quả`}
                    placeholder="?"
                    className="h-12 w-full bg-transparent text-center text-lg font-black text-sky-900 placeholder:text-slate-400 focus:bg-sky-50 focus:outline-none"
                  />
                </div>

                {!isSubmitted && (
                  <div
                    className="inline-flex items-center gap-1.5"
                    role="group"
                    aria-label={`Chọn dấu phép tính cho ${panel.label}`}
                  >
                    <span className="text-xs font-bold text-slate-500">Chọn phép tính:</span>
                    {(["+", "-"] as const).map((opOpt) => (
                      <button
                        key={opOpt}
                        type="button"
                        onClick={() => onChange(panel.id, "op", opOpt)}
                        aria-pressed={val.op === opOpt}
                        className={`btn-tactile h-8 w-10 rounded-lg border text-base font-black transition-colors ${
                          val.op === opOpt
                            ? "border-sky-700 bg-sky-600 text-white"
                            : "border-slate-300 bg-white text-slate-800 hover:bg-sky-50"
                        }`}
                      >
                        {opOpt}
                      </button>
                    ))}
                  </div>
                )}

                {isSubmitted && !isOk && (
                  <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                    Đáp án đúng: {panel.expectedA} {panel.expectedOp} {panel.expectedB} ={" "}
                    {panel.expectedResult}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FillGridTaskView({
  task,
  blankMap,
  isSubmitted,
  result,
  onChange,
}: {
  task: PaperFillGridTask;
  blankMap: Record<string, string>;
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onChange: (blankId: string, value: string, playAudio?: boolean) => void;
}) {
  const gridClass =
    task.columns === 4
      ? "grid grid-cols-1 gap-3 pl-1 sm:grid-cols-2 lg:grid-cols-4 sm:pl-4"
      : task.columns === 3
      ? "grid grid-cols-1 gap-3 pl-1 sm:grid-cols-2 lg:grid-cols-3 sm:pl-4"
      : task.columns === 2
      ? "grid grid-cols-1 gap-3 pl-1 sm:grid-cols-2 sm:pl-4"
      : "space-y-3 pl-1 sm:pl-4";

  const rowContainerClass =
    task.rowStyle === "carrot"
      ? "flex flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border-2 border-orange-300 bg-orange-50/70 px-3 py-2.5 text-sm font-bold text-slate-900 sm:text-base"
      : task.rowStyle === "cat-box"
      ? "flex flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-xl border border-slate-200 bg-sky-50/40 px-3 py-2.5 text-sm font-bold text-slate-900 sm:text-base"
      : "flex flex-wrap items-center gap-x-2 gap-y-2 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm font-semibold text-slate-900 sm:text-base";

  const rowsBlock = (
    <div className={gridClass}>
      {task.rows.map((row) => (
        <div key={row.id} className={rowContainerClass}>
          {row.parts.map((part, pIdx) => {
            if (part.type === "text") {
              return <span key={pIdx}>{part.text}</span>;
            }

            const currentVal = blankMap[part.blankId] ?? "";
            const isBlankOk = result?.details?.[part.blankId];

            if (part.choices && part.choices.length > 0) {
              return (
                <span key={part.blankId} className="inline-flex flex-wrap items-center gap-1.5">
                  {part.choices.map((choice) => {
                    const active = currentVal === choice;
                    const isCorrectChoice = part.accepted.some(
                      (acc) => normalizeNumericOrText(acc) === normalizeNumericOrText(choice)
                    );

                    let btnStyle =
                      "border-slate-300 bg-white text-slate-800 hover:border-sky-500 hover:bg-sky-50";
                    if (!isSubmitted && active) {
                      btnStyle = "border-sky-700 bg-sky-600 text-white font-extrabold";
                    } else if (isSubmitted) {
                      if (isCorrectChoice) {
                        btnStyle = "border-emerald-700 bg-emerald-100 text-emerald-900 font-extrabold";
                      } else if (active && !isCorrectChoice) {
                        btnStyle = "border-rose-700 bg-rose-100 text-rose-800 line-through";
                      } else {
                        btnStyle = "border-slate-200 bg-white text-slate-400";
                      }
                    }

                    return (
                      <button
                        key={choice}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => onChange(part.blankId, choice, true)}
                        aria-pressed={active}
                        className={`min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors sm:text-sm ${btnStyle}`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </span>
              );
            }

            const widthClass =
              part.width === "lg" ? "w-44" : part.width === "md" ? "w-24" : "w-16";

            return (
              <span key={part.blankId} className="inline-flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={isSubmitted}
                  value={currentVal}
                  onChange={(e) => onChange(part.blankId, e.target.value)}
                  placeholder={part.placeholder ?? "..."}
                  aria-label={`${task.numberLabel} ô trống ${part.blankId}`}
                  className={`h-9 rounded-lg border-2 px-2 text-center text-sm font-black focus:outline-none focus:ring-2 focus:ring-sky-500 sm:text-base ${widthClass} ${
                    isSubmitted
                      ? isBlankOk
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-rose-600 bg-rose-50 text-rose-800"
                      : "border-slate-400 bg-white text-sky-900"
                  }`}
                />
                {isSubmitted && !isBlankOk && (
                  <span className="text-xs font-extrabold text-emerald-700">
                    ({part.displayAnswer})
                  </span>
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      {task.readingPassage && (
        <div className="rounded-xl border border-slate-300 bg-amber-50/35 p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <h3 className="text-sm font-black uppercase text-slate-900 sm:text-base">
              {task.readingPassage.title}
            </h3>
            <SpeakIconButton
              text={`${task.readingPassage.title}. ${task.readingPassage.paragraphs.join(" ")}`}
              lang="vi"
              size="sm"
              label="Nghe đọc đoạn văn"
            />
          </div>
          <div className="space-y-1.5 text-sm leading-relaxed text-slate-800 sm:text-base">
            {task.readingPassage.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      )}

      {task.diagramId ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">{rowsBlock}</div>
          <div className="shrink-0 pl-2 sm:pl-0">
            <PaperInlineDiagram
              diagramId={task.diagramId}
              alt={`${task.numberLabel}: ${task.prompt}`}
            />
          </div>
        </div>
      ) : (
        rowsBlock
      )}
    </div>
  );
}

function PictureCountItemSvg({
  subject,
}: {
  subject: "apple" | "banana" | "orange" | "carrot";
}) {
  if (subject === "apple") {
    return (
      <svg viewBox="0 0 36 38" className="h-8 w-8 shrink-0" aria-hidden="true">
        <path
          d="M18 10 C12 7, 5 11, 6 20 C7 29, 13 34, 18 31 C23 34, 29 29, 30 20 C31 11, 24 7, 18 10 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="1.4"
        />
        <path d="M18 10 C18 5, 20 3, 22 3" fill="none" stroke="#78350F" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="22" cy="6" rx="3.8" ry="1.8" transform="rotate(-20 22 6)" fill="#22C55E" />
      </svg>
    );
  }
  if (subject === "banana") {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path
          d="M27 6 C29 14, 25 25, 13 29 C8 30, 5 28, 6 26 C13 24, 21 17, 23 8 C24 5, 26 4, 27 6 Z"
          fill="#FACC15"
          stroke="#A16207"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (subject === "orange") {
    return (
      <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0" aria-hidden="true">
        <circle cx="18" cy="20" r="11.5" fill="#FB923C" stroke="#C2410C" strokeWidth="1.4" />
        <ellipse cx="21" cy="7" rx="4" ry="2" transform="rotate(-18 21 7)" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 42" className="h-8 w-6 shrink-0" aria-hidden="true">
      <path d="M12 10 L10 4 M16 10 L16 3 M20 10 L22 4" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M10 11 C13 9, 19 9, 22 11 L16 38 Z"
        fill="#F97316"
        stroke="#C2410C"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PictureCountTaskView({
  task,
  blankMap,
  isSubmitted,
  result,
  onChange,
}: {
  task: PaperPictureCountTask;
  blankMap: Record<string, string>;
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onChange: (groupId: string, value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
        <p className="font-semibold text-slate-950">
          <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
        </p>
        <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {task.groups.map((group) => {
          const val = blankMap[group.id] ?? "";
          const isOk = result?.details?.[group.id];
          const colsClass =
            group.count === 10
              ? "grid grid-cols-5 gap-1"
              : group.count >= 8
              ? "grid grid-cols-4 gap-1"
              : "grid grid-cols-3 gap-1";

          return (
            <div key={group.id} className="flex flex-col items-center gap-2">
              <div className="flex min-h-24 w-full items-center justify-center rounded-md border-2 border-slate-700 bg-white p-2">
                <div className={colsClass}>
                  {Array.from({ length: group.count }).map((_, i) => (
                    <PictureCountItemSvg key={i} subject={group.subject} />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={isSubmitted}
                  value={val}
                  onChange={(e) => onChange(group.id, e.target.value)}
                  aria-label={`${group.label} - Điền số`}
                  placeholder="?"
                  className={`h-10 w-14 rounded-lg border-2 text-center text-base font-black focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                    isSubmitted
                      ? isOk
                        ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                        : "border-rose-700 bg-rose-50 text-rose-800"
                      : "border-slate-700 bg-white text-sky-900"
                  }`}
                />
                {isSubmitted && !isOk && (
                  <span className="text-xs font-extrabold text-emerald-700">({group.count})</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchingCarSvg({ theme }: { theme: string }) {
  const bodyColor =
    theme === "car-orange"
      ? "#F97316"
      : theme === "car-blue"
      ? "#0EA5E9"
      : theme === "car-red"
      ? "#EF4444"
      : "#EC4899";

  return (
    <svg viewBox="0 0 84 36" className="h-8 w-16 shrink-0" aria-hidden="true">
      <path
        d="M12 22 L18 11 C20 8, 24 7, 30 7 L50 7 C56 7, 60 9, 64 14 L74 16 C77 17, 79 19, 79 23 L79 26 L8 26 L8 23 C8 22, 10 22, 12 22 Z"
        fill={bodyColor}
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon points="24,10 39,10 39,16 19,16" fill="#E0F2FE" />
      <polygon points="43,10 56,10 61,16 43,16" fill="#E0F2FE" />
      <circle cx="23" cy="27" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="63" cy="27" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

function MatchingPumpSvg({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 76 74" className="h-16 w-16 shrink-0" aria-hidden="true">
      {/* Pump body */}
      <rect x="20" y="10" width="38" height="54" rx="5" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
      <rect x="16" y="62" width="46" height="6" rx="2" fill="#334155" />
      {/* Hose */}
      <path
        d="M58 26 C66 26, 68 38, 65 48 C63 54, 58 52, 58 46"
        fill="none"
        stroke="#334155"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Number badge */}
      <circle cx="30" cy="36" r="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <text x="30" y="42" textAnchor="middle" fill="#0F172A" fontSize="17" fontWeight="900">
        {label}
      </text>
    </svg>
  );
}

function MatchingTaskView({
  task,
  pairMap,
  isSubmitted,
  result,
  onPairChange,
}: {
  task: PaperMatchingTask;
  pairMap: Record<string, string>;
  isSubmitted: boolean;
  result?: TaskResultSummary;
  onPairChange: (topId: string, bottomId: string | null) => void;
}) {
  const [selectedTopId, setSelectedTopId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTopId(null);
  }, [task.id]);

  const topCount = Math.max(1, task.topItems.length);
  const bottomCount = Math.max(1, task.bottomItems.length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-slate-950">
            <strong className="font-extrabold">{task.numberLabel}:</strong> {task.prompt}
          </p>
          <TaskPointsBadge isSubmitted={isSubmitted} result={result} />
        </div>
        {!isSubmitted && (
          <span className="text-xs font-bold text-sky-700">
            {selectedTopId
              ? "Bấm vào đáp án ở hàng dưới để nối"
              : "Bấm 1 ô ở hàng trên rồi bấm 1 ô ở hàng dưới để nối"}
          </span>
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[520px] rounded-xl border border-slate-200 bg-slate-50/45 p-3">
          {/* Top row */}
          <div
            className="grid gap-2.5"
            style={{ gridTemplateColumns: `repeat(${topCount}, minmax(0, 1fr))` }}
          >
            {task.topItems.map((topItem) => {
              const pairedBottomId = pairMap[topItem.id];
              const isSelected = selectedTopId === topItem.id;
              const isOk = result?.details?.[topItem.id];
              const isCar = Boolean(topItem.theme?.startsWith("car-"));

              return (
                <button
                  key={topItem.id}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedTopId(null);
                    } else if (pairedBottomId && !selectedTopId) {
                      onPairChange(topItem.id, null);
                    } else {
                      setSelectedTopId(topItem.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2 text-center transition-all ${
                    isSubmitted
                      ? isOk
                        ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                        : "border-rose-700 bg-rose-50 text-rose-900"
                      : isSelected
                      ? "border-sky-600 bg-sky-100 ring-2 ring-sky-400"
                      : pairedBottomId
                      ? "border-sky-600 bg-white text-slate-900"
                      : "border-slate-700 bg-white text-slate-900 hover:border-sky-500"
                  }`}
                >
                  {isCar && <MatchingCarSvg theme={topItem.theme!} />}
                  <span className="text-xs font-extrabold whitespace-nowrap sm:text-sm">
                    {topItem.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* SVG connecting lines */}
          <svg
            viewBox="0 0 1000 90"
            preserveAspectRatio="none"
            className="block h-16 w-full"
            aria-hidden="true"
          >
            {task.topItems.map((topItem, tIdx) => {
              const bId = pairMap[topItem.id];
              if (!bId) return null;
              const bIdx = task.bottomItems.findIndex((b) => b.id === bId);
              if (bIdx < 0) return null;

              const x1 = ((tIdx + 0.5) / topCount) * 1000;
              const x2 = ((bIdx + 0.5) / bottomCount) * 1000;
              const isOk = result?.details?.[topItem.id];
              const stroke = isSubmitted
                ? isOk
                  ? "#059669"
                  : "#E11D48"
                : "#0284C7";

              return (
                <g key={topItem.id}>
                  <line
                    x1={x1}
                    y1={4}
                    x2={x2}
                    y2={86}
                    stroke={stroke}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle cx={x1} cy={5} r="6" fill={stroke} />
                  <circle cx={x2} cy={85} r="6" fill={stroke} />
                </g>
              );
            })}
          </svg>

          {/* Bottom row */}
          <div
            className="grid gap-2.5"
            style={{ gridTemplateColumns: `repeat(${bottomCount}, minmax(0, 1fr))` }}
          >
            {task.bottomItems.map((bItem) => {
              const isPaired = Object.values(pairMap).includes(bItem.id);
              return (
                <button
                  key={bItem.id}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => {
                    if (selectedTopId) {
                      onPairChange(selectedTopId, bItem.id);
                      setSelectedTopId(null);
                    }
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl p-1.5 transition-transform ${
                    selectedTopId && !isSubmitted
                      ? "cursor-pointer hover:scale-105 ring-2 ring-sky-200 bg-white"
                      : ""
                  }`}
                >
                  {bItem.theme === "pump" ? (
                    <MatchingPumpSvg label={bItem.label} />
                  ) : (
                    <svg viewBox="0 0 90 94" className="h-18 w-18">
                      <path
                        d="M45,24 C32,18 14,26 15,48 C16,70 31,84 45,78 C59,84 74,70 75,48 C76,26 58,18 45,24 Z"
                        fill={isPaired ? "#E0F2FE" : "#FFFFFF"}
                        stroke={isPaired ? "#0284C7" : "#0F172A"}
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                      />
                      <path d="M45,24 C45,14 49,9 53,7" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
                      <path
                        d="M47,17 C55,9 66,11 68,17 C62,22 52,21 47,17 Z"
                        fill="#DCFCE7"
                        stroke="#0F172A"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <text
                        x="45"
                        y="56"
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize="22"
                        fontWeight="800"
                      >
                        {bItem.label}
                      </text>
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Inline Question / Task Editors for Admin                                   */
/* ========================================================================== */

function InlinePaperMcqEditor({
  item,
  canDelete,
  errorMsg,
  onChange,
  onSave,
  onDelete,
  onCancel,
}: {
  item: PaperMcqItem;
  canDelete: boolean;
  errorMsg: string;
  onChange: (next: PaperMcqItem) => void;
  onSave: () => void;
  onDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border-2 border-amber-400 bg-amber-50/50 p-3.5 shadow-xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-900">
            Đang sửa trắc nghiệm
          </span>
          <input
            type="text"
            value={item.numberLabel}
            onChange={(e) => onChange({ ...item, numberLabel: e.target.value })}
            aria-label="Số bài"
            className="h-8 w-20 rounded-lg border border-slate-300 bg-white px-2 text-xs font-extrabold text-slate-900"
          />
          <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
            <span>Điểm:</span>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="5"
              value={item.points}
              onChange={(e) => onChange({ ...item, points: Number(e.target.value) || 1 })}
              className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-xs font-bold"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <X className="h-3.5 w-3.5" />
            <span>Hủy</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Lưu câu hỏi</span>
          </button>
        </div>
      </div>

      <input
        type="text"
        value={item.prompt}
        onChange={(e) => onChange({ ...item, prompt: e.target.value })}
        placeholder="Nội dung câu hỏi..."
        className="min-h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900"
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
              name={`inline-ans-${item.id}`}
              checked={item.answer === optIdx}
              onChange={() => onChange({ ...item, answer: optIdx, acceptedAnswers: [optIdx] })}
              aria-label={`Chọn đáp án ${OPTION_LETTERS[optIdx] ?? optIdx + 1} đúng`}
            />
            <span className="text-xs font-black text-slate-700">
              {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
            </span>
            <input
              type="text"
              value={opt}
              onChange={(e) => {
                const nextOpts = [...item.options];
                nextOpts[optIdx] = e.target.value;
                onChange({ ...item, options: nextOpts });
              }}
              className="min-w-0 flex-1 bg-transparent text-xs font-bold text-slate-900 focus:outline-none sm:text-sm"
            />
          </div>
        ))}
      </div>

      <input
        type="text"
        value={item.explanation}
        onChange={(e) => onChange({ ...item, explanation: e.target.value })}
        placeholder="Giải thích đáp án..."
        className="min-h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
      />

      {errorMsg && <p className="text-xs font-bold text-rose-700">{errorMsg}</p>}
    </div>
  );
}

function InlinePaperTaskEditor({
  task,
  errorMsg,
  onChange,
  onSave,
  onCancel,
  onOpenFullComposer,
}: {
  task: PaperEssayTask;
  errorMsg: string;
  onChange: (next: PaperEssayTask) => void;
  onSave: () => void;
  onCancel: () => void;
  onOpenFullComposer?: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border-2 border-amber-400 bg-amber-50/50 p-3.5 shadow-xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-900">
            Đang sửa bài tập
          </span>
          <input
            type="text"
            value={task.numberLabel}
            onChange={(e) => onChange({ ...task, numberLabel: e.target.value })}
            aria-label="Số bài"
            className="h-8 w-20 rounded-lg border border-slate-300 bg-white px-2 text-xs font-extrabold text-slate-900"
          />
          <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
            <span>Điểm:</span>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="5"
              value={task.points}
              onChange={(e) => onChange({ ...task, points: Number(e.target.value) || 1 })}
              className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-xs font-bold"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onOpenFullComposer && (
            <button
              type="button"
              onClick={onOpenFullComposer}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 text-xs font-bold text-sky-700 hover:bg-sky-50"
            >
              <span>Soạn chi tiết / Ảnh</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <X className="h-3.5 w-3.5" />
            <span>Hủy</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Lưu câu hỏi</span>
          </button>
        </div>
      </div>

      {task.kind !== "tomato-color" && (
        <input
          type="text"
          value={task.prompt}
          onChange={(e) => onChange({ ...task, prompt: e.target.value })}
          placeholder="Đề bài..."
          className="min-h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900"
        />
      )}

      {/* Specific fields by kind */}
      {task.kind === "chain" && (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
          {task.subChains && task.subChains.length > 0 ? (
            task.subChains.map((sub, sIdx) => (
              <div key={sub.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-100 bg-slate-50 p-2">
                <label className="flex flex-col text-[11px] font-bold text-slate-500">
                  <span>Nhánh {sIdx + 1} · Số đầu</span>
                  <input
                    type="number"
                    value={sub.startValue}
                    onChange={(e) => {
                      const subChains = [...(task.subChains ?? [])];
                      subChains[sIdx] = { ...sub, startValue: Number(e.target.value) || 0 };
                      onChange({ ...task, subChains });
                    }}
                    className="mt-0.5 h-8 w-14 rounded border border-amber-300 bg-amber-50 text-center text-sm font-black"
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
                          subChains[sIdx] = { ...sub, steps };
                          onChange({ ...task, subChains });
                        }}
                        className="mt-0.5 h-8 w-14 rounded border border-slate-300 bg-white text-center text-xs font-bold"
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
                          subChains[sIdx] = { ...sub, steps };
                          onChange({ ...task, subChains });
                        }}
                        className="mt-0.5 h-8 w-14 rounded border border-emerald-300 bg-emerald-50 text-center text-sm font-black"
                      />
                    </label>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex flex-col text-[11px] font-bold text-slate-500">
                <span>Số đầu</span>
                <input
                  type="number"
                  value={task.startValue}
                  onChange={(e) => onChange({ ...task, startValue: Number(e.target.value) || 0 })}
                  className="mt-0.5 h-8 w-14 rounded border border-amber-300 bg-amber-50 text-center text-sm font-black"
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
                        onChange({ ...task, steps });
                      }}
                      className="mt-0.5 h-8 w-14 rounded border border-slate-300 bg-white text-center text-xs font-bold"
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
                        onChange({ ...task, steps });
                      }}
                      className="mt-0.5 h-8 w-14 rounded border border-emerald-300 bg-emerald-50 text-center text-sm font-black"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {task.kind === "fill-grid" && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-2">
          {task.rows.map((row, rIdx) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5"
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
                      onChange({ ...task, rows });
                    }}
                    className="h-8 min-w-16 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-bold"
                  />
                ) : (
                  <input
                    key={`${row.id}-b-${part.blankId}`}
                    type="text"
                    value={part.displayAnswer}
                    onChange={(e) => {
                      const ans = e.target.value;
                      const trimmed = ans.trim();
                      const rows = [...task.rows];
                      const parts = [...row.parts];
                      const otherAcc = part.accepted.filter(
                        (a) => a.trim().toLowerCase() !== part.displayAnswer.trim().toLowerCase()
                      );
                      parts[pIdx] = {
                        ...part,
                        displayAnswer: ans,
                        accepted: trimmed ? [trimmed, ...otherAcc] : otherAcc,
                      };
                      rows[rIdx] = { ...row, parts };
                      onChange({ ...task, rows });
                    }}
                    title="Đáp án ô trống"
                    className="h-8 w-20 rounded border border-emerald-300 bg-emerald-50 px-2 text-center text-xs font-black"
                  />
                )
              )}
            </div>
          ))}
        </div>
      )}

      {task.kind === "tomato-color" && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {task.tomatoes.map((item, idx) => (
            <div key={item.id} className="rounded border border-slate-200 bg-slate-50 p-1.5 text-center">
              <input
                type="text"
                value={item.expr}
                onChange={(e) => {
                  const expr = e.target.value;
                  const evaluated = evaluateSimpleMathExpr(expr);
                  const tomatoes = [...task.tomatoes];
                  tomatoes[idx] = {
                    ...item,
                    expr,
                    value: evaluated !== null ? evaluated : item.value,
                  };
                  onChange(recomputeFruitTaskValues({ ...task, tomatoes }));
                }}
                className="h-8 w-full rounded border border-slate-300 bg-white text-center text-xs font-black"
              />
              <div className="mt-1 text-[11px] font-bold text-slate-500">= {item.value}</div>
            </div>
          ))}
        </div>
      )}

      {task.kind === "picture-compare" && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-2">
          {task.panels.map((p, idx) => (
            <div key={p.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2 text-xs font-bold">
              <span>{p.label}:</span>
              <input
                type="number"
                min="1"
                max="9"
                value={p.leftCount}
                onChange={(e) => {
                  const left = Math.max(1, Math.min(9, Number(e.target.value) || 1));
                  const sign: ">" | "<" | "=" = left > p.rightCount ? ">" : left < p.rightCount ? "<" : "=";
                  const panels = [...task.panels];
                  panels[idx] = { ...p, leftCount: left, expectedLeft: String(left), expectedSign: sign };
                  onChange({ ...task, panels });
                }}
                className="h-8 w-12 rounded border border-slate-300 bg-white text-center"
              />
              <span>{p.expectedSign}</span>
              <input
                type="number"
                min="1"
                max="9"
                value={p.rightCount}
                onChange={(e) => {
                  const right = Math.max(1, Math.min(9, Number(e.target.value) || 1));
                  const sign: ">" | "<" | "=" = p.leftCount > right ? ">" : p.leftCount < right ? "<" : "=";
                  const panels = [...task.panels];
                  panels[idx] = { ...p, rightCount: right, expectedRight: String(right), expectedSign: sign };
                  onChange({ ...task, panels });
                }}
                className="h-8 w-12 rounded border border-slate-300 bg-white text-center"
              />
            </div>
          ))}
        </div>
      )}

      {task.kind === "picture-equation" && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-2">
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
              onChange({ ...task, panels });
            };
            return (
              <div key={p.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2 text-xs font-bold">
                <select
                  value={p.mode}
                  onChange={(e) => updatePanel({ mode: e.target.value as "subtract" | "add" })}
                  className="h-8 rounded border border-slate-300 bg-white px-2"
                >
                  <option value="subtract">Trừ</option>
                  <option value="add">Cộng</option>
                </select>
                <input
                  type="number"
                  min="2"
                  max="10"
                  value={p.totalOrLeft}
                  onChange={(e) => updatePanel({ totalOrLeft: Number(e.target.value) || 2 })}
                  className="h-8 w-12 rounded border border-slate-300 bg-white text-center"
                />
                <input
                  type="number"
                  min="1"
                  max="9"
                  value={p.crossedOrRight}
                  onChange={(e) => updatePanel({ crossedOrRight: Number(e.target.value) || 1 })}
                  className="h-8 w-12 rounded border border-slate-300 bg-white text-center"
                />
                <span className="text-emerald-700">
                  → {p.expectedA} {p.expectedOp} {p.expectedB} = {p.expectedResult}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {task.kind === "picture-count" && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-2">
          {task.groups.map((group, idx) => (
            <div key={group.id} className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2">
              <input
                type="text"
                value={group.label}
                onChange={(e) => {
                  const groups = [...task.groups];
                  groups[idx] = { ...group, label: e.target.value };
                  onChange({ ...task, groups });
                }}
                className="h-8 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-semibold"
              />
              <input
                type="number"
                min="1"
                max="10"
                value={group.count}
                onChange={(e) => {
                  const groups = [...task.groups];
                  groups[idx] = { ...group, count: Number(e.target.value) || 1 };
                  onChange({ ...task, groups });
                }}
                className="h-8 w-14 rounded border border-slate-300 bg-white text-center text-xs font-bold"
              />
            </div>
          ))}
        </div>
      )}

      {task.kind === "matching" && (
        <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            {task.topItems.map((top, idx) => (
              <div key={top.id} className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 p-1.5">
                <input
                  type="text"
                  value={top.label}
                  onChange={(e) => {
                    const topItems = [...task.topItems];
                    topItems[idx] = { ...top, label: e.target.value };
                    onChange({ ...task, topItems });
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
                    onChange({ ...task, topItems });
                  }}
                  className="h-8 rounded border border-emerald-300 bg-emerald-50 px-2 text-xs font-bold"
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
            {task.bottomItems.map((b, idx) => (
              <div key={b.id} className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 p-1.5">
                <span className="text-[11px] font-bold text-slate-500">Ô {idx + 1}:</span>
                <input
                  type="text"
                  value={b.label}
                  onChange={(e) => {
                    const bottomItems = [...task.bottomItems];
                    bottomItems[idx] = { ...b, label: e.target.value };
                    onChange({ ...task, bottomItems });
                  }}
                  className="h-8 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 text-xs font-bold"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <input
        type="text"
        value={task.explanation}
        onChange={(e) => onChange({ ...task, explanation: e.target.value })}
        placeholder="Lời giải / Gợi ý chấm bài..."
        className="min-h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
      />

      {errorMsg && <p className="text-xs font-bold text-rose-700">{errorMsg}</p>}
    </div>
  );
}

