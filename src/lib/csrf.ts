import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "./session";
import crypto from "crypto";

export async function getCsrfToken(): Promise<string> {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  if (!session.csrfToken) {
    session.csrfToken = crypto.randomBytes(32).toString("hex");
    await session.save();
  }
  return session.csrfToken;
}

export async function validateCsrfToken(token: string): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
    return session.csrfToken === token;
  } catch {
    return false;
  }
}
