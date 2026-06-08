import { CustomerList } from "@/components/CustomerList";
import { AddCustomerForm } from "@/components/AddCustomerForm";
import { getTodayDate } from "@/lib/utils";

export default function DashboardPage() {
  const today = getTodayDate();
  const formattedDate = new Date(today + "T00:00:00").toLocaleDateString(
    "en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Today&apos;s Deliveries</h1>
        <p className="mt-1 text-sm text-slate-500">{formattedDate}</p>
      </div>

      <AddCustomerForm />
      <CustomerList />
    </div>
  );
}
