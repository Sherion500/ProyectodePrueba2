export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { authenticate } from "@/lib/auth";
import { getVpsConfig, vpsDeleteImage } from "@/lib/vps";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { filename } = await context.params;
    const config = await getVpsConfig(auth.orgId);
    const result = await vpsDeleteImage(config, filename);

    return jsonOk({ success: true, ...result });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Gallery DELETE error:", error);
    return jsonError(500, "Internal server error");
  }
}
