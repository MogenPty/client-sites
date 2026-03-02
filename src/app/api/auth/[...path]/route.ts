import { getAuthWithOrigins, handlers } from "@/lib/auth";
import { type NextRequest } from "next/server";

// export const { GET, POST } = await handlers;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const authInstance = await getAuthWithOrigins(req);
  const { GET: handler } = authInstance.handler();
  return handler(req, { params });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const authInstance = await getAuthWithOrigins(req);
  const { POST: handler } = authInstance.handler();
  return handler(req, { params });
}
