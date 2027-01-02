/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║                                                                  ║
 * ║   ░█▀▀░█▀█░█▀▄░█▀▀░█░█   ░█▀▄░█▀▀░█░█░█▀▀                     ║
 * ║   ░█░░░█░█░█░█░█▀▀░▄▀▄   ░█░█░█▀▀░▀▄▀░▀▀█                     ║
 * ║   ░▀▀▀░▀▀▀░▀▀░░▀▀▀░▀░▀   ░▀▀░░▀▀▀░░▀░░▀▀▀                     ║
 * ║                                                                  ║
 * ║           © 2026 CodeX Devs — All Rights Reserved               ║
 * ║                                                                  ║
 * ║   discord  ──  https://discord.gg/codexdev                      ║
 * ║   youtube  ──  https://youtube.com/@CodeXDevs                   ║
 * ║   github   ──  https://github.com/RayExo                        ║
 * ║                                                                  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

"use client";

import React, { useState, useEffect } from "react";
import { MousePointer2, RefreshCcw, Plus, Trash2, Pencil, BellRing, Info, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ReactionRolesCopy } from "@/components/dashboard/reactionroles-copy";

export default function ReactionRolesPage({ params }: { params: { guildId: string } }) {
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [config, setConfig] = useState<any>({ dm_enabled: true, roles: [] });
  const [roles, setRoles] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [newRR, setNewRR] = useState({ message_id: "", emoji: "", role_id: "", channel_id: "" });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [configData, rolesData, chData] = await Promise.all([
        api.getRR(params.guildId),
        api.getRoles(params.guildId),
        api.getChannels(params.guildId).catch(() => []),
      ]);
      setConfig(configData);
      setRoles(rolesData);
      setChannels((chData as any[]).filter((c: any) => ["0","5","15"].includes(String(c.type))));
    } catch (error) {
      console.error("Failed to load RR:", error);
      toast.error("Failed to load reaction roles configuration");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [params.guildId]);

  const filteredRoles = roles.filter(r => r.name !== "@everyone");

  const toggleDM = async (val: boolean) => {
    try {
      await api.updateRR(params.guildId, { dm_enabled: val });
      setConfig({ ...config, dm_enabled: val });
      toast.success(`DM notifications ${val ? "enabled" : "disabled"}`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update DM setting");
    }
  };

  const handleAdd = async () => {
    if (!newRR.message_id || !newRR.emoji || !newRR.role_id) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoadingAction(true);
    try {
      await api.updateRR(params.guildId, {
        add_role: { message_id: newRR.message_id.trim(), emoji: newRR.emoji.trim(), role_id: newRR.role_id, channel_id: newRR.channel_id || undefined },
      });
      toast.success("Reaction role added");
      setNewRR({ message_id: "", emoji: "", role_id: "", channel_id: "" });
      try { setConfig(await api.getRR(params.guildId)); } catch {}
    } catch (error: any) {
      toast.error(error?.message ? `Failed to add reaction role: ${error.message}` : "Failed to add reaction role");
    } finally {
      setLoadingAction(false);
    }
  };

  const [editing, setEditing] = useState<{ message_id: string; old_emoji: string; emoji: string; role_id: string } | null>(null);

  const saveEdit = async () => {
    if (!editing) return;
    if (!editing.emoji.trim() || !editing.role_id) {
      toast.error("Pick an emoji and a role");
      return;
    }
    setLoadingAction(true);
    try {
      await api.updateRR(params.guildId, { edit_role: { ...editing, emoji: editing.emoji.trim() } });
      setEditing(null);
      toast.success("Reaction role updated");
      setConfig(await api.getRR(params.guildId));
    } catch (error: any) {
      toast.error(error?.message || "Failed to update reaction role");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDelete = async (messageId: string, emoji: string) => {
    setLoadingAction(true);
    try {
      await api.updateRR(params.guildId, {
        remove_role_message_id: messageId,
        remove_role_emoji: emoji,
      });
      setConfig({
        ...config,
        roles: config.roles.filter((r: any) => !(String(r.message_id) === String(messageId) && r.emoji === emoji))
      });
      toast.success("Reaction role removed");
    } catch {
      toast.error("Failed to remove reaction role");
    } finally {
      setLoadingAction(false);
    }
  };

  const formatColor = (decimal: number) => {
    if (!decimal || decimal === 0) return "#94a3b8";
    return `#${decimal.toString(16).padStart(6, '0')}`;
  };

  // One card per message, however many reactions it has.
  const groups: [string, any[]][] = Object.entries(
    (config.roles as any[]).reduce((all: Record<string, any[]>, rr: any) => {
      (all[String(rr.message_id)] ||= []).push(rr);
      return all;
    }, {}),
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCcw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-site-ink flex items-center gap-2">
            <MousePointer2 className="h-6 w-6 text-primary" />
            Reaction Roles
          </h2>
          <p className="text-site-muted mt-1">Allow members to self-assign roles by reacting to a message.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-site-card border border-site-ink/10 rounded-3xl overflow-hidden shadow-xl p-8 space-y-8">
            
            {/* DM Toggle */}
            <div className="flex items-center justify-between p-6 bg-site-card/40 rounded-2xl border border-site-ink/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 text-primary rounded-xl"><BellRing className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-lg font-black text-site-ink">DM Notifications</h3>
                  <p className="text-sm text-site-muted mt-1">Send a DM when a user gets/loses a role.</p>
                </div>
              </div>
              <Switch
                checked={config.dm_enabled}
                onCheckedChange={toggleDM}
                className="scale-125"
              />
            </div>

            {/* Add New */}
            <div className="pt-6 border-t border-site-ink/10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary"><Plus className="h-5 w-5" /></div>
                <h4 className="font-bold text-site-ink text-base">Create New Reaction Role</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-site-muted">Channel of the message (needed if the message isn&apos;t an Zevion panel yet)</label>
                  <select
                    value={newRR.channel_id}
                    onChange={(e) => setNewRR({ ...newRR, channel_id: e.target.value })}
                    className="w-full h-12 rounded-md bg-site-card/50 border border-site-ink/10 px-3 text-sm text-site-ink"
                  >
                    <option value="">Select a channel...</option>
                    {channels.map((c: any) => <option key={c.id} value={c.id}>#{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-site-muted">Message ID</label>
                  <Input
                    placeholder="e.g. 1234567890"
                    value={newRR.message_id}
                    onChange={(e) => setNewRR({ ...newRR, message_id: e.target.value })}
                    className="bg-site-card/50 border-site-ink/10 h-12"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-site-muted">Emoji</label>
                  <Input
                    placeholder="e.g. ✅ or custom emoji"
                    value={newRR.emoji}
                    onChange={(e) => setNewRR({ ...newRR, emoji: e.target.value })}
                    className="bg-site-card/50 border-site-ink/10 h-12"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-site-muted">Role to Assign</label>
                  <Select
                    value={newRR.role_id || ""}
                    onValueChange={(val) => setNewRR({ ...newRR, role_id: val })}
                  >
                    <SelectTrigger className="w-full h-12 bg-site-card/50 border-site-ink/10">
                      <SelectValue placeholder="Select a role..." />
                    </SelectTrigger>
                    <SelectContent className="bg-site-card border-site-ink/10 max-h-[250px]">
                      {filteredRoles.map((role) => (
                        <SelectItem key={role.id} value={role.id} className="focus:bg-site-ink/10">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: formatColor(role.color) }} />
                            {role.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleAdd} disabled={loadingAction} className="w-full gap-2" variant="secondary">
                {loadingAction ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Add to Active Listeners
              </Button>
            </div>

            {/* Active roles */}
            <div className="pt-6 border-t border-site-ink/10 space-y-3">
              <h4 className="text-sm font-bold text-site-ink flex items-center gap-2">
                <MousePointer2 className="h-5 w-5 text-primary" /> Active Reaction Roles
              </h4>

              {config.roles.length === 0 ? (
                <div className="text-center p-8 bg-site-card/20 rounded-2xl border border-dashed border-site-ink/15">
                  <p className="text-sm text-site-faint italic">No reaction roles configured.</p>
                </div>
              ) : (
                groups.map(([messageId, items]) => (
                  <div key={messageId} className="rounded-xl border border-site-ink/10 bg-site-card/40 overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-site-ink/10">
                      <div>
                        <span className="text-sm font-bold text-site-ink">{items[0].channel_name ? `#${items[0].channel_name}` : "Unknown channel"}</span>
                        <span className="block text-xs font-mono text-site-faint">{messageId}</span>
                      </div>
                      <span className="text-xs font-bold text-site-muted">{items.length} role{items.length === 1 ? "" : "s"}</span>
                    </div>
                    <div className="divide-y divide-site-ink/10">
                      {items.map((rr: any) => {
                        const roleName = filteredRoles.find(r => String(r.id) === String(rr.role_id))?.name || rr.name || "Unknown Role";
                        const custom = /^<(a?):\w+:(\d+)>$/.exec(rr.emoji);
                        if (editing && editing.message_id === messageId && editing.old_emoji === rr.emoji) {
                          return (
                            <div key={rr.emoji} className="flex flex-wrap items-center gap-2 px-4 py-3">
                              <Input aria-label="Emoji" value={editing.emoji} onChange={(e) => setEditing({ ...editing, emoji: e.target.value })} className="h-10 w-40 bg-site-card/50 border-site-ink/10" />
                              <select aria-label="Role" value={editing.role_id} onChange={(e) => setEditing({ ...editing, role_id: e.target.value })} className="h-10 flex-1 min-w-[10rem] rounded-md bg-site-card border border-site-ink/10 px-3 text-sm text-site-ink">
                                <option value="">Select a role...</option>
                                {filteredRoles.map((role) => <option key={role.id} value={String(role.id)}>{role.name}</option>)}
                              </select>
                              <Button size="sm" onClick={saveEdit} disabled={loadingAction}>Save</Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditing(null)} disabled={loadingAction}>Cancel</Button>
                            </div>
                          );
                        }
                        return (
                          <div key={rr.emoji} className="flex items-center justify-between px-4 py-2">
                            <div className="flex items-center gap-4">
                              <span className="w-8 text-center text-lg">
                                {custom
                                  // eslint-disable-next-line @next/next/no-img-element
                                  ? <img src={`https://cdn.discordapp.com/emojis/${custom[2]}.${custom[1] ? "gif" : "png"}`} alt="emoji" className="inline h-6 w-6" />
                                  : rr.emoji}
                              </span>
                              <span className="text-sm font-medium text-primary">{roleName}</span>
                            </div>
                            <div className="flex items-center gap-1">
                            <Button variant="ghost" size="sm" aria-label={`Edit ${roleName}`} onClick={() => setEditing({ message_id: messageId, old_emoji: rr.emoji, emoji: rr.emoji, role_id: String(rr.role_id) })} disabled={loadingAction} className="text-site-ink hover:bg-site-ink/10 h-8 w-8 p-0">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" aria-label={`Remove ${roleName}`} onClick={() => handleDelete(messageId, rr.emoji)} disabled={loadingAction} className="text-site-ink hover:bg-site-ink/10 h-8 w-8 p-0">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <ReactionRolesCopy guildId={params.guildId} panels={groups.length} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-[0.03] group-hover:scale-110 transition-transform">
              <MousePointer2 className="h-32 w-32 text-primary" />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-bold text-site-ink">Usage Guide</h3>
            </div>
            <ul className="text-xs text-site-faint space-y-2">
              <li>• The bot must have access to the message you specify.</li>
              <li>• The bot role must be above the role being assigned.</li>
              <li>• The bot auto-reacts to the message once added.</li>
              <li>• Users react to get the role, un-react to remove it.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
