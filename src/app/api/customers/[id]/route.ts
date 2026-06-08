import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createClient();
  const body = await request.json();

  const { name, phone, daily_quantity, price_per_litre } = body;

  const { data, error } = await supabase
    .from("customers")
    .update({
      name: name?.trim(),
      phone: phone?.trim(),
      daily_quantity: daily_quantity != null ? Number(daily_quantity) : undefined,
      price_per_litre:
        price_per_litre != null ? Number(price_per_litre) : undefined,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createClient();

  const { error } = await supabase.from("customers").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
