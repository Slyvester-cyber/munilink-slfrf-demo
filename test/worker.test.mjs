import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../worker.js";

const CANONICAL = "https://munilink.co.za/slfrf-demo";

async function withMockedOrigin(fn) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const href = typeof input === "string" ? input : input.url;
    assert.equal(href, "https://slyvester-cyber.github.io/munilink-slfrf-demo/");
    return new Response("<!doctype html><title>demo</title>", {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  };
  try {
    await fn();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("canonical /slfrf-demo stays a 200 HTML response", async () => {
  await withMockedOrigin(async () => {
    const response = await worker.fetch(new Request(CANONICAL));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(await response.text(), "<!doctype html><title>demo</title>");
  });
});

for (const path of ["/slfrf-demo.html", "/slfrf-demo/", "/slfrf-demo/index.html"]) {
  test(`${path} 301-redirects to the canonical URL`, async () => {
    const response = await worker.fetch(new Request(`https://munilink.co.za${path}`));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("location"), CANONICAL);
  });
}

test("duplicate URLs keep the query string on redirect", async () => {
  const response = await worker.fetch(
    new Request("https://munilink.co.za/slfrf-demo.html?utm_source=test"),
  );
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), `${CANONICAL}?utm_source=test`);
});

test("demo.munilink.co.za still 301s to the canonical URL", async () => {
  const response = await worker.fetch(new Request("https://demo.munilink.co.za/"));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), CANONICAL);
});
