import type { Metadata } from "next";
import { H1, Lead, Note } from "@/components/docs/prose";
import { VariablesAccordion, type VarCategory } from "@/components/docs/variables-accordion";
import { BRAND, docsHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Variables",
  description: `Every placeholder/variable ${BRAND} supports, grouped by category, in one place.`,
  alternates: { canonical: docsHref("/variables") },
};

const memberRows = (prefix: string, who: string): VarCategory["rows"] => [
  { key: `{${prefix}}`, desc: `Mentions ${who}.` },
  { key: `{${prefix}name}`, desc: `${who[0].toUpperCase() + who.slice(1)}'s username.` },
  { key: `{${prefix}tag}`, desc: "Their username, formatted as a tag." },
  { key: `{${prefix}id}`, desc: "Their user ID." },
  { key: `{${prefix}avatar}`, desc: "Their avatar URL." },
  { key: `{${prefix}banner}`, desc: "Their profile banner URL, if they have one." },
  { key: `{${prefix}nickname}`, desc: "Their nickname in this server (falls back to username)." },
  { key: `{${prefix}createdat}`, desc: "When their Discord account was created (Unix timestamp)." },
  { key: `{${prefix}joindate}`, desc: "When they joined this server (Unix timestamp)." },
  { key: `{${prefix}boostingsince}`, desc: "When they started boosting this server, if they are." },
  { key: `{${prefix}roles}`, desc: "A list of their roles, mentioned." },
  { key: `{${prefix}rolecount}`, desc: "How many roles they have." },
  { key: `{${prefix}toprole}`, desc: "Their highest role, mentioned." },
  { key: `{${prefix}status}`, desc: "Their online status." },
  { key: `{${prefix}isbot}`, desc: "Yes/No — whether they're a bot account." },
  { key: `{${prefix}accountage}`, desc: "How old their Discord account is." },
];

const CATEGORIES: VarCategory[] = [
  {
    id: "server",
    title: "Server Variables",
    availability: "Welcome, Farewell, Boost Thank-You, Ticket Welcome Message, Join DM, Auto Ping, Dashboard Embed Creator.",
    rows: [
      { key: "{servericon}", desc: "Server icon URL" },
      { key: "{serverbanner}", desc: "Server banner URL" },
      { key: "{serversplash}", desc: "Server splash URL" },
      { key: "{serverdiscoverysplash}", desc: "Server discovery splash URL" },
      { key: "{servermembercount}", desc: "Total server member count" },
      { key: "{servervanity}", desc: "The server's vanity URL" },
      { key: "{servername}", desc: "Name of the server" },
      { key: "{serverid}", desc: "ID of the server" },
      { key: "{boostcount}", desc: "Total number of boosts" },
      { key: "{boostercount}", desc: "Total number of boosters" },
      { key: "{boostlevel}", desc: "Current boost tier" },
      { key: "{serverowner}", desc: "Mentions the server owner" },
      { key: "{serverownerid}", desc: "Server owner's ID" },
      { key: "{serverdescription}", desc: "The server's description" },
      { key: "{serverchannelcount}", desc: "Total channel count" },
      { key: "{servertextchannelcount}", desc: "Total text channel count" },
      { key: "{servervoicechannelcount}", desc: "Total voice channel count" },
      { key: "{servercategorycount}", desc: "Total category count" },
      { key: "{serverrolecount}", desc: "Total role count" },
      { key: "{serveremojicount}", desc: "Total emoji count" },
      { key: "{serverstickercount}", desc: "Total sticker count" },
      { key: "{servercreatedat}", desc: "Timestamp of server creation" },
      { key: "{serververificationlevel}", desc: "Server verification level" },
      { key: "{servernsfw}", desc: "Server NSFW level" },
      { key: "{servermaxmembers}", desc: "Maximum members allowed" },
      { key: "{servermaxpresences}", desc: "Maximum presences allowed" },
      { key: "{servermaxvideochannels}", desc: "Maximum video channel users" },
      { key: "{serverpreferredlocale}", desc: "Preferred locale of the server" },
      { key: "{servermfaenabled}", desc: "MFA enabled status" },
      { key: "{serverexplicit}", desc: "Explicit content filter level" },
      { key: "{serverfeatures}", desc: "List of server features" },
      { key: "{serverafkchannel}", desc: "Mentions the AFK channel" },
      { key: "{serverafktimeout}", desc: "AFK timeout duration" },
      { key: "{serversystemchannel}", desc: "Mentions the system channel" },
      { key: "{serverruleschannel}", desc: "Mentions the rules channel" },
      { key: "{serverpublicupdateschannel}", desc: "Mentions the public updates channel" },
    ],
  },
  {
    id: "user",
    title: "User Variables",
    note: "The member an event is about — e.g. the person who just joined, left, or boosted.",
    availability: "Welcome, Farewell, Boost Thank-You, Ticket Welcome Message, Join DM, Auto Ping, Dashboard Embed Creator.",
    rows: memberRows("user", "the member"),
  },
  {
    id: "author",
    title: "Author Variables",
    note: "Whoever triggered the action — e.g. the staff member running a command.",
    availability: "Reserved for custom commands/logs where an invoker is known.",
    rows: memberRows("author", "the person who ran this"),
  },
  {
    id: "target",
    title: "Target Variables",
    note: "Whoever an action is directed at — e.g. who a moderation command targets.",
    availability: "Reserved for moderation logs/messages where a target is known.",
    rows: memberRows("target", "the target member"),
  },
  {
    id: "channel",
    title: "Channel & Thread Variables",
    availability: "Ticket Welcome Message, Dashboard Embed Creator.",
    rows: [
      { key: "{channel}", desc: "Mentions the channel" },
      { key: "{channelname}", desc: "Channel name" },
      { key: "{channelid}", desc: "Channel ID" },
      { key: "{channeltype}", desc: "Channel type (Text, Voice, Forum, etc.)" },
      { key: "{channeltopic}", desc: "The channel's topic" },
      { key: "{channelnsfw}", desc: "Yes/No — whether the channel is age-restricted" },
      { key: "{channelcreatedat}", desc: "Timestamp of channel creation" },
      { key: "{channelcategory}", desc: "The channel's parent category name" },
      { key: "{channelposition}", desc: "The channel's position in the list" },
      { key: "{channelslowmode}", desc: "Slowmode delay, in seconds" },
      { key: "{threadname}", desc: "Thread name (threads only)" },
      { key: "{threadid}", desc: "Thread ID" },
      { key: "{threadowner}", desc: "Mentions whoever started the thread" },
      { key: "{threadarchived}", desc: "Yes/No — whether the thread is archived" },
      { key: "{threadlocked}", desc: "Yes/No — whether the thread is locked" },
      { key: "{threadmembercount}", desc: "Members in the thread" },
      { key: "{threadparent}", desc: "Mentions the thread's parent channel" },
    ],
  },
  {
    id: "message",
    title: "Message Variables",
    availability: "Reserved for log messages/transcripts where a specific message is known.",
    rows: [
      { key: "{message}", desc: "The message's text content" },
      { key: "{messageid}", desc: "Message ID" },
      { key: "{messageauthor}", desc: "Mentions whoever sent it" },
      { key: "{messagechannel}", desc: "Mentions the channel it was sent in" },
      { key: "{messagelink}", desc: "A jump link to the message" },
      { key: "{messagecreatedat}", desc: "Timestamp the message was sent" },
      { key: "{messageattachmentcount}", desc: "Number of attachments" },
      { key: "{messageattachmenturl}", desc: "URL of the first attachment" },
      { key: "{messageeditedat}", desc: "Timestamp it was last edited, if ever" },
      { key: "{messagereactioncount}", desc: "Total reactions on the message" },
    ],
  },
  {
    id: "role",
    title: "Role Variables",
    availability: "Reserved for role-related logs and messages where a specific role is known.",
    rows: [
      { key: "{role}", desc: "Mentions the role" },
      { key: "{rolename}", desc: "Role name" },
      { key: "{roleid}", desc: "Role ID" },
      { key: "{rolecolor}", desc: "Role color, as a hex code" },
      { key: "{rolemembercount}", desc: "Members with the role" },
      { key: "{rolecreatedat}", desc: "Timestamp of role creation" },
      { key: "{rolehoisted}", desc: "Yes/No — whether it's displayed separately" },
      { key: "{rolemanaged}", desc: "Yes/No — whether it's managed by an integration/bot" },
      { key: "{rolementionable}", desc: "Yes/No — whether anyone can mention it" },
      { key: "{roleposition}", desc: "The role's position in the hierarchy" },
    ],
  },
  {
    id: "emoji",
    title: "Emoji Variables",
    availability: "Reserved for emoji-related logs and messages where a specific emoji is known.",
    rows: [
      { key: "{emoji}", desc: "The usable emoji itself" },
      { key: "{emojiname}", desc: "Emoji name" },
      { key: "{emojiid}", desc: "Emoji ID" },
      { key: "{emojiurl}", desc: "Direct image URL of the emoji" },
      { key: "{emojianimated}", desc: "Yes/No — whether it's animated" },
      { key: "{emojicreatedat}", desc: "Timestamp of emoji creation" },
    ],
  },
  {
    id: "invite",
    title: "Invite Variables",
    note: "Powered by Zevion's invite tracking — available wherever an invite/inviter is known.",
    availability: "Invite join/leave logs.",
    rows: [
      { key: "{invitecode}", desc: "The invite code used" },
      { key: "{inviter}", desc: "Mentions whoever owns the invite" },
      { key: "{invitername}", desc: "The inviter's username" },
      { key: "{inviteruses}", desc: "The inviter's all-time invite count on this server" },
      { key: "{inviteuses}", desc: "How many times this specific invite has been used" },
      { key: "{invitemaxuses}", desc: "The invite's max-use limit (0 = unlimited)" },
      { key: "{inviteexpiresat}", desc: "When the invite expires, if ever" },
      { key: "{invitetemporary}", desc: "Yes/No — grants temporary membership" },
      { key: "{invitechannel}", desc: "Mentions the channel the invite leads to" },
    ],
  },
  {
    id: "misc",
    title: "Time, Date & Misc Variables",
    availability: "Welcome, Farewell, Boost Thank-You, Join DM, Auto Ping, Dashboard Embed Creator.",
    rows: [
      { key: "{time}", desc: "The current time (UTC)" },
      { key: "{date}", desc: "Today's date" },
      { key: "{timestamp}", desc: "The current Unix timestamp" },
      { key: "{day}", desc: "Day of the month" },
      { key: "{month}", desc: "Current month (1-12)" },
      { key: "{year}", desc: "Current year" },
      { key: "{botname}", desc: "Zevion's current display name" },
      { key: "{botavatar}", desc: "Zevion's avatar URL" },
      { key: "{botid}", desc: "Zevion's user ID" },
      { key: "{botping}", desc: "Zevion's current gateway ping, in ms" },
    ],
  },
];

export default function VariablesDoc() {
  return (
    <>
      <H1>Variables</H1>
      <Lead>Every placeholder {BRAND} supports, grouped by category. Click any variable to copy it.</Lead>

      <Note>
        You&apos;ll notice two different styles in the dashboard: most features (listed below) use flat names like{" "}
        <code className="rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink">{"{servericon}"}</code>, while the <b>Embed Creator</b> also keeps its original dotted names, like{" "}
        <code className="rounded-md border border-site-ink/10 bg-site-ink/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-site-ink">{"{server.icon}"}</code>, working side by side with the flat ones. That&apos;s not a typo — they&apos;re two naming styles for the same underlying values, kept for backward compatibility. Each category below also notes which feature(s) it currently works in.
      </Note>

      <VariablesAccordion categories={CATEGORIES} />
    </>
  );
}
