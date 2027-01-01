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

import { 
  BotInfo, 
  BotStatus, 
  GuildSummary, 
  GuildDetails,
  PrefixConfig, 
  AutomodConfig, 
  TicketConfig, 
  LevelingConfig, 
  LoggingConfig,
  PrefixUpdate,
  AutomodUpdate,
  LevelingUpdate,
  LoggingUpdate,
  LeaderboardEntry,
  DiscordChannel,
  DiscordRole,
  AutoRoleConfig,
  AutoRoleUpdate,
  AdminStats,
  AdminConfig,
  AdminConfigUpdate,
  AdminGuildList,
  AdminGuildDetail,
  SubscriptionList,
  RedeemCodeList,
  AntiBetrayConfig,
  AIChatConfig,
  BotProfileConfig,
  HoneypotConfig,
  TagSupporterConfig,
  JailConfig,
  AutoresponderList,
  AutoresponderItem,
  UpiConfig,
  ManualPaymentList,
} from "@/types/api";

// Browser  -> same-origin proxy (app/api/bot), which adds the secret key and the signed-in user.
// Server   -> Zevion API directly with the server-only key. middleware.ts has already checked that the
//             user may open the page; every write goes through the proxy, which identifies the user.
// The API key is never exposed to the browser (it is NOT a NEXT_PUBLIC_ variable).
const IS_SERVER = typeof window === "undefined";
const BASE_URL = IS_SERVER
  ? process.env.BOT_API_URL || "http://127.0.0.1:8000/api/v1"
  : "/api/bot";
const API_KEY = IS_SERVER ? process.env.DASHBOARD_API_KEY : undefined;

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit & { next?: NextFetchRequestConfig } = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = new Headers(options.headers);
  if (API_KEY) {
    headers.set("Authorization", `Bearer ${API_KEY}`);
  }
  headers.set("Content-Type", "application/json");
  try {
    const response = await fetch(url, {
      ...options,
      headers,
      // CRITICAL: Never cache mutation responses. For GETs, use revalidate: 0
      // to always fetch fresh data from the bot API. Caching was causing
      // saved data to "disappear" on reload because Next.js served stale cache.
      next: options.next || { revalidate: 0 },
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { detail: "An unknown error occurred" };
      }
      console.error(`[API HTTP Error] Status ${response.status} for ${url}:`, errorData);
      throw new ApiError(response.status, errorData.detail || response.statusText);
    }

    return response.json();
  } catch (error) {
    console.error(`[API Network/Fetch Error] Failed to fetch ${url}:`, error);
    throw error;
  }
}

export const api = {
  // Bot 
  getBotStatus: () => request<BotStatus>("/bot/status"),
  getBotInfo: () => request<BotInfo>("/bot/info"),

  // Guilds
  listGuilds: () => request<GuildSummary[]>("/guilds/"),
  getGuildDetails: (guildId: string) => request<any>(`/guilds/${guildId}`),
  getChannels: (guildId: string) => request<DiscordChannel[]>(`/guilds/${guildId}/channels`),
  getRoles: (guildId: string) => request<DiscordRole[]>(`/guilds/${guildId}/roles`),

  // Component (V2) messages
  getComponents: (g: string) => request<{ items: { slot: string; name: string }[] }>(`/guilds/${g}/components`),
  getComponentSlot: (g: string, slot: string) => request<any>(`/guilds/${g}/components/slot/${encodeURIComponent(slot)}`),
  saveComponentSlot: (g: string, slot: string, body: any) => request<any>(`/guilds/${g}/components/slot/${encodeURIComponent(slot)}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteComponentSlot: (g: string, slot: string) => request<any>(`/guilds/${g}/components/slot/${encodeURIComponent(slot)}`, { method: "DELETE" }),
  sendComponent: (g: string, slot: string, channel_id: string) => request<{ jump_url: string }>(`/guilds/${g}/components/send`, { method: "POST", body: JSON.stringify({ slot, channel_id }) }),

  // Boost message + server tag
  getBoost: (g: string) => request<any>(`/guilds/${g}/boost`),
  updateBoost: (g: string, body: any) => request<any>(`/guilds/${g}/boost`, { method: "PATCH", body: JSON.stringify(body) }),
  testBoost: (g: string) => request<any>(`/guilds/${g}/boost/test`, { method: "POST", body: "{}" }),
  getServerTag: (g: string) => request<any>(`/guilds/${g}/servertag`),
  updateServerTag: (g: string, body: any) => request<any>(`/guilds/${g}/servertag`, { method: "PATCH", body: JSON.stringify(body) }),

  // Birthdays, streaks, suggestions, starboard, role reminders
  getBirthdays: (g: string) => request<any>(`/guilds/${g}/birthdays`),
  updateBirthdays: (g: string, body: any) => request<any>(`/guilds/${g}/birthdays`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteBirthday: (g: string, userId: string) => request<any>(`/guilds/${g}/birthdays/${userId}`, { method: "DELETE" }),
  getStreaks: (g: string) => request<any>(`/guilds/${g}/streaks`),
  updateStreaks: (g: string, body: any) => request<any>(`/guilds/${g}/streaks`, { method: "PATCH", body: JSON.stringify(body) }),
  getSuggestionSettings: (g: string) => request<any>(`/guilds/${g}/suggestions/settings`),
  updateSuggestionSettings: (g: string, body: any) => request<any>(`/guilds/${g}/suggestions/settings`, { method: "PATCH", body: JSON.stringify(body) }),
  getSuggestions: (g: string, qs: string) => request<any>(`/guilds/${g}/suggestions?${qs}`),
  setSuggestionStatus: (g: string, id: number, status: string, note: string) => request<any>(`/guilds/${g}/suggestions/${id}/status`, { method: "POST", body: JSON.stringify({ status, note }) }),
  deleteSuggestion: (g: string, id: number) => request<any>(`/guilds/${g}/suggestions/${id}`, { method: "DELETE" }),
  getStarboard: (g: string) => request<any>(`/guilds/${g}/starboard`),
  updateStarboard: (g: string, body: any) => request<any>(`/guilds/${g}/starboard`, { method: "PATCH", body: JSON.stringify(body) }),
  // Giveaways, polls, mod log, auto-delete, stats channels
  getGiveaways: (g: string) => request<any>(`/guilds/${g}/giveaways`),
  createGiveaway: (g: string, body: any) => request<any>(`/guilds/${g}/giveaways`, { method: "POST", body: JSON.stringify(body) }),
  endGiveaway: (g: string, id: number) => request<any>(`/guilds/${g}/giveaways/${id}/end`, { method: "POST", body: "{}" }),
  rerollGiveaway: (g: string, id: number) => request<any>(`/guilds/${g}/giveaways/${id}/reroll`, { method: "POST", body: "{}" }),
  getPolls: (g: string) => request<any>(`/guilds/${g}/polls`),
  createPoll: (g: string, body: any) => request<any>(`/guilds/${g}/polls`, { method: "POST", body: JSON.stringify(body) }),
  endPoll: (g: string, id: number) => request<any>(`/guilds/${g}/polls/${id}/end`, { method: "POST", body: "{}" }),
  deletePoll: (g: string, id: number) => request<any>(`/guilds/${g}/polls/${id}`, { method: "DELETE" }),
  getTimeline: (g: string, page = 1, type?: string) => request<any>(`/guilds/${g}/timeline?page=${page}${type ? `&type=${encodeURIComponent(type)}` : ""}`),
  getModLog: (g: string) => request<any>(`/guilds/${g}/modlog`),
  updateModLog: (g: string, body: any) => request<any>(`/guilds/${g}/modlog`, { method: "PATCH", body: JSON.stringify(body) }),
  updateWarnConfig: (g: string, body: any) => request<any>(`/guilds/${g}/warnconfig`, { method: "PATCH", body: JSON.stringify(body) }),
  getAutoDelete: (g: string) => request<any>(`/guilds/${g}/autodelete`),
  saveAutoDelete: (g: string, body: any) => request<any>(`/guilds/${g}/autodelete`, { method: "POST", body: JSON.stringify(body) }),
  deleteAutoDelete: (g: string, channelId: string) => request<any>(`/guilds/${g}/autodelete/${channelId}`, { method: "DELETE" }),
  getServerStats: (g: string) => request<any>(`/guilds/${g}/serverstats`),
  addServerStat: (g: string, body: any) => request<any>(`/guilds/${g}/serverstats`, { method: "POST", body: JSON.stringify(body) }),
  refreshServerStats: (g: string) => request<any>(`/guilds/${g}/serverstats/refresh`, { method: "POST", body: "{}" }),
  deleteServerStat: (g: string, id: number) => request<any>(`/guilds/${g}/serverstats/${id}`, { method: "DELETE" }),
  getRoleReminders: (g: string) => request<any>(`/guilds/${g}/role-reminders`),
  createRoleReminder: (g: string, body: any) => request<any>(`/guilds/${g}/role-reminders`, { method: "POST", body: JSON.stringify(body) }),
  deleteRoleReminder: (g: string, id: number) => request<any>(`/guilds/${g}/role-reminders/${id}`, { method: "DELETE" }),

  // Applications
  getAppMeta: (g: string) => request<any>(`/guilds/${g}/applications/meta`),
  getApplications: (g: string) => request<any>(`/guilds/${g}/applications`),
  createApplication: (g: string, body: any) => request<any>(`/guilds/${g}/applications`, { method: "POST", body: JSON.stringify(body) }),
  updateApplication: (g: string, id: number, body: any) => request<any>(`/guilds/${g}/applications/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteApplication: (g: string, id: number) => request<any>(`/guilds/${g}/applications/${id}`, { method: "DELETE" }),
  getAppPanels: (g: string) => request<any>(`/guilds/${g}/application-panels`),
  createAppPanel: (g: string, body: any) => request<any>(`/guilds/${g}/application-panels`, { method: "POST", body: JSON.stringify(body) }),
  updateAppPanel: (g: string, id: number, body: any) => request<any>(`/guilds/${g}/application-panels/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  publishAppPanel: (g: string, id: number) => request<any>(`/guilds/${g}/application-panels/${id}/publish`, { method: "POST", body: "{}" }),
  deleteAppPanel: (g: string, id: number) => request<any>(`/guilds/${g}/application-panels/${id}`, { method: "DELETE" }),
  getSubmissions: (g: string, qs: string) => request<any>(`/guilds/${g}/submissions?${qs}`),
  acceptSubmission: (g: string, id: number) => request<any>(`/guilds/${g}/submissions/${id}/accept`, { method: "POST", body: "{}" }),
  denySubmission: (g: string, id: number, reason: string) => request<any>(`/guilds/${g}/submissions/${id}/deny`, { method: "POST", body: JSON.stringify({ reason }) }),
  deleteSubmission: (g: string, id: number) => request<any>(`/guilds/${g}/submissions/${id}`, { method: "DELETE" }),
  
  // Module Configs
  getPrefix: (guildId: string) => request<PrefixConfig>(`/guilds/${guildId}/prefix`),
  updatePrefix: (guildId: string, prefix: string) => 
    request<{ status: string; new_prefix: string }>(`/guilds/${guildId}/prefix`, {
      method: "POST",
      body: JSON.stringify({ prefix }),
    }),

  getAutomod: (guildId: string) => request<AutomodConfig>(`/guilds/${guildId}/automod`),
  updateAutomod: (guildId: string, data: Partial<AutomodConfig>) => 
    request<{ status: string }>(`/guilds/${guildId}/automod`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  publishTicketPanel: (guildId: string, panelId?: number | null) => request<{ status: string }>(`/guilds/${guildId}/tickets/panel${panelId ? `?panel=${panelId}` : ""}`, { method: "POST", body: "{}" }),
  getTickets: (guildId: string, panelId?: number | null) => request<TicketConfig>(`/guilds/${guildId}/tickets${panelId ? `?panel=${panelId}` : ""}`),
  updateTickets: (guildId: string, data: any, panelId?: number | null) =>
    request<{ status: string }>(`/guilds/${guildId}/tickets${panelId ? `?panel=${panelId}` : ""}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  getTicketPresets: (guildId: string) =>
    request<{ presets: { key: string; name: string; description: string; emoji: string | null; questions: number; added: boolean }[] }>(`/guilds/${guildId}/tickets/presets`),
  addTicketPresets: (guildId: string, keys: string[], panelId?: number | null) =>
    request<{ status: string; added: string[]; skipped: string[] }>(`/guilds/${guildId}/tickets/presets${panelId ? `?panel=${panelId}` : ""}`, {
      method: "POST",
      body: JSON.stringify({ keys }),
    }),
  getTicketWelcome: (guildId: string) =>
    request<{ title: string; message: string; image_url: string }>(`/guilds/${guildId}/tickets/welcome`),
  updateTicketWelcome: (guildId: string, data: { title: string; message: string; image_url: string }) =>
    request<{ status: string }>(`/guilds/${guildId}/tickets/welcome`, { method: "PATCH", body: JSON.stringify(data) }),
  createTicketPanel: (guildId: string, name?: string) =>
    request<{ status: string; id: number }>(`/guilds/${guildId}/tickets/panels`, { method: "POST", body: JSON.stringify({ name }) }),
  renameTicketPanel: (guildId: string, panelId: number, name: string) =>
    request<{ status: string; id: number; name: string }>(`/guilds/${guildId}/tickets/panels/${panelId}`, { method: "PATCH", body: JSON.stringify({ name }) }),
  shareTicketPanel: (guildId: string, panelId?: number | null) =>
    request<{ code: string }>(`/guilds/${guildId}/tickets/panels/share${panelId ? `?panel=${panelId}` : ""}`, { method: "POST", body: "{}" }),
  importTicketPanel: (guildId: string, code: string) =>
    request<{ status: string; id: number; categories: number; image_skipped?: boolean }>(`/guilds/${guildId}/tickets/panels/import`, { method: "POST", body: JSON.stringify({ code }) }),
  deleteTicketPanel: (guildId: string, panelId: number) =>
    request<{ status: string }>(`/guilds/${guildId}/tickets/panels/${panelId}`, { method: "DELETE" }),

  getLeveling: (guildId: string) => request<LevelingConfig>(`/guilds/${guildId}/leveling`),
  updateLeveling: (guildId: string, data: any) => 
    request<{ status: string }>(`/guilds/${guildId}/leveling`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getLogging: (guildId: string) => request<LoggingConfig>(`/guilds/${guildId}/logging`),
  updateLogging: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/logging`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  autocreateLogChannel: (guildId: string, category: string) =>
    request<{ status: string; channel_id: string }>(`/guilds/${guildId}/logging/autocreate`, {
      method: "POST",
      body: JSON.stringify({ category }),
    }),

  getLeaderboard: (guildId: string) => request<LeaderboardEntry[]>(`/guilds/${guildId}/leveling/leaderboard`),

  getWelcome: (guildId: string) => request<any>(`/guilds/${guildId}/welcome`),
  updateWelcome: (guildId: string, data: any) => 
    request<{ status: string }>(`/guilds/${guildId}/welcome`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getFarewell: (guildId: string) => request<any>(`/guilds/${guildId}/farewell`),
  updateFarewell: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/farewell`, { method: "PATCH", body: JSON.stringify(data) }),

  getFeedback: (guildId: string) => request<any>(`/guilds/${guildId}/feedback`),
  updateFeedback: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/feedback`, { method: "PATCH", body: JSON.stringify(data) }),
  sendFeedbackPanel: (guildId: string) =>
    request<{ status: string }>(`/guilds/${guildId}/feedback/panel`, { method: "POST" }),

  getYoutube: (guildId: string) => request<any>(`/guilds/${guildId}/youtube`),
  addYoutube: (guildId: string, data: any) =>
    request<any>(`/guilds/${guildId}/youtube`, { method: "POST", body: JSON.stringify(data) }),
  updateYoutube: (guildId: string, id: number, data: any) =>
    request<any>(`/guilds/${guildId}/youtube/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteYoutube: (guildId: string, id: number) =>
    request<{ status: string }>(`/guilds/${guildId}/youtube/${id}`, { method: "DELETE" }),

  getAntiRaid: (guildId: string) => request<any>(`/guilds/${guildId}/antiraid`),
  updateAntiRaid: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/antiraid`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  getAntiNuke: (guildId: string) => request<any>(`/guilds/${guildId}/antinuke`),
  updateAntiNuke: (guildId: string, data: any) => 
    request<{ status: string }>(`/guilds/${guildId}/antinuke`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getVerification: (guildId: string) => request<any>(`/guilds/${guildId}/verification`),
  updateVerification: (guildId: string, data: any) => 
    request<{ status: string }>(`/guilds/${guildId}/verification`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getVanityRoles: (guildId: string) => request<any[]>(`/guilds/${guildId}/vanityroles`),
  addVanityRole: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/vanityroles`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteVanityRole: (guildId: string, vanity: string) =>
    request<{ status: string }>(`/guilds/${guildId}/vanityroles/${vanity}`, {
      method: "DELETE",
    }),

  getAutoRole: (guildId: string) => request<AutoRoleConfig>(`/guilds/${guildId}/autorole`),
  updateAutoRole: (guildId: string, data: AutoRoleUpdate) =>
    request<{ status: string }>(`/guilds/${guildId}/autorole`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getTracking: (guildId: string) => request<any>(`/guilds/${guildId}/tracking`),
  updateTracking: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/tracking`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getJ2C: (guildId: string) => request<any>(`/guilds/${guildId}/j2c`),
  updateJ2C: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/j2c`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getEmbedVariables: (guildId: string) => request<{ key: string; description: string }[]>(`/guilds/${guildId}/embed/variables`),
  sendEmbed: (guildId: string, data: any) =>
    request<{ status: string; jump_url: string }>(`/guilds/${guildId}/embed/send`, { method: "POST", body: JSON.stringify(data) }),

  getCloner: () => request<any>("/cloner"),
  getClonerChannels: (guildId: string) => request<any>(`/cloner/channels/${guildId}`),
  startCloner: (data: any) => request<{ id: string; status: string }>("/cloner", { method: "POST", body: JSON.stringify(data) }),
  getClonerJob: (id: string) => request<any>(`/cloner/job/${id}`),

  // Any signed-in user can check their own delegated permissions (used to show owner-only nav
  // items, like the Server Cloner, to someone who was delegated access without being a full admin).
  getMyPermissions: () => request<{ is_owner: boolean; permissions: string[] }>("/me/permissions"),

  // Team Center (bot owners only)
  getTeam: () => request<{ members: any[]; catalog: { key: string; label: string; description: string }[] }>("/admin/team"),
  lookupTeamUser: (id: string) => request<any>(`/admin/team/lookup/${id}`),
  setTeamPermissions: (id: string, permissions: string[]) =>
    request<{ status: string; permissions: string[] }>(`/admin/team/${id}/permissions`, { method: "PUT", body: JSON.stringify({ permissions }) }),

  getJoinDM: (guildId: string) => request<any>(`/guilds/${guildId}/joindm`),
  updateJoinDM: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/joindm`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getCustomRoles: (guildId: string) => request<any>(`/guilds/${guildId}/customroles`),
  updateCustomRoles: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/customroles`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getAutoReact: (guildId: string) => request<any>(`/guilds/${guildId}/autoreact`),
  updateAutoReact: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/autoreact`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getInvcRole: (guildId: string) => request<any>(`/guilds/${guildId}/invcrole`),
  updateInvcRole: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/invcrole`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getRR: (guildId: string) => request<any>(`/guilds/${guildId}/reactionroles`),
  updateRR: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/reactionroles`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  copyRR: (guildId: string, data: { target_guild_id: string; target_channel_id: string; create_roles: boolean }) =>
    request<{ copied: number; total: number; created_roles: string[]; problems: string[] }>(`/guilds/${guildId}/reactionroles/copy`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getInvites: (guildId: string) => request<any>(`/guilds/${guildId}/invites`),
  updateInvites: (guildId: string, data: any) =>
    request<{ status: string }>(`/guilds/${guildId}/invites`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // Premium features
  getAntiBetray: (guildId: string) => request<AntiBetrayConfig>(`/guilds/${guildId}/antibetray`),
  updateAntiBetray: (guildId: string, data: Partial<AntiBetrayConfig>) =>
    request<{ status: string }>(`/guilds/${guildId}/antibetray`, { method: "PATCH", body: JSON.stringify(data) }),
  getAIChat: (guildId: string) => request<AIChatConfig>(`/guilds/${guildId}/aichat`),
  updateAIChat: (guildId: string, data: { enable_channel?: string; disable_channel?: string }) =>
    request<{ status: string }>(`/guilds/${guildId}/aichat`, { method: "PATCH", body: JSON.stringify(data) }),
  getBotProfile: (guildId: string) => request<BotProfileConfig>(`/guilds/${guildId}/botprofile`),
  updateBotProfile: (guildId: string, data: { avatar?: string; banner?: string; bio?: string; reset?: boolean }) =>
    request<{ status: string }>(`/guilds/${guildId}/botprofile`, { method: "PATCH", body: JSON.stringify(data) }),

  // Honeypot + UPI
  getHoneypot: (guildId: string) => request<HoneypotConfig>(`/guilds/${guildId}/honeypot`),
  createHoneypot: (guildId: string) => request<{ status: string }>(`/guilds/${guildId}/honeypot`, { method: "POST", body: JSON.stringify({}) }),
  updateHoneypot: (guildId: string, data: { message?: string; punishment?: string; log_channel?: string | null }) =>
    request<{ status: string }>(`/guilds/${guildId}/honeypot`, { method: "PATCH", body: JSON.stringify(data) }),
  removeHoneypot: (guildId: string) => request<{ status: string }>(`/guilds/${guildId}/honeypot`, { method: "DELETE" }),
  getUpi: (guildId: string) => request<UpiConfig>(`/guilds/${guildId}/upi`),
  updateUpi: (guildId: string, data: { slot?: number; upi_id?: string; qr?: string | null; remove_slot?: number }) =>
    request<{ status: string }>(`/guilds/${guildId}/upi`, { method: "PATCH", body: JSON.stringify(data) }),

  // Tag supporter + Jail
  getTagSupporter: (guildId: string) => request<TagSupporterConfig>(`/guilds/${guildId}/tagsupporter`),
  updateTagSupporter: (guildId: string, data: { enabled?: boolean; role_id?: string | null; log_channel?: string | null }) =>
    request<{ status: string }>(`/guilds/${guildId}/tagsupporter`, { method: "PATCH", body: JSON.stringify(data) }),
  syncTagSupporter: (guildId: string) => request<{ status: string; checked: number }>(`/guilds/${guildId}/tagsupporter/sync`, { method: "POST", body: JSON.stringify({}) }),
  getJail: (guildId: string) => request<JailConfig>(`/guilds/${guildId}/jail`),
  updateJail: (guildId: string, data: { role_id?: string | null; channel_id?: string | null; log_channel?: string | null }) =>
    request<{ status: string }>(`/guilds/${guildId}/jail`, { method: "PATCH", body: JSON.stringify(data) }),
  setupJail: (guildId: string) => request<{ status: string; locked: number; failed: number }>(`/guilds/${guildId}/jail/setup`, { method: "POST", body: JSON.stringify({}) }),
  syncJail: (guildId: string) => request<{ status: string; locked: number; failed: number }>(`/guilds/${guildId}/jail/sync`, { method: "POST", body: JSON.stringify({}) }),
  jailUser: (guildId: string, data: { user_id: string; reason?: string }) =>
    request<{ status: string }>(`/guilds/${guildId}/jail/jail`, { method: "POST", body: JSON.stringify(data) }),
  releaseJail: (guildId: string, user_id: string) =>
    request<{ status: string }>(`/guilds/${guildId}/jail/release`, { method: "POST", body: JSON.stringify({ user_id }) }),

  // Autoresponders
  getAutoresponders: (guildId: string) => request<AutoresponderList>(`/guilds/${guildId}/autoresponders`),
  createAutoresponder: (guildId: string, data: { trigger: string; response: string; case_sensitive?: boolean }) =>
    request<{ status: string; item: AutoresponderItem }>(`/guilds/${guildId}/autoresponders`, { method: "POST", body: JSON.stringify(data) }),
  updateAutoresponder: (guildId: string, id: number, data: Partial<{ trigger: string; response: string; case_sensitive: boolean; enabled: boolean }>) =>
    request<{ status: string; item: AutoresponderItem }>(`/guilds/${guildId}/autoresponders/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteAutoresponder: (guildId: string, id: number) =>
    request<{ status: string }>(`/guilds/${guildId}/autoresponders/${id}`, { method: "DELETE" }),

  // Admin
  getAdminStats: () => request<AdminStats>("/admin/stats"),
  getAdminConfig: () => request<AdminConfig>("/admin/config"),
  getAdminGuilds: (q = "") => request<AdminGuildList>(`/admin/guilds${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  getAdminGuild: (guildId: string) => request<AdminGuildDetail>(`/admin/guilds/${guildId}`),
  adminLeaveGuild: (guildId: string) => request<{ status: string }>(`/admin/guilds/${guildId}/leave`, { method: "POST", body: "{}" }),
  adminBlacklistGuild: (guildId: string, blacklisted: boolean, reason?: string) =>
    request<{ status: string }>(`/admin/guilds/${guildId}/blacklist`, { method: "POST", body: JSON.stringify({ blacklisted, reason }) }),
  updateAdminConfig: (data: AdminConfigUpdate) =>
    request<{ status: string }>("/admin/config", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // Subscription Manager
  getSubscriptions: () => request<SubscriptionList>("/admin/subscriptions"),
  grantPremium: (data: { userId: string; username?: string; duration: string }) =>
    request<{ status: string }>("/admin/subscriptions/premium", { method: "POST", body: JSON.stringify(data) }),
  revokePremium: (userId: string) =>
    request<{ status: string }>(`/admin/subscriptions/premium/${userId}`, { method: "DELETE" }),
  grantNoPrefix: (data: { userId: string; username?: string; duration: string }) =>
    request<{ status: string }>("/admin/subscriptions/noprefix", { method: "POST", body: JSON.stringify(data) }),
  revokeNoPrefix: (userId: string) =>
    request<{ status: string }>(`/admin/subscriptions/noprefix/${userId}`, { method: "DELETE" }),

  // Redeem Codes
  getRedeemCodes: () => request<RedeemCodeList>("/admin/redeemcodes"),
  createRedeemCode: (data: { perk: "premium" | "noprefix" | "custom"; customLabel?: string; duration: string; maxUses?: number; expiresInDays?: number }) =>
    request<{ status: string; code: string }>("/admin/redeemcodes", { method: "POST", body: JSON.stringify(data) }),
  setRedeemCodeDisabled: (id: number, disabled: boolean) =>
    request<{ status: string }>(`/admin/redeemcodes/${id}`, { method: "PATCH", body: JSON.stringify({ disabled }) }),
  deleteRedeemCode: (id: number) =>
    request<{ status: string }>(`/admin/redeemcodes/${id}`, { method: "DELETE" }),

  // Manual (personal UPI VPA) payments — review queue. Creating an order / submitting a UTR
  // happens through the dedicated /api/payments/manual/* routes instead (they also generate the
  // QR code), not here.
  getManualPayments: () => request<ManualPaymentList>("/admin/manual-payments"),
  approveManualPayment: (id: number) =>
    request<{ status: string }>(`/admin/manual-payments/${id}/approve`, { method: "POST", body: "{}" }),
  rejectManualPayment: (id: number, reason?: string) =>
    request<{ status: string }>(`/admin/manual-payments/${id}/reject`, { method: "POST", body: JSON.stringify({ reason }) }),
};
