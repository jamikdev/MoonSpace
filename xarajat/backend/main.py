from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from anthropic import Anthropic
import os
from datetime import datetime, timezone, timedelta
from typing import Optional
import json
import uuid

app = FastAPI(title="Xarajat API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_KEY"],
)
anthropic_client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])


# ── Models ──────────────────────────────────────────────────────────────────

class UserInitRequest(BaseModel):
    telegram_id: int
    username: Optional[str] = None
    first_name: Optional[str] = None


class SpendRequest(BaseModel):
    telegram_id: int
    raw_input: str


class ProfitRequest(BaseModel):
    telegram_id: int
    amount: float
    note: Optional[str] = ""


# ── Helpers ─────────────────────────────────────────────────────────────────

def get_day_bounds(dt: datetime):
    start = dt.replace(hour=0, minute=0, second=0, microsecond=0)
    end = start + timedelta(days=1)
    return start.isoformat(), end.isoformat()


def get_month_bounds(dt: datetime):
    start = dt.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    if dt.month == 12:
        end = start.replace(year=dt.year + 1, month=1)
    else:
        end = start.replace(month=dt.month + 1)
    return start.isoformat(), end.isoformat()


def calc_spend(telegram_id: int, start: str, end: str) -> float:
    res = (
        supabase.table("transactions")
        .select("amount")
        .eq("user_id", telegram_id)
        .eq("type", "spend")
        .gte("created_at", start)
        .lt("created_at", end)
        .execute()
    )
    return sum(r["amount"] for r in res.data)


def get_user_balance(telegram_id: int) -> float:
    res = supabase.table("users").select("balance").eq("id", telegram_id).single().execute()
    return res.data["balance"]


def parse_with_claude(raw_input: str) -> list[dict]:
    msg = anthropic_client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=512,
        system="You are an expense parser. Return ONLY valid JSON, no markdown.",
        messages=[
            {
                "role": "user",
                "content": (
                    "Parse this expense input from an Uzbek user. "
                    "Input can be Uzbek, Russian, or mixed.\n"
                    "Rules:\n"
                    "- Numbers followed by 'k' = multiply by 1000 (so'm)\n"
                    "- Default currency is UZS\n"
                    "- Categories (use exactly): taksi, ovqat, xarid, salomatlik, "
                    "talim, oyun, kommunal, boshqa\n\n"
                    f"Input: '{raw_input}'\n\n"
                    "Return JSON: {{ amount: number, currency: 'UZS', category: string, note: string }}\n"
                    "If multiple items: return array of above objects."
                ),
            }
        ],
    )
    raw = msg.content[0].text.strip()
    parsed = json.loads(raw)
    if isinstance(parsed, dict):
        parsed = [parsed]
    return parsed


# ── Routes ───────────────────────────────────────────────────────────────────

@app.post("/user/init")
def user_init(req: UserInitRequest):
    supabase.table("users").upsert(
        {
            "id": req.telegram_id,
            "username": req.username,
            "first_name": req.first_name,
        },
        on_conflict="id",
    ).execute()

    now = datetime.now(timezone.utc)
    day_start, day_end = get_day_bounds(now)
    month_start, month_end = get_month_bounds(now)

    balance = get_user_balance(req.telegram_id)
    today_spend = calc_spend(req.telegram_id, day_start, day_end)
    month_spend = calc_spend(req.telegram_id, month_start, month_end)

    return {"balance": balance, "today_spend": today_spend, "month_spend": month_spend}


@app.post("/transaction/spend")
def transaction_spend(req: SpendRequest):
    try:
        items = parse_with_claude(req.raw_input)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Parse error: {e}")

    now = datetime.now(timezone.utc)
    day_start, day_end = get_day_bounds(now)
    fourteen_days_ago = (now - timedelta(days=14)).isoformat()

    inserted = []
    total_amount = sum(item["amount"] for item in items)

    # deduct balance
    user_res = supabase.table("users").select("balance").eq("id", req.telegram_id).single().execute()
    current_balance = user_res.data["balance"]
    new_balance = current_balance - total_amount

    supabase.table("users").update({"balance": new_balance}).eq("id", req.telegram_id).execute()

    for item in items:
        row = {
            "user_id": req.telegram_id,
            "type": "spend",
            "amount": item["amount"],
            "currency": item.get("currency", "UZS"),
            "category": item.get("category", "boshqa"),
            "note": item.get("note", ""),
            "raw_input": req.raw_input,
        }
        res = supabase.table("transactions").insert(row).execute()
        inserted.append(res.data[0])

    # overspend check
    today_total = calc_spend(req.telegram_id, day_start, day_end)

    avg_res = (
        supabase.table("transactions")
        .select("amount,created_at")
        .eq("user_id", req.telegram_id)
        .eq("type", "spend")
        .gte("created_at", fourteen_days_ago)
        .lt("created_at", day_start)
        .execute()
    )
    if avg_res.data:
        days_seen = len(set(r["created_at"][:10] for r in avg_res.data))
        total_14 = sum(r["amount"] for r in avg_res.data)
        daily_avg = total_14 / max(days_seen, 1)
    else:
        daily_avg = 0

    alert = bool(daily_avg > 0 and today_total > daily_avg * 1.5 and today_total > 50000)
    alert_message = "Bugun odatdagidan ko'p sarfladingiz! ⚠️" if alert else ""

    return {
        "transactions": inserted,
        "new_balance": new_balance,
        "alert": alert,
        "alert_message": alert_message,
    }


@app.post("/transaction/profit")
def transaction_profit(req: ProfitRequest):
    user_res = supabase.table("users").select("balance").eq("id", req.telegram_id).single().execute()
    current_balance = user_res.data["balance"]
    new_balance = current_balance + req.amount

    supabase.table("users").update({"balance": new_balance}).eq("id", req.telegram_id).execute()

    supabase.table("transactions").insert(
        {
            "user_id": req.telegram_id,
            "type": "profit",
            "amount": req.amount,
            "currency": "UZS",
            "category": "kirim",
            "note": req.note or "",
            "raw_input": "",
        }
    ).execute()

    return {"new_balance": new_balance}


@app.get("/stats/{telegram_id}")
def get_stats(telegram_id: int):
    now = datetime.now(timezone.utc)
    day_start, day_end = get_day_bounds(now)
    month_start, month_end = get_month_bounds(now)

    balance = get_user_balance(telegram_id)
    today_spend = calc_spend(telegram_id, day_start, day_end)
    month_spend = calc_spend(telegram_id, month_start, month_end)

    # today income
    today_income_res = (
        supabase.table("transactions")
        .select("amount")
        .eq("user_id", telegram_id)
        .eq("type", "profit")
        .gte("created_at", day_start)
        .lt("created_at", day_end)
        .execute()
    )
    today_income = sum(r["amount"] for r in today_income_res.data)

    # 7-day bars
    week_bars = []
    day_names = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"]
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        ds, de = get_day_bounds(day)
        spend = calc_spend(telegram_id, ds, de)
        week_bars.append(
            {
                "label": day_names[day.weekday()],
                "amount": spend,
                "is_today": i == 0,
            }
        )

    # categories (current month)
    cat_res = (
        supabase.table("transactions")
        .select("category,amount")
        .eq("user_id", telegram_id)
        .eq("type", "spend")
        .gte("created_at", month_start)
        .lt("created_at", month_end)
        .execute()
    )
    cat_totals: dict[str, float] = {}
    for r in cat_res.data:
        cat_totals[r["category"]] = cat_totals.get(r["category"], 0) + r["amount"]
    categories = [{"category": k, "amount": v} for k, v in cat_totals.items()]
    categories.sort(key=lambda x: x["amount"], reverse=True)

    # recent 5 transactions
    recent_res = (
        supabase.table("transactions")
        .select("*")
        .eq("user_id", telegram_id)
        .order("created_at", desc=True)
        .limit(5)
        .execute()
    )

    return {
        "balance": balance,
        "today_income": today_income,
        "today_spend": today_spend,
        "month_spend": month_spend,
        "week_bars": week_bars,
        "categories": categories,
        "recent": recent_res.data,
    }


@app.delete("/transaction/{txn_id}")
def delete_transaction(txn_id: str):
    res = supabase.table("transactions").select("*").eq("id", txn_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Transaction not found")

    txn = res.data
    user_id = txn["user_id"]
    amount = txn["amount"]
    txn_type = txn["type"]

    # reverse balance effect
    user_res = supabase.table("users").select("balance").eq("id", user_id).single().execute()
    current_balance = user_res.data["balance"]
    if txn_type == "spend":
        new_balance = current_balance + amount
    else:
        new_balance = current_balance - amount

    supabase.table("users").update({"balance": new_balance}).eq("id", user_id).execute()
    supabase.table("transactions").delete().eq("id", txn_id).execute()

    return {"deleted": True, "new_balance": new_balance}


@app.get("/health")
def health():
    return {"status": "ok"}
