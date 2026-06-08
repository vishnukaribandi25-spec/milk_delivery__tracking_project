"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type DeliveryToggleProps = {
  customerId: string;
  initialStatus: boolean;
  onToggle?: (status: boolean) => void;
};

export function DeliveryToggle({
  customerId,
  initialStatus,
  onToggle,
}: DeliveryToggleProps) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    const newStatus = !status;
    setLoading(true);

    try {
      const response = await fetch("/api/deliveries/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer_id: customerId, status: newStatus }),
      });

      if (!response.ok) throw new Error("Failed to update");

      setStatus(newStatus);
      onToggle?.(newStatus);
    } catch {
      // Revert on failure
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      aria-label={status ? "Mark as not delivered" : "Mark as delivered"}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-95",
        status
          ? "border-emerald-500 bg-emerald-50 text-emerald-600"
          : "border-red-500 bg-red-50 text-red-600",
        loading && "opacity-60"
      )}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : status ? (
        <Check className="h-5 w-5" strokeWidth={3} />
      ) : (
        <X className="h-5 w-5" strokeWidth={3} />
      )}
    </button>
  );
}
