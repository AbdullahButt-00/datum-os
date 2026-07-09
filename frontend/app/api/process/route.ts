import { NextRequest, NextResponse } from "next/server";
import { callWorkflow } from "@/lib/n8n";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const data = await callWorkflow("meetings/process", body);
  return NextResponse.json(data);
}
