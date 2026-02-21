import { emailOtp } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required." },
        { status: 400 },
      );
    }

    const { error } = await emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });

    if (error) {
      return NextResponse.json(
        { message: error.message || "Failed to resend code." },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[ResendOTP API] Error:", err);
    return NextResponse.json(
      { message: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}
