"use client";

import { useState } from "react";
import { ChevronDown, Check, Copy } from "lucide-react";

export type VarRow = { key: string; desc: string };
export type VarCategory = { id: string; title: string; note?: string; availability?: string; rows: VarRow[] };

function CopyableKey({ varKey }: { varKey: string }) {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(varKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard API can be unavailable (insecure context, old browser); just ignore the click
    }
  };
  return (
    <button
      type="button"
      onClick={onClick}
      title="Click to copy"
      className="group flex w-fit shrink-0 items-center gap-1.5 rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink transition hover:border-site-ink/20 hover:bg-site-ink/[0.1] sm:w-48"
    >
      <span className="truncate">{varKey}</span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3 shrink-0 text-site-faint opacity-0 transition group-hover:opacity-100" />
      )}
    </button>
  );
}

function Category({ cat, defaultOpen }: { cat: VarCategory; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-site-ink/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span>
          <span className="font-bold text-site-ink">{cat.title}</span>
          <span className="ml-2 text-xs text-site-faint">{cat.rows.length} variables</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-site-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-site-ink/10">
          {(cat.note || cat.availability) && (
            <div className="space-y-1 border-b border-site-ink/10 bg-site-ink/[0.03] px-4 py-2.5 text-xs text-site-muted">
              {cat.note && <p>{cat.note}</p>}
              {cat.availability && <p><span className="font-bold">Used in:</span> {cat.availability}</p>}
            </div>
          )}
          {cat.rows.map((r, i) => (
            <div key={r.key} className={`flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4 ${i > 0 ? "border-t border-site-ink/10" : ""}`}>
              <CopyableKey varKey={r.key} />
              <span className="text-sm text-site-muted">{r.desc}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function VariablesAccordion({ categories }: { categories: VarCategory[] }) {
  return (
    <div>
      {categories.map((cat, i) => (
        <Category key={cat.id} cat={cat} defaultOpen={i === 0} />
      ))}
    </div>
  );
}
