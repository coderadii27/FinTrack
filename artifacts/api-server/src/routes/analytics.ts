import { Router, type IRouter } from "express";
import { db, transactionsTable } from "@workspace/db";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { currentMonthKey, monthBounds } from "../lib/month";
import { CATEGORIES } from "./categories";

const router: IRouter = Router();

const colorMap = new Map(CATEGORIES.map((c) => [c.name, c.color]));
const iconMap = new Map(CATEGORIES.map((c) => [c.name, c.icon]));

router.get("/analytics/summary", requireAuth, async (req, res) => {
  const month =
    (typeof req.query.month === "string" && req.query.month) ||
    currentMonthKey();
  const { start, end } = monthBounds(month);

  const rows = await db
    .select({
      type: transactionsTable.type,
      total: sql<string>`coalesce(sum(${transactionsTable.amount}), 0)`,
      count: sql<string>`count(*)`,
    })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        gte(transactionsTable.date, start),
        lt(transactionsTable.date, end),
      ),
    )
    .groupBy(transactionsTable.type);

  let income = 0;
  let expense = 0;
  let count = 0;
  for (const r of rows) {
    const t = Number(r.total);
    count += Number(r.count);
    if (r.type === "income") income = t;
    else if (r.type === "expense") expense = t;
  }

  const top = await db
    .select({
      category: transactionsTable.category,
      total: sql<string>`coalesce(sum(${transactionsTable.amount}), 0)`,
    })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        eq(transactionsTable.type, "expense"),
        gte(transactionsTable.date, start),
        lt(transactionsTable.date, end),
      ),
    )
    .groupBy(transactionsTable.category)
    .orderBy(desc(sql`sum(${transactionsTable.amount})`))
    .limit(1);

  const balance = income - expense;
  const savingsRate = income > 0 ? Math.max(0, balance / income) : 0;

  res.json({
    month,
    income,
    expense,
    balance,
    transactionCount: count,
    topCategory: top[0]
      ? { category: top[0].category, amount: Number(top[0].total) }
      : null,
    savingsRate,
  });
});

router.get("/analytics/category-breakdown", requireAuth, async (req, res) => {
  const month =
    (typeof req.query.month === "string" && req.query.month) ||
    currentMonthKey();
  const { start, end } = monthBounds(month);

  const rows = await db
    .select({
      category: transactionsTable.category,
      total: sql<string>`coalesce(sum(${transactionsTable.amount}), 0)`,
    })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        eq(transactionsTable.type, "expense"),
        gte(transactionsTable.date, start),
        lt(transactionsTable.date, end),
      ),
    )
    .groupBy(transactionsTable.category)
    .orderBy(desc(sql`sum(${transactionsTable.amount})`));

  res.json(
    rows.map((r) => ({
      category: r.category,
      amount: Number(r.total),
      color: colorMap.get(r.category) ?? null,
      icon: iconMap.get(r.category) ?? null,
    })),
  );
});

router.get("/analytics/monthly-trend", requireAuth, async (req, res) => {
  const monthsParam = Number(req.query.months) || 6;
  const months = Math.min(24, Math.max(1, monthsParam));

  const today = new Date();
  const startMonthDate = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (months - 1), 1),
  );
  const endMonthDate = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1),
  );
  const startStr = startMonthDate.toISOString().slice(0, 10);
  const endStr = endMonthDate.toISOString().slice(0, 10);

  const rows = await db
    .select({
      month: sql<string>`to_char(${transactionsTable.date}::date, 'YYYY-MM')`,
      type: transactionsTable.type,
      total: sql<string>`coalesce(sum(${transactionsTable.amount}), 0)`,
    })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        gte(transactionsTable.date, startStr),
        lt(transactionsTable.date, endStr),
      ),
    )
    .groupBy(sql`to_char(${transactionsTable.date}::date, 'YYYY-MM')`, transactionsTable.type);

  const map = new Map<string, { income: number; expense: number }>();
  for (let i = 0; i < months; i++) {
    const d = new Date(
      Date.UTC(startMonthDate.getUTCFullYear(), startMonthDate.getUTCMonth() + i, 1),
    );
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    map.set(key, { income: 0, expense: 0 });
  }
  for (const r of rows) {
    const slot = map.get(r.month) ?? { income: 0, expense: 0 };
    if (r.type === "income") slot.income = Number(r.total);
    else if (r.type === "expense") slot.expense = Number(r.total);
    map.set(r.month, slot);
  }

  res.json(
    Array.from(map.entries()).map(([month, v]) => ({
      month,
      income: v.income,
      expense: v.expense,
    })),
  );
});

router.get("/analytics/recent-activity", requireAuth, async (req, res) => {
  const limitParam = Number(req.query.limit) || 8;
  const limit = Math.min(50, Math.max(1, limitParam));
  const rows = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, req.userId!))
    .orderBy(desc(transactionsTable.date), desc(transactionsTable.createdAt))
    .limit(limit);
  res.json(
    rows.map((t) => ({
      id: t.id,
      amount: Number(t.amount),
      category: t.category,
      type: t.type as "income" | "expense",
      date: t.date,
      note: t.note ?? null,
    })),
  );
});

export default router;
