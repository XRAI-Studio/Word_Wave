import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";
import nextConfig, { NEW_HOST, OLD_HOSTS, PREVIOUS_CLASS_HOST } from "../next.config";

/** What Next's own redirect matching answers for a request to `host` + `path`. */
async function ask(host: string, path: string) {
  const res = await unstable_getResponseFromNextConfig({
    url: `https://${host}${path}`,
    nextConfig,
    headers: { host },
  });
  return { status: res.status, location: res.headers.get("location") };
}

const PAGES = ["/", "/learn", "/learn?x=1", "/welcome", "/review", "/profile", "/apiary"];
const QUIZ_PAGES = ["/lesson/abc-123", "/review/session"];

describe("scottmacscott.com redirect (work order criterion 22)", () => {
  it("sends both old hosts, every path, permanently to the new host", async () => {
    expect(OLD_HOSTS).toEqual(["scottmacscott.com", "www.scottmacscott.com"]);
    expect(NEW_HOST).toBe("https://rootsandromance.travelschooling.com");
    for (const host of OLD_HOSTS) {
      for (const p of [...PAGES, ...QUIZ_PAGES, "/api/user"]) {
        expect(await ask(host, p)).toEqual({ status: 308, location: `${NEW_HOST}${p}` });
      }
    }
  });
});

describe("the class's previous address", () => {
  it("forwards pages to the same path and query, temporarily until the new address settles", async () => {
    expect(PREVIOUS_CLASS_HOST).toBe("wordwave.travelschooling.com");
    for (const p of PAGES) {
      expect(await ask(PREVIOUS_CLASS_HOST, p)).toEqual({ status: 307, location: `${NEW_HOST}${p}` });
    }
  });

  it("still opens quiz pages itself, so answers kept across a sign-in can be sent from there", async () => {
    for (const p of QUIZ_PAGES) expect(await ask(PREVIOUS_CLASS_HOST, p)).toEqual({ status: 200, location: null });
  });

  it("keeps answering the API and build files itself, so an open lesson can still save", async () => {
    for (const p of ["/api/lessons/abc/complete", "/api/review/complete", "/api/user", "/_next/static/chunks/a.js"]) {
      expect(await ask(PREVIOUS_CLASS_HOST, p)).toEqual({ status: 200, location: null });
    }
  });
});

it("never redirects the class's own address", async () => {
  for (const p of [...PAGES, ...QUIZ_PAGES, "/api/user"]) {
    expect(await ask(new URL(NEW_HOST).host, p)).toEqual({ status: 200, location: null });
  }
});
