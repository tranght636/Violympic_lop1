import { ArrowLeft, Medal, Trash2, Trophy } from "lucide-react";
import { formatDuration, SUBJECT_META } from "../data/defaultQuestions";
import { ExamHistoryEntry, MedalTier } from "../types/quiz";

interface HistoryScreenProps {
  history: ExamHistoryEntry[];
  canClearHistory?: boolean;
  onBackHome: () => void;
  onRequestClearHistory: () => void;
}

const MEDAL_LABELS: Record<MedalTier, { emoji: string; label: string; textClass: string }> = {
  gold: { emoji: "🥇", label: "Huy chương Vàng", textClass: "text-amber-700" },
  silver: { emoji: "🥈", label: "Huy chương Bạc", textClass: "text-slate-700" },
  bronze: { emoji: "🥉", label: "Huy chương Đồng", textClass: "text-orange-700" },
  effort: { emoji: "🌟", label: "Cần cố gắng thêm", textClass: "text-sky-700" },
};

export function HistoryScreen({
  history,
  canClearHistory = true,
  onBackHome,
  onRequestClearHistory,
}: HistoryScreenProps) {
  const totalExams = history.length;
  const goldCount = history.filter((item) => item.medal === "gold").length;
  const avgScore =
    totalExams > 0
      ? (history.reduce((sum, item) => sum + item.score, 0) / totalExams).toFixed(1)
      : "0.0";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại chọn môn</span>
        </button>

        {canClearHistory && history.length > 0 && (
          <button
            type="button"
            onClick={onRequestClearHistory}
            className="btn-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <Trash2 className="h-4 w-4" />
            <span>Xóa lịch sử</span>
          </button>
        )}
      </div>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <span className="block text-xs font-bold text-slate-500">Tổng số bài đã làm</span>
          <span className="mt-1 block text-2xl font-black text-slate-900 tabular-nums sm:text-3xl">
            {totalExams}
          </span>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm sm:p-5">
          <span className="block text-xs font-bold text-amber-800">Huy chương Vàng</span>
          <span className="mt-1 block text-2xl font-black text-amber-900 tabular-nums sm:text-3xl">
            {goldCount}
          </span>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-sm sm:p-5">
          <span className="block text-xs font-bold text-sky-800">Điểm trung bình</span>
          <span className="mt-1 block text-2xl font-black text-sky-900 tabular-nums sm:text-3xl">
            {avgScore}/10
          </span>
        </div>
      </section>

      {/* History List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
        <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4 sm:mb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">Bảng thành tích luyện tập</h2>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Lưu lại các lần làm bài gần nhất của bé trên trình duyệt này.
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="py-10 text-center sm:py-12">
            <Medal className="mx-auto mb-3 h-12 w-12 text-slate-300" />
            <p className="text-base font-bold text-slate-700">Bé chưa hoàn thành bài thi nào</p>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Hãy chọn một môn học và bắt đầu thử sức để nhận huy chương đầu tiên nhé!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((entry) => {
              const meta =
                (SUBJECT_META as Record<string, { title: string; icon: string }>)[entry.subject] ?? {
                  title: entry.subject === "logic" ? "Đố Vui Logic" : "Bài thi",
                  icon: "🏆",
                };
              const medal = MEDAL_LABELS[entry.medal];
              const dateLabel = new Date(entry.completedAt).toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-4"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
                    <span className="shrink-0 text-2xl" aria-hidden="true">
                      {meta.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                        {entry.label || meta.title}
                      </div>
                      <div className="text-xs font-semibold text-slate-500 tabular-nums">
                        {dateLabel} · Thời gian: {formatDuration(entry.timeUsedSeconds)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pl-9 sm:justify-end sm:gap-5 sm:pl-0">
                    <span className={`text-xs font-bold sm:text-sm ${medal.textClass}`}>
                      {medal.emoji} {medal.label}
                    </span>
                    <span className="text-base font-black text-slate-900 tabular-nums sm:text-lg">
                      {entry.score}/{entry.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
