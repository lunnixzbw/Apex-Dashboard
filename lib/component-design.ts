// Shape of a component message. Mirrors the bot's src/lib/componentDesign.js.

export type ActionType = "none" | "reply" | "role_toggle" | "role_add" | "role_remove";
export interface Action { type: ActionType; ephemeral?: boolean; message?: string; roleId?: string }
export type ButtonStyle = "primary" | "secondary" | "success" | "danger" | "link";
export interface ButtonItem { id: string; style: ButtonStyle; label: string; emoji: string; disabled: boolean; url?: string; action?: Action }
export interface SelectOption { id: string; label: string; description: string; emoji: string; action: Action }
export type SelectKind = "string" | "user" | "role" | "channel" | "mentionable";
export interface SelectBlock { type: "select"; id: string; kind: SelectKind; placeholder: string; min: number; max: number; options?: SelectOption[]; action?: Action }
export interface GalleryItem { url: string; description: string; spoiler: boolean }
export type Block =
  | { type: "text"; content: string }
  | { type: "separator"; divider: boolean; large: boolean }
  | { type: "gallery"; items: GalleryItem[] }
  | { type: "section"; content: string; accessory: "thumbnail" | "button"; thumbnail: string; button: ButtonItem }
  | { type: "buttons"; buttons: ButtonItem[] }
  | SelectBlock
  | { type: "tickets" }
  | { type: "container"; color: string; spoiler: boolean; blocks: Block[] };
export interface Design { blocks: Block[] }

export const MAX_COMPONENTS = 40;
export const MAX_TEXT = 4000;

export const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");
export const newButton = (): ButtonItem => ({ id: newId(), style: "secondary", label: "Button", emoji: "", disabled: false, action: { type: "none" } });
export const newOption = (n: number): SelectOption => ({ id: newId(), label: `Option ${n}`, description: "", emoji: "", action: { type: "none" } });

export const BLOCK_NAMES: Record<Block["type"], string> = {
  text: "Text", section: "Section", separator: "Separator", gallery: "Images",
  buttons: "Buttons", select: "Dropdown", container: "Container", tickets: "Ticket menu",
};

export function newBlock(type: Block["type"]): Block {
  switch (type) {
    case "text": return { type, content: "" };
    case "separator": return { type, divider: true, large: false };
    case "gallery": return { type, items: [{ url: "", description: "", spoiler: false }] };
    case "section": return { type, content: "", accessory: "thumbnail", thumbnail: "{user_avatar}", button: newButton() };
    case "buttons": return { type, buttons: [newButton()] };
    case "select": return { type, id: newId(), kind: "string", placeholder: "Choose an option", min: 1, max: 1, options: [newOption(1)] };
    case "tickets": return { type };
    case "container": return { type, color: "", spoiler: false, blocks: [{ type: "text", content: "## Title\nWrite something here." }] };
  }
}

/** Components and text characters, counted the way Discord counts them. */
export function measure(blocks: Block[]): { components: number; characters: number } {
  let components = 0;
  let characters = 0;
  for (const b of blocks) {
    if (b.type === "container") {
      const inner = measure(b.blocks);
      components += 1 + inner.components;
      characters += inner.characters;
    } else if (b.type === "buttons") components += 1 + b.buttons.length;
    else if (b.type === "select") components += 2;
    else if (b.type === "section") { components += 3; characters += b.content.length; }
    else { components += 1; if (b.type === "text") characters += b.content.length; }
  }
  return { components, characters };
}
