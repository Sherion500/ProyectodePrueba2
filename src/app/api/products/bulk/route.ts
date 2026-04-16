export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { handleOptions, jsonOk, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const body = await request.json();
    const { products, replace } = body;

    if (!Array.isArray(products)) {
      return jsonError(400, "products must be an array");
    }

    const data = products.map((p: Record<string, string>) => ({
      orgId: auth.orgId,
      title: p.title || null,
      category: p.category || null,
      price: p.price || null,
      priceCash: p.priceCash || null,
      priceCredit: p.priceCredit || null,
      description: p.description || null,
      image: p.image || null,
      ram: p.ram || null,
      rom: p.rom || null,
      processor: p.processor || null,
      camera: p.camera || null,
      battery: p.battery || null,
    }));

    await prisma.$transaction(async (tx) => {
      if (replace) {
        await tx.product.deleteMany({ where: { orgId: auth.orgId } });
      }
      await tx.product.createMany({ data });
    });

    const allProducts = await prisma.product.findMany({
      where: { orgId: auth.orgId },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    return jsonOk({
      success: true,
      imported: data.length,
      replaced: !!replace,
      products: allProducts,
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Products bulk error:", error);
    return jsonError(500, "Internal server error");
  }
}
