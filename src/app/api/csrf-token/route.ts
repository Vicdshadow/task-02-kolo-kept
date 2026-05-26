import { NextResponse } from "next/server";
import { getCsrfToken } from "@/lib/csrf";

export async function GET() {
  try {
    const token = await getCsrfToken();
    return NextResponse.json({ token });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
