import React from "react";
import { Star } from "lucide-react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";

const FeedbackForm = dynamic(() => import("@/components/dashboard/feedback-form").then((mod) => mod.FeedbackForm), {
  loading: () => <div className="h-96 w-full animate-pulse bg-site-ink/[0.02] rounded-3xl" />,
});

export default async function FeedbackPage({ params }: { params: { guildId: string } }) {
  const [feedback, channels] = await Promise.all([api.getFeedback(params.guildId), api.getChannels(params.guildId)]);
  if (!feedback) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-site-ink flex items-center gap-2">
          <Star className="h-6 w-6 text-primary" />
          Feedback
        </h2>
        <p className="text-site-muted mt-1">Collect star reviews from your members.</p>
      </div>
      <FeedbackForm initialConfig={feedback} channels={channels} guildId={params.guildId} />
    </div>
  );
}
