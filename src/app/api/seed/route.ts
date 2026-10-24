import { NextResponse } from "next/server";
import { seedDemoData, clearAllData } from "@/lib/seed";

export async function POST() {
  try {
    const result = await seedDemoData();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error seeding data:", error);
    return NextResponse.json({ error: "Failed to seed demo data" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await clearAllData();
    return NextResponse.json({ success: true, message: "All data cleared successfully" });
  } catch (error) {
    console.error("Error clearing data:", error);
    return NextResponse.json({ error: "Failed to clear data" }, { status: 500 });
  }
}
