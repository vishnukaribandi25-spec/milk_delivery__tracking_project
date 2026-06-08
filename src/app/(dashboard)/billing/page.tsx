import { BillingTable } from "@/components/BillingTable";

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Monthly Billing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Bill = (Days in month − Missed deliveries) × Daily quantity × Price per litre
        </p>
      </div>

      <BillingTable />
    </div>
  );
}
