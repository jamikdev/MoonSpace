const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  userInit: (data) => request("POST", "/user/init", data),
  spend: (data) => request("POST", "/transaction/spend", data),
  profit: (data) => request("POST", "/transaction/profit", data),
  stats: (telegram_id) => request("GET", `/stats/${telegram_id}`),
  deleteTransaction: (id) => request("DELETE", `/transaction/${id}`),
};
