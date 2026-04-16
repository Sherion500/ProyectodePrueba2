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

    const settings = await prisma.orgSettings.findUnique({
      where: { orgId: auth.orgId },
    });

    if (!settings) {
      // Return defaults from environment variables
      return jsonOk({
        success: true,
        settings: {
          serverUrl: process.env.MEDIA_SERVER_URL || "",
          projectId: process.env.MEDIA_PROJECT_ID || "",
          apiKey: process.env.MEDIA_API_KEY || "",
          keySecret: process.env.MEDIA_KEY_SECRET || "",
        },
      });
    }

    return jsonOk({
      success: true,
      settings: {
        serverUrl: settings.vpsServerUrl || "",
        projectId: settings.vpsProjectId || "",
        apiKey: settings.vpsApiKey || "",
        keySecret: settings.vpsKeySecret || "",
      },
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Settings GET error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const body = await request.json();

    const settings = await prisma.orgSettings.upsert({
      where: { orgId: auth.orgId },
      update: {
        vpsServerUrl: body.serverUrl,
        vpsProjectId: body.projectId,
        vpsApiKey: body.apiKey,
        vpsKeySecret: body.keySecret,
      },
      create: {
        orgId: auth.orgId,
        vpsServerUrl: body.serverUrl,
        vpsProjectId: body.projectId,
        vpsApiKey: body.apiKey,
        vpsKeySecret: body.keySecret,
      },
    });

    return jsonOk({
      success: true,
      settings: {
        serverUrl: settings.vpsServerUrl || "",
        projectId: settings.vpsProjectId || "",
        apiKey: settings.vpsApiKey || "",
        keySecret: settings.vpsKeySecret || "",
      },
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Settings PUT error:", error);
    return jsonError(500, "Internal server error");
  }
}
