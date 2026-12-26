import { beforeEach, describe, expect, it, vi } from "vitest";
import { prepareError } from "./error-reporting";
import { canTrack } from "./consent";

vi.mock("./consent", () => ({ canTrack: vi.fn() }));

beforeEach(() => {
  vi.mocked(canTrack).mockResolvedValue(true);
  window.history.replaceState({}, "", "/checkout?email=shopper@example.com#access_token=secret");
});

describe("shopper error reporting privacy", () => {
  it("sends technical stack locations without customer information or arbitrary messages", async () => {
    const result = await prepareError({
      type: undefined,
      event_id: "test", user: { email: "shopper@example.com" },
      extra: { address: "123 Private Street" }, tags: { order: "private-order" },
      breadcrumbs: [{ message: "password=secret" }],
      request: { data: "private cart", headers: { Authorization: "secret" } },
      exception: { values: [{ type: "TypeError", value: "123 Private Street shopper@example.com", stacktrace: { frames: [{
        filename: `${location.origin}/assets/app.js?token=secret`, function: "checkout", lineno: 42,
        vars: { password: "secret" }, context_line: "private cart",
      }] } }] },
    });
    expect(result?.exception?.values?.[0].stacktrace?.frames?.[0]).toMatchObject({ filename: `${location.origin}/assets/app.js`, lineno: 42, function: "checkout" });
    expect(result?.request?.url).toBe(`${location.origin}/checkout`);
    expect(JSON.stringify(result)).not.toMatch(/shopper|Private|secret|private cart|private-order/);
  });
  it("does not report after analytics refusal or before required consent", async () => {
    vi.mocked(canTrack).mockResolvedValue(false);
    expect(await prepareError({ type: undefined, exception: { values: [{ type: "Error" }] } })).toBeNull();
    expect(canTrack).toHaveBeenCalledWith("analytics");
  });
  it("does not expose unknown paths, external script URLs or custom exception names", async () => {
    window.history.replaceState({}, "", "/private-customer-name");
    const result = await prepareError({ type: undefined, exception: { values: [{ type: "shopper@example.com", stacktrace: { frames: [{ filename: "https://external.test/private" }] } }] } });
    expect(result?.transaction).toBe("/not-found");
    expect(result?.exception?.values?.[0].type).toBe("Error");
    expect(result?.exception?.values?.[0].stacktrace?.frames?.[0].filename).toBeUndefined();
  });
});