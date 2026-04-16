export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    const replies = await prisma.quickReply.findMany({
      where: {
        orgId: auth.orgId,
        OR: [{ isGlobal: true }, { userId: auth.userId }],
      },
      orderBy: { createdAt: "desc" },
    });

    return jsonOk({ success: true, replies });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Replies GET error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const body = await request.json();

    const { title, text, isGlobal } = body;

    if (!title || !text) {
      return jsonError(400, "Title and text are required");
    }

    const reply = await prisma.quickReply.create({
      data: {
        orgId: auth.orgId,
        userId: auth.userId,
        title,
        text,
        isGlobal: isGlobal ?? true,
      },
    });

    return jsonOk({ success: true, reply }, 201);
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Replies POST error:", error);
    return jsonError(500, "Internal server error");
  }
}
