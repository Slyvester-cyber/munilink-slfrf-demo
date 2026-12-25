const CANONICAL = "https://munilink.co.za/slfrf-demo";
const ORIGIN = "https://slyvester-cyber.github.io/munilink-slfrf-demo/";
const DUPLICATE_PATHS = new Set([
  "/slfrf-demo.html",
  "/slfrf-demo/",
  "/slfrf-demo/index.html",
]);

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.hostname === "demo.munilink.co.za") {
      return Response.redirect(CANONICAL, 301);
    }

    if (DUPLICATE_PATHS.has(url.pathname)) {
      const dest = new URL(CANONICAL);
      dest.search = url.search;
      return Response.redirect(dest.toString(), 301);
    }

    const upstream = await fetch(ORIGIN, {
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    const body = await upstream.text();
    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    });
  },
};
