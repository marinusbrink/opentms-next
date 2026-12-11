/* The company's house colours (tokens.md §1, D-01 revised, D-36). Only this file sets --brand, --brand-accent,
 * their computed foregrounds, --brand-text and the app bar style; every other shade derives from them in
 * opentms-theme.css. The main colour comes from the tenant settings App.UiManagement.Theme / CustomColor; the second
 * colour and the app bar style get their own settings with the Platform design for the theming screen, and until
 * then follow the main colour and the light style. */

export const BRAND_FALLBACK = "#0F6CBD";

const THEME_MAP: Record<string, string> = {
  default: "#FBA91A",
  red: "#E20613",
  green: "#006847",
  blue: "#38A8C6",
};

const HEX_COLOUR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/* Text on a house colour: white, or this near-black, whichever contrasts more. */
export const DARK_FOREGROUND = "#111111";
const LIGHT_FOREGROUND = "#FFFFFF";
/* WCAG AA for body text. */
const TEXT_CONTRAST = 4.5;

export type TenantUiSettings = Record<string, string | null | undefined> | undefined | null;

export type AppBarStyle = "light" | "solid";

export interface HouseColours {
  main: string;
  accent: string;
  appBarStyle: AppBarStyle;
}

export function resolveBrand(settings: TenantUiSettings): string {
  const theme = settings?.["App.UiManagement.Theme"]?.trim().toLowerCase();
  if (!theme) return BRAND_FALLBACK;
  if (theme === "custom") {
    const custom = settings?.["App.UiManagement.CustomColor"]?.trim() ?? "";
    return HEX_COLOUR.test(custom) ? custom : BRAND_FALLBACK;
  }
  return THEME_MAP[theme] ?? BRAND_FALLBACK;
}

export function resolveHouseColours(settings: TenantUiSettings): HouseColours {
  const main = resolveBrand(settings);
  return { main, accent: main, appBarStyle: "light" };
}

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

function toHex([r, g, b]: Rgb): string {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function luminance([r, g, b]: Rgb): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(toRgb(a)), luminance(toRgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* White or near-black, whichever reads better on the colour. */
export function foregroundFor(colour: string): string {
  return contrastRatio(colour, LIGHT_FOREGROUND) >= contrastRatio(colour, DARK_FOREGROUND) ? LIGHT_FOREGROUND : DARK_FOREGROUND;
}

/* The colour itself when it reads on white at 4.5:1, otherwise the colour darkened in small steps until it does. */
export function readableTextColour(colour: string): string {
  const rgb = toRgb(colour);
  for (let step = 0; step <= 20; step++) {
    const f = 1 - step * 0.05;
    const candidate = toHex([rgb[0] * f, rgb[1] * f, rgb[2] * f]);
    if (contrastRatio(candidate, LIGHT_FOREGROUND) >= TEXT_CONTRAST) return candidate;
  }
  return DARK_FOREGROUND;
}

export function applyHouseColours(colours: HouseColours, root: HTMLElement = document.documentElement): void {
  const style = root.style;
  style.setProperty("--brand", colours.main);
  style.setProperty("--brand-foreground", foregroundFor(colours.main));
  style.setProperty("--brand-text", readableTextColour(colours.main));
  style.setProperty("--brand-accent", colours.accent);
  style.setProperty("--brand-accent-foreground", foregroundFor(colours.accent));
  root.dataset.appBar = colours.appBarStyle;
}

const PREVIEW_KEY = "opentms.houseColourPreview";

/* Development only: try house colours before their settings exist, with ?house=FBA91A&house2=1F3A5F&appBar=solid
 * (hex without "#"; house2 and appBar are optional). The choice lasts for the browser tab; ?house=off clears it. */
export function readHouseColourPreview(search: string, storage: Storage): HouseColours | null {
  const params = new URLSearchParams(search);
  const house = params.get("house");
  if (house === "off") {
    storage.removeItem(PREVIEW_KEY);
    return null;
  }
  if (house) {
    const main = `#${house}`;
    if (!HEX_COLOUR.test(main)) return null;
    const second = params.get("house2");
    const accent = second && HEX_COLOUR.test(`#${second}`) ? `#${second}` : main;
    const appBarStyle: AppBarStyle = params.get("appBar") === "solid" ? "solid" : "light";
    const preview = { main, accent, appBarStyle };
    storage.setItem(PREVIEW_KEY, JSON.stringify(preview));
    return preview;
  }
  const stored = storage.getItem(PREVIEW_KEY);
  return stored ? (JSON.parse(stored) as HouseColours) : null;
}

export function applyTenantTheme(settings: TenantUiSettings): void {
  const preview = import.meta.env.DEV ? readHouseColourPreview(window.location.search, window.sessionStorage) : null;
  applyHouseColours(preview ?? resolveHouseColours(settings));
}
