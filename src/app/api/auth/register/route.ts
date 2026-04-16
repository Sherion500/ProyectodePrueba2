export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signToken } from "@/lib/auth";
import { handleOptions, corsHeaders, jsonError } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, orgName, orgSlug } = body;

    if (!email || !password || !name) {
      return jsonError(400, "Email, password, and name are required");
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return jsonError(409, "Email already exists");
    }

    const passwordHash = await hashPassword(password);
    let user;
    let org;

    if (orgSlug) {
      // Join existing organization by slug
      org = await prisma.organization.findUnique({ where: { slug: orgSlug } });
      if (!org) {
        return jsonError(404, "Organization not found");
      }

      user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          name,
          orgId: org.id,
        },
        include: { org: true },
      });
    } else if (orgName) {
      // Create new organization + user in transaction
      const slug = orgName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");

      const existingOrg = await prisma.organization.findUnique({ where: { slug } });
      if (existingOrg) {
        return jsonError(409, "Organization slug already exists");
      }

      const result = await prisma.$transaction(async (tx) => {
        const newOrg = await tx.organization.create({
          data: { name: orgName, slug },
        });

        const newUser = await tx.user.create({
          data: {
            email,
            passwordHash,
            name,
            orgId: newOrg.id,
          },
          include: { org: true },
        });

        return newUser;
      });

      user = result;
      org = user.org;
    } else {
      return jsonError(400, "Either orgName or orgSlug is required");
    }

    const token = await signToken({
      userId: user.id,
      orgId: user.orgId,
      email: user.email,
    });

    const response = NextResponse.json(
      {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          orgId: user.orgId,
          orgName: user.org.name,
          orgSlug: user.org.slug,
        },
      },
      { status: 201, headers: corsHeaders }
    );

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return jsonError(500, "Internal server error");
  }
}
