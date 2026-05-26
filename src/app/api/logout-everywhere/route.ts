import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { sessionOptions, SessionData } from "@/lib/session";
import { validateCsrfToken } from "@/lib/csrf";

export async function POST(request: NextRequest) {
  try {
    const csrfToken = request.headers.get("x-csrf-token") ?? "";
    const valid = await validateCsrfToken(csrfToken);
    if (!valid) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }

    const cookieStore = await cookies();
    const session = await getIronSession<SessionData>(cookieStore, sessionOptions);

    if (session.userId) {
      await prisma.session.deleteMany({
        where: { userId: session.userId },
      });
    }

    session.destroy();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
