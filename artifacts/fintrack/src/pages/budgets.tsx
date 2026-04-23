import { useState } from "react";
import { useListBudgets, useUpsertBudget, useDeleteBudget, getListBudgetsQueryKey, useGetMe, BudgetWithProgress } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { formatMoney } from "@/lib/format";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

function BudgetCard({ budget, currency }: { budget: BudgetWithProgress; currency: string }) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [limit, setLimit] = useState(budget.monthlyLimit.toString());
  const upsertBudget = useUpsertBudget();
  const deleteBudget = useDeleteBudget();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isWarning = budget.percent >= 70 && budget.percent < 100;
  const isDanger = budget.percent >= 100;

  const handleEdit = () => {
    const numLimit = parseFloat(limit);
    if (isNaN(numLimit) || numLimit < 0) return;
    
    upsertBudget.mutate({ data: { category: budget.category, monthlyLimit: numLimit } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBudgetsQueryKey() });
        setIsEditDialogOpen(false);
        toast({ title: "Budget updated" });
      },
      onError: () => {
        toast({ title: "Failed to update budget", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    deleteBudget.mutate({ id: budget.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBudgetsQueryKey() });
        toast({ title: "Budget removed" });
      },
      onError: () => {
        toast({ title: "Failed to remove budget", variant: "destructive" });
      }
    });
  };

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-lg capitalize">{budget.category}</CardTitle>
        <div className="flex items-center gap-1">
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Pencil className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Budget</DialogTitle>
                <DialogDescription>Update the monthly limit for {budget.category}.</DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`limit-${budget.id}`}>Monthly Limit</Label>
                  <Input 
                    id={`limit-${budget.id}`} 
                    type="number" 
                    step="0.01" 
                    value={limit} 
                    onChange={(e) => setLimit(e.target.value)} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleEdit} disabled={upsertBudget.isPending}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove budget?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove the budget limit for {budget.category}. Your transactions will not be deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-end justify-between text-sm">
          <div>
            <span className="font-medium">{formatMoney(budget.spent, currency)}</span>
            <span className="text-muted-foreground"> / {formatMoney(budget.monthlyLimit, currency)}</span>
          </div>
          <span className="text-muted-foreground">{Math.round(budget.percent)}%</span>
        </div>
        <Progress 
          value={Math.min(100, budget.percent)} 
          indicatorColor={isDanger ? "bg-destructive" : isWarning ? "bg-amber-500" : "bg-primary"}
          className="h-2" 
        />
        <div className="mt-2 text-xs text-muted-foreground text-right">
          {budget.monthlyLimit - budget.spent >= 0 
            ? `${formatMoney(budget.monthlyLimit - budget.spent, currency)} remaining` 
            : `${formatMoney(Math.abs(budget.monthlyLimit - budget.spent), currency)} over budget`}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Budgets() {
  const { data: user } = useGetMe();
  const { data: budgets, isLoading } = useListBudgets();
  const upsertBudget = useUpsertBudget();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newLimit, setNewLimit] = useState("");

  const currency = user?.currency || "USD";

  const handleAdd = () => {
    if (!newCategory.trim()) return;
    const numLimit = parseFloat(newLimit);
    if (isNaN(numLimit) || numLimit < 0) return;

    upsertBudget.mutate({ data: { category: newCategory.trim().toLowerCase(), monthlyLimit: numLimit } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBudgetsQueryKey() });
        setIsAddDialogOpen(false);
        setNewCategory("");
        setNewLimit("");
        toast({ title: "Budget created" });
      },
      onError: () => {
        toast({ title: "Failed to create budget", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
            <p className="text-muted-foreground mt-1">Manage your spending limits by category.</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Budget
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Budget</DialogTitle>
                <DialogDescription>Set a monthly spending limit for a category.</DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-category">Category</Label>
                  <Input 
                    id="new-category" 
                    placeholder="e.g. food, transport, entertainment" 
                    value={newCategory} 
                    onChange={(e) => setNewCategory(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-limit">Monthly Limit</Label>
                  <Input 
                    id="new-limit" 
                    type="number" 
                    step="0.01" 
                    placeholder="0.00"
                    value={newLimit} 
                    onChange={(e) => setNewLimit(e.target.value)} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd} disabled={upsertBudget.isPending}>Create Budget</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardHeader><Skeleton className="h-6 w-24" /></CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-2 w-full mb-2" />
                  <Skeleton className="h-3 w-16 ml-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : budgets?.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-center border-dashed">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Plus className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle className="mb-2">No budgets set</CardTitle>
            <CardDescription className="max-w-sm mb-4">
              You haven't set any monthly spending limits yet. Add your first budget to start tracking.
            </CardDescription>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(true)}>Create Budget</Button>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {budgets?.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} currency={currency} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
