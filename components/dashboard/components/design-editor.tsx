"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { DiscordRole } from "@/types/api";
import type { Block } from "@/lib/component-design";
import { BlockList, Limits } from "./builder";
import { ComponentPreview } from "./preview";

export const errorText = (e: any, fallback: string) => (e?.message && e.message !== "An unknown error occurred" ? e.message : fallback);

export function useRoles(guildId: string) {
  const [roles, setRoles] = useState<DiscordRole[]>([]);
  useEffect(() => {
    api.getRoles(guildId).then((r) => setRoles(r.filter((x) => String(x.id) !== guildId && x.name !== "@everyone"))).catch(() => {});
  }, [guildId]);
  return roles;
}

/** Block editor on the left, live preview on the right. */
export function Workbench({ blocks, roles, ticket, onChange }: { blocks: Block[]; roles: DiscordRole[]; ticket: boolean; onChange: (b: Block[]) => void }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <BlockList blocks={blocks} roles={roles} ticket={ticket} onChange={onChange} />
        <Limits blocks={blocks} />
        <p className="text-[11px] text-site-faint">Variables: {"{user} {username} {user_avatar} {server} {membercount} {server_icon} {boosts}"}</p>
      </div>
      <div className="min-w-0">
        <div className="space-y-2 xl:sticky xl:top-36">
          <p className="text-xs font-black uppercase tracking-widest text-site-faint">Live preview</p>
          <ComponentPreview blocks={blocks} />
        </div>
      </div>
    </div>
  );
}

/** The "Embed or Component" choice shown on the welcome, ticket, boost and Join DM pages. */
export function MessageStyle({ guildId, slot, title = "Message style", starter }: { guildId: string; slot: string; title?: string; starter?: Block[] }) {
  const roles = useRoles(guildId);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [active, setActive] = useState(false);
  const [view, setView] = useState<"embed" | "component">("embed");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setReady(false);
    api.getComponentSlot(guildId, slot).then((d) => {
      setBlocks(d.data?.blocks?.length ? d.data.blocks : starter || []);
      setActive(!!d.enabled);
      setView(d.enabled ? "component" : "embed");
      setReady(true);
    }).catch(() => {});
  }, [guildId, slot]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (body: any, done: string) => {
    setBusy(true);
    try {
      const d = await api.saveComponentSlot(guildId, slot, body);
      setActive(!!d.enabled);
      if (body.data) setBlocks(d.data.blocks);
      toast.success(done);
    } catch (e: any) {
      toast.error(errorText(e, "Failed to save"));
    } finally {
      setBusy(false);
    }
  };

  const pick = (next: "embed" | "component") => {
    setView(next);
    if (next === "embed" && active) save({ enabled: false }, "Switched back to the embed");
  };

  if (!ready) return null;
  return (
    <div className="space-y-5 rounded-3xl border border-site-ink/10 bg-site-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-site-ink">{title}</h3>
          <p className="text-xs text-site-faint">{active ? "The component below is being sent." : "The embed settings are being sent."}</p>
        </div>
        <div className="flex rounded-full border border-site-ink/10 p-1">
          {(["embed", "component"] as const).map((v) => (
            <button type="button" key={v} disabled={busy} onClick={() => pick(v)}
              className={`rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-wider transition ${view === v ? "bg-site-ink text-site-bg" : "text-site-muted hover:text-site-ink"}`}>
              {v}
            </button>
          ))}
        </div>
      </div>
      {view === "component" && (
        <>
          <Workbench blocks={blocks} roles={roles} ticket={slot === "ticketpanel" || slot.startsWith("ticketpanel:")} onChange={setBlocks} />
          <button type="button" disabled={busy || !blocks.length} onClick={() => save({ data: { blocks }, enabled: true }, "Component saved and in use")}
            className="flex items-center gap-2 rounded-xl bg-site-ink px-5 py-2.5 text-sm font-bold text-site-bg disabled:opacity-50">
            <Save className="h-4 w-4" />{busy ? "Saving…" : "Save and use component"}
          </button>
        </>
      )}
    </div>
  );
}
