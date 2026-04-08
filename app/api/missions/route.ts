import { NextResponse } from "next/server"
import { dayKeyFromDate, generateDailyMissions } from "@/lib/fake-backend"

export const runtime = "nodejs"

export function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const mode = (searchParams.get("mode") ?? "indoor") as "indoor" | "outdoor"
  const dayKey = searchParams.get("dayKey") ?? dayKeyFromDate()
  const countParam = searchParams.get("count")
  const count = countParam ? Math.max(1, Math.min(10, Number(countParam))) : 5

  const missions = generateDailyMissions({ mode, dayKey, count })
  return NextResponse.json({ mode, dayKey, missions })
}

