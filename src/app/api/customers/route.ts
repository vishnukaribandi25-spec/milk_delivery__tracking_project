import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTodayDate } from "@/lib/utils";

export async function GET() {
  const supabase = await createClient();
  const today = getTodayDate();

  const { data: customers, error: customersError } = await supabase
    .from("customers")
    .select("*")
    .order("name", { ascending: true });

  if (customersError) {
    return NextResponse.json({ error: customersError.message }, { status: 500 });
  }

  const { data: logs, error: logsError } = await supabase
    .from("delivery_logs")
    .select("*")
    .eq("date", today);

  if (logsError) {
    return NextResponse.json({ error: logsError.message }, { status: 500 });
  }

  const logMap = new Map(logs?.map((log) => [log.customer_id, log]) ?? []);

  const result = (customers ?? []).map((customer) => {
    const log = logMap.get(customer.id);
    return {
      ...customer,
      delivery_status: log ? log.status : true,
      delivery_log_id: log?.id ?? null,
    };
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const { name, phone, daily_quantity, price_per_litre } = body;

  if (!name || !phone || daily_quantity == null || price_per_litre == null) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      name: name.trim(),
      phone: phone.trim(),
      daily_quantity: Number(daily_quantity),
      price_per_litre: Number(price_per_litre),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
