import { seedDemoData } from "../lib/seed";

async function main() {
  console.log("Seeding Card Game League demo data...");
  const res = await seedDemoData();
  console.log(`Success! Created ${res.playersCount} players, ${res.gameTypesCount} games, ${res.sessionsCount} sessions.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Error seeding database:", err);
  process.exit(1);
});
