import { fmt, CATEGORY_META } from "../utils";

export default function CategoryList({ categories = [] }) {
  if (!categories.length) return null;
  const max = Math.max(...categories.map((c) => c.amount), 1);

  return (
    <div className="bg-card rounded-2xl p-4 mx-4 mt-4">
      <p className="text-muted text-sm mb-3">Kategoriyalar</p>
      <div className="flex flex-col gap-3">
        {categories.map((cat) => {
          const meta = CATEGORY_META[cat.category] || { emoji: "📦", label: cat.category };
          const pct = (cat.amount / max) * 100;
          return (
            <div key={cat.category} className="flex items-center gap-3">
              <span className="text-xl w-7 text-center">{meta.emoji}</span>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-white">{meta.label}</span>
                  <span className="text-sm text-muted">{fmt(cat.amount)} so'm</span>
                </div>
                <div className="bg-[#2a2a2a] rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
