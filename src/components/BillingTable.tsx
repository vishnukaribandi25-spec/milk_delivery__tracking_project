"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Printer,
} from "lucide-react";
import type { BillLineItem } from "@/types/database";
import { formatCurrency, formatMonthLabel } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type BillingResponse = {
  year: number;
  month: number;
  bills: BillLineItem[];
  totalAmount: number;
};

export function BillingTable() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState<BillingResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBilling() {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/billing?year=${year}&month=${month}`
        );
        if (!response.ok) throw new Error("Failed to load billing");
        const result = await response.json();
        setData(result);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchBilling();
  }, [year, month]);

  function changeMonth(delta: number) {
    let newMonth = month + delta;
    let newYear = year;

    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }

    setMonth(newMonth);
    setYear(newYear);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => changeMonth(-1)} aria-label="Previous month">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="min-w-[180px] text-center text-lg font-semibold text-slate-900">
            {formatMonthLabel(year, month)}
          </h2>
          <Button variant="ghost" onClick={() => changeMonth(1)} aria-label="Next month">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
          <Button variant="secondary" onClick={handlePrint}>
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : !data?.bills.length ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
          No customers to bill for this month.
        </div>
      ) : (
        <div id="bill-print-area" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden border-b border-slate-200 p-6 print:block">
            <h1 className="text-2xl font-bold text-slate-900">
              Milk Delivery Bill Summary
            </h1>
            <p className="mt-1 text-slate-600">{formatMonthLabel(year, month)}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium text-right">Days</th>
                  <th className="px-4 py-3 font-medium text-right">Missed</th>
                  <th className="px-4 py-3 font-medium text-right">Litres</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.bills.map((bill) => (
                  <tr
                    key={bill.customer.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {bill.customer.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {bill.customer.phone}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {bill.billableDays}/{bill.totalDays}
                    </td>
                    <td className="px-4 py-3 text-right text-red-600">
                      {bill.missedDays}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {bill.litres.toFixed(1)} L
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(bill.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-emerald-50">
                  <td
                    colSpan={5}
                    className="px-4 py-4 text-right font-semibold text-emerald-800"
                  >
                    Grand Total
                  </td>
                  <td className="px-4 py-4 text-right text-lg font-bold text-emerald-800">
                    {formatCurrency(data.totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
