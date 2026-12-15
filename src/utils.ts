import type { BuilderComponent, WebhookPayload } from "./types";

export const COMPONENTS_V2_FLAG = 1 << 15;

export function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export function makeComponent(kind: BuilderComponent["kind"]): BuilderComponent {
  const base: BuilderComponent = { id: makeId(), kind };
  switch (kind) {
    case "container":
      return { ...base, accentColor: "#5865f2", spoiler: false, content: "Write something inside this container." };
    case "text":
      return { ...base, content: "**Welcome!**\nThis is a text display component." };
    case "section":
      return { ...base, content: "A section can include supporting text and an accessory.", accessoryLabel: "Open link", accessoryUrl: "https://discord.com" };
    case "gallery":
      return { ...base, galleryUrls: ["https://placehold.co/640x360/34363c/ffffff?text=Gallery+image"] };
    case "separator":
      return { ...base, divider: true, spacing: "small" };
    case "actionRow":
      return { ...base, buttonLabel: "Visit website", buttonUrl: "https://discord.com" };
  }
}

function hexToInteger(hex?: string): number | undefined {
  if (!hex) return undefined;
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return undefined;
  return Number.parseInt(clean, 16);
}

function buildNode(item: BuilderComponent): Record<string, unknown> {
  switch (item.kind) {
    case "container":
      return {
        type: 17,
        ...(hexToInteger(item.accentColor) !== undefined ? { accent_color: hexToInteger(item.accentColor) } : {}),
        ...(item.spoiler ? { spoiler: true } : {}),
        components: [{ type: 10, content: item.content || " " }],
      };
    case "text":
      return { type: 10, content: item.content || " " };
    case "section":
      return {
        type: 9,
        components: [{ type: 10, content: item.content || " " }],
        ...(item.accessoryUrl ? {
          accessory: { type: 2, style: 5, label: item.accessoryLabel || "Open link", url: item.accessoryUrl },
        } : {}),
      };
    case "gallery":
      return {
        type: 12,
        items: (item.galleryUrls || []).filter(Boolean).map(url => ({ media: { url } })),
      };
    case "separator":
      return { type: 14, divider: item.divider !== false, spacing: item.spacing === "large" ? 2 : 1 };
    case "actionRow":
      return {
        type: 1,
        components: [{
          type: 2,
          style: 5,
          label: item.buttonLabel || "Open link",
          url: item.buttonUrl || "https://discord.com",
        }],
      };
  }
}

export function buildPayload(
  components: BuilderComponent[],
  username: string,
  avatarUrl: string,
): WebhookPayload {
  const topLevel = components.map(buildNode);
  return {
    ...(username.trim() ? { username: username.trim() } : {}),
    ...(avatarUrl.trim() ? { avatar_url: avatarUrl.trim() } : {}),
    flags: COMPONENTS_V2_FLAG,
    components: topLevel.length ? topLevel : [{ type: 10, content: " " }],
  };
}

export function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}