export type BuilderKind = "container" | "text" | "section" | "gallery" | "separator" | "actionRow";

export interface BuilderComponent {
  id: string;
  kind: BuilderKind;
  content?: string;
  accentColor?: string;
  spoiler?: boolean;
  accessoryLabel?: string;
  accessoryUrl?: string;
  galleryUrls?: string[];
  divider?: boolean;
  spacing?: "small" | "large";
  buttonLabel?: string;
  buttonUrl?: string;
}

export interface WebhookSettings {
  url: string;
  username: string;
  avatarUrl: string;
}

export interface WebhookPayload {
  username?: string;
  avatar_url?: string;
  flags: number;
  components: Record<string, unknown>[];
}