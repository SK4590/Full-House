import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { seedDemoData, clearAllData } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const result = await seedDemoData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error seeding data:", error);
    return NextResponse.json({ error: "Failed to seed demo data" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    await clearAllData();
    return NextResponse.json({ success: true, message: "All data cleared successfully" });
  } catch (error) {
    console.error("Error clearing data:", error);
    return NextResponse.json({ error: "Failed to clear data" }, { status: 500 });
  }
}
