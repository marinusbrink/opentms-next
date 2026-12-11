import { describe, expect, it } from "vitest";

import {
  applyHouseColours,
  applyTenantTheme,
  BRAND_FALLBACK,
  contrastRatio,
  DARK_FOREGROUND,
  foregroundFor,
  readableTextColour,
  readHouseColourPreview,
  resolveBrand,
  resolveHouseColours,
} from "@/lib/theme/apply-tenant-theme";

describe("resolveBrand (UI-TOK-003, D-01)", () => {
  it("falls back to the product blue without a theme setting", () => {
    expect(resolveBrand(undefined)).toBe(BRAND_FALLBACK);
    expect(resolveBrand({})).toBe(BRAND_FALLBACK);
    expect(resolveBrand({ "App.UiManagement.Theme": "" })).toBe(BRAND_FALLBACK);
  });

  it("maps the named tenant themes", () => {
    expect(resolveBrand({ "App.UiManagement.Theme": "red" })).toBe("#E20613");
    expect(resolveBrand({ "App.UiManagement.Theme": "Green" })).toBe("#006847");
  });

  it("uses a valid custom colour and rejects anything that is not a hex colour", () => {
    expect(resolveBrand({ "App.UiManagement.Theme": "custom", "App.UiManagement.CustomColor": "#123abc" })).toBe("#123abc");
    expect(resolveBrand({ "App.UiManagement.Theme": "custom", "App.UiManagement.CustomColor": "red; }" })).toBe(BRAND_FALLBACK);
  });

  it("sets --brand on the document element", () => {
    applyTenantTheme({ "App.UiManagement.Theme": "blue" });
    expect(document.documentElement.style.getPropertyValue("--brand")).toBe("#38A8C6");
  });
});

describe("house colours (D-36, UI-TOK-002/003)", () => {
  it("falls back to office blue", () => {
    expect(BRAND_FALLBACK).toBe("#0F6CBD");
    expect(resolveHouseColours(undefined)).toEqual({ main: "#0F6CBD", accent: "#0F6CBD", appBarStyle: "solid" });
  });

  it("picks the foreground with the better contrast", () => {
    expect(foregroundFor("#0F6CBD")).toBe("#FFFFFF");
    expect(foregroundFor("#E20613")).toBe("#FFFFFF");
    expect(foregroundFor("#FBA91A")).toBe(DARK_FOREGROUND);
    expect(foregroundFor("#FFFF00")).toBe(DARK_FOREGROUND);
  });

  it("darkens a light house colour until it reads as text on white", () => {
    expect(readableTextColour("#0F6CBD")).toBe("#0F6CBD");
    const orangeText = readableTextColour("#FBA91A");
    expect(orangeText).not.toBe("#FBA91A");
    expect(contrastRatio(orangeText, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(readableTextColour("#FFF"), "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
  });

  it("sets the colours, foregrounds, text shade and app bar style on the root", () => {
    const root = document.createElement("div");
    applyHouseColours({ main: "#FBA91A", accent: "#006847", appBarStyle: "solid" }, root);
    expect(root.style.getPropertyValue("--brand")).toBe("#FBA91A");
    expect(root.style.getPropertyValue("--brand-foreground")).toBe(DARK_FOREGROUND);
    expect(root.style.getPropertyValue("--brand-accent")).toBe("#006847");
    expect(root.style.getPropertyValue("--brand-accent-foreground")).toBe("#FFFFFF");
    expect(contrastRatio(root.style.getPropertyValue("--brand-text"), "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(root.dataset.appBar).toBe("solid");
  });
});

describe("house colour preview (development only)", () => {
  it("reads the colours from the query string and keeps them for the tab", () => {
    sessionStorage.clear();
    expect(readHouseColourPreview("?house=FBA91A&house2=1F3A5F&appBar=light", sessionStorage)).toEqual({ main: "#FBA91A", accent: "#1F3A5F", appBarStyle: "light" });
    expect(readHouseColourPreview("", sessionStorage)).toEqual({ main: "#FBA91A", accent: "#1F3A5F", appBarStyle: "light" });
    expect(readHouseColourPreview("?house=FBA91A", sessionStorage)?.appBarStyle).toBe("solid");
    expect(readHouseColourPreview("?house=off", sessionStorage)).toBeNull();
    expect(readHouseColourPreview("", sessionStorage)).toBeNull();
  });

  it("ignores a value that is not a colour", () => {
    sessionStorage.clear();
    expect(readHouseColourPreview("?house=red;}", sessionStorage)).toBeNull();
  });
});
