import { NextResponse } from "next/server";

export const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

export function handleOptions() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export function jsonOk(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

export function jsonError(status: number, error: string) {
  return NextResponse.json({ success: false, error }, { status, headers: corsHeaders });
}
