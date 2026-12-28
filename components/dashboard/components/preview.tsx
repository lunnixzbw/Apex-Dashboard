"use client";

import React, { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { Action, Block, ButtonItem, SelectBlock } from "@/lib/component-design";

// A close copy of how Discord draws Components V2, so what you build is what gets sent.

const SAMPLE: Record<string, string> = {
  user: "@Ac", mention: "@Ac", username: "ac", user_name: "ac", user_nick: "Ac",
  server: "Your Server", server_name: "Your Server", membercount: "128", server_membercount: "128",
  boosts: "14", category: "Support", selected: "#general",
};
const PLACEHOLDER_IMAGE = "/logo.png";
export const fillSample = (value: string) =>
  String(value || "").replace(/\{([a-z0-9._]+)\}/gi, (match, key) => {
    const k = key.toLowerCase();
    if (/(avatar|icon|banner)$/.test(k)) return PLACEHOLDER_IMAGE;
    return k in SAMPLE ? SAMPLE[k] : match;
  });

const safeUrl = (value: string) => {
  const url = fillSample(value);
  return /^https?:\/\/|^\//i.test(url) ? url : "";
};

export function EmojiIcon({ value, className = "h-4 w-4" }: { value?: string; className?: string }) {
  const custom = /^<(a?):(\w+):(\d+)>$/.exec((value || "").trim());
  if (custom) return <img src={`https://cdn.discordapp.com/emojis/${custom[3]}.${custom[1] ? "gif" : "png"}`} alt={custom[2]} className={`inline-block object-contain ${className}`} />;
  return value ? <span>{value}</span> : null;
}

// ───────── markdown (the parts Discord supports in messages) ─────────
const INLINE = /(<a?:\w+:\d+>|\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|<@&?\d+>|<#\d+>|@[A-Za-z]\w*|#[a-z][\w-]*)/g;

function inline(text: string): React.ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part;
    if (/^<a?:/.test(part)) return <EmojiIcon key={i} value={part} className="h-[1.25em] w-[1.25em] align-text-bottom" />;
    if (part.startsWith("**")) return <strong key={i} className="font-bold">{inline(part.slice(2, -2))}</strong>;
    if (part.startsWith("__")) return <u key={i}>{inline(part.slice(2, -2))}</u>;
    if (part.startsWith("~~")) return <s key={i}>{inline(part.slice(2, -2))}</s>;
    if (part.startsWith("`")) return <code key={i} className="rounded bg-[#1e1f22] px-1 text-[0.85em]">{part.slice(1, -1)}</code>;
    if (part.startsWith("*") || part.startsWith("_")) return <em key={i}>{inline(part.slice(1, -1))}</em>;
    const link = /^\[([^\]]+)\]\((.+)\)$/.exec(part);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-[#00a8fc] hover:underline">{link[1]}</a>;
    return <span key={i} className="rounded bg-[#5865f2]/30 px-0.5 text-[#c9cdfb]">{/^<#/.test(part) ? "#channel" : /^<@/.test(part) ? "@mention" : part}</span>;
  });
}

function Markdown({ text }: { text: string }) {
  return (
    <div className="whitespace-pre-wrap break-words text-[14px] leading-[1.375] text-[#dbdee1]">
      {fillSample(text).split("\n").map((line, i) => {
        let m: RegExpExecArray | null;
        if ((m = /^(#{1,3}) (.*)/.exec(line))) {
          const size = ["text-2xl", "text-xl", "text-base"][m[1].length - 1];
          return <div key={i} className={`${size} mb-0.5 mt-1 font-bold text-[#f2f3f5]`}>{inline(m[2])}</div>;
        }
        if ((m = /^-# (.*)/.exec(line))) return <div key={i} className="text-xs text-[#949ba4]">{inline(m[1])}</div>;
        if ((m = /^> (.*)/.exec(line))) return <div key={i} className="border-l-4 border-[#4e5058] pl-3">{inline(m[1])}</div>;
        if ((m = /^\s*[-*] (.*)/.exec(line))) return <div key={i} className="pl-3">• {inline(m[1])}</div>;
        return <div key={i} className="min-h-[1.375em]">{inline(line)}</div>;
      })}
    </div>
  );
}

// ───────── components ─────────
const BUTTON_COLOURS = { primary: "bg-[#5865f2]", secondary: "bg-[#4e5058]", success: "bg-[#248046]", danger: "bg-[#da373c]", link: "bg-[#4e5058]" };

interface Reply { text: string; ephemeral: boolean }
type Run = (action: Action | undefined) => void;

function PreviewButton({ button, run }: { button: ButtonItem; run: Run }) {
  if (!button.label && !button.emoji) return null;
  return (
    <button type="button" disabled={button.disabled} onClick={() => button.style !== "link" && run(button.action)}
      className={`${BUTTON_COLOURS[button.style]} flex h-8 items-center gap-1.5 rounded-lg px-4 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-50`}>
      <EmojiIcon value={button.emoji} />
      {button.label && <span>{fillSample(button.label)}</span>}
      {button.style === "link" && <ExternalLink className="h-3.5 w-3.5" />}
    </button>
  );
}

function PreviewSelect({ select, run }: { select: SelectBlock; run: Run }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-[400px]">
      <button type="button" onClick={() => setOpen(!open)} className="flex h-10 w-full items-center justify-between rounded-lg border border-[#3f4147] bg-[#1e1f22] px-3 text-sm text-[#949ba4]">
        <span className="truncate">{fillSample(select.placeholder) || "Make a selection"}</span>
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1 overflow-hidden rounded-lg border border-[#3f4147] bg-[#2b2d31]">
          {select.kind === "string"
            ? (select.options || []).filter((o) => o.label).map((o) => (
              <button type="button" key={o.id} onClick={() => { setOpen(false); run(o.action); }} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-[#35373c]">
                <EmojiIcon value={o.emoji} className="h-5 w-5" />
                <span><span className="block text-sm font-medium text-[#f2f3f5]">{fillSample(o.label)}</span>
                  {o.description && <span className="block text-xs text-[#949ba4]">{fillSample(o.description)}</span>}</span>
              </button>
            ))
            : <button type="button" onClick={() => { setOpen(false); run(select.action); }} className="w-full px-3 py-2 text-left text-sm text-[#dbdee1] hover:bg-[#35373c]">Pick a {select.kind}</button>}
        </div>
      )}
    </div>
  );
}

function PreviewBlock({ block, run }: { block: Block; run: Run }) {
  switch (block.type) {
    case "text": return block.content.trim() ? <Markdown text={block.content} /> : null;
    case "separator": return <div className={`${block.large ? "py-2" : "py-0.5"}`}><div className={block.divider ? "h-px bg-[#4e5058]/60" : "h-px"} /></div>;
    case "gallery": {
      const items = block.items.filter((i) => safeUrl(i.url));
      return items.length ? (
        <div className={`grid gap-1 overflow-hidden rounded-lg ${items.length > 1 ? "grid-cols-2" : ""}`}>
          {items.map((i, n) => <img key={n} src={safeUrl(i.url)} alt={i.description} className={`max-h-72 w-full object-cover ${i.spoiler ? "blur-xl" : ""}`} />)}
        </div>
      ) : null;
    }
    case "section": {
      if (!block.content.trim()) return null;
      const thumb = safeUrl(block.thumbnail);
      return (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1"><Markdown text={block.content} /></div>
          {block.accessory === "button" ? <PreviewButton button={block.button} run={run} />
            : thumb && <img src={thumb} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />}
        </div>
      );
    }
    case "buttons": return <div className="flex flex-wrap gap-2">{block.buttons.map((b) => <PreviewButton key={b.id} button={b} run={run} />)}</div>;
    case "select": return <PreviewSelect select={block} run={run} />;
    case "tickets": return <div className="rounded-lg border border-dashed border-[#4e5058] px-3 py-2 text-xs text-[#949ba4]">Your ticket category buttons or dropdown appear here</div>;
    case "container": return (
      <div className="space-y-2 rounded-lg border border-[#3f4147] bg-[#2b2d31] p-4" style={block.color ? { borderLeft: `4px solid ${block.color}` } : undefined}>
        <div className={`space-y-2 ${block.spoiler ? "blur-sm hover:blur-none" : ""}`}>
          {block.blocks.map((b, i) => <PreviewBlock key={i} block={b} run={run} />)}
        </div>
      </div>
    );
    default: return null;
  }
}

export function ComponentPreview({ blocks }: { blocks: Block[] }) {
  const [reply, setReply] = useState<Reply | null>(null);
  const run: Run = (action) => {
    if (!action || action.type === "none") return setReply({ text: "Nothing happens. Give it an action to reply or change a role.", ephemeral: true });
    const verb = { reply: "", role_toggle: "Role added or removed.", role_add: "Role added.", role_remove: "Role removed." }[action.type];
    setReply({ text: action.message || verb || "Done.", ephemeral: action.ephemeral !== false });
  };
  return (
    <div className="rounded-2xl bg-[#313338] p-4">
      <div className="flex gap-3">
        <img src={PLACEHOLDER_IMAGE} alt="" className="h-10 w-10 shrink-0 rounded-full bg-[#1e1f22] object-cover" />
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="text-sm font-semibold text-white">Zevion</span>
            <span className="rounded bg-[#5865f2] px-1 text-[10px] font-semibold text-white">APP</span>
          </div>
          <div className="space-y-2">
            {blocks.length ? blocks.map((b, i) => <PreviewBlock key={i} block={b} run={run} />)
              : <p className="text-sm text-[#949ba4]">Add a component to see it here.</p>}
          </div>
        </div>
      </div>
      {reply && (
        <div className={`mt-3 rounded-lg p-3 ${reply.ephemeral ? "bg-[#5865f2]/10" : "bg-[#2b2d31]"}`}>
          <Markdown text={reply.text} />
          <p className="mt-1 text-[11px] text-[#949ba4]">
            {reply.ephemeral ? "Only you can see this" : "Everyone can see this"} ·{" "}
            <button type="button" onClick={() => setReply(null)} className="text-[#00a8fc] hover:underline">Dismiss message</button>
          </p>
        </div>
      )}
    </div>
  );
}
