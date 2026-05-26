import { SessionOptions } from "iron-session";

export interface SessionData {
  userId?: string;
  csrfToken?: string;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? "kolo-kept-super-secret-cookie-password-32-chars-min",
  cookieName: "kolo-session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  },
};
