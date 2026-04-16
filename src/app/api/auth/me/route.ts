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

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      include: { org: true },
    });

    if (!user) {
      return jsonError(404, "User not found");
    }

    return jsonOk({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        orgId: user.orgId,
        orgName: user.org.name,
        orgSlug: user.org.slug,
      },
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Me error:", error);
    return jsonError(500, "Internal server error");
  }
}
