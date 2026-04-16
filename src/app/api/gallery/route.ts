export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { authenticate } from "@/lib/auth";
import { getVpsConfig, vpsListImages, vpsUploadImage } from "@/lib/vps";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const config = await getVpsConfig(auth.orgId);
    const data = await vpsListImages(config);

    // Map VPS response: { files: [{filename, url, size, ...}] } → { images: [{name, url, size}] }
    const files = data.files || [];
    const images = files.map((f: { filename: string; url: string; size?: number }) => ({
      name: f.filename,
      url: f.url?.replace("http://", "https://"),
      size: f.size,
    }));

    return jsonOk({ success: true, images, total: data.total || images.length });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Gallery GET error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const config = await getVpsConfig(auth.orgId);

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return jsonError(400, "File is required");
    }

    const filename = (formData.get("filename") as string) || file.name || `upload-${Date.now()}.jpg`;
    const result = await vpsUploadImage(config, file, filename);

    return jsonOk({ success: true, ...result });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Gallery POST error:", error);
    return jsonError(500, "Internal server error");
  }
}
