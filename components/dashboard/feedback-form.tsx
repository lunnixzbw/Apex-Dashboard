"use client";

import React, { useState } from "react";
import { Save, Send, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { DiscordChannel } from "@/types/api";

export interface FeedbackSettings {
  review_channel_id: string;
  log_channel_id: string;
}

const label = "text-xs font-black uppercase text-site-faint tracking-widest pl-1";

export function FeedbackForm({ initialConfig, channels, guildId }: { initialConfig: FeedbackSettings; channels: DiscordChannel[]; guildId: string }) {
  const [config, setConfig] = useState<FeedbackSettings>(initialConfig);
  const [saved, setSaved] = useState(initialConfig);
  const [busy, setBusy] = useState(false);
  const dirty = config.review_channel_id !== saved.review_channel_id || config.log_channel_id !== saved.log_channel_id;

  const run = async (action: () => Promise<unknown>, loading: string, done: string) => {
    setBusy(true);
    const promise = action();
    toast.promise(promise, { loading, success: done, error: (e: any) => e?.message || "Something went wrong." });
    try { await promise; } catch (err) { console.error(err); } finally { setBusy(false); }
  };

  const save = () => run(async () => { await api.updateFeedback(guildId, config); setSaved(config); }, "Saving feedback settings...", "Feedback settings saved.");
  const send = () => run(() => api.sendFeedbackPanel(guildId), "Sending the panel...", "Panel sent to the review channel.");

  const picker = (key: keyof FeedbackSettings, name: string, off: string) => (
    <div>
      <label className={label}>{name}</label>
      <Select
        value={config[key]}
        onValueChange={(v) => setConfig((c) => ({ ...c, [key]: v }))}
        options={[{ value: "", label: off }, ...channels.map((c) => ({ value: c.id.toString(), label: `#${c.name}` }))]}
        placeholder="Select a channel..."
        className="mt-2"
      />
    </div>
  );

  return (
    <div className="bg-site-card border border-site-ink/10 rounded-3xl shadow-xl p-8 space-y-5">
      {picker("review_channel_id", "Review Channel (panel and reviews)", "Off (no channel)")}
      {picker("log_channel_id", "Log Channel (optional)", "No log channel")}
      <Button onClick={save} disabled={busy} className="w-full h-14 text-base font-bold gap-2">
        {busy ? <RefreshCcw className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
        Save Configuration
      </Button>
      <Button onClick={send} disabled={busy || dirty || !saved.review_channel_id} variant="outline" className="w-full h-12 font-bold gap-2">
        <Send className="h-4 w-4" />
        Send Review Panel
      </Button>
    </div>
  );
}
