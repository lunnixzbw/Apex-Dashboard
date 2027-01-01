"use client";

import React, { useEffect, useState } from "react";
import { Copy, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

const label = "text-xs font-bold text-site-muted";
const selectCls = "w-full h-12 rounded-md bg-site-card border border-site-ink/10 px-3 text-sm text-site-ink";

export function ReactionRolesCopy({ guildId, panels }: { guildId: string; panels: number }) {
  const [servers, setServers] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [target, setTarget] = useState("");
  const [channel, setChannel] = useState("");
  const [createRoles, setCreateRoles] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    api.listGuilds().then((list: any[]) => setServers(list.filter((s) => String(s.id) !== guildId))).catch(() => {});
  }, [guildId]);

  useEffect(() => {
    setChannel("");
    setChannels([]);
    setResult(null);
    if (!target) return;
    api.getChannels(target)
      .then((list: any[]) => setChannels(list.filter((c) => ["0", "5"].includes(String(c.type)))))
      .catch((e: any) => toast.error(e?.message || "Could not load that server's channels."));
  }, [target]);

  const copy = async () => {
    const name = servers.find((s) => String(s.id) === target)?.name || "the other server";
    if (!window.confirm(`Post ${panels} reaction role message(s) in ${name}? Running this twice posts them twice.`)) return;
    setBusy(true);
    setResult(null);
    try {
      const r = await api.copyRR(guildId, { target_guild_id: target, target_channel_id: channel, create_roles: createRoles });
      setResult(r);
      toast.success(`Copied ${r.copied} of ${r.total} messages.`);
    } catch (e: any) {
      toast.error(e?.message || "Copy failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-6 border-t border-site-ink/10 space-y-4">
      <div>
        <h4 className="font-bold text-site-ink flex items-center gap-2"><Copy className="h-5 w-5 text-primary" /> Copy to another server</h4>
        <p className="text-xs text-site-faint mt-1">Posts the same messages there with the same emojis. Roles are matched by name.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className={label}>Server</label>
          <select className={selectCls} value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Select a server...</option>
            {servers.map((s) => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className={label}>Channel</label>
          <select className={selectCls} value={channel} onChange={(e) => setChannel(e.target.value)} disabled={!target}>
            <option value="">Select a channel...</option>
            {channels.map((c) => <option key={c.id} value={String(c.id)}>#{c.name}</option>)}
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-site-body">
        <input type="checkbox" checked={createRoles} onChange={(e) => setCreateRoles(e.target.checked)} />
        Create roles that don&apos;t exist there (with no permissions)
      </label>
      <Button onClick={copy} disabled={busy || !channel || panels === 0} className="w-full gap-2">
        {busy ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
        Copy {panels} message{panels === 1 ? "" : "s"}
      </Button>
      {result && (
        <div className="text-sm text-site-muted space-y-1 rounded-xl border border-site-ink/10 p-4">
          <p className="font-bold text-site-ink">Copied {result.copied} of {result.total} messages.</p>
          {result.created_roles.length > 0 && <p>Created roles: {result.created_roles.join(", ")}</p>}
          {result.problems.map((p: string) => <p key={p}>• {p}</p>)}
        </div>
      )}
    </div>
  );
}
