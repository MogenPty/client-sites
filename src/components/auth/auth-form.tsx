"use client";

import { useState } from "react";
import { signIn, authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Loader2, Mail, Lock, User, ArrowRight, Github } from "lucide-react";
import Link from "next/link";

interface AuthFormProps {
  mode:
    | "sign-in"
    | "sign-up"
    | "forgot-password"
    | "reset-password"
    | "verify-email";
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "sign-in") {
        const { error: authError } = await signIn.email({
          email,
          password,
        });
        if (authError) throw authError;
        window.location.href = "/admin";
      } else if (mode === "sign-up") {
        const { error: authError } = await authClient.signUp.email({
          email,
          password,
          name,
        });
        if (authError) throw authError;
        window.location.href = `/auth/verify-email?email=${encodeURIComponent(email)}`;
      } else if (mode === "forgot-password") {
        const { error: authError } = await authClient.forgetPassword({
          email,
          redirectTo: "/auth/reset-password",
        });
        if (authError) throw authError;
        setSuccess("Password reset link sent to your email.");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An error occurred. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLink = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await signIn.magicLink({
        email,
      });
      if (authError) throw authError;
      setMagicLinkSent(true);
      setSuccess("Magic link sent! Check your inbox.");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to send magic link.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSignIn = async (provider: "github" | "google") => {
    setIsLoading(true);
    try {
      await signIn.social({
        provider,
        callbackURL: "/admin",
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : `Failed to sign in with ${provider}.`;
      setError(message);
      setIsLoading(false);
    }
  };

  if (magicLinkSent) {
    return (
      <Card className="w-full max-w-md mx-auto border-none shadow-2xl bg-white/90 backdrop-blur-md">
        <CardContent className="pt-10 pb-10 text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-black" />
          </div>
          <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
          <p className="text-zinc-500">
            We sent a magic link to{" "}
            <span className="font-medium text-black">{email}</span>. Click the
            link to sign in instantly.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setMagicLinkSent(false)}
          >
            Back to sign in
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto border-none shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden">
      <div className="h-1.5 bg-linear-to-r from-zinc-800 to-black w-full" />
      <CardHeader className="space-y-1 pt-8">
        <CardTitle className="text-3xl font-extrabold tracking-tight text-center">
          {mode === "sign-in"
            ? "Welcome back"
            : mode === "sign-up"
              ? "Join us"
              : mode === "forgot-password"
                ? "Recover Password"
                : "Authentication"}
        </CardTitle>
        <p className="text-zinc-500 text-sm text-center font-medium">
          {mode === "sign-in"
            ? "Manage your sites with precision"
            : mode === "sign-up"
              ? "Start building your digital presence today"
              : mode === "forgot-password"
                ? "We'll send you a link to reset your password"
                : ""}
        </p>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-1">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-zinc-900 text-white px-4 py-3 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-1">
              {success}
            </div>
          )}

          <div className="space-y-4 pt-2">
            {mode === "sign-up" && (
              <div className="space-y-1.5">
                <label
                  className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1"
                  htmlFor="name"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                  <Input
                    id={`name`}
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={mode === "sign-up"}
                    className="bg-zinc-100/50 border-zinc-200 pl-10 h-11 focus:ring-black focus:border-black rounded-xl"
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1"
                htmlFor="email"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                <Input
                  id={`email`}
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-zinc-100/50 border-zinc-200 pl-10 h-11 focus:ring-black focus:border-black rounded-xl"
                  disabled={isLoading}
                />
              </div>
            </div>

            {mode !== "forgot-password" && mode !== "verify-email" && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label
                    className="text-xs font-bold uppercase tracking-wider text-zinc-500"
                    htmlFor="password"
                  >
                    Password
                  </label>
                  {mode === "sign-in" && (
                    <Link
                      href="/auth/forgot-password"
                      className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 hover:text-black transition-colors"
                    >
                      Forgot?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                  <Input
                    id={`password`}
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-zinc-100/50 border-zinc-200 pl-10 h-11 focus:ring-black focus:border-black rounded-xl"
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-6 pt-2 pb-10">
          <div className="w-full space-y-3">
            <Button
              className="w-full bg-black hover:bg-zinc-800 text-white h-12 rounded-xl text-sm font-bold transition-all shadow-lg shadow-zinc-200"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  {mode === "sign-in"
                    ? "Sign In"
                    : mode === "sign-up"
                      ? "Create Account"
                      : "Send Reset Link"}
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>

            {mode === "sign-in" && (
              <Button
                variant="outline"
                className="w-full border-zinc-200 h-12 rounded-xl text-sm font-bold hover:bg-zinc-50"
                type="button"
                onClick={handleMagicLink}
                disabled={isLoading}
              >
                Send Magic Link
              </Button>
            )}
          </div>

          {(mode === "sign-in" || mode === "sign-up") && (
            <>
              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-100"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold">
                  <span className="bg-white px-4 text-zinc-400">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 w-full gap-3">
                <Button
                  variant="outline"
                  className="w-full border-zinc-200 h-11 rounded-xl text-xs font-bold hover:bg-zinc-50 flex items-center gap-2"
                  onClick={() => handleSocialSignIn("github")}
                  disabled={isLoading}
                  type="button"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </Button>
              </div>
            </>
          )}

          <div className="text-center text-xs font-medium text-zinc-400">
            {mode === "sign-in" ? (
              <>
                New to the platform?{" "}
                <Link
                  href="/auth/sign-up"
                  className="text-black font-bold hover:underline underline-offset-4 ml-1"
                >
                  Create account
                </Link>
              </>
            ) : (
              <>
                Have an account already?{" "}
                <Link
                  href="/auth/sign-in"
                  className="text-black font-bold hover:underline underline-offset-4 ml-1"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
