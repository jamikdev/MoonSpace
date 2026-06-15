import { useState } from "react";

export default function ProfitModal({ onClose, onSubmit, loading }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    onSubmit({ amount: val, note });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={onClose}>
      <div
        className="w-full bg-card rounded-t-3xl p-6 pb-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-muted/40 rounded-full mx-auto mb-6" />
        <h2 className="text-white font-semibold text-lg mb-5">Kirim qo'shish</h2>

        <div className="flex flex-col gap-3">
          <input
            type="number"
            inputMode="numeric"
            placeholder="Miqdor (so'm)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-[#252525] text-white rounded-xl px-4 py-3.5 text-base outline-none placeholder-muted w-full"
            autoFocus
          />
          <input
            type="text"
            placeholder="Izoh (ixtiyoriy)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="bg-[#252525] text-white rounded-xl px-4 py-3.5 text-base outline-none placeholder-muted w-full"
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !amount}
            className="bg-green text-[#0f0f10] font-semibold rounded-xl py-4 mt-1 disabled:opacity-50 active:opacity-80"
          >
            {loading ? "Saqlanmoqda..." : "Tasdiqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}
