export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { id } = await context.params;

    if (id === auth.userId) {
      return jsonError(400, "Cannot delete your own account");
    }

    const result = await prisma.user.deleteMany({
      where: { id, orgId: auth.orgId },
    });

    if (result.count === 0) {
      return jsonError(404, "User not found");
    }

    return jsonOk({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("User DELETE error:", error);
    return jsonError(500, "Internal server error");
  }
}
