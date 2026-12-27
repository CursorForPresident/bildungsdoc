import { NextResponse } from "next/server";
import { issueChallenge } from "@/lib/guard";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export function GET() {
  const challenge = issueChallenge();
  if (!challenge.sig) {
    return NextResponse.json({ ok: false, error: "Schutz ist nicht konfiguriert." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, ...challenge });
}
