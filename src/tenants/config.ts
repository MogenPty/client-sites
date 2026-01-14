// src/tenants/config.ts
export type LayoutKey =
  | "default"
  | "down2earth"
  | "lighters"
  | "valencia"
  | "vusimuzi"
  | "minimal";

export const tenants = {
  down2earth: {
    layout: "down2earth" as LayoutKey,
    theme: "earthy",
  },
  lighters: {
    layout: "lighters" as LayoutKey,
    theme: "earthy",
  },
  valencia: {
    layout: "valencia" as LayoutKey,
    theme: "earthy",
  },
  vusimuzi: {
    layout: "vusimuzi" as LayoutKey,
    theme: "earthy",
  },
  acme: {
    layout: "minimal" as LayoutKey,
    theme: "blue",
  },
  // fallback for unknown tenants
  _default: {
    layout: "default" as LayoutKey,
    theme: "neutral",
  },
} as const;

export function getTenantConfig(tenant: string) {
  return tenants[tenant as keyof typeof tenants] ?? tenants._default;
}
