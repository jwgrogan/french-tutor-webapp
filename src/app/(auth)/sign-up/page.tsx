import { SignInButtons } from "@/components/auth/sign-in-buttons";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-muted-foreground">
            Start your journey to DELF B2 certification
          </p>
        </div>
        <SignInButtons />
      </div>
    </div>
  );
}
