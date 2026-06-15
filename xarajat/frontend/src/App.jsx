import { useEffect, useState, useCallback } from "react";
import { api } from "./api";
import BalanceCard from "./components/BalanceCard";
import AlertBar from "./components/AlertBar";
import WeekChart from "./components/WeekChart";
import CategoryList from "./components/CategoryList";
import RecentTransactions from "./components/RecentTransactions";
import InputBar from "./components/InputBar";
import ProfitModal from "./components/ProfitModal";
import { SkeletonPage } from "./components/Skeleton";

function getTelegramUser() {
  try {
    const tg = window.Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) return tg.initDataUnsafe.user;
  } catch (_) {}
  return { id: 123456789, username: "devuser", first_name: "Dev" };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [alert, setAlert] = useState("");
  const [loading, setLoading] = useState(true);
  const [spendLoading, setSpendLoading] = useState(false);
  const [profitLoading, setProfitLoading] = useState(false);
  const [showProfit, setShowProfit] = useState(false);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async (tid) => {
    const data = await api.stats(tid);
    setStats(data);
  }, []);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
    }

    const tgUser = getTelegramUser();
    setUser(tgUser);

    (async () => {
      try {
        await api.userInit({
          telegram_id: tgUser.id,
          username: tgUser.username || null,
          first_name: tgUser.first_name || null,
        });
        await fetchStats(tgUser.id);
      } catch (e) {
        setError("Ulanishda xatolik. Qayta urinib ko'ring.");
      } finally {
        setLoading(false);
      }
    })();
  }, [fetchStats]);

  const handleSpend = async (rawInput) => {
    setSpendLoading(true);
    setError("");
    setAlert("");

    const match = rawInput.match(/(\d+\.?\d*)\s*k?\b/i);
    if (match && stats) {
      const approx = rawInput.toLowerCase().includes("k")
        ? parseFloat(match[1]) * 1000
        : parseFloat(match[1]);
      setStats((s) => ({ ...s, balance: s.balance - approx }));
    }

    try {
      const res = await api.spend({ telegram_id: user.id, raw_input: rawInput });
      if (res.alert) setAlert(res.alert_message);
      await fetchStats(user.id);
    } catch (e) {
      setError(e.message || "Miqdorni kiriting. Masalan: taksi 20000");
      await fetchStats(user.id);
    } finally {
      setSpendLoading(false);
    }
  };

  const handleProfit = async ({ amount, note }) => {
    setProfitLoading(true);
    try {
      await api.profit({ telegram_id: user.id, amount, note });
      setShowProfit(false);
      await fetchStats(user.id);
    } catch (e) {
      setError(e.message || "Xatolik yuz berdi");
    } finally {
      setProfitLoading(false);
    }
  };

  const handleDelete = async (txnId) => {
    try {
      await api.deleteTransaction(txnId);
      await fetchStats(user.id);
    } catch (e) {
      setError(e.message || "O'chirishda xatolik");
    }
  };

  const dailyAvg = stats
    ? stats.week_bars
        .filter((b) => !b.is_today)
        .reduce((sum, b, _, arr) => sum + b.amount / Math.max(arr.length, 1), 0)
    : 0;

  if (loading) return <SkeletonPage />;

  return (
    <div className="min-h-screen bg-bg max-w-[390px] mx-auto overflow-x-hidden">
      {error && (
        <div className="mx-4 mt-3 bg-red/10 border border-red/30 rounded-xl px-4 py-2.5 text-red text-sm">
          {error}
        </div>
      )}

      <BalanceCard
        balance={stats?.balance ?? 0}
        todayIncome={stats?.today_income ?? 0}
        todaySpend={stats?.today_spend ?? 0}
        monthSpend={stats?.month_spend ?? 0}
        onRefresh={() => user && fetchStats(user.id)}
      />

      <AlertBar message={alert} />

      <WeekChart
        bars={stats?.week_bars ?? []}
        todaySpend={stats?.today_spend ?? 0}
        dailyAvg={dailyAvg}
      />

      <CategoryList categories={stats?.categories ?? []} />

      <RecentTransactions
        transactions={stats?.recent ?? []}
        onDelete={handleDelete}
      />

      <InputBar
        onSpend={handleSpend}
        onProfitOpen={() => setShowProfit(true)}
        loading={spendLoading}
      />

      {showProfit && (
        <ProfitModal
          onClose={() => setShowProfit(false)}
          onSubmit={handleProfit}
          loading={profitLoading}
        />
      )}
    </div>
  );
}
