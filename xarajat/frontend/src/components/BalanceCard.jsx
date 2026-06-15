import { fmt } from "../utils";

export default function BalanceCard({ balance, todayIncome, todaySpend, monthSpend, onRefresh }) {
  return (
    <div
      className="bg-card rounded-2xl p-5 mx-4 mt-4 cursor-pointer active:opacity-80"
      onClick={onRefresh}
    >
      <p className="text-muted text-sm mb-1">Joriy balans</p>
      <p className="text-white text-4xl font-bold tracking-tight">
        {fmt(balance)} <span className="text-muted text-xl font-normal">so'm</span>
      </p>

      <div className="flex gap-2 mt-4 flex-wrap">
        <Pill label="Bugun kirim" value={todayIncome} color="#30d158" />
        <Pill label="Bugun chiqim" value={todaySpend} color="#ff453a" />
        <Pill label="Bu oy" value={monthSpend} color="#888899" />
      </div>
    </div>
  );
}

function Pill({ label, value, color }) {
  return (
    <div className="flex flex-col bg-[#252525] rounded-xl px-3 py-2 flex-1 min-w-[80px]">
      <span className="text-[10px] text-muted mb-0.5">{label}</span>
      <span className="text-sm font-semibold" style={{ color }}>
        {fmt(value)}
      </span>
    </div>
  );
}
