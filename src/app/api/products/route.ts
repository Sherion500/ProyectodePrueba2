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
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "50", 10)));
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { orgId: auth.orgId };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { processor: { contains: search, mode: "insensitive" } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: [{ category: "asc" }, { title: "asc" }],
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return jsonOk({ success: true, products, total, page, limit });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Products GET error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    const body = await request.json();

    const product = await prisma.product.create({
      data: {
        orgId: auth.orgId,
        title: body.title,
        category: body.category,
        price: body.price,
        priceCash: body.priceCash,
        priceCredit: body.priceCredit,
        description: body.description,
        image: body.image,
        ram: body.ram,
        rom: body.rom,
        processor: body.processor,
        camera: body.camera,
        battery: body.battery,
      },
    });

    return jsonOk({ success: true, product }, 201);
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Products POST error:", error);
    return jsonError(500, "Internal server error");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await authenticate(request);

    const result = await prisma.product.deleteMany({
      where: { orgId: auth.orgId },
    });

    return jsonOk({ success: true, deleted: result.count });
  } catch (error) {
    if (error instanceof Error && (error.message === "NO_AUTH" || error.message === "INVALID_TOKEN")) {
      return jsonError(401, "Unauthorized");
    }
    console.error("Products DELETE error:", error);
    return jsonError(500, "Internal server error");
  }
}
