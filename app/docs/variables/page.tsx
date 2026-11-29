import type { Metadata } from "next";
import { H1, Lead, H2, P, VarTable, Note } from "@/components/docs/prose";
import { BRAND, docsHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Variables",
  description: `Every placeholder/variable ${BRAND} supports, grouped by feature, in one place.`,
  alternates: { canonical: docsHref("/variables") },
};

export default function VariablesDoc() {
  return (
    <>
      <H1>Variables</H1>
      <Lead>Every placeholder {BRAND} supports across every feature, so you don&apos;t have to hunt through each setup menu to find them.</Lead>

      <Note>
        You&apos;ll notice two different styles below: most features use <code className="rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink">{"{snake_case}"}</code> (like <code className="rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink">{"{server_icon}"}</code>), while the dashboard&apos;s <b>Embed Creator</b> uses dotted names (like <code className="rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink">{"{server.icon}"}</code>). That&apos;s not a typo — they&apos;re two separate systems built independently, each with its own set of variables, so the syntax isn&apos;t shared between them. Always use the exact variables listed for the feature you&apos;re editing; variables from one feature won&apos;t work in another.
      </Note>

      <H2>Welcome Messages</H2>
      <P>Used in the welcome message shown when a member joins.</P>
      <VarTable rows={[
        { key: "{mention}", desc: "Mentions the new member (e.g. @UserName)." },
        { key: "{user}", desc: "The member's username." },
        { key: "{user_nick}", desc: "The member's nickname in the server." },
        { key: "{avatar}", desc: "The member's avatar URL." },
        { key: "{joindate}", desc: "The date they joined the server." },
        { key: "{user_createdate}", desc: "The date their Discord account was created." },
        { key: "{server}", desc: "The server's name." },
        { key: "{count}", desc: "The server's total member count." },
        { key: "{server_icon}", desc: "The server's icon URL." },
      ]} />

      <H2>Farewell Messages</H2>
      <P>Used in the farewell message shown when a member leaves. Same variables as Welcome Messages above.</P>
      <VarTable rows={[
        { key: "{mention}", desc: "Mentions the member who left." },
        { key: "{user}", desc: "Their username." },
        { key: "{user_nick}", desc: "Their nickname in the server." },
        { key: "{avatar}", desc: "Their avatar URL." },
        { key: "{joindate}", desc: "The date they originally joined." },
        { key: "{user_createdate}", desc: "The date their Discord account was created." },
        { key: "{server}", desc: "The server's name." },
        { key: "{count}", desc: "The server's total member count (after they left)." },
        { key: "{server_icon}", desc: "The server's icon URL." },
      ]} />

      <H2>Boost Thank-You Messages</H2>
      <P>Used in the message posted when a member boosts the server.</P>
      <VarTable rows={[
        { key: "{user}", desc: "Mentions the member who boosted." },
        { key: "{mention}", desc: "Same as {user} — mentions the booster." },
        { key: "{username}", desc: "The booster's username." },
        { key: "{avatar}", desc: "The booster's avatar URL." },
        { key: "{server}", desc: "The server's name." },
        { key: "{server_icon}", desc: "The server's icon URL." },
        { key: "{boosts}", desc: "The server's total current boost count." },
        { key: "{level}", desc: "The server's current boost (Nitro) level." },
      ]} />

      <H2>Join DM</H2>
      <P>Used in the private DM sent to new members (Premium feature).</P>
      <VarTable rows={[
        { key: "{user}", desc: "Mentions the new member." },
        { key: "{username}", desc: "The new member's username." },
        { key: "{server}", desc: "The server's name." },
        { key: "{membercount}", desc: "The server's total member count." },
      ]} />

      <H2>Auto Ping</H2>
      <P>Used in the per-channel custom message posted alongside the ping when a member joins.</P>
      <VarTable rows={[
        { key: "{mention}", desc: "Mentions the new member. If omitted, the ping is still added in front of your message automatically." },
        { key: "{user}", desc: "The new member's username." },
        { key: "{server}", desc: "The server's name." },
        { key: "{count}", desc: "The server's total member count." },
      ]} />

      <H2>Ticket Welcome Message</H2>
      <P>Used in the title and message shown when a member opens a support ticket.</P>
      <VarTable rows={[
        { key: "{user}", desc: "Mentions the member who opened the ticket." },
        { key: "{username}", desc: "Their username." },
        { key: "{category}", desc: "The ticket's category name." },
        { key: "{server}", desc: "The server's name." },
      ]} />

      <H2>YouTube Notifications</H2>
      <P>Used in the custom message posted when a tracked YouTube channel uploads.</P>
      <VarTable rows={[
        { key: "{role}", desc: "Mentions the notification role, if one is set." },
        { key: "{channel}", desc: "The YouTube channel's name." },
        { key: "{title}", desc: "The video/short/stream's title." },
        { key: "{type}", desc: "The upload type — video, short, or live stream." },
        { key: "{url}", desc: "A link to the upload." },
      ]} />

      <H2>Dashboard Embed Creator</H2>
      <P>Used when building a custom embed to send from the dashboard. These use dotted names instead of underscores — see the note above.</P>
      <VarTable rows={[
        { key: "{user}", desc: "Mentions you (the person sending the embed)." },
        { key: "{user.name}", desc: "Your username." },
        { key: "{user.id}", desc: "Your user ID." },
        { key: "{user.avatar}", desc: "Your avatar link (for image fields)." },
        { key: "{server}", desc: "The server's name." },
        { key: "{server.id}", desc: "The server's ID." },
        { key: "{server.icon}", desc: "The server's icon link (for image fields)." },
        { key: "{server.members}", desc: "The server's member count." },
        { key: "{server.boosts}", desc: "The server's boost count." },
        { key: "{server.owner}", desc: "Mentions the server owner." },
        { key: "{channel}", desc: "Mentions the channel the embed is sent in." },
        { key: "{channel.name}", desc: "That channel's name." },
        { key: "{date}", desc: "Today's date." },
        { key: "{time}", desc: "The current time (UTC)." },
      ]} />
    </>
  );
}
