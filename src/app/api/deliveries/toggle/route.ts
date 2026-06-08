import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTodayDate } from "@/lib/utils";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { customer_id, status } = await request.json();
  const today = getTodayDate();

  if (!customer_id || typeof status !== "boolean") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("delivery_logs")
    .select("id")
    .eq("customer_id", customer_id)
    .eq("date", today)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from("delivery_logs")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from("delivery_logs")
    .insert({
      customer_id,
      date: today,
      status,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
