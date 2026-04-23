import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, ShieldCheck, Target } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <img src="/logo.svg" alt="FinTrack Logo" className="h-6 w-6" />
          FinTrack
        </div>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </nav>
      </header>
      
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/30">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-8 text-center">
              <div className="space-y-4 max-w-3xl">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none text-foreground">
                  Your financial cockpit, <span className="text-primary">clarified.</span>
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-2xl/relaxed">
                  Track every expense, hit every budget, and gain total control of your money with FinTrack's calm, focused dashboard.
                </p>
              </div>
              <div className="space-x-4">
                <Link href="/sign-up">
                  <Button size="lg" className="h-12 px-8 text-base">
                    Start Tracking Now <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/sign-in">
                  <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-2xl bg-card shadow-sm">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Deep Analytics</h3>
                <p className="text-muted-foreground">
                  Understand your spending habits with intuitive charts and month-over-month trend analysis.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-2xl bg-card shadow-sm">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <Target className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Precision Budgeting</h3>
                <p className="text-muted-foreground">
                  Set category limits and watch your progress fill up in real-time. Know exactly where you stand.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-2xl bg-card shadow-sm">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">PDF Reports</h3>
                <p className="text-muted-foreground">
                  Download professional PDF summaries of your transactions for your records or accountant.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} FinTrack. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
