import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <main className="flex max-w-2xl flex-col items-center gap-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            French Tutor
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            AI-powered exercises from your Google Classroom materials.
            Track your progress toward DELF B2 certification.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/sign-in">
            <Button size="lg" className="min-w-[200px]">
              Get Started
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="outline" size="lg" className="min-w-[200px]">
              Sign In
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 text-left">
          <div className="space-y-2">
            <h3 className="font-semibold">Google Classroom Sync</h3>
            <p className="text-sm text-muted-foreground">
              Import materials from your tutoring sessions and vocab lists automatically.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">AI-Powered Exercises</h3>
            <p className="text-sm text-muted-foreground">
              Unlimited exercises generated from your actual study content across all DELF skills.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">DELF B2 Tracker</h3>
            <p className="text-sm text-muted-foreground">
              Track your CEFR level per skill and see your readiness for B2 certification.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
