import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const CANONICAL = "https://munilink.co.za/slfrf-demo";
const ORG_ID = "https://munilink.co.za/#organization";

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}=("([^"]*)"|'([^']*)')`, "i"));
  return match ? match[2] ?? match[3] : null;
}

function metaBy(attrName, attrValue) {
  const re = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re);
  assert.ok(tag, `missing meta ${attrName}=${attrValue}`);
  return attr(tag[0], "content");
}

test("canonical URL is the clean /slfrf-demo path", () => {
  const tag = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i);
  assert.ok(tag, "missing canonical link");
  assert.equal(attr(tag[0], "href"), CANONICAL);
});

test("meta description is present and specific", () => {
  const description = metaBy("name", "description");
  assert.ok(description.length >= 80);
  assert.match(description, /SLFRF Closeout Check/);
  assert.match(description, /Sample Creek/);
  assert.match(description, /[Ss]ample data only/);
});

test("Open Graph tags are complete and point at the canonical URL", () => {
  assert.equal(metaBy("property", "og:title"), "SLFRF Closeout Check, sample run | MuniLink");
  assert.equal(metaBy("property", "og:url"), CANONICAL);
  assert.equal(metaBy("property", "og:type"), "website");
  assert.equal(metaBy("property", "og:site_name"), "MuniLink");
  assert.ok(metaBy("property", "og:description").includes("Sample Creek"));
});

test("Twitter card metadata is present", () => {
  assert.equal(metaBy("name", "twitter:card"), "summary_large_image");
  assert.equal(metaBy("name", "twitter:title"), "SLFRF Closeout Check, sample run | MuniLink");
  assert.ok(metaBy("name", "twitter:description").includes("Sample Creek"));
});

test("JSON-LD uses the main-site Organization @id", () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]),
  );
  assert.equal(blocks.length, 3);

  const org = blocks.find((block) => block["@type"] === "Organization");
  const page = blocks.find((block) => block["@type"] === "WebPage");
  const app = blocks.find((block) => block["@type"] === "WebApplication");

  assert.equal(org["@id"], ORG_ID);
  assert.equal(org.name, "MuniLink");
  assert.equal(org.url, "https://munilink.co.za/");
  assert.equal(org.logo, "https://munilink.co.za/icon-512.png");

  assert.equal(page.url, CANONICAL);
  assert.equal(page.publisher["@id"], ORG_ID);
  assert.equal(page.about["@id"], ORG_ID);

  assert.equal(app.url, CANONICAL);
  assert.equal(app.publisher["@id"], ORG_ID);
  assert.equal(app.applicationCategory, "GovernmentApplication");
});

test("interactive demo markup is unchanged", () => {
  assert.match(html, /id="run"/);
  assert.match(html, /id="print"/);
  assert.match(html, /Sample Creek/);
  assert.match(html, /GROUPS=\[/);
  assert.match(html, /if\(location\.hash==="#result"\) finish\(\);/);
});

test("visible links point back to the main site and booking page", () => {
  assert.match(html, /href="https:\/\/munilink\.co\.za\/slfrf"/);
  assert.match(html, /href="https:\/\/munilink\.co\.za\/"/);
  assert.match(html, /href="https:\/\/cal\.com\/munilink\/munilink-discovery-call"/);
  assert.match(html, /<a class="brand" href="https:\/\/munilink\.co\.za\/">/);
  assert.match(html, /SLFRF closeout page/);
  assert.match(html, /book a discovery call/);
});
