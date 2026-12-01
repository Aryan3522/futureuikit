import { NextResponse } from "next/server";
import { getRegistryIndex } from "@/lib/registry-stats";

export const dynamic = "force-static";

export async function GET() {
  try {
    return NextResponse.json(getRegistryIndex());
  } catch {
    return NextResponse.json(
      { error: "Internal registry error" },
      { status: 500 }
    );
  }
}
