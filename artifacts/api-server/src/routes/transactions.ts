import { Router, type IRouter } from "express";
import { db, transactionsTable } from "@workspace/db";
import { and, desc, eq, gte, lt } from "drizzle-orm";
import {
  CreateTransactionBody,
  UpdateTransactionBody,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { monthBounds } from "../lib/month";

const router: IRouter = Router();

function serialize(t: typeof transactionsTable.$inferSelect) {
  return {
    id: t.id,
    amount: Number(t.amount),
    category: t.category,
    type: t.type as "income" | "expense",
    date: t.date,
    note: t.note ?? null,
  };
}

router.get("/transactions", requireAuth, async (req, res) => {
  const month = typeof req.query.month === "string" ? req.query.month : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;
  const category =
    typeof req.query.category === "string" ? req.query.category : undefined;

  const conds = [eq(transactionsTable.userId, req.userId!)];
  if (month) {
    const { start, end } = monthBounds(month);
    conds.push(gte(transactionsTable.date, start));
    conds.push(lt(transactionsTable.date, end));
  }
  if (type === "income" || type === "expense") {
    conds.push(eq(transactionsTable.type, type));
  }
  if (category) conds.push(eq(transactionsTable.category, category));

  const rows = await db
    .select()
    .from(transactionsTable)
    .where(and(...conds))
    .orderBy(desc(transactionsTable.date), desc(transactionsTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/transactions", requireAuth, async (req, res) => {
  const body = CreateTransactionBody.parse(req.body);
  const [row] = await db
    .insert(transactionsTable)
    .values({
      userId: req.userId!,
      amount: body.amount.toString(),
      category: body.category,
      type: body.type,
      date: body.date,
      note: body.note ?? null,
    })
    .returning();
  res.status(201).json(serialize(row!));
});

router.patch("/transactions/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const body = UpdateTransactionBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.amount !== undefined) updates.amount = body.amount.toString();
  if (body.category !== undefined) updates.category = body.category;
  if (body.type !== undefined) updates.type = body.type;
  if (body.date !== undefined) updates.date = body.date;
  if (body.note !== undefined) updates.note = body.note;
  const [row] = await db
    .update(transactionsTable)
    .set(updates)
    .where(
      and(
        eq(transactionsTable.id, id),
        eq(transactionsTable.userId, req.userId!),
      ),
    )
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(serialize(row));
});

router.delete("/transactions/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  await db
    .delete(transactionsTable)
    .where(
      and(
        eq(transactionsTable.id, id),
        eq(transactionsTable.userId, req.userId!),
      ),
    );
  res.status(204).send();
});

export default router;
