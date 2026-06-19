import { NextRequest, NextResponse } from "next/server";
import { runScenario } from "@/lib/scenario";
import type { Horizon, Scenario } from "@/lib/types";

const VALID_SCN: Scenario[] = [1.5, 2.0, 4.0];
const VALID_HRZ: Horizon[] = [2035, 2055, 2075];

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const scenario = parseFloat(params.get("scenario") ?? "2.0") as Scenario;
  const horizon = parseInt(params.get("horizon") ?? "2055", 10) as Horizon;

  if (!VALID_SCN.includes(scenario) || !VALID_HRZ.includes(horizon)) {
    return NextResponse.json(
      { error: "scenario must be 1.5|2.0|4.0; horizon must be 2035|2055|2075" },
      { status: 400 },
    );
  }

  const result = runScenario(scenario, horizon);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=600" },
  });
}

export async function POST(req: NextRequest) {
  let body: { scenario?: Scenario; horizon?: Horizon } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const scenario = (body.scenario ?? 2.0) as Scenario;
  const horizon = (body.horizon ?? 2055) as Horizon;
  if (!VALID_SCN.includes(scenario) || !VALID_HRZ.includes(horizon)) {
    return NextResponse.json({ error: "bad params" }, { status: 400 });
  }
  return NextResponse.json(runScenario(scenario, horizon));
}
