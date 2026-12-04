import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "json";

    const [players, gameTypes, seasons, sessions] = await Promise.all([
      prisma.player.findMany(),
      prisma.gameType.findMany(),
      prisma.season.findMany(),
      prisma.session.findMany({
        include: {
          results: {
            include: { player: true },
          },
          gameType: true,
        },
      }),
    ]);

    if (format === "csv") {
      // Create CSV rows for matches
      const headers = ["SessionId", "Date", "Game", "Player", "Position", "Points/RawScore", "Notes"];
      const rows: string[] = [headers.join(",")];

      for (const s of sessions) {
        for (const r of s.results) {
          const dateStr = s.date.toISOString().split("T")[0];
          const escapedNotes = s.notes ? escapeCsvCell(s.notes) : "";
          rows.push([
            s.id,
            dateStr,
            escapeCsvCell(s.gameType.name),
            escapeCsvCell(r.player.name),
            r.position,
            r.rawScore ?? "",
            escapedNotes,
          ].join(","));
        }
      }

      return new NextResponse(rows.join("\n"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="card_game_league_export.csv"',
        },
      });
    }

    // JSON export
    const payload = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      players,
      gameTypes,
      semesters: seasons,
      seasons,
      sessions,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="card_game_league_backup.json"',
      },
    });
  } catch (error) {
    console.error("Error exporting data:", error);
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;

    const data = await request.json();
    const { players, gameTypes, seasons, semesters, sessions } = data;
    const semestersToRestore = semesters || seasons || [];

    if (!Array.isArray(players) || !Array.isArray(gameTypes)) {
      return NextResponse.json({ error: "Invalid backup file structure" }, { status: 400 });
    }

    // Restore data in transaction
    await prisma.$transaction(async (tx) => {
      // Clear current data
      await tx.result.deleteMany();
      await tx.session.deleteMany();
      await tx.gameType.deleteMany();
      await tx.player.deleteMany();
      await tx.season.deleteMany();

      // Restore Semesters
      if (Array.isArray(semestersToRestore)) {
        for (const s of semestersToRestore) {
          await tx.season.create({
            data: {
              id: s.id,
              name: s.name,
              startDate: new Date(s.startDate),
              endDate: s.endDate ? new Date(s.endDate) : null,
              isActive: Boolean(s.isActive),
            },
          });
        }
      }

      // Restore Players
      for (const p of players) {
        await tx.player.create({
          data: {
            id: p.id,
            name: p.name,
            avatar: p.avatar || "🃏",
            color: p.color || "#10b981",
            active: p.active !== undefined ? Boolean(p.active) : true,
          },
        });
      }

      // Restore GameTypes
      for (const g of gameTypes) {
        await tx.gameType.create({
          data: {
            id: g.id,
            name: g.name,
            icon: g.icon || "♠️",
            description: g.description || null,
            scoringRule: typeof g.scoringRule === "string" ? g.scoringRule : JSON.stringify(g.scoringRule),
            accentColor: g.accentColor || "#3b82f6",
            archived: Boolean(g.archived),
          },
        });
      }

      // Restore Sessions and Results
      if (Array.isArray(sessions)) {
        for (const s of sessions) {
          const createdSession = await tx.session.create({
            data: {
              id: s.id,
              gameTypeId: s.gameTypeId,
              seasonId: s.seasonId || null,
              date: new Date(s.date),
              notes: s.notes || null,
            },
          });

          if (Array.isArray(s.results)) {
            for (const r of s.results) {
              await tx.result.create({
                data: {
                  sessionId: createdSession.id,
                  playerId: r.playerId,
                  position: Number(r.position),
                  rawScore: r.rawScore !== undefined && r.rawScore !== null ? Number(r.rawScore) : null,
                },
              });
            }
          }
        }
      }
    });

    return NextResponse.json({ success: true, message: "Data imported successfully" });
  } catch (error) {
    console.error("Error importing data:", error);
    return NextResponse.json({ error: "Failed to import data. Please check the backup format." }, { status: 500 });
  }
}
