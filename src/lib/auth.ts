import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-dev-secret"
);

export interface TokenPayload {
  userId: string;
  orgId: string;
  email: string;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signToken(payload: TokenPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, JWT_SECRET);
  return payload as unknown as TokenPayload;
}

export async function authenticate(request: NextRequest): Promise<TokenPayload> {
  // 1. Try Authorization: Bearer header (Chrome extension)
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      return await verifyToken(authHeader.slice(7));
    } catch {
      throw new Error("INVALID_TOKEN");
    }
  }

  // 2. Fallback to cookie (web admin)
  const cookieToken = request.cookies.get("auth-token")?.value;
  if (cookieToken) {
    try {
      return await verifyToken(cookieToken);
    } catch {
      throw new Error("INVALID_TOKEN");
    }
  }

  throw new Error("NO_AUTH");
}
