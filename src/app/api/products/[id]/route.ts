export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { id } = await context.params;

    const product = await prisma.product.findFirst({
      where: { id, orgId: auth.orgId },
    });

    if (!product) {
      return jsonError(404, "Product not found");
    }

    return jsonOk({ success: true, product });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Product GET [id] error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticate(request);
    const { id } = await context.params;
    const body = await request.json();

    // Use updateMany with orgId filter - atomic and avoids race conditions
    const result = await prisma.product.updateMany({
      where: { id, orgId: auth.orgId },
      data: {
        title: body.title || null,
        category: body.category || null,
        price: body.price || null,
        priceCash: body.priceCash || null,
        priceCredit: body.priceCredit || null,
        description: body.description || null,
        image: body.image || null,
        ram: body.ram || null,
        rom: body.rom || null,
        processor: body.processor || null,
        camera: body.camera || null,
        battery: body.battery || null,
      },
    });

    if (result.count === 0) {
      console.error("Product not found for update:", { id, orgId: auth.orgId });
      return jsonError(404, "Product not found");
    }

    const product = await prisma.product.findUnique({ where: { id } });
    return jsonOk({ success: true, product });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Product PUT error:", error);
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

    const result = await prisma.product.deleteMany({
      where: { id, orgId: auth.orgId },
    });

    if (result.count === 0) {
      return jsonError(404, "Product not found");
    }

    return jsonOk({ success: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Product DELETE error:", error);
    return jsonError(500, "Internal server error");
  }
}
