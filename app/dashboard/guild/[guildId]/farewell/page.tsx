import React from "react";
import { LogOut } from "lucide-react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";

const FarewellForm = dynamic(() => import("@/components/dashboard/farewell-form").then((mod) => mod.FarewellForm), {
  loading: () => <div className="h-96 w-full animate-pulse bg-site-ink/[0.02] rounded-3xl" />,
});

export default async function FarewellPage({ params }: { params: { guildId: string } }) {
  const [farewell, channels] = await Promise.all([api.getFarewell(params.guildId), api.getChannels(params.guildId)]);
  if (!farewell) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-site-ink flex items-center gap-2">
          <LogOut className="h-6 w-6 text-primary" />
          Farewell
        </h2>
        <p className="text-site-muted mt-1">Say goodbye when someone leaves your server.</p>
      </div>
      <FarewellForm initialConfig={farewell} channels={channels} guildId={params.guildId} />
    </div>
  );
}
