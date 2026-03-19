"use server";

import { eq } from "drizzle-orm";
import { redirect as navRedirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { userInNeonAuth } from "@/lib/db/schema";

const { signUp, emailOtp, signOut, sendVerificationEmail } = auth;

export async function smartSignUpAction(formData: {
  email: string;
  password?: string;
  name?: string;
}) {
  const { email, password, name } = formData;

  try {
    // const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
    // We need to pass the current origin for callbacks
    // Since we don't have the request here, we might need to rely on environment variables or a passed origin
    // But for now, let's assume the default behavior or use a placeholder if appropriate.
    // Better: Better-auth usually handles this if configured, but let's be explicit if needed.

    // Attempt sign up
    const { error: signUpError } = await signUp.email({
      email,
      password: password || "",
      name: name || email.split("@")[0],
    });

    if (signUpError) {
      if (
        signUpError.status === 400 &&
        (signUpError.code === "USER_ALREADY_EXISTS" ||
          signUpError.message?.includes("already exists"))
      ) {
        // Check if user is verified
        const existingUser = await db.query.userInNeonAuth.findFirst({
          where: eq(userInNeonAuth.email, email),
        });

        if (existingUser && !existingUser.emailVerified) {
          // Resend verification email
          const { error: resendError } = await sendVerificationEmail({
            email,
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
  try {
    const { error } = await emailOtp.sendVerificationOtp({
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
  try {
    await signOut();
  } catch (err) {
    console.error("[AuthAction] Error in signOutAction:", err);
  }

  navRedirect("/auth/sign-in");
}
