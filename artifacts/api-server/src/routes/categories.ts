import { Router, type IRouter } from "express";

const router: IRouter = Router();

const CATEGORIES = [
  { name: "Salary", icon: "Briefcase", kind: "income", color: "#10b981" },
  { name: "Freelance", icon: "Laptop", kind: "income", color: "#22c55e" },
  { name: "Investments", icon: "TrendingUp", kind: "income", color: "#06b6d4" },
  { name: "Gifts", icon: "Gift", kind: "income", color: "#a3e635" },
  { name: "Other Income", icon: "PlusCircle", kind: "income", color: "#84cc16" },

  { name: "Food", icon: "UtensilsCrossed", kind: "expense", color: "#f97316" },
  { name: "Rent", icon: "Home", kind: "expense", color: "#8b5cf6" },
  { name: "Transport", icon: "Car", kind: "expense", color: "#0ea5e9" },
  { name: "Entertainment", icon: "Clapperboard", kind: "expense", color: "#ec4899" },
  { name: "Shopping", icon: "ShoppingBag", kind: "expense", color: "#f43f5e" },
  { name: "Utilities", icon: "Plug", kind: "expense", color: "#eab308" },
  { name: "Health", icon: "HeartPulse", kind: "expense", color: "#ef4444" },
  { name: "Education", icon: "GraduationCap", kind: "expense", color: "#3b82f6" },
  { name: "Travel", icon: "Plane", kind: "expense", color: "#14b8a6" },
  { name: "Subscriptions", icon: "Repeat", kind: "expense", color: "#a855f7" },
  { name: "Other Expense", icon: "MoreHorizontal", kind: "expense", color: "#64748b" },
];

router.get("/categories", (_req, res) => {
  res.json(CATEGORIES);
});

export { CATEGORIES };
export default router;
