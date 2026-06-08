import type { BillLineItem, Customer, DeliveryLog } from "@/types/database";
import { getDaysInMonth } from "@/lib/utils";

export function calculateMonthlyBills(
  customers: Customer[],
  logs: DeliveryLog[],
  year: number,
  month: number
): BillLineItem[] {
  const totalDays = getDaysInMonth(year, month);

  return customers.map((customer) => {
    const customerLogs = logs.filter((log) => log.customer_id === customer.id);
    const missedDays = customerLogs.filter((log) => log.status === false).length;
    const billableDays = totalDays - missedDays;
    const litres = billableDays * customer.daily_quantity;
    const amount = litres * customer.price_per_litre;

    return {
      customer,
      totalDays,
      missedDays,
      billableDays,
      litres,
      amount,
    };
  });
}

export function getMonthDateRange(
  year: number,
  month: number
): { start: string; end: string } {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDay = getDaysInMonth(year, month);
  const end = `${year}-${String(month).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`;
  return { start, end };
}
