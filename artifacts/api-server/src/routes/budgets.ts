import { Router, type IRouter } from "express";
import { db, budgetsTable, transactionsTable } from "@workspace/db";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { UpsertBudgetBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { currentMonthKey, monthBounds } from "../lib/month";

const router: IRouter = Router();

router.get("/budgets", requireAuth, async (req, res) => {
  const month =
    (typeof req.query.month === "string" && req.query.month) ||
    currentMonthKey();
  const { start, end } = monthBounds(month);

  const budgets = await db
    .select()
    .from(budgetsTable)
    .where(eq(budgetsTable.userId, req.userId!));

  const spendRows = await db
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
    .groupBy(transactionsTable.category);

  const spendMap = new Map(spendRows.map((r) => [r.category, Number(r.total)]));

  res.json(
    budgets.map((b) => {
      const limit = Number(b.monthlyLimit);
      const spent = spendMap.get(b.category) ?? 0;
      const percent = limit > 0 ? (spent / limit) * 100 : 0;
      return {
        id: b.id,
        category: b.category,
        monthlyLimit: limit,
        spent,
        percent,
      };
    }),
  );
});

router.post("/budgets", requireAuth, async (req, res) => {
  const body = UpsertBudgetBody.parse(req.body);
  const [row] = await db
    .insert(budgetsTable)
    .values({
      userId: req.userId!,
      category: body.category,
      monthlyLimit: body.monthlyLimit.toString(),
    })
    .onConflictDoUpdate({
      target: [budgetsTable.userId, budgetsTable.category],
      set: { monthlyLimit: body.monthlyLimit.toString() },
    })
    .returning();
  res.json({
    id: row!.id,
    category: row!.category,
    monthlyLimit: Number(row!.monthlyLimit),
  });
});

router.delete("/budgets/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  await db
    .delete(budgetsTable)
    .where(and(eq(budgetsTable.id, id), eq(budgetsTable.userId, req.userId!)));
  res.status(204).send();
});

export default router;
