import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateMonthlyBills, getMonthDateRange } from "@/lib/billing";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const year = Number(searchParams.get("year") ?? new Date().getFullYear());
  const month = Number(searchParams.get("month") ?? new Date().getMonth() + 1);

  if (!year || !month || month < 1 || month > 12) {
    return NextResponse.json({ error: "Invalid month or year." }, { status: 400 });
  }

  const { start, end } = getMonthDateRange(year, month);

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
    .gte("date", start)
    .lte("date", end);

  if (logsError) {
    return NextResponse.json({ error: logsError.message }, { status: 500 });
  }

  const bills = calculateMonthlyBills(customers ?? [], logs ?? [], year, month);
  const totalAmount = bills.reduce((sum, bill) => sum + bill.amount, 0);

  return NextResponse.json({
    year,
    month,
    bills,
    totalAmount,
  });
}
