"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const label = "text-xs font-black uppercase text-site-faint tracking-widest";
const selectCls = "w-full rounded-xl bg-site-card border border-site-ink/10 text-site-ink py-3 px-4 font-bold";

const PART_LABELS: Record<string, string> = {
  roles: "Roles",
  channels: "Channels & Categories",
  emojis: "Emojis & Stickers",
  onboarding: "Onboarding",
  settings: "Server Settings (name, icon, banner, verification...)",
};
const DEFAULT_PARTS = { roles: true, channels: true, emojis: true, onboarding: true, settings: true };

export function ClonerForm() {
  const [info, setInfo] = useState<any>(null);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [confirm, setConfirm] = useState("");
  const [job, setJob] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [channels, setChannels] = useState<any[]>([]);
  const [keep, setKeep] = useState<Set<string>>(new Set());
  const [everything, setEverything] = useState(true);
  const [parts, setParts] = useState<Record<string, boolean>>(DEFAULT_PARTS);
  const partKeys: string[] = info?.part_keys || Object.keys(DEFAULT_PARTS);
  const isTemplate = source.trim().length > 0 && !/^\d{15,22}$/.test(source.trim());
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const logEnd = useRef<HTMLDivElement | null>(null);

  const stop = () => { if (timer.current) { clearInterval(timer.current); timer.current = null; } };

  const poll = useCallback((id: string) => {
    stop();
    timer.current = setInterval(async () => {
      try {
        const j = await api.getClonerJob(id);
        setJob(j);
        if (j.status !== "running") stop();
      } catch { stop(); }
    }, 2000);
  }, []);

  useEffect(() => {
    api.getCloner()
      .then((d) => { setInfo(d); if (d.job) { setJob(d.job); if (d.job.status === "running") poll(d.job.id); } })
      .catch((e: any) => setError(e?.message || "Could not load the cloner."));
    return stop;
  }, [poll]);

  useEffect(() => {
    setKeep(new Set());
    setChannels([]);
    if (!target) return;
    api.getClonerChannels(target).then((d) => setChannels(d.channels || [])).catch(() => setChannels([]));
  }, [target]);

  useEffect(() => { logEnd.current?.scrollIntoView({ block: "nearest" }); }, [job?.log?.length]);

  const targetGuild = info?.guilds?.find((g: any) => g.id === target);
  const running = job?.status === "running";

  const toggleKeep = (id: string) => setKeep((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const togglePart = (key: string) => setParts((prev) => ({ ...prev, [key]: !prev[key] }));
  const noPartsChosen = partKeys.every((k) => !parts[k]);

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.startCloner({
        source: source.trim(), target_id: target, confirm_name: confirm, exclude_channel_ids: [...keep],
        parts: everything ? undefined : parts,
      });
      toast.success("Clone started.");
      const j = await api.getClonerJob(r.id);
      setJob(j); poll(r.id);
    } catch (err: any) { toast.error(err?.message || "Could not start the clone."); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-site-ink flex items-center gap-2"><Copy className="h-6 w-6" />Server Cloner</h2>
        <p className="text-site-muted mt-1">Copy a server into another one: roles, channels, permissions, emojis, settings and onboarding.</p>
      </div>

      {error && <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-site-ink">{error}</div>}

      {info && (
        <form onSubmit={go} className="bg-site-card border border-site-ink/10 rounded-3xl p-8 space-y-6 shadow-xl shadow-black/20">
          <div className="space-y-2">
            <label className={label}>Copy from</label>
            <Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Server ID (bot must be in it) or a template link like discord.new/..."
              disabled={running} className="py-6 font-bold" />
            <p className="text-xs text-site-muted">A template link only needs the bot in the target server, not the source.</p>
          </div>
          <div className="space-y-2">
            <label className={label}>Copy into (target, gets wiped)</label>
            <select value={target} onChange={(e) => setTarget(e.target.value)} className={selectCls} disabled={running}>
              <option value="">Select a server...</option>
              {info.guilds.map((g: any) => (
                <option key={g.id} value={g.id}>{g.name}{g.bot_admin ? "" : " (bot needs Administrator)"}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className={label}>What to clone</label>
            <div className="flex gap-2">
              <button type="button" disabled={running} onClick={() => setEverything(true)}
                className={`flex-1 rounded-xl py-3 font-bold text-sm border ${everything ? "bg-site-ink text-site-card border-site-ink" : "border-site-ink/10 text-site-body"}`}>
                Everything
              </button>
              <button type="button" disabled={running} onClick={() => setEverything(false)}
                className={`flex-1 rounded-xl py-3 font-bold text-sm border ${!everything ? "bg-site-ink text-site-card border-site-ink" : "border-site-ink/10 text-site-body"}`}>
                Pick specific things
              </button>
            </div>
            {!everything && (
              <div className="rounded-xl border border-site-ink/10 divide-y divide-site-ink/10">
                {partKeys.map((k) => (
                  <label key={k} className="flex items-center gap-3 px-4 py-2 text-sm text-site-body cursor-pointer hover:bg-site-ink/5">
                    <input type="checkbox" checked={!!parts[k]} onChange={() => togglePart(k)} disabled={running} className="h-4 w-4" />
                    <span className="font-bold">{PART_LABELS[k] || k}</span>
                  </label>
                ))}
              </div>
            )}
            {!everything && isTemplate && (parts.emojis || parts.onboarding) && (
              <p className="text-xs text-site-muted">A template link has no emojis, stickers or onboarding to copy — only roles, channels and settings will apply.</p>
            )}
            {!everything && noPartsChosen && <p className="text-xs text-red-500">Pick at least one thing to clone.</p>}
          </div>

          {targetGuild && (
            <div className="space-y-2">
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-site-ink">
                {everything
                  ? <>Every channel, role, emoji and sticker in <b>{targetGuild.name}</b> will be deleted first. This cannot be undone.</>
                  : <>Only the picked item(s) will be wiped and replaced in <b>{targetGuild.name}</b>. Anything not picked is left alone. This cannot be undone.</>}
                {" "}Messages, members and bans are not copied.
              </div>
              {(everything || parts.channels) && channels.length > 0 && (
                <div className="space-y-2">
                  <label className={label}>Keep these channels (not deleted)</label>
                  <div className="max-h-56 overflow-y-auto rounded-xl border border-site-ink/10 divide-y divide-site-ink/10">
                    {channels.map((c) => (
                      <label key={c.id} className="flex items-center gap-3 px-4 py-2 text-sm text-site-body cursor-pointer hover:bg-site-ink/5">
                        <input type="checkbox" checked={keep.has(c.id)} onChange={() => toggleKeep(c.id)} disabled={running} className="h-4 w-4" />
                        <span className="font-bold">{c.type === 4 ? "📁" : "#"} {c.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <label className={label}>Type the target server name to confirm</label>
              <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={targetGuild.name} className="py-6 font-bold" />
            </div>
          )}
          <Button type="submit" disabled={busy || running || !source.trim() || !target || confirm.trim() !== targetGuild?.name || (!everything && noPartsChosen)} className="px-8 py-6 font-bold">
            {running ? "Cloning..." : busy ? "Starting..." : "Start Clone"}
          </Button>
        </form>
      )}

      {job && (
        <div className="bg-site-card border border-site-ink/10 rounded-3xl p-8 space-y-4 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between">
            <span className="font-bold text-site-ink">{job.source} → {job.target}</span>
            <span className="text-xs font-black uppercase tracking-widest text-site-faint">{job.status}</span>
          </div>
          {job.parts && (
            <p className="text-xs text-site-muted">
              Cloning: {Object.entries(job.parts).filter(([, v]) => v).map(([k]) => PART_LABELS[k] || k).join(", ") || "nothing"}
            </p>
          )}
          <div className="h-3 rounded-full bg-site-ink/10 overflow-hidden">
            <div className="h-full bg-site-ink transition-all duration-500" style={{ width: `${job.percent}%` }} />
          </div>
          <p className="text-sm text-site-body">{job.step} ({job.percent}%)</p>
          {job.error && <p className="text-sm text-red-500">{job.error}</p>}
          {job.log?.length > 0 && (
            <div className="rounded-xl border border-site-ink/10 bg-black/30 p-3 max-h-56 overflow-y-auto font-mono text-xs text-site-muted space-y-0.5">
              {job.log.map((line: string, i: number) => <div key={i}>{line}</div>)}
              <div ref={logEnd} />
            </div>
          )}
          {job.warnings?.length > 0 && (
            <details className="text-xs text-site-muted">
              <summary className="cursor-pointer font-bold">{job.warnings.length} skipped / warnings</summary>
              <ul className="mt-2 space-y-1 list-disc pl-5">{job.warnings.map((w: string, i: number) => <li key={i}>{w}</li>)}</ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
