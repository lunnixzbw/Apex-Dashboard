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

import React from "react";
import { SmilePlus } from "lucide-react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import { MessageStyle } from "@/components/dashboard/components/design-editor";

const WelcomeForm = dynamic(() => import("@/components/dashboard/welcome-form").then(mod => mod.WelcomeForm), {
  loading: () => <div className="h-96 w-full animate-pulse bg-site-ink/[0.02] rounded-3xl" />
});

export default async function WelcomePage({ params }: { params: { guildId: string } }) {
  const [welcomeData, channelsData] = await Promise.all([
    api.getWelcome(params.guildId),
    api.getChannels(params.guildId)
  ]);

  if (!welcomeData) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-site-ink flex items-center gap-2">
            <SmilePlus className="h-6 w-6 text-primary" />
            Welcomer
          </h2>
          <p className="text-site-muted mt-1">Greet new members to your server.</p>
        </div>
      </div>

      <WelcomeForm initialConfig={welcomeData} channels={channelsData} guildId={params.guildId} />

      {welcomeData.panel_id ? (
        <MessageStyle guildId={params.guildId} slot={`welcome:${welcomeData.panel_id}`} title="Welcome message style"
          starter={[{ type: "container", color: "", spoiler: false, blocks: [{ type: "section", content: "## Welcome {user}!\nYou are member #{membercount} of **{server}**.", accessory: "thumbnail", thumbnail: "{user_avatar}", button: { id: "starter01", style: "secondary", label: "Button", emoji: "", disabled: false } }] }]} />
      ) : (
        <p className="text-sm text-site-faint">Save your welcome settings once, then reload to build it with components.</p>
      )}
    </div>
  );
}
