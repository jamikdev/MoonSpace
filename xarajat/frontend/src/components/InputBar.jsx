import { useState } from "react";

export default function InputBar({ onSpend, onProfitOpen, loading }) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSpend(trimmed);
    setValue("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-bg/95 backdrop-blur-sm border-t border-[#252525] px-4 py-3 flex gap-2 max-w-[390px] mx-auto">
      <button
        onClick={onProfitOpen}
        className="flex-shrink-0 bg-green text-[#0f0f10] font-semibold text-sm rounded-xl px-3 py-3 active:opacity-80"
      >
        + Kirim
      </button>

      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        placeholder="taksi 20000..."
        className="flex-1 bg-card text-white rounded-xl px-4 py-3 text-sm outline-none placeholder-muted min-w-0"
      />

      <button
        onClick={handleSend}
        disabled={loading || !value.trim()}
        className="flex-shrink-0 w-12 h-12 bg-accent rounded-full flex items-center justify-center disabled:opacity-40 active:opacity-80"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        )}
      </button>
    </div>
  );
}
