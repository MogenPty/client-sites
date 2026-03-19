"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, XCircle, Mail, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email") ?? "";

  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >(token ? "loading" : "idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // If a token comes in via URL (magic link fallback), auto-verify it
  useEffect(() => {
    if (!token) return;

    const abortController = new AbortController();

    fetch(`/api/auth/verify-email?token=${token}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      signal: abortController.signal,
    })
      .then((res) => {
        if (res.ok) {
          setStatus("success");
        } else {
          setStatus("idle");
          setErrorMsg(
            "The verification link is invalid or has expired. Please enter the code manually.",
          );
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        // fallback – let user enter code manually
        setStatus("idle");
        setErrorMsg(
          "The verification link is invalid or has expired. Please enter the code manually.",
        );
      });
    return () => abortController.abort();
  }, [token]);

  const handleChange = (index: number, value: string) => {
    // Only digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);

    // Auto-advance
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...otp];
    text.split("").forEach((char, i) => {
      next[i] = char;
    });
    setOtp(next);
    // Focus last filled or next empty
    const focusIndex = Math.min(text.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setErrorMsg("Please enter the full 6-digit code.");
      return;
    }

    setStatus("loading");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, email }),
      });

      if (res.ok) {
        setStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setErrorMsg(
          data?.message ??
            "Verification failed. Please check your code and try again.",
        );
      }
    } catch {
      setStatus("error");
      setErrorMsg("An unexpected error occurred. Please try again.");
    }
  };

  const handleResend = async () => {
    if (!email) return;

    setResending(true);
    setResendSuccess(false);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setResendSuccess(true);
        setOtp(["", "", "", "", "", ""]);
        setStatus("idle");
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data?.message ?? "Failed to resend code.");
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
      <Card className="w-full max-w-md border-none shadow-2xl bg-white/90 backdrop-blur-md overflow-hidden">
        <div className="h-1.5 bg-linear-to-r from-zinc-800 to-black w-full" />

        {/* ── Success ── */}
        {status === "success" && (
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl font-bold">
              Email Verified!
            </CardTitle>
            <p className="text-zinc-500">
              Your email has been successfully verified. You can now access all
              features of the platform.
            </p>
            <Button
              asChild
              className="w-full bg-black hover:bg-zinc-800 rounded-xl"
            >
              <Link href="/admin">Continue to Dashboard</Link>
            </Button>
          </CardContent>
        )}

        {/* ── Error (no retry form) ── */}
        {status === "error" && !otp.some(Boolean) && (
          <CardContent className="pt-10 pb-10 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl font-bold">
              Verification Failed
            </CardTitle>
            <p className="text-zinc-500">
              {errorMsg ?? "The code is invalid or has expired."}
            </p>

            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full rounded-xl"
                onClick={() => {
                  setStatus("idle");
                  setOtp(["", "", "", "", "", ""]);
                  setErrorMsg(null);
                }}
              >
                Try Again
              </Button>

              {errorMsg?.toLowerCase().includes("expired") && (
                <Button
                  variant="ghost"
                  className="w-full rounded-xl text-zinc-600"
                  onClick={handleResend}
                  disabled={resending}
                >
                  {resending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Resend Verification Code
                </Button>
              )}
            </div>
          </CardContent>
        )}

        {/* ── OTP Entry Form ── */}
        {(status === "idle" ||
          status === "loading" ||
          (status === "error" && otp.some(Boolean))) && (
          <>
            <CardHeader className="pt-8 pb-0 text-center space-y-1">
              <div className="mx-auto w-14 h-14 bg-zinc-100 rounded-full flex items-center justify-center mb-2">
                <Mail className="w-7 h-7 text-zinc-700" />
              </div>
              <CardTitle className="text-2xl font-bold">
                Check your email
              </CardTitle>
              <p className="text-zinc-500 text-sm pt-1">
                We sent a 6-digit verification code to
                {email ? (
                  <span className="font-medium text-zinc-800"> {email}</span>
                ) : (
                  " your email"
                )}
                .
                <br />
                Enter it below — it expires in 10 minutes.
              </p>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="pt-8 pb-10 space-y-6">
                {/* Error banner */}
                {errorMsg && (
                  <div className="space-y-3">
                    <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium text-center">
                      {errorMsg}
                    </div>
                    {errorMsg?.toLowerCase().includes("expired") && (
                      <Button
                        type="button"
                        variant="link"
                        className="w-full text-zinc-600 text-xs h-auto py-0 font-bold"
                        onClick={handleResend}
                        disabled={resending}
                      >
                        {resending ? "Resending..." : "Request a new code"}
                      </Button>
                    )}
                  </div>
                )}

                {/* Success banner for resend */}
                {resendSuccess && (
                  <div className="bg-green-50 border border-green-100 text-green-600 px-4 py-3 rounded-xl text-sm font-medium text-center">
                    New code sent successfully!
                  </div>
                )}

                {/* 6-digit OTP input */}
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, i) => (
                    <input
                      key={`otp-${i}`}
                      ref={(el) => {
                        inputRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onPaste={handlePaste}
                      disabled={status === "loading"}
                      className="w-12 h-14 text-center text-xl font-bold rounded-xl border-2 border-zinc-200 bg-zinc-50 focus:border-black focus:outline-none transition-colors disabled:opacity-50"
                      autoFocus={i === 0}
                    />
                  ))}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-black hover:bg-zinc-800 text-white h-12 rounded-xl font-bold text-sm shadow-lg"
                  disabled={status === "loading" || otp.join("").length < 6}
                >
                  {status === "loading" ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-2">
                      Verify Email
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>

                <p className="text-center text-sm text-zinc-400">
                  Didn&apos;t receive it?{" "}
                  <Link
                    href="/auth/sign-in"
                    className="text-zinc-800 font-semibold hover:underline"
                  >
                    Back to Sign In
                  </Link>
                </p>
              </CardContent>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
