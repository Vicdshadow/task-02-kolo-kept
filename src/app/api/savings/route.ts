import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { savingsEntrySchema } from "@/lib/validations";
import { sessionOptions, SessionData } from "@/lib/session";
import { validateCsrfToken } from "@/lib/csrf";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = await getIronSession<SessionData>(cookieStore, sessionOptions);

    if (!session.userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const entries = await prisma.savingsEntry.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    const total = entries.reduce((sum, e) => sum + e.amount, 0);

    return NextResponse.json({ entries, total });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const csrfToken = request.headers.get("x-csrf-token") ?? "";
    const valid = await validateCsrfToken(csrfToken);
    if (!valid) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }

    const cookieStore = await cookies();
    const session = await getIronSession<SessionData>(cookieStore, sessionOptions);

    if (!session.userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = savingsEntrySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const entry = await prisma.savingsEntry.create({
      data: {
        userId: session.userId,
        amount: parsed.data.amount,
        note: parsed.data.note,
        date: parsed.data.date,
      },
    });

    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
