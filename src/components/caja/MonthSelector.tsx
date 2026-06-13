"use client";

import { useRouter } from "next/navigation";
import { formatMonthParam, monthLabel, shiftMonth } from "@/lib/cash/month";
import type { MonthSelection } from "@/lib/cash/types";

export function MonthSelector({ selection }: { selection: MonthSelection }) {
  const router = useRouter();

  function go(delta: number) {
    const next = shiftMonth(selection, delta);
    router.push(`/caja?month=${formatMonthParam(next)}`);
  }

  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Mes anterior"
        className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200 active:bg-slate-300"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <span className="text-base font-semibold tracking-tight text-slate-800">
        {monthLabel(selection)}
      </span>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Mes siguiente"
        className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200 active:bg-slate-300"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
