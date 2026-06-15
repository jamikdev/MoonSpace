import { useState, useRef } from "react";
import { fmt, CATEGORY_META } from "../utils";

export default function RecentTransactions({ transactions = [], onDelete }) {
  return (
    <div className="bg-card rounded-2xl p-4 mx-4 mt-4 mb-32">
      <p className="text-muted text-sm mb-3">So'nggi xarajatlar</p>
      {transactions.length === 0 && (
        <p className="text-muted text-sm text-center py-4">Hali xarajatlar yo'q</p>
      )}
      <div className="flex flex-col gap-0.5">
        {transactions.map((txn) => (
          <SwipeRow key={txn.id} txn={txn} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}

function SwipeRow({ txn, onDelete }) {
  const [offset, setOffset] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const startX = useRef(null);
  const meta = CATEGORY_META[txn.category] || { emoji: "📦", label: txn.category };
  const isProfit = txn.type === "profit";

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };

  const onTouchMove = (e) => {
    if (startX.current === null) return;
    const dx = e.touches[0].clientX - startX.current;
    if (dx < 0) setOffset(Math.max(dx, -80));
  };

  const onTouchEnd = () => {
    if (offset < -50) {
      setOffset(-80);
    } else {
      setOffset(0);
    }
    startX.current = null;
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(txn.id);
  };

  const dateStr = new Date(txn.created_at).toLocaleDateString("uz-UZ", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (deleting) return null;

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Delete button revealed on swipe */}
      <div className="absolute right-0 top-0 bottom-0 w-20 flex items-center justify-center bg-red/90 rounded-xl">
        <button onClick={handleDelete} className="text-white text-sm font-medium px-2">
          O'chir
        </button>
      </div>

      <div
        className="flex items-center gap-3 py-3 px-1 bg-card relative transition-transform"
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <span className="text-xl w-8 text-center">{meta.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white truncate">{txn.note || meta.label}</p>
          <p className="text-xs text-muted">{dateStr}</p>
        </div>
        <span className={`text-sm font-semibold ${isProfit ? "text-green" : "text-red"}`}>
          {isProfit ? "+" : "-"}{fmt(txn.amount)}
        </span>
      </div>
    </div>
  );
}
