"use client";

import React, { useState } from "react";
import { Save, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { DiscordChannel } from "@/types/api";

export interface FarewellSettings {
  farewell_type: "simple" | "embed" | "card";
  channel_id: string;
  message: string;
  title: string;
  description: string;
  color: string;
  thumbnail: string;
  image: string;
}

const label = "text-xs font-black uppercase text-site-faint tracking-widest pl-1";
const input = "w-full mt-2 bg-site-card border border-site-ink/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-site-ink";

export function FarewellForm({ initialConfig, channels, guildId }: { initialConfig: FarewellSettings; channels: DiscordChannel[]; guildId: string }) {
  const [config, setConfig] = useState<FarewellSettings>(initialConfig);
  const [saving, setSaving] = useState(false);
  const set = (key: keyof FarewellSettings, value: string) => setConfig((c) => ({ ...c, [key]: value }));

  const save = async () => {
    setSaving(true);
    const promise = api.updateFarewell(guildId, config);
    toast.promise(promise, {
      loading: "Saving farewell settings...",
      success: "Farewell settings saved.",
      error: (e: any) => `Failed to save${e?.message ? `: ${e.message}` : ""}`,
    });
    try { await promise; } catch (err) { console.error(err); } finally { setSaving(false); }
  };

  const field = (key: keyof FarewellSettings, name: string, placeholder: string) => (
    <div>
      <label className={label}>{name}</label>
      <input type="text" value={config[key]} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} className={input} />
    </div>
  );
  const area = (key: keyof FarewellSettings, name: string, placeholder: string) => (
    <div>
      <label className={label}>{name}</label>
      <textarea value={config[key]} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} className={`${input} min-h-[110px]`} />
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-site-card border border-site-ink/10 rounded-3xl shadow-xl p-8 space-y-5">
        <div>
          <label className={label}>Type</label>
          <Select
            value={config.farewell_type}
            onValueChange={(v) => set("farewell_type", v)}
            options={[
              { value: "card", label: "Farewell Card (image)" },
              { value: "embed", label: "Container Message" },
              { value: "simple", label: "Simple Text Message" },
            ]}
            className="mt-2"
          />
        </div>
        <div>
          <label className={label}>Channel</label>
          <Select
            value={config.channel_id}
            onValueChange={(v) => set("channel_id", v)}
            options={[{ value: "", label: "Off (no channel)" }, ...channels.map((c) => ({ value: c.id.toString(), label: `#${c.name}` }))]}
            placeholder="Select a channel..."
            className="mt-2"
          />
        </div>

        {config.farewell_type === "simple" && area("message", "Message", "{user} just left {server}.")}

        {config.farewell_type === "card" && (
          <>
            {field("title", "Card Title", "Goodbye")}
            {field("description", "Card Text", "Thank you for being part of the community.")}
            {field("image", "Background Image URL (optional)", "Empty uses the member's banner")}
          </>
        )}

        {config.farewell_type === "embed" && (
          <>
            {field("title", "Title", "Farewell")}
            {area("description", "Description", "Goodbye {user}, we will miss you.")}
            {field("color", "Color (hex)", "#f2485a")}
            {field("thumbnail", "Thumbnail URL", "{avatar} or https://...")}
            {field("image", "Image URL", "https://...")}
          </>
        )}

        <Button onClick={save} disabled={saving} className="w-full h-14 text-base font-bold gap-2">
          {saving ? <RefreshCcw className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          Save Configuration
        </Button>
      </div>

      <div className="bg-site-card border border-site-ink/10 rounded-3xl p-6 shadow-xl h-fit">
        <h3 className="text-sm font-black uppercase text-site-faint tracking-widest mb-4">Variables</h3>
        <div className="space-y-2 text-xs text-site-muted font-mono">
          {[["{user}", "Username"], ["{user_nick}", "Display name"], ["{server}", "Server name"], ["{count}", "Members left"], ["{joindate}", "Join date"], ["{avatar}", "Avatar image"], ["{server_icon}", "Server icon"]].map(([key, meaning]) => (
            <p key={key} className="flex justify-between"><span>{key}</span> <span>{meaning}</span></p>
          ))}
        </div>
      </div>
    </div>
  );
}
