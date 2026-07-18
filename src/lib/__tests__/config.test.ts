import { describe, it, expect, afterEach } from "vitest";
import { isBetaMode, isAdminUiEnabled } from "../config";

describe("isBetaMode", () => {
  const original = process.env.NEXT_PUBLIC_BETA_MODE;

  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_BETA_MODE;
    else process.env.NEXT_PUBLIC_BETA_MODE = original;
  });

  it("defaults to true (beta/no-charges) when the env var is unset — the fail-safe case", () => {
    delete process.env.NEXT_PUBLIC_BETA_MODE;
    expect(isBetaMode()).toBe(true);
  });

  it("defaults to true for any value other than the literal string 'false' (guards against typos like 'False' or '0')", () => {
    process.env.NEXT_PUBLIC_BETA_MODE = "False";
    expect(isBetaMode()).toBe(true);
    process.env.NEXT_PUBLIC_BETA_MODE = "0";
    expect(isBetaMode()).toBe(true);
  });

  it("only turns beta mode off with the exact string 'false'", () => {
    process.env.NEXT_PUBLIC_BETA_MODE = "false";
    expect(isBetaMode()).toBe(false);
  });
});

describe("isAdminUiEnabled", () => {
  const original = process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED;

  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED;
    else process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED = original;
  });

  it("defaults to false (hidden) when the env var is unset — the fail-safe case, opposite direction from beta mode", () => {
    delete process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED;
    expect(isAdminUiEnabled()).toBe(false);
  });

  it("stays false for any value other than the literal string 'true' (guards against typos like 'True' or '1')", () => {
    process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED = "True";
    expect(isAdminUiEnabled()).toBe(false);
    process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED = "1";
    expect(isAdminUiEnabled()).toBe(false);
  });

  it("only turns on with the exact string 'true'", () => {
    process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED = "true";
    expect(isAdminUiEnabled()).toBe(true);
  });
});
