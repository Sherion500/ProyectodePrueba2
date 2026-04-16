export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { id } = await context.params;
    const body = await request.json();

    const result = await prisma.quickReply.updateMany({
      where: { id, orgId: auth.orgId },
      data: {
        title: body.title,
        text: body.text,
        isGlobal: body.isGlobal,
      },
    });

    if (result.count === 0) {
      return jsonError(404, "Reply not found");
    }

    const reply = await prisma.quickReply.findUnique({ where: { id } });
    return jsonOk({ success: true, reply });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Reply PUT error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { id } = await context.params;

    const result = await prisma.quickReply.deleteMany({
      where: { id, orgId: auth.orgId },
    });

    if (result.count === 0) {
      return jsonError(404, "Reply not found");
    }

    return jsonOk({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Reply DELETE error:", error);
    return jsonError(500, "Internal server error");
  }
}
