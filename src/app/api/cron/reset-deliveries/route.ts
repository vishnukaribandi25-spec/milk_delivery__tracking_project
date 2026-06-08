import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getTodayDate } from "@/lib/utils";

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  const authHeader = request.headers.get("authorization");
  if (authHeader === `Bearer ${cronSecret}`) return true;

  const { searchParams } = new URL(request.url);
  return searchParams.get("secret") === cronSecret;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const today = getTodayDate();

  const { data: customers, error: customersError } = await supabase
    .from("customers")
    .select("id");

  if (customersError) {
    return NextResponse.json({ error: customersError.message }, { status: 500 });
  }

  if (!customers?.length) {
    return NextResponse.json({
      message: "No customers found.",
      date: today,
      inserted: 0,
    });
  }

  const rows = customers.map((customer) => ({
    customer_id: customer.id,
    date: today,
    status: true,
  }));

  const { data, error } = await supabase
    .from("delivery_logs")
    .upsert(rows, { onConflict: "customer_id,date", ignoreDuplicates: true })
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    message: "Delivery logs reset for today.",
    date: today,
    inserted: data?.length ?? 0,
    total_customers: customers.length,
  });
}

export async function POST(request: Request) {
  return GET(request);
}
