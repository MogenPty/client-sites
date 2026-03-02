"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect as navRedirect } from "next/navigation";
import { getAuthWithOrigins } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function smartSignUpAction(formData: {
  email: string;
  password?: string;
  name?: string;
}) {
  const { email, password, name } = formData;

  const reqHeaders = await headers();
  const host = reqHeaders.get("host") || "";
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  const dummyReq = new Request(`${proto}://${host}/api/auth`, {
    headers: reqHeaders,
  });

  const auth = await getAuthWithOrigins(dummyReq);

  try {
    // Attempt sign up
    const { error: signUpError } = await auth.signUp.email({
      email,
      password: password || "",
      name: name || email.split("@")[0],
      callbackURL: `${proto}://${host}/auth/verify-email`,
    });

    if (signUpError) {
      if (
        signUpError.status === 400 &&
        (signUpError.code === "USER_ALREADY_EXISTS" ||
          signUpError.message?.includes("already exists"))
      ) {
        // Check if user is verified
        const existingUser = await db.query.users.findFirst({
          where: eq(users.email, email),
        });

        if (existingUser && !existingUser.emailVerified) {
          // Resend verification email
          const { error: resendError } = await auth.sendVerificationEmail({
            email,
            callbackURL: `${proto}://${host}/auth/verify-email`,
          });

          if (resendError) {
            return {
              error: resendError.message || "Failed to resend verification.",
            };
          }

          return {
            success: true,
            message:
              "An unverified account already exists. We've sent a new verification link to your email.",
            redirect: `/auth/verify-email?email=${encodeURIComponent(email)}`,
          };
        }

        return { error: "An account with this email already exists." };
      }
      return { error: signUpError.message || "Sign up failed." };
    }

    return {
      success: true,
      message: "Account created! Check your email for a verification link.",
      redirect: `/auth/verify-email?email=${encodeURIComponent(email)}`,
    };
  } catch (err: unknown) {
    const error = err as Error;
    console.error("[AuthAction] Error in smartSignUpAction:", error);
    return { error: "An unexpected error occurred during sign up." };
  }
}

export async function sendMagicLinkAction(email: string) {
  const reqHeaders = await headers();
  const host = reqHeaders.get("host") || "";
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  const dummyReq = new Request(`${proto}://${host}/api/auth`, {
    headers: reqHeaders,
  });

  const auth = await getAuthWithOrigins(dummyReq);

  try {
    const { error } = await auth.emailOtp.sendVerificationOtp({
      email,
      type: "sign-in",
    });

    if (error) throw error;

    return { success: true, message: "Code sent! Check your inbox." };
  } catch (err: unknown) {
    const error = err as Error;
    console.error("[AuthAction] Error in sendMagicLinkAction:", error);
    return { error: error.message || "Failed to send code." };
  }
}

export async function signOutAction() {
  const reqHeaders = await headers();
  const host = reqHeaders.get("host") || "";
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  const dummyReq = new Request(`${proto}://${host}/api/auth`, {
    headers: reqHeaders,
  });

  const auth = await getAuthWithOrigins(dummyReq);

  try {
    await auth.signOut({
      fetchOptions: {
        headers: reqHeaders,
      },
    });
  } catch (err) {
    console.error("[AuthAction] Error in signOutAction:", err);
  }

  navRedirect("/auth/sign-in");
}
