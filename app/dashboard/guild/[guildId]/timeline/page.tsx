"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { card, lbl, PageTitle } from "@/components/dashboard/ui-bits";

const TYPE_LABELS: Record<string, string> = {
  mod_action: "Moderation",
  antinuke: "Anti-Nuke",
  ticket: "Tickets",
  giveaway: "Giveaways",
  premium: "Premium",
  config: "Config",
  staff: "Staff",
  other: "Other",
};

export default function TimelinePage({ params }: { params: { guildId: string } }) {
  const gid = params.guildId;
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [type, setType] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const load = (p: number, t: string) => {
    setLoading(true);
    api.getTimeline(gid, p, t || undefined)
      .then(setData)
      .catch(() => toast.error("Failed to load the audit timeline"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page, type); }, [gid, page, type]);

  const changeType = (t: string) => { setType(t); setPage(1); };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageTitle title="Audit Timeline" sub="Moderation actions, anti-nuke punishments, ticket events, giveaways, premium activations and staff activity, in one feed." />

      <div className={card + " space-y-4"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <label className={lbl}>Filter by type</label>
            <select
              className="rounded-xl border border-site-ink/10 bg-site-card/40 px-3 py-2 text-sm text-site-ink outline-none focus:border-site-ink/20"
              value={type}
              onChange={(e) => changeType(e.target.value)}
            >
              <option value="">All events</option>
              {(data?.types || Object.keys(TYPE_LABELS)).map((t: string) => (
                <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
              ))}
            </select>
          </div>
          {data && (
            <p className="text-xs text-site-faint">{data.total} event{data.total === 1 ? "" : "s"} total</p>
          )}
        </div>

        {loading && !data && <p className="text-sm text-site-muted">Loading…</p>}
        {data && data.items.length === 0 && <p className="text-sm text-site-faint">No events logged yet.</p>}

        <div className="space-y-2">
          {data?.items.map((e: any) => (
            <div key={e.id} className="rounded-2xl border border-site-ink/10 bg-site-card/30 p-4">
              <p className="text-sm font-bold text-site-ink">
                {TYPE_LABELS[e.type] || e.type} <span className="font-normal text-site-faint">· {e.action}</span>
                <span className="float-right font-normal text-site-faint">{new Date(e.at).toLocaleString()}</span>
              </p>
              <p className="mt-1 text-xs text-site-muted">
                {e.actor_tag ? `${e.actor_tag} (${e.actor_id})` : e.actor_id ? e.actor_id : "Automated"}
                {e.target_id ? ` → ${e.target_id}` : ""}
              </p>
              {e.details && <p className="mt-1 text-xs text-site-body">{e.details}</p>}
            </div>
          ))}
        </div>

        {data && data.total_pages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 rounded-xl border border-site-ink/10 px-3 py-1.5 text-xs font-bold text-site-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="text-xs text-site-faint">Page {data.page} of {data.total_pages}</span>
            <button
              onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
              disabled={page >= data.total_pages}
              className="flex items-center gap-1 rounded-xl border border-site-ink/10 px-3 py-1.5 text-xs font-bold text-site-ink disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
