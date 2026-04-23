import type { Request, Response, NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId as string | undefined;
  const clerkId = userId || auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = clerkId;

  // Ensure user row exists
  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, clerkId))
    .limit(1);
  if (existing.length === 0) {
    let email = "";
    let name: string | null = null;
    try {
      const u = await clerkClient.users.getUser(clerkId);
      email =
        u.primaryEmailAddress?.emailAddress ||
        u.emailAddresses[0]?.emailAddress ||
        "";
      name =
        [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || null;
    } catch {
      // ignore
    }
    await db
      .insert(usersTable)
      .values({ id: clerkId, email, name, currency: "USD" })
      .onConflictDoNothing();
  }
  next();
}
