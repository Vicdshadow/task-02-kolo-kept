import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { sessionOptions, SessionData } from "@/lib/session";
import { validateCsrfToken } from "@/lib/csrf";
import { getIronSession as getIronSessionReq } from "iron-session";

export async function POST(request: NextRequest) {
  try {
    const csrfToken = request.headers.get("x-csrf-token") ?? "";
    const valid = await validateCsrfToken(csrfToken);
    if (!valid) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }

    const cookieStore = await cookies();
    const session = await getIronSessionReq<SessionData>(cookieStore, sessionOptions);

    if (session.userId) {
      const userSessions = await prisma.session.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 1,
      });

      if (userSessions.length > 0) {
        await prisma.session.delete({
          where: { id: userSessions[0].id },
        });
      }
    }

    session.destroy();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
