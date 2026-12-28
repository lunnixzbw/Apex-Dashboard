import { Gem } from "lucide-react";

/** Corner ribbon for Premium-only features. The parent needs "relative overflow-hidden". */
export function ProRibbon() {
  return (
    <span aria-label="Premium" className="pointer-events-none absolute -right-[17px] top-[7px] flex w-[64px] rotate-45 items-center justify-center gap-0.5 bg-[#d11f35] py-[1px] text-[8px] font-black leading-none tracking-wider text-white shadow">
      <Gem className="h-2 w-2" />PRO
    </span>
  );
}
