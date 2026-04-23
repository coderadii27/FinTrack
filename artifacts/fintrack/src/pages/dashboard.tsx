import { useState } from "react";
import { useGetSummary, useGetCategoryBreakdown, useGetMonthlyTrend, useGetRecentActivity, useGetMe } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatMoney, formatMonth } from "@/lib/format";
import { ArrowUpRight, ArrowDownRight, Wallet, Receipt, TrendingUp, Target } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Dashboard() {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(currentMonthStr);
  const { data: user } = useGetMe();
  const { data: summary, isLoading: isSummaryLoading } = useGetSummary({ month });
  const { data: categories, isLoading: isCategoriesLoading } = useGetCategoryBreakdown({ month });
  const { data: trends, isLoading: isTrendsLoading } = useGetMonthlyTrend();
  const { data: recentActivity, isLoading: isRecentLoading } = useGetRecentActivity({ limit: 5 });

  const currency = user?.currency || "USD";

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
            <p className="text-muted-foreground mt-1">Your financial health at a glance.</p>
          </div>
          <div className="w-full sm:w-auto">
            <Input 
              type="month" 
              value={month} 
              onChange={(e) => setMonth(e.target.value)} 
              className="w-full sm:w-[200px]" 
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
                <>
                  <div className="text-2xl font-bold">{formatMoney(summary?.balance || 0, currency)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {month === currentMonthStr ? "Current month" : formatMonth(month)}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Income</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
                <div className="text-2xl font-bold text-primary">{formatMoney(summary?.income || 0, currency)}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expenses</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
                <div className="text-2xl font-bold text-destructive">{formatMoney(summary?.expense || 0, currency)}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isSummaryLoading ? <Skeleton className="h-8 w-24" /> : (
                <div className="text-2xl font-bold">
                  {summary?.savingsRate !== undefined ? `${Math.round(summary.savingsRate * 100)}%` : "0%"}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Trends Chart */}
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Cash Flow</CardTitle>
              <CardDescription>Income vs Expenses over the last 6 months.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              {isTrendsLoading ? (
                <Skeleton className="h-full w-full" />
              ) : trends && trends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      tickFormatter={(val) => {
                        const [y, m] = val.split('-');
                        return `${new Date(parseInt(y), parseInt(m)-1).toLocaleString('default', { month: 'short' })}`;
                      }}
                      axisLine={false}
                      tickLine={false}
                      fontSize={12}
                      tickMargin={10}
                    />
                    <YAxis 
                      tickFormatter={(val) => `$${val/1000}k`}
                      axisLine={false}
                      tickLine={false}
                      fontSize={12}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatMoney(value, currency)}
                      labelFormatter={(label) => formatMonth(label as string)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">Not enough data</div>
              )}
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>Where your money goes ({formatMonth(month)}).</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              {isCategoriesLoading ? (
                <Skeleton className="h-full w-full rounded-full" />
              ) : categories && categories.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="amount"
                      nameKey="category"
                    >
                      {categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatMoney(value, currency)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value) => <span className="capitalize text-sm">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">No expenses this month</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity & Top Category */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {isRecentLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex justify-between">
                      <div className="space-y-1"><Skeleton className="h-4 w-24" /><Skeleton className="h-3 w-16" /></div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : recentActivity && recentActivity.length > 0 ? (
                <div className="space-y-6">
                  {recentActivity.map(tx => (
                    <div key={tx.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ${tx.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                          {tx.type === 'income' ? <ArrowUpRight className="h-4 w-4" /> : <Receipt className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-none capitalize">{tx.category}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {tx.note || tx.date}
                          </p>
                        </div>
                      </div>
                      <div className={`font-medium ${tx.type === 'income' ? 'text-primary' : 'text-foreground'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount, currency)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-muted-foreground border-dashed border-2 rounded-xl">
                  No recent transactions
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Expense Category</CardTitle>
              <CardDescription>Your largest expense this month.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {isSummaryLoading ? (
                <div className="space-y-2"><Skeleton className="h-8 w-32" /><Skeleton className="h-4 w-24" /></div>
              ) : summary?.topCategory ? (
                <div className="flex flex-col items-center justify-center text-center p-4">
                  <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Target className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-2xl font-bold capitalize">{summary.topCategory.category}</div>
                  <div className="text-muted-foreground mt-1">{formatMoney(summary.topCategory.amount, currency)}</div>
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  No expenses recorded
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
