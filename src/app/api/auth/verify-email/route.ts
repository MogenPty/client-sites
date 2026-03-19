import { NextResponse } from "next/server";
import { emailOtp, verifyEmail } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { code, email } = await req.json();

    if (!code || !email) {
      return NextResponse.json(
        { message: "Code and email are required." },
        { status: 400 },
      );
    }

    const { error } = await emailOtp.verifyEmail({
      otp: code,
      email,
    });

    if (error) {
      return NextResponse.json(
        { message: error.message || "Verification failed." },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[VerifyEmail API] POST Error:", err);
    return NextResponse.json(
      { message: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { message: "Token is required." },
        { status: 400 },
      );
    }

    const { error } = await verifyEmail({ query: { token } });

    if (error) {
      return NextResponse.json(
        { message: error.message || "Token verification failed." },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[VerifyEmail API] GET Error:", err);
    return NextResponse.json(
      { message: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}
