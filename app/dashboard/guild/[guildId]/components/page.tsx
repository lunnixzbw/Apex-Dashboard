"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Save, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Block } from "@/lib/component-design";
import { newBlock, newId } from "@/lib/component-design";
import { errorText, useRoles, Workbench } from "@/components/dashboard/components/design-editor";
import { field } from "@/components/dashboard/components/builder";

const btn = "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-50";

export default function ComponentsPage({ params }: { params: { guildId: string } }) {
  const gid = params.guildId;
  const roles = useRoles(gid);
  const [items, setItems] = useState<{ slot: string; name: string }[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("New message");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [channel, setChannel] = useState("");
  const [busy, setBusy] = useState(false);

  const startNew = useCallback(() => {
    setSlot(`custom:${newId()}`);
    setName("New message");
    setBlocks([newBlock("container")]);
  }, []);

  useEffect(() => {
    startNew();
    api.getComponents(gid).then((r) => setItems(r.items)).catch((e) => toast.error(errorText(e, "Failed to load saved messages")));
    api.getChannels(gid).then((c) => setChannels(c.filter((x: any) => x.type === "0" || x.type === "5"))).catch(() => {});
  }, [gid, startNew]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try { await task(); } catch (e: any) { toast.error(errorText(e, "Something went wrong")); } finally { setBusy(false); }
  };

  const open = (s: string) => run(async () => {
    const d = await api.getComponentSlot(gid, s);
    setSlot(s); setName(d.name); setBlocks(d.data.blocks);
  });

  const save = async () => {
    const d = await api.saveComponentSlot(gid, slot, { name, data: { blocks }, enabled: true });
    setBlocks(d.data.blocks);
    setItems((await api.getComponents(gid)).items);
  };

  const saved = items.some((i) => i.slot === slot);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-site-ink">Components</h1>
        <p className="text-sm text-site-muted">Build messages with containers, buttons and dropdowns, then send them to any channel.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {items.map((i) => (
          <button type="button" key={i.slot} onClick={() => open(i.slot)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${i.slot === slot ? "border-site-ink bg-site-ink/10 text-site-ink" : "border-site-ink/15 text-site-muted"}`}>
            {i.name}
          </button>
        ))}
        <button type="button" onClick={startNew} className="flex items-center gap-1 rounded-full border border-dashed border-site-ink/25 px-4 py-1.5 text-sm font-semibold text-site-muted"><Plus className="h-3.5 w-3.5" />New</button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-3xl border border-site-ink/10 bg-site-card p-6">
        <label className="min-w-[180px] flex-1 text-xs font-bold text-site-faint">Name (only you see this)
          <input className={field + " mt-1"} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="min-w-[180px] flex-1 text-xs font-bold text-site-faint">Send to
          <select className={field + " mt-1"} value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="">Select a channel…</option>
            {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
          </select>
        </label>
        <button type="button" disabled={busy || !blocks.length} className={btn + " bg-site-ink/10 text-site-ink"} onClick={() => run(async () => { await save(); toast.success("Saved"); })}><Save className="h-4 w-4" />Save</button>
        <button type="button" disabled={busy || !blocks.length || !channel} className={btn + " bg-site-ink text-site-bg"}
          onClick={() => run(async () => { await save(); await api.sendComponent(gid, slot, channel); toast.success("Sent"); })}><Send className="h-4 w-4" />Save &amp; send</button>
        {saved && (
          <button type="button" disabled={busy} className={btn + " border border-site-ink/15 text-site-muted"}
            onClick={() => { if (confirm("Delete this saved message? Buttons on copies already sent will stop working.")) run(async () => { await api.deleteComponentSlot(gid, slot); setItems((await api.getComponents(gid)).items); startNew(); }); }}>
            <Trash2 className="h-4 w-4" />Delete
          </button>
        )}
      </div>

      <Workbench blocks={blocks} roles={roles} ticket={false} onChange={setBlocks} />
    </div>
  );
}
