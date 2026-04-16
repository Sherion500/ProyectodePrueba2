export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { handleOptions, corsHeaders } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST() {
  try {
    const response = NextResponse.json(
      { success: true },
      { status: 200, headers: corsHeaders }
    );

    response.cookies.set("auth-token", "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}
