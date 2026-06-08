"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, Users } from "lucide-react";
import type { CustomerWithDelivery } from "@/types/database";
import { CustomerCard } from "@/components/CustomerCard";
import { Input } from "@/components/ui/Input";

export function CustomerList() {
  const [customers, setCustomers] = useState<CustomerWithDelivery[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const response = await fetch("/api/customers");
        if (!response.ok) throw new Error("Failed to load customers");
        const data = await response.json();
        setCustomers(data);
      } catch {
        setError("Could not load customers. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    fetchCustomers();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phone.includes(query)
    );
  }, [customers, search]);

  const deliveredCount = filtered.filter(
    (c) => c.delivery_status !== false
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11"
        />
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          {filtered.length} customer{filtered.length !== 1 ? "s" : ""}
        </span>
        <span>
          {deliveredCount}/{filtered.length} delivered today
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
          {search ? "No customers match your search." : "No customers yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
      )}
    </div>
  );
}
