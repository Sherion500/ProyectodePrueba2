export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate, hashPassword } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    const users = await prisma.user.findMany({
      where: { orgId: auth.orgId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return jsonOk({ success: true, users });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Users GET error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password || !name) {
      return jsonError(400, "Email, password, and name are required");
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return jsonError(409, "Email already exists");
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        orgId: auth.orgId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });

    return jsonOk({ success: true, user }, 201);
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Users POST error:", error);
    return jsonError(500, "Internal server error");
  }
}
