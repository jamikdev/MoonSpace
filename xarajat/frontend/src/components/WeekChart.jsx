import { fmt } from "../utils";

export default function WeekChart({ bars = [], todaySpend = 0, dailyAvg = 0 }) {
  const max = Math.max(...bars.map((b) => b.amount), 1);

  return (
    <div className="bg-card rounded-2xl p-4 mx-4 mt-4">
      <p className="text-muted text-sm mb-3">7 kunlik chiqim</p>
      <div className="flex items-end gap-1.5 h-24">
        {bars.map((bar, i) => {
          const pct = bar.amount / max;
          const isOverspend = bar.is_today && todaySpend > dailyAvg * 1.5 && todaySpend > 50000;
          const color = bar.is_today
            ? isOverspend
              ? "#ff453a"
              : "#0a84ff"
            : "#2a2a2a";

          return (
            <div key={i} className="flex flex-col items-center flex-1 gap-1">
              <div className="w-full rounded-t-sm" style={{ height: `${Math.max(pct * 80, 4)}px`, backgroundColor: color }} />
              <span className={`text-[10px] ${bar.is_today ? "text-white" : "text-muted"}`}>
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
