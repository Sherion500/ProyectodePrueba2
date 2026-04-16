export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { getVpsConfig, vpsListImages } from "@/lib/vps";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    const [totalProducts, totalUsers, totalReplies] = await Promise.all([
      prisma.product.count({ where: { orgId: auth.orgId } }),
      prisma.user.count({ where: { orgId: auth.orgId } }),
      prisma.quickReply.count({ where: { orgId: auth.orgId } }),
    ]);

    let totalImages = 0;
    try {
      const config = await getVpsConfig(auth.orgId);
      const vpsData = await vpsListImages(config);
      totalImages = vpsData?.total || (Array.isArray(vpsData?.files) ? vpsData.files.length : 0);
    } catch {
      // VPS might be unavailable, continue with 0
    }

    return jsonOk({
      success: true,
      stats: {
        totalProducts,
        totalUsers,
        totalReplies,
        totalImages,
      },
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Dashboard error:", error);
    return jsonError(500, "Internal server error");
  }
}
