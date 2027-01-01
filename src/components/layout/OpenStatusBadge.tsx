"use client";

import { useSyncExternalStore } from "react";
import { getOpenStatus } from "@/lib/business-hours";

function subscribeToMinute(callback: () => void) {
  const interval = window.setInterval(callback, 60_000);
  return () => window.clearInterval(interval);
}

function getMinuteBucket() {
  return Math.floor(Date.now() / 60_000);
}

export function OpenStatusBadge() {
  const minuteBucket = useSyncExternalStore(
    subscribeToMinute,
    getMinuteBucket,
    () => null,
  );

  if (minuteBucket === null) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-muted">
        <span className="h-2 w-2 rounded-full bg-sand-deep" aria-hidden="true" />
        Lun–Sáb
      </span>
    );
  }

  const status = getOpenStatus(new Date(minuteBucket * 60_000));

  return (
    <span
      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink"
      title={`${status.label} · ${status.detail} (hora de Torreón)`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          status.isOpen ? "bg-whatsapp" : "bg-burgundy"
        }`}
        aria-hidden="true"
      />
      <span>{status.isOpen ? "Abierto ahora" : status.label}</span>
    </span>
  );
}
