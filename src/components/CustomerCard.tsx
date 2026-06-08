"use client";

import { Phone, Droplets, IndianRupee } from "lucide-react";
import type { CustomerWithDelivery } from "@/types/database";
import { DeliveryToggle } from "@/components/DeliveryToggle";

type CustomerCardProps = {
  customer: CustomerWithDelivery;
};

export function CustomerCard({ customer }: CustomerCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <DeliveryToggle
        customerId={customer.id}
        initialStatus={customer.delivery_status ?? true}
      />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold text-slate-900">
          {customer.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Phone className="h-3.5 w-3.5" />
            {customer.phone}
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="h-3.5 w-3.5" />
            {customer.daily_quantity} L/day
          </span>
          <span className="inline-flex items-center gap-1">
            <IndianRupee className="h-3.5 w-3.5" />
            {customer.price_per_litre}/L
          </span>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <span
          className={`text-xs font-medium ${
            customer.delivery_status !== false
              ? "text-emerald-600"
              : "text-red-600"
          }`}
        >
          {customer.delivery_status !== false ? "Delivered" : "Not Delivered"}
        </span>
      </div>
    </div>
  );
}
