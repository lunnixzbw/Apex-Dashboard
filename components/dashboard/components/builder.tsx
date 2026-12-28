"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { DiscordRole } from "@/types/api";
import {
  Action, ActionType, Block, BLOCK_NAMES, ButtonItem, ButtonStyle, MAX_COMPONENTS, MAX_TEXT,
  measure, newBlock, newButton, newOption, SelectBlock, SelectKind, SelectOption,
} from "@/lib/component-design";
import { EmojiIcon } from "./preview";

export const field = "w-full rounded-xl border border-site-ink/10 bg-site-card/40 px-3 py-2 text-sm text-site-ink outline-none focus:border-site-ink/30";
const lbl = "mb-1 block text-[11px] font-black uppercase tracking-widest text-site-faint";
const small = "inline-flex items-center gap-1 rounded-lg border border-site-ink/10 px-2.5 py-1.5 text-xs font-bold text-site-muted transition hover:bg-site-ink/10 hover:text-site-ink disabled:opacity-30";

const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-site-muted">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-current" />
    {label}
  </label>
);

const EmojiField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div>
    <span className={lbl}>Emoji</span>
    <div className="flex items-center gap-2">
      <input className={field} value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="<:name:id> or 🎫" />
      <EmojiIcon value={value} className="h-6 w-6" />
    </div>
  </div>
);

const ACTIONS: [ActionType, string][] = [
  ["none", "Do nothing"], ["reply", "Send a reply"], ["role_toggle", "Give or take a role"],
  ["role_add", "Give a role"], ["role_remove", "Remove a role"],
];

function ActionEditor({ action, roles, onChange }: { action?: Action; roles: DiscordRole[]; onChange: (a: Action) => void }) {
  const a: Action = action || { type: "none" };
  const isRole = a.type.startsWith("role_");
  return (
    <div className="space-y-2 rounded-xl bg-site-ink/[0.03] p-3">
      <span className={lbl}>When clicked</span>
      <select className={field} value={a.type} onChange={(e) => onChange({ ephemeral: true, message: "", ...a, type: e.target.value as ActionType })}>
        {ACTIONS.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
      </select>
      {isRole && (
        <select className={field} value={a.roleId || ""} onChange={(e) => onChange({ ...a, roleId: e.target.value })}>
          <option value="">Select a role…</option>
          {roles.map((r) => <option key={r.id} value={r.id}>@{r.name}</option>)}
        </select>
      )}
      {a.type !== "none" && (
        <>
          <textarea className={field} rows={2} maxLength={2000} value={a.message || ""} onChange={(e) => onChange({ ...a, message: e.target.value })}
            placeholder={isRole ? "Reply message (empty = default)" : "Reply message"} />
          <Toggle label="Ephemeral (only the person who clicked sees it)" checked={a.ephemeral !== false} onChange={(v) => onChange({ ...a, ephemeral: v })} />
        </>
      )}
    </div>
  );
}

function ButtonEditor({ button, roles, onChange }: { button: ButtonItem; roles: DiscordRole[]; onChange: (b: ButtonItem) => void }) {
  const set = (patch: Partial<ButtonItem>) => onChange({ ...button, ...patch });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div><span className={lbl}>Label</span><input className={field} maxLength={80} value={button.label} onChange={(e) => set({ label: e.target.value })} /></div>
        <div><span className={lbl}>Style</span>
          <select className={field} value={button.style} onChange={(e) => set({ style: e.target.value as ButtonStyle })}>
            <option value="primary">Blurple</option><option value="secondary">Grey</option><option value="success">Green</option>
            <option value="danger">Red</option><option value="link">Link</option>
          </select></div>
        <EmojiField value={button.emoji} onChange={(emoji) => set({ emoji })} />
      </div>
      {button.style === "link"
        ? <div><span className={lbl}>Link URL</span><input className={field} maxLength={512} value={button.url || ""} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" /></div>
        : <ActionEditor action={button.action} roles={roles} onChange={(action) => set({ action })} />}
      <Toggle label="Disabled (greyed out)" checked={button.disabled} onChange={(disabled) => set({ disabled })} />
    </div>
  );
}

// A collapsible row for one button or dropdown option.
function Item({ title, emoji, onRemove, children }: { title: string; emoji?: string; onRemove?: () => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-site-ink/10">
      <div className="flex items-center gap-2 px-3 py-2">
        <button type="button" onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-bold text-site-ink">
          <ChevronDown className={`h-4 w-4 shrink-0 transition ${open ? "" : "-rotate-90"}`} />
          <EmojiIcon value={emoji} /><span className="truncate">{title}</span>
        </button>
        {onRemove && <button type="button" onClick={onRemove} aria-label="Remove" className="text-site-faint hover:text-site-ink"><Trash2 className="h-4 w-4" /></button>}
      </div>
      {open && <div className="border-t border-site-ink/10 p-3">{children}</div>}
    </div>
  );
}

function SelectEditor({ block, roles, onChange }: { block: SelectBlock; roles: DiscordRole[]; onChange: (b: Block) => void }) {
  const set = (patch: Partial<SelectBlock>) => onChange({ ...block, ...patch });
  const options = block.options || [];
  const setOption = (i: number, patch: Partial<SelectOption>) => set({ options: options.map((o, n) => (n === i ? { ...o, ...patch } : o)) });
  const limit = block.kind === "string" ? Math.max(options.length, 1) : 25;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><span className={lbl}>Type</span>
          <select className={field} value={block.kind} onChange={(e) => set({ kind: e.target.value as SelectKind, options: options.length ? options : [newOption(1)] })}>
            <option value="string">Your own options</option><option value="user">Members</option><option value="role">Roles</option>
            <option value="channel">Channels</option><option value="mentionable">Members and roles</option>
          </select></div>
        <div><span className={lbl}>Placeholder</span><input className={field} maxLength={150} value={block.placeholder} onChange={(e) => set({ placeholder: e.target.value })} /></div>
        <div><span className={lbl}>Minimum picks</span><input type="number" min={0} max={limit} className={field} value={block.min} onChange={(e) => set({ min: Math.max(0, Math.min(limit, Number(e.target.value))) })} /></div>
        <div><span className={lbl}>Maximum picks</span><input type="number" min={1} max={limit} className={field} value={block.max} onChange={(e) => set({ max: Math.max(1, Math.min(limit, Number(e.target.value))) })} /></div>
      </div>
      {block.kind === "string" ? (
        <>
          {options.map((o, i) => (
            <Item key={o.id} title={o.label || "Option"} emoji={o.emoji} onRemove={options.length > 1 ? () => set({ options: options.filter((_, n) => n !== i) }) : undefined}>
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><span className={lbl}>Label</span><input className={field} maxLength={100} value={o.label} onChange={(e) => setOption(i, { label: e.target.value })} /></div>
                  <EmojiField value={o.emoji} onChange={(emoji) => setOption(i, { emoji })} />
                </div>
                <div><span className={lbl}>Description</span><input className={field} maxLength={100} value={o.description} onChange={(e) => setOption(i, { description: e.target.value })} /></div>
                <ActionEditor action={o.action} roles={roles} onChange={(action) => setOption(i, { action })} />
              </div>
            </Item>
          ))}
          <button type="button" className={small} disabled={options.length >= 25} onClick={() => set({ options: [...options, newOption(options.length + 1)] })}><Plus className="h-3 w-3" />Add option</button>
        </>
      ) : (
        <>
          <ActionEditor action={block.action} roles={roles} onChange={(action) => set({ action })} />
          <p className="text-[11px] text-site-faint">Use {"{selected}"} in the reply to show what was picked.</p>
        </>
      )}
    </div>
  );
}

function BlockEditor({ block, roles, ticket, onChange }: { block: Block; roles: DiscordRole[]; ticket: boolean; onChange: (b: Block) => void }) {
  switch (block.type) {
    case "text": return <textarea className={field} rows={4} maxLength={MAX_TEXT} value={block.content} onChange={(e) => onChange({ ...block, content: e.target.value })} placeholder="**Bold**, # Title, -# small text, {user}…" />;
    case "separator": return (
      <div className="flex gap-5">
        <Toggle label="Show line" checked={block.divider} onChange={(divider) => onChange({ ...block, divider })} />
        <Toggle label="Large space" checked={block.large} onChange={(large) => onChange({ ...block, large })} />
      </div>
    );
    case "gallery": return (
      <div className="space-y-2">
        {block.items.map((item, i) => {
          const set = (patch: Partial<typeof item>) => onChange({ ...block, items: block.items.map((x, n) => (n === i ? { ...x, ...patch } : x)) });
          return (
            <div key={i} className="space-y-2 rounded-xl border border-site-ink/10 p-3">
              <div className="flex gap-2">
                <input className={field} value={item.url} maxLength={512} onChange={(e) => set({ url: e.target.value })} placeholder="Image URL, {server_icon} or {user_avatar}" />
                <button type="button" aria-label="Remove image" className={small} onClick={() => onChange({ ...block, items: block.items.filter((_, n) => n !== i) })}><Trash2 className="h-3 w-3" /></button>
              </div>
              <input className={field} value={item.description} maxLength={200} onChange={(e) => set({ description: e.target.value })} placeholder="Description (optional)" />
              <Toggle label="Spoiler" checked={item.spoiler} onChange={(spoiler) => set({ spoiler })} />
            </div>
          );
        })}
        <button type="button" className={small} disabled={block.items.length >= 10} onClick={() => onChange({ ...block, items: [...block.items, { url: "", description: "", spoiler: false }] })}><Plus className="h-3 w-3" />Add image</button>
      </div>
    );
    case "section": return (
      <div className="space-y-3">
        <textarea className={field} rows={3} maxLength={MAX_TEXT} value={block.content} onChange={(e) => onChange({ ...block, content: e.target.value })} placeholder="Text on the left" />
        <div><span className={lbl}>On the right</span>
          <select className={field} value={block.accessory} onChange={(e) => onChange({ ...block, accessory: e.target.value as "thumbnail" | "button" })}>
            <option value="thumbnail">Thumbnail image</option><option value="button">Button</option>
          </select></div>
        {block.accessory === "thumbnail"
          ? <input className={field} value={block.thumbnail} maxLength={512} onChange={(e) => onChange({ ...block, thumbnail: e.target.value })} placeholder="Image URL or {user_avatar}" />
          : <ButtonEditor button={block.button} roles={roles} onChange={(button) => onChange({ ...block, button })} />}
      </div>
    );
    case "buttons": return (
      <div className="space-y-2">
        {block.buttons.map((b, i) => (
          <Item key={b.id} title={b.label || "Button"} emoji={b.emoji} onRemove={() => onChange({ ...block, buttons: block.buttons.filter((_, n) => n !== i) })}>
            <ButtonEditor button={b} roles={roles} onChange={(next) => onChange({ ...block, buttons: block.buttons.map((x, n) => (n === i ? next : x)) })} />
          </Item>
        ))}
        <button type="button" className={small} disabled={block.buttons.length >= 5} onClick={() => onChange({ ...block, buttons: [...block.buttons, newButton()] })}><Plus className="h-3 w-3" />Add button ({block.buttons.length}/5)</button>
      </div>
    );
    case "select": return <SelectEditor block={block} roles={roles} onChange={onChange} />;
    case "tickets": return <p className="text-xs text-site-faint">Your ticket categories are placed here automatically.</p>;
    case "container": return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-bold text-site-muted">
            Side colour
            <input type="color" value={block.color || "#2b2d31"} onChange={(e) => onChange({ ...block, color: e.target.value })} className="h-8 w-10 rounded border border-site-ink/10 bg-transparent" />
          </label>
          {block.color && <button type="button" className={small} onClick={() => onChange({ ...block, color: "" })}>No colour</button>}
          <Toggle label="Spoiler" checked={block.spoiler} onChange={(spoiler) => onChange({ ...block, spoiler })} />
        </div>
        <BlockList blocks={block.blocks} roles={roles} ticket={ticket} nested onChange={(blocks) => onChange({ ...block, blocks })} />
      </div>
    );
    default: return null;
  }
}

export function BlockList({ blocks, roles, ticket, nested = false, onChange }: { blocks: Block[]; roles: DiscordRole[]; ticket: boolean; nested?: boolean; onChange: (b: Block[]) => void }) {
  const types = (["container", "text", "section", "gallery", "separator", "buttons", "select", "tickets"] as Block["type"][])
    .filter((t) => (nested ? t !== "container" : true))
    .filter((t) => (t === "tickets" ? ticket : true));
  const move = (i: number, by: number) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {blocks.map((block, i) => (
        <div key={i} className={`rounded-2xl border border-site-ink/10 p-4 ${nested ? "bg-site-card/30" : "bg-site-card"}`}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-black text-site-ink">{BLOCK_NAMES[block.type]}</span>
            <div className="flex gap-1">
              <button type="button" aria-label="Move up" className={small} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-3 w-3" /></button>
              <button type="button" aria-label="Move down" className={small} disabled={i === blocks.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-3 w-3" /></button>
              <button type="button" aria-label="Delete" className={small} onClick={() => onChange(blocks.filter((_, n) => n !== i))}><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
          <BlockEditor block={block} roles={roles} ticket={ticket} onChange={(next) => onChange(blocks.map((x, n) => (n === i ? next : x)))} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {types.map((t) => <button type="button" key={t} className={small} onClick={() => onChange([...blocks, newBlock(t)])}><Plus className="h-3 w-3" />{BLOCK_NAMES[t]}</button>)}
      </div>
    </div>
  );
}

export function Limits({ blocks }: { blocks: Block[] }) {
  const { components, characters } = measure(blocks);
  const over = components > MAX_COMPONENTS || characters > MAX_TEXT;
  return <p className={`text-xs font-bold ${over ? "text-red-500" : "text-site-faint"}`}>{components}/{MAX_COMPONENTS} components · {characters}/{MAX_TEXT} characters</p>;
}
